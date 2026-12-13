import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Maximize2, Layers, ChevronLeft, ChevronRight, Crosshair } from 'lucide-react';
import type { TransportMode, TripStop, VibeTag } from '../data/types';

interface ExpeditionMapProps {
  stops: TripStop[];
  selectedStopId: string;
  activeVibe: VibeTag | 'all';
  onSelectStop: (stopId: string) => void;
}

const MODE_STYLES: Record<TransportMode, { color: string; dashArray?: string; weight: number; label: string }> = {
  flight: { color: '#38bdf8', dashArray: '7, 7', weight: 2.5, label: 'Flight' },
  van: { color: '#cbd5e1', weight: 3, label: 'Car / Van' },
  '4x4': { color: '#3b82f6', weight: 3.5, label: '4x4 Overland' },
  boat: { color: '#0ea5e9', dashArray: '4, 5', weight: 3, label: 'Boat' },
  bus: { color: '#94a3b8', weight: 3, label: 'Bus / Coach' },
  train: { color: '#93c5fd', weight: 3.5, label: 'Scenic Train' },
  cablecar: { color: '#7dd3fc', weight: 3, label: 'Cable Car' },
};

const UPGRADE_COLOR = '#2563eb';
const UPGRADE_GLOW = '#7dd3fc';

const DARK_REFERENCE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

const BASEMAPS = {
  dark: {
    label: 'Dark Atlas',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Dark Gray Canvas',
    includeLabels: true,
  },
  satellite: {
    label: 'Satellite Andes',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Imagery &copy; Esri &mdash; Maxar, Earthstar Geographics',
    includeLabels: true,
  },
};

