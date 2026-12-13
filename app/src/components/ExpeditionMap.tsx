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
  van: { color: '#cbd5e1', weight: 3, label: 'Private Van' },
  '4x4': { color: '#3b82f6', weight: 3.5, label: '4x4 Altiplano' },
  boat: { color: '#0ea5e9', dashArray: '4, 5', weight: 3, label: 'Lake Boat' },
  bus: { color: '#94a3b8', weight: 3, label: 'Scenic Coach' },
  train: { color: '#93c5fd', weight: 3.5, label: 'Scenic Train' },
  cablecar: { color: '#7dd3fc', weight: 3, label: 'Cable Car' },
};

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

    // Draw route segments connecting consecutive stops
    for (let i = 1; i < stops.length; i++) {
      const prev = stops[i - 1];
      const curr = stops[i];
      const style = MODE_STYLES[curr.transportFromPrev.mode] ?? MODE_STYLES.van;

      L.polyline([prev.coordinates, curr.coordinates], {
        color: style.color,
        weight: style.weight,
        dashArray: style.dashArray,
        opacity: 0.92,
      })
        .bindTooltip(`${prev.name} → ${curr.name}: ${curr.transportFromPrev.label}`, {
          sticky: true,
          className: 'andes-tooltip',
        })
        .addTo(map);
    }

    // Draw subtle return arc from Cusco back to Santiago
    if (stops.length >= 2) {
      const first = stops[0];
      const last = stops[stops.length - 1];
      L.polyline([last.coordinates, first.coordinates], {
        color: '#38bdf8',
        weight: 1.8,
        dashArray: '4, 9',
        opacity: 0.52,
      })
        .bindTooltip('Day 24 Return Nonstop Flight: Cusco (CUZ) → Santiago (SCL)', {
          sticky: true,
          className: 'andes-tooltip',
        })
        .addTo(map);
    }

    // Add interactive markers for each stop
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
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    if (labelLayerRef.current) {
      map.removeLayer(labelLayerRef.current);
    }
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
            4x4 Altiplano
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: '#cbd5e1' }} />
            Private Van
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: '#0ea5e9' }} />
            Lake Boat
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: '#93c5fd' }} />
            Scenic Train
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
