import { useState } from 'react';
import { BedDouble } from 'lucide-react';
import type { TripData } from '../data/types';
import { HotelVisualCards } from '../components/HotelVisualCards';

interface HotelsPageProps {
  data: TripData;
}

export function HotelsPage({ data }: HotelsPageProps) {
  const [selectedStopId, setSelectedStopId] = useState<string>('all');
  const [tierHighlight, setTierHighlight] = useState<'both' | 'comfortable' | 'luxury'>('both');

  const totalComf = data.hotels.stays.reduce((sum, s) => sum + s.comfortable.totalEur, 0);
  const totalLux = data.hotels.stays.reduce((sum, s) => sum + s.luxury.totalEur, 0);

  const visibleStays =
    selectedStopId === 'all'
      ? data.hotels.stays
      : data.hotels.stays.filter((s) => s.stopId === selectedStopId);

  return (
    <main className="editorial-page">
      <div className="page-hero">
        <div>
          <span className="kicker">
            <BedDouble size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
            Visual Family Hotel Picker · {data.hotels.totalGroundNights} Ground Nights · 2 Rooms / Night
          </span>
          <h1>{data.hotels.title}</h1>
          <p>
            Compare every stay visually — photos, local neighborhood maps, 2-room family totals, and direct booking
            links so everyone can pick favorites together.
          </p>
        </div>

        <div className="tier-segmented" role="group" aria-label="Hotel tier focus">
          <button
            id="hotels-tier-both"
            type="button"
            className={tierHighlight === 'both' ? 'active' : ''}
            onClick={() => setTierHighlight('both')}
          >
            Compare Both
          </button>
          <button
            id="hotels-tier-comfortable"
            type="button"
            className={tierHighlight === 'comfortable' ? 'active' : ''}
            onClick={() => setTierHighlight('comfortable')}
          >
            Comfortable (€{totalComf.toLocaleString()})
          </button>
          <button
            id="hotels-tier-luxury"
            type="button"
            className={tierHighlight === 'luxury' ? 'active' : ''}
            onClick={() => setTierHighlight('luxury')}
          >
            Luxury (€{totalLux.toLocaleString()})
          </button>
        </div>
      </div>

      {/* Stop Filter Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 24 }}>
        <button
          id="hotels-filter-all"
          type="button"
          className={`vibe-chip ${selectedStopId === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedStopId('all')}
        >
          All {data.hotels.stays.length} Overnight Hubs
        </button>
        {data.stops
          .filter((stop) => data.hotels.stays.some((s) => s.stopId === stop.id))
          .map((stop) => (
            <button
              key={stop.id}
              id={`hotels-filter-${stop.id}`}
              type="button"
              className={`vibe-chip ${selectedStopId === stop.id ? 'active' : ''}`}
              onClick={() => setSelectedStopId(stop.id)}
            >
              {String(stop.order).padStart(2, '0')} · {stop.name.split('&')[0].trim()}
            </button>
          ))}
      </div>

      {/* Visual Hotel Cards + Local Map per Stop */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        {visibleStays.map((stay) => {
          const stopObj = data.stops.find((s) => s.id === stay.stopId);
          return (
            <section key={stay.stopId} className="editorial-card" style={{ padding: '22px 24px' }}>
              <div className="section-header-row" style={{ marginBottom: 16 }}>
                <div>
                  <span className="kicker">
                    {stopObj ? `Stop ${String(stopObj.order).padStart(2, '0')} · ${stopObj.country} · ` : ''}
                    {stay.nights} {stay.nights === 1 ? 'Night' : 'Nights'} · {stay.dates}
                  </span>
                  <h2 style={{ margin: '4px 0 0' }}>{stay.location}</h2>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="tag-inline sage">Comfortable: €{stay.comfortable.totalEur.toLocaleString()}</span>
                  <span className="tag-inline terracotta">Luxury: €{stay.luxury.totalEur.toLocaleString()}</span>
                </div>
              </div>

              <HotelVisualCards
                stay={stay}
                highlightTier={tierHighlight}
                showLocalMap
                mapIdPrefix="hotels-page-map"
              />
            </section>
          );
        })}
      </div>

      <div
        className="editorial-card prose-editorial"
        style={{ marginTop: 28 }}
        dangerouslySetInnerHTML={{ __html: data.hotels.bodyHtml }}
      />
    </main>
  );
}
