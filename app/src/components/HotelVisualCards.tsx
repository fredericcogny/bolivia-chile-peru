import { ExternalLink, MapPin, Star } from 'lucide-react';
import type { HotelStay, HotelTierOption } from '../data/types';
import { LocalSpotMap, type LocalPin } from './LocalSpotMap';

interface HotelVisualCardsProps {
  stay: HotelStay;
  highlightTier?: 'both' | 'comfortable' | 'luxury';
  showLocalMap?: boolean;
  mapIdPrefix?: string;
}

function HotelOptionCard({
  tierLabel,
  option,
  nights,
  isHighlighted,
  badgeClass,
  pinNumber,
}: {
  tierLabel: string;
  option: HotelTierOption;
  nights: number;
  isHighlighted: boolean;
  badgeClass: string;
  pinNumber: number;
}) {
  return (
    <article className={`visual-place-card ${isHighlighted ? 'highlighted' : ''}`}>
      <div className="place-card-media">
        <img src={option.photo} alt={option.name} loading="lazy" />
        <div className="place-card-media-badges">
          <span className={`tag-inline ${badgeClass}`}>
            #{pinNumber} · {tierLabel}
          </span>
          <span className="place-price-pill">
            €{option.nightlyPerRoomEur}/rm/nt
          </span>
        </div>
      </div>

      <div className="place-card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <h4 className="place-card-title">{option.name}</h4>
          <span className="mono" style={{ color: '#93c5fd', fontWeight: 600, whiteSpace: 'nowrap' }}>
            €{option.totalEur.toLocaleString()}
          </span>
        </div>

        <div className="place-card-meta">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Star size={12} color="#60a5fa" />
            {option.stars}
          </span>
          <span>·</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <MapPin size={12} color="#94a3b8" />
            {option.neighborhood}
          </span>
        </div>

        <p className="place-card-desc">{option.highlight}</p>

        {option.amenities && option.amenities.length > 0 && (
          <div className="place-amenity-list">
            {option.amenities.map((a) => (
              <span key={a} className="place-amenity-tag">
                {a}
              </span>
            ))}
          </div>
        )}

        <div className="place-card-footer">
          <span className="mono" style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
            {nights} {nights === 1 ? 'night' : 'nights'} × 2 rooms
          </span>
          <div className="place-card-actions">
            <a
              href={option.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-editorial"
              style={{ padding: '5px 9px', fontSize: '0.74rem' }}
            >
              <MapPin size={13} />
              <span>Map</span>
            </a>
            <a
              href={option.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-editorial primary"
              style={{ padding: '5px 10px', fontSize: '0.74rem' }}
            >
              <span>Book / Rates</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

export function HotelVisualCards({
  stay,
  highlightTier = 'both',
  showLocalMap = true,
  mapIdPrefix = 'hotel-map',
}: HotelVisualCardsProps) {
  const pins: LocalPin[] = [
    {
      id: `${stay.stopId}-comf`,
      label: stay.comfortable.name,
      sublabel: `Comfortable · €${stay.comfortable.nightlyPerRoomEur}/rm/nt · ${stay.comfortable.neighborhood}`,
      coordinates: stay.comfortable.coordinates,
      variant: 'primary',
    },
    {
      id: `${stay.stopId}-lux`,
      label: stay.luxury.name,
      sublabel: `Boutique / Luxury · €${stay.luxury.nightlyPerRoomEur}/rm/nt · ${stay.luxury.neighborhood}`,
      coordinates: stay.luxury.coordinates,
      variant: 'secondary',
    },
  ];

  const center: [number, number] = [
    (stay.comfortable.coordinates[0] + stay.luxury.coordinates[0]) / 2,
    (stay.comfortable.coordinates[1] + stay.luxury.coordinates[1]) / 2,
  ];

  return (
    <div className={`visual-stay-grid ${showLocalMap ? 'with-map' : ''}`}>
      <div className="editorial-grid-2">
        <HotelOptionCard
          tierLabel="Comfortable"
          option={stay.comfortable}
          nights={stay.nights}
          isHighlighted={highlightTier === 'comfortable'}
          badgeClass="sage"
          pinNumber={1}
        />
        <HotelOptionCard
          tierLabel="Boutique / Luxury"
          option={stay.luxury}
          nights={stay.nights}
          isHighlighted={highlightTier === 'luxury'}
          badgeClass="terracotta"
          pinNumber={2}
        />
      </div>

      {showLocalMap && (
        <div className="local-map-card">
          <div className="local-map-header">
            <span className="kicker">Local Map · {stay.location}</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
              Pin #1 Comfortable · Pin #2 Luxury
            </span>
          </div>
          <LocalSpotMap mapId={`${mapIdPrefix}-${stay.stopId}`} center={center} pins={pins} height={290} />
        </div>
      )}
    </div>
  );
}
