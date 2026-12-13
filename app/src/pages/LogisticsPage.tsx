import { useEffect, useState } from 'react';
import { Plane, BedDouble, Bus, Utensils, Backpack, CheckCircle2, Clock } from 'lucide-react';
import type { TripData } from '../data/types';

export type LogisticsSubTab = 'flights' | 'hotels' | 'transport' | 'restaurants' | 'packing';

interface LogisticsPageProps {
  data: TripData;
  initialSubTab?: LogisticsSubTab;
}

const PACKING_STORAGE_KEY = 'andes-2027-packing-v1';

export function LogisticsPage({ data, initialSubTab = 'flights' }: LogisticsPageProps) {
  const [subTab, setSubTab] = useState<LogisticsSubTab>(initialSubTab);
  const [hotelTierHighlight, setHotelTierHighlight] = useState<'both' | 'comfortable' | 'luxury'>('both');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(PACKING_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    try {
      localStorage.setItem(PACKING_STORAGE_KEY, JSON.stringify(checkedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedItems]);

  const togglePackingItem = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const tabs: Array<{ id: LogisticsSubTab; label: string; icon: typeof Plane }> = [
    { id: 'flights', label: 'Flights', icon: Plane },
    { id: 'hotels', label: 'Hotels & Stays', icon: BedDouble },
    { id: 'transport', label: 'Local Transport', icon: Bus },
    { id: 'restaurants', label: 'Restaurants & Food', icon: Utensils },
    { id: 'packing', label: 'Packing & Countdown', icon: Backpack },
  ];

  const totalFlightsEur = data.flights.legs.reduce((sum, l) => sum + l.totalEur, 0);
  const totalHotelsComf = data.hotels.stays.reduce((sum, s) => sum + s.comfortable.totalEur, 0);
  const totalHotelsLux = data.hotels.stays.reduce((sum, s) => sum + s.luxury.totalEur, 0);

  return (
    <main className="editorial-page">
      <div className="page-hero">
        <div>
          <span className="kicker">Expedition Logistics · Family of 5</span>
          <h1>Moving Smoothly Across Three Countries</h1>
          <p>
            Every flight leg, winter-ready family hotel (2 rooms/night), private transfer, restaurant pick, and booking
            milestone — read live from <code>trip/logistics/*.md</code>.
          </p>
        </div>
      </div>

      <div className="sub-tab-bar" role="tablist" aria-label="Logistics sections">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`logistics-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={subTab === id}
            className={`sub-tab-btn ${subTab === id ? 'active' : ''}`}
            onClick={() => setSubTab(id)}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* FLIGHTS */}
      {subTab === 'flights' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'baseline' }}>
            <div>
              <h2 className="serif-title" style={{ fontSize: '1.8rem', margin: 0 }}>{data.flights.title}</h2>
              <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>{data.flights.subtitle}</p>
            </div>
            <div className="tag-inline terracotta">
              All 5 Legs (incl. BoA Uyuni Flight): ~€{totalFlightsEur.toLocaleString()} total
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {data.flights.legs.map((leg) => (
              <article key={leg.id} className="flight-leg-card">
                <div>
                  <span className="mono" style={{ color: 'var(--accent-terracotta)', fontWeight: 700 }}>
                    DAY {leg.day}
                  </span>
                  <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{leg.date}</div>
                  <span
                    className={`tag-inline ${leg.status.includes('Upgrade') ? 'ochre' : 'sage'}`}
                    style={{ marginTop: 6 }}
                  >
                    {leg.status}
                  </span>
                </div>

                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 10 }}>
                    <span className="flight-route-code">{leg.route}</span>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{leg.airline}</span>
                    <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>· {leg.duration}</span>
                  </div>
                  <p style={{ margin: '6px 0 4px', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{leg.notes}</p>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>Baggage: {leg.baggage}</div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div className="serif-title" style={{ fontSize: '1.65rem' }}>€{leg.totalEur.toLocaleString()}</div>
                  <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                    ~€{leg.perPersonEur}/person
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="editorial-card" style={{ background: 'var(--bg-paper)' }}>
            <span className="kicker">Smart Alternative to Check</span>
            <h3>{data.flights.alternativeOption.title}</h3>
            <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>{data.flights.alternativeOption.summary}</p>
          </div>

          <div className="editorial-card prose-editorial" dangerouslySetInnerHTML={{ __html: data.flights.bodyHtml }} />
        </section>
      )}

      {/* HOTELS */}
      {subTab === 'hotels' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
            <div>
              <h2 className="serif-title" style={{ fontSize: '1.8rem', margin: 0 }}>{data.hotels.title}</h2>
              <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>{data.hotels.subtitle}</p>
            </div>
            <div className="tier-segmented" role="group" aria-label="Hotel tier display">
              <button
                type="button"
                className={hotelTierHighlight === 'both' ? 'active' : ''}
                onClick={() => setHotelTierHighlight('both')}
              >
                Compare Both
              </button>
              <button
                type="button"
                className={hotelTierHighlight === 'comfortable' ? 'active' : ''}
                onClick={() => setHotelTierHighlight('comfortable')}
              >
                Comfortable (€{totalHotelsComf.toLocaleString()})
              </button>
              <button
                type="button"
                className={hotelTierHighlight === 'luxury' ? 'active' : ''}
                onClick={() => setHotelTierHighlight('luxury')}
              >
                Luxury (€{totalHotelsLux.toLocaleString()})
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {data.hotels.stays.map((stay) => (
              <article key={stay.stopId} className="editorial-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <span className="kicker">
                      {stay.nights} {stay.nights === 1 ? 'Night' : 'Nights'} · {stay.dates} · 2 Family Rooms
                    </span>
                    <h3>{stay.location}</h3>
                  </div>
                </div>

                <div className="hotel-compare-grid">
                  <div className={`hotel-tier-box ${hotelTierHighlight === 'comfortable' ? 'highlighted' : ''}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                      <span className="tag-inline sage">Comfortable · {stay.comfortable.stars}</span>
                      <strong className="mono">€{stay.comfortable.totalEur.toLocaleString()}</strong>
                    </div>
                    <h4 style={{ margin: '8px 0 4px', fontSize: '0.98rem' }}>{stay.comfortable.name}</h4>
                    <p style={{ margin: '0 0 6px', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                      {stay.comfortable.highlight}
                    </p>
                    <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                      ~€{stay.comfortable.nightlyPerRoomEur}/room/night
                    </div>
                  </div>

                  <div className={`hotel-tier-box ${hotelTierHighlight === 'luxury' ? 'highlighted' : ''}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                      <span className="tag-inline ochre">Boutique / Luxury · {stay.luxury.stars}</span>
                      <strong className="mono">€{stay.luxury.totalEur.toLocaleString()}</strong>
                    </div>
                    <h4 style={{ margin: '8px 0 4px', fontSize: '0.98rem' }}>{stay.luxury.name}</h4>
                    <p style={{ margin: '0 0 6px', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                      {stay.luxury.highlight}
                    </p>
                    <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                      ~€{stay.luxury.nightlyPerRoomEur}/room/night
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="editorial-card prose-editorial" dangerouslySetInnerHTML={{ __html: data.hotels.bodyHtml }} />
        </section>
      )}

      {/* LOCAL TRANSPORT */}
      {subTab === 'transport' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <h2 className="serif-title" style={{ fontSize: '1.8rem', margin: 0 }}>{data.transport.title}</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>{data.transport.subtitle}</p>
          </div>

          <div className="editorial-grid-2">
            {data.transport.segments.map((seg) => (
              <article key={seg.id} className="editorial-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="tag-inline cobalt">{seg.modeLabel}</span>
                  <span className="mono" style={{ fontWeight: 600 }}>~€{seg.estCostEur.toLocaleString()}</span>
                </div>
                <h3>
                  {seg.from} → {seg.to}
                </h3>
                <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginBottom: 8 }}>
                  Duration: {seg.duration}
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{seg.highlights}</p>
              </article>
            ))}
          </div>

          <div className="editorial-card prose-editorial" dangerouslySetInnerHTML={{ __html: data.transport.bodyHtml }} />
        </section>
      )}

      {/* RESTAURANTS */}
      {subTab === 'restaurants' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <h2 className="serif-title" style={{ fontSize: '1.8rem', margin: 0 }}>{data.restaurants.title}</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>{data.restaurants.subtitle}</p>
          </div>

          <div className="editorial-grid-2">
            {data.restaurants.stops.map((cityBlock) => (
              <article key={cityBlock.stopId} className="editorial-card">
                <span className="kicker">Culinary Guide</span>
                <h3>{cityBlock.city}</h3>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '8px 0 14px' }}>
                  {cityBlock.mustTry.map((dish) => (
                    <span key={dish} className="tag-inline">
                      {dish}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {cityBlock.spots.map((spot) => (
                    <div
                      key={spot.name}
                      style={{
                        padding: '10px 12px',
                        background: 'var(--bg-canvas)',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: '0.92rem' }}>{spot.name}</strong>
                        <span
                          className={`tag-inline ${
                            spot.tier.includes('Splurge')
                              ? 'terracotta'
                              : spot.tier.includes('Casual')
                                ? 'sage'
                                : 'cobalt'
                          }`}
                        >
                          {spot.tier}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 2 }}>{spot.style}</div>
                      <p style={{ margin: '5px 0 0', fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>
                        {spot.note}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className="editorial-card prose-editorial" dangerouslySetInnerHTML={{ __html: data.restaurants.bodyHtml }} />
        </section>
      )}

      {/* PACKING & COUNTDOWN */}
      {subTab === 'packing' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div>
            <h2 className="serif-title" style={{ fontSize: '1.8rem', margin: 0 }}>{data.packing.title}</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>{data.packing.subtitle}</p>
          </div>

          <div className="editorial-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Clock size={18} color="var(--accent-terracotta)" />
              <h3 style={{ margin: 0 }}>Booking Countdown Timeline</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {data.packing.countdown.map((item) => (
                <div
                  key={item.title}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '210px 1fr',
                    gap: 14,
                    padding: '12px 14px',
                    background: 'var(--bg-canvas)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div>
                    <div className="mono" style={{ fontSize: '0.78rem', fontWeight: 600 }}>{item.timeframe}</div>
                    <span
                      className={`tag-inline ${
                        item.priority === 'Critical' ? 'terracotta' : item.priority === 'High' ? 'ochre' : 'sage'
                      }`}
                      style={{ marginTop: 6 }}
                    >
                      {item.priority}
                    </span>
                  </div>
                  <div>
                    <strong style={{ fontSize: '0.94rem' }}>{item.title}</strong>
                    <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="editorial-grid-2">
            {data.packing.packingGroups.map((grp) => {
              const doneCount = grp.items.filter((_, idx) => checkedItems[`${grp.id}-${idx}`]).length;
              return (
                <article key={grp.id} className="editorial-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <h3 style={{ margin: 0 }}>{grp.title}</h3>
                    <span className="tag-inline sage">
                      <CheckCircle2 size={12} /> {doneCount}/{grp.items.length}
                    </span>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    {grp.items.map((text, idx) => {
                      const key = `${grp.id}-${idx}`;
                      const checked = Boolean(checkedItems[key]);
                      return (
                        <label key={key} className={`packing-checklist-item ${checked ? 'checked' : ''}`}>
                          <input type="checkbox" checked={checked} onChange={() => togglePackingItem(key)} />
                          <span>{text}</span>
                        </label>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="editorial-card prose-editorial" dangerouslySetInnerHTML={{ __html: data.packing.bodyHtml }} />
        </section>
      )}
    </main>
  );
}