function getTransportSvg(mode: TransportMode): string {
  switch (mode) {
    case 'flight':
      return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`;
    case 'bus':
      return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6v6"/><path d="M16 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/></svg>`;
    case 'train':
      return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3"/><path d="m18 22-2-3"/><path d="M8 15h.01"/><path d="M16 15h.01"/></svg>`;
    case 'boat':
      return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M12 10v4"/><path d="M12 2v3"/></svg>`;
    case 'van':
    case '4x4':
    default:
      return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>`;
  }
}

/** Generate smooth curved quadratic Bézier polyline points between two coordinates. */
function buildCurvedPath(
  from: [number, number],
  to: [number, number],
  bend = 0,
  steps = 20,
): Array<[number, number]> {
  if (bend === 0) return [from, to];
  const midLat = (from[0] + to[0]) / 2;
  const midLng = (from[1] + to[1]) / 2;
  const dLat = to[0] - from[0];
  const dLng = to[1] - from[1];
  // Perpendicular vector for clean curve offset
  const ctrlLat = midLat - dLng * bend;
  const ctrlLng = midLng + dLat * bend;

  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const lat = inv * inv * from[0] + 2 * inv * t * ctrlLat + t * t * to[0];
    const lng = inv * inv * from[1] + 2 * inv * t * ctrlLng + t * t * to[1];
    pts.push([lat, lng]);
  }
  return pts;
}

function getMidpoint(pts: Array<[number, number]>): [number, number] {
  if (pts.length === 2) {
    return [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2];
  }
  return pts[Math.floor(pts.length / 2)];
}

export function ExpeditionMap({ stops, selectedStopId, activeVibe, onSelectStop }: ExpeditionMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const labelLayerRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const [basemap, setBasemap] = useState<'dark' | 'satellite'>('dark');

  const selectedIndex = stops.findIndex((s) => s.id === selectedStopId);
  const selectedStop = stops[selectedIndex] ?? stops[0];

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [-22.5, -69.5],
      zoom: 5,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    tileLayerRef.current = L.tileLayer(BASEMAPS.dark.url, {
      attribution: BASEMAPS.dark.attribution,
      maxZoom: 16,
    }).addTo(map);

    labelLayerRef.current = L.tileLayer(DARK_REFERENCE_URL, {
      maxZoom: 16,
      opacity: 0.9,
    }).addTo(map);

    // Draw route segments + transport icons + alternative upgrade arcs
    for (let i = 1; i < stops.length; i++) {
      const prev = stops[i - 1];
      const curr = stops[i];
      const tr = curr.transportFromPrev;
      const style = MODE_STYLES[tr.mode] ?? MODE_STYLES.van;
      const hasAlt = Boolean(tr.alternativeRoute);

      // Slight opposite curves when a segment also has an alternative upgrade route
      const primaryPts = buildCurvedPath(prev.coordinates, curr.coordinates, hasAlt ? -0.18 : 0.05);
      L.polyline(primaryPts, {
        color: style.color,
        weight: style.weight,
        dashArray: style.dashArray,
        opacity: 0.9,
      })
        .bindTooltip(`<strong>${prev.name} → ${curr.name}</strong><br/>${tr.label} (${tr.duration})`, {
          sticky: true,
          className: 'andes-tooltip',
        })
        .addTo(map);

      // Transport mode icon badge at segment midpoint
      const mid = getMidpoint(primaryPts);
      L.marker(mid, {
        interactive: true,
        zIndexOffset: 20,
        icon: L.divIcon({
          className: 'transport-badge-wrapper',
          html: `<div class="transport-badge" title="${tr.label}">${getTransportSvg(tr.mode)}</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        }),
      })
        .bindTooltip(`<strong>${style.label}</strong> · ${prev.name} → ${curr.name}<br/>${tr.label}`, {
          direction: 'top',
          offset: [0, -10],
          className: 'andes-tooltip',
        })
        .on('click', () => onSelectStop(curr.id))
        .addTo(map);

      // Alternative / Upgrade Route (e.g., Day 13 BoA Flight vs Bus, Day 18 PeruRail Train vs Coach)
      if (tr.alternativeRoute) {
        const alt = tr.alternativeRoute;
        const altPts = buildCurvedPath(prev.coordinates, curr.coordinates, 0.28);
        L.polyline(altPts, {
          color: UPGRADE_GLOW,
          weight: 2.8,
          dashArray: alt.mode === 'flight' ? '6, 6' : '9, 5',
          opacity: 0.95,
        })
          .bindTooltip(
            `<strong>Upgrade Route · ${prev.name} → ${curr.name}</strong><br/>${alt.label}<br/>${alt.duration}`,
            { sticky: true, className: 'andes-tooltip' },
          )
          .addTo(map);

        const altMid = getMidpoint(altPts);
        L.marker(altMid, {
          interactive: true,
          zIndexOffset: 30,
          icon: L.divIcon({
            className: 'transport-badge-wrapper',
            html: `<div class="transport-badge upgrade" style="background:${UPGRADE_COLOR}" title="${alt.label}">${getTransportSvg(alt.mode)}</div>`,
            iconSize: [26, 26],
            iconAnchor: [13, 13],
          }),
        })
          .bindTooltip(
            `<strong>Upgrade Alternative</strong><br/>${alt.label}<br/>${alt.note}`,
            { direction: 'top', offset: [0, -10], className: 'andes-tooltip' },
          )
          .on('click', () => onSelectStop(curr.id))
          .addTo(map);
      }
    }

    // Return flight arc from Cusco back to Santiago with plane icon
    if (stops.length >= 2) {
      const first = stops[0];
      const last = stops[stops.length - 1];
      const returnPts = buildCurvedPath(last.coordinates, first.coordinates, 0.14);
      L.polyline(returnPts, {
        color: '#38bdf8',
        weight: 1.8,
        dashArray: '5, 9',
        opacity: 0.55,
      })
        .bindTooltip('Day 26 Return Nonstop Flight: Cusco (CUZ) → Santiago (SCL)', {
          sticky: true,
          className: 'andes-tooltip',
        })
        .addTo(map);

      const retMid = getMidpoint(returnPts);
      L.marker(retMid, {
        interactive: true,
        zIndexOffset: 15,
        icon: L.divIcon({
          className: 'transport-badge-wrapper',
          html: `<div class="transport-badge return-leg">${getTransportSvg('flight')}</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        }),
      })
        .bindTooltip('<strong>Return Flight (Day 26 · Thu Aug 12)</strong><br/>LATAM Nonstop Cusco (CUZ) → Santiago (SCL)', {
          direction: 'top',
          offset: [0, -10],
          className: 'andes-tooltip',
        })
        .addTo(map);
    }

    // Add interactive numbered stop markers
    stops.forEach((stop) => {
      const marker = L.marker(stop.coordinates, {
        icon: L.divIcon({
          className: 'andes-marker-wrapper',
          html: `<div class="andes-pin">${String(stop.order).padStart(2, '0')}</div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        }),
      }).addTo(map);

      marker.bindTooltip(
        `<strong>${String(stop.order).padStart(2, '0')} · ${stop.name}</strong><br/>Days ${stop.dayStart}–${stop.dayEnd} · ${stop.altitudeM.toLocaleString()} m`,
        { direction: 'top', offset: [0, -14], className: 'andes-tooltip' },
      );

      marker.on('click', () => {
        onSelectStop(stop.id);
      });

      markersRef.current.set(stop.id, marker);
    });

    const bounds = L.latLngBounds(stops.map((s) => s.coordinates));
    map.fitBounds(bounds, { padding: [46, 46] });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
  }, [stops]);

  // Swap basemap tiles cleanly
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) map.removeLayer(tileLayerRef.current);
    if (labelLayerRef.current) map.removeLayer(labelLayerRef.current);
    const cfg = BASEMAPS[basemap];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 16,
    }).addTo(map);

    if (cfg.includeLabels) {
      labelLayerRef.current = L.tileLayer(DARK_REFERENCE_URL, {
        maxZoom: 16,
        opacity: basemap === 'satellite' ? 0.78 : 0.9,
      }).addTo(map);
    }
  }, [basemap]);

  // Update active marker styling and dim non-matching vibes
  useEffect(() => {
    stops.forEach((stop) => {
      const marker = markersRef.current.get(stop.id);
      if (!marker) return;
      const isSelected = stop.id === selectedStopId;
      const matchesVibe = activeVibe === 'all' || stop.vibes.includes(activeVibe);
      const classes = ['andes-pin', isSelected ? 'active' : '', !matchesVibe ? 'dimmed' : '']
        .filter(Boolean)
        .join(' ');
      marker.setIcon(
        L.divIcon({
          className: 'andes-marker-wrapper',
          html: `<div class="${classes}">${String(stop.order).padStart(2, '0')}</div>`,
          iconSize: isSelected ? [40, 40] : [34, 34],
          iconAnchor: isSelected ? [20, 20] : [17, 17],
        }),
      );
      marker.setZIndexOffset(isSelected ? 500 : 100);
    });
  }, [selectedStopId, activeVibe, stops]);

  const handleFitAll = () => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = L.latLngBounds(stops.map((s) => s.coordinates));
    map.flyToBounds(bounds, { padding: [46, 46], duration: 0.7 });
  };

  const handleFocusSelected = () => {
    const map = mapRef.current;
    if (!map || !selectedStop) return;
    map.flyTo(selectedStop.coordinates, 8, { duration: 0.7 });
  };

  const firstRenderRef = useRef(true);
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    const map = mapRef.current;
    if (!map || !selectedStop) return;
    map.flyTo(selectedStop.coordinates, Math.max(map.getZoom(), 6), { duration: 0.65 });
  }, [selectedStopId]);

  const handleStep = (delta: number) => {
    const nextIdx = (selectedIndex + delta + stops.length) % stops.length;
    onSelectStop(stops[nextIdx].id);
  };

  return (
    <section className="atlas-panel map-panel" aria-label="Interactive Expedition Map">
      <div className="map-floating-controls">
        <button id="map-fit-all-btn" type="button" className="map-control-btn" onClick={handleFitAll}>
          <Maximize2 size={14} />
          <span>Full Route</span>
        </button>
        <button id="map-zoom-stop-btn" type="button" className="map-control-btn" onClick={handleFocusSelected}>
          <Crosshair size={14} />
          <span>Zoom to Stop</span>
        </button>
        <button
          id="map-basemap-btn"
          type="button"
          className="map-control-btn"
          onClick={() => setBasemap((b) => (b === 'dark' ? 'satellite' : 'dark'))}
        >
          <Layers size={14} />
          <span>{basemap === 'dark' ? 'Satellite Andes' : 'Dark Atlas'}</span>
        </button>
      </div>

      <div ref={containerRef} id="expedition-leaflet-map" className="map-canvas" />

      <div className="map-legend">
        <div className="legend-items">
          <span className="legend-item">
            <span className="legend-swatch dashed" />
            Flight
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: '#3b82f6' }} />
            4x4
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: '#cbd5e1' }} />
            Car / Van
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: '#94a3b8' }} />
            Bus
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: '#0ea5e9' }} />
            Boat
          </span>
          <span className="legend-item">
            <span className="legend-swatch upgrade-dashed" />
            Upgrade Alt (Day 13 / 18)
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            id="map-prev-stop-btn"
            type="button"
            className="btn-editorial"
            style={{ padding: '4px 9px', fontSize: '0.74rem' }}
            onClick={() => handleStep(-1)}
          >
            <ChevronLeft size={14} />
            <span>Prev</span>
          </button>
          <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-primary)' }}>
            {selectedIndex + 1} / {stops.length}
          </span>
          <button
            id="map-next-stop-btn"
            type="button"
            className="btn-editorial"
            style={{ padding: '4px 9px', fontSize: '0.74rem' }}
            onClick={() => handleStep(1)}
          >
            <span>Next</span>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
