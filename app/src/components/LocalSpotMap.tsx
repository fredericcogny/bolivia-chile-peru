import { useEffect, useRef } from 'react';
import L from 'leaflet';

export interface LocalPin {
  id: string;
  label: string;
  sublabel: string;
  coordinates: [number, number];
  variant?: 'primary' | 'secondary';
}

interface LocalSpotMapProps {
  mapId: string;
  center: [number, number];
  pins: LocalPin[];
  height?: number;
}

const DARK_BASE =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const DARK_LABELS =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

export function LocalSpotMap({ mapId, center, pins, height = 250 }: LocalSpotMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, {
      center,
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer(DARK_BASE, { maxZoom: 17, attribution: '&copy; Esri' }).addTo(map);
    L.tileLayer(DARK_LABELS, { maxZoom: 17, opacity: 0.9 }).addTo(map);

    const coords: Array<[number, number]> = [];
    pins.forEach((pin, idx) => {
      coords.push(pin.coordinates);
      const isSecondary = pin.variant === 'secondary';
      const marker = L.marker(pin.coordinates, {
        icon: L.divIcon({
          className: 'andes-marker-wrapper',
          html: `<div class="local-spot-pin ${isSecondary ? 'secondary' : ''}">${idx + 1}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        }),
      }).addTo(map);

      marker.bindTooltip(`<strong>${idx + 1}. ${pin.label}</strong><br/>${pin.sublabel}`, {
        direction: 'top',
        offset: [0, -12],
        className: 'andes-tooltip',
      });
    });

    if (coords.length > 1) {
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 13 });
    } else if (coords.length === 1) {
      map.setView(coords[0], 13);
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [mapId, center[0], center[1], pins.map((p) => p.id).join(',')]);

  return (
    <div
      ref={containerRef}
      id={mapId}
      className="local-spot-map"
      style={{ height }}
      aria-label="Local neighborhood map"
    />
  );
}
