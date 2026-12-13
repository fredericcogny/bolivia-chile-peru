import { useEffect, useState } from 'react';
import { Plane, BedDouble, Bus, Utensils, Backpack, CheckCircle2, Clock, ExternalLink, MapPin } from 'lucide-react';
import type { TripData } from '../data/types';
import { HotelVisualCards } from '../components/HotelVisualCards';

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
              <h2 className="serif-title" style={{ fontSize: '1.5rem', margin: 0 }}>{data.flights.title}</h2>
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
                  <span className="mono" style={{ color: '#60a5fa', fontWeight: 700 }}>
                    DAY {leg.day}
                  </span>
                  <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{leg.date}</div>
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
                  <p style={{ margin: '6px 0 4px', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>{leg.notes}</p>
                  <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>Baggage: {leg.baggage}</div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div className="serif-title" style={{ fontSize: '1.35rem' }}>€{leg.totalEur.toLocaleString()}</div>
                  <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                    ~€{leg.perPersonEur}/person
                  </div>
                </div>
              </article>
            ))}
          </div>

          {data.flights.routingComparison && data.flights.routingComparison.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <span className="kicker">Return Ticket Strategy · Family of 5 Comparison</span>
                <h3 style={{ margin: '4px 0 0', fontSize: '1.22rem' }}>
                  Open-Jaw (Lima / Cusco) vs. Round-Trip via Santiago
                </h3>
              </div>

              <div className="editorial-grid-3">
                {data.flights.routingComparison.map((opt) => (
                  <article
                    key={opt.id}
                    className="editorial-card"
                    style={{
                      background: opt.id === 'open-jaw-lim' ? 'rgba(59, 130, 246, 0.1)' : 'var(--bg-paper)',
                      borderColor: opt.id === 'open-jaw-lim' ? '#3b82f6' : 'var(--border-hairline)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span className={`tag-inline ${opt.id === 'open-jaw-lim' ? 'terracotta' : 'sage'}`}>
                        {opt.badge}
                      </span>
                    </div>
                    <h4 style={{ margin: '2px 0 0', fontSize: '0.94rem', lineHeight: 1.35 }}>{opt.title}</h4>
                    <div>
                      <div className="serif-title" style={{ fontSize: '1.35rem', color: '#93c5fd' }}>
                        {opt.flightTotalRangeEur}
                      </div>
                      <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                        {opt.perPersonRangeEur} · {opt.deltaVsBaseline}
                      </div>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--ink-primary)' }}>
                      <strong style={{ color: '#60a5fa' }}>Pros:</strong> {opt.pros}
                    </p>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                      <strong>Trade-off:</strong> {opt.cons}
                    </p>
                    <div
                      style={{
                        marginTop: 'auto',
                        paddingTop: 8,
                        borderTop: '1px dashed var(--border-hairline)',
                        fontSize: '0.75rem',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      {opt.bufferNightNote}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="editorial-card" style={{ background: 'var(--bg-paper)' }}>
            <span className="kicker">How Airline Open-Jaw Fares Work</span>
            <h3>{data.flights.alternativeOption.title}</h3>
            <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>{data.flights.alternativeOption.summary}</p>
          </div>

          <div className="editorial-card prose-editorial" dangerouslySetInnerHTML={{ __html: data.flights.bodyHtml }} />
        </section>
      )}

      {/* HOTELS */}
      {subTab === 'hotels' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
            <div>
              <h2 className="serif-title" style={{ fontSize: '1.5rem', margin: 0 }}>{data.hotels.title}</h2>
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

          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {data.hotels.stays.map((stay) => (
              <article key={stay.stopId} className="editorial-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                  <div>
                    <span className="kicker">
                      {stay.nights} {stay.nights === 1 ? 'Night' : 'Nights'} · {stay.dates} · 2 Family Rooms
                    </span>
                    <h3 style={{ margin: '4px 0 0' }}>{stay.location}</h3>
                  </div>
                </div>

                <HotelVisualCards
                  stay={stay}
                  highlightTier={hotelTierHighlight}
                  showLocalMap
                  mapIdPrefix="logistics-hotel-map"
                />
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
            <h2 className="serif-title" style={{ fontSize: '1.5rem', margin: 0 }}>{data.transport.title}</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>{data.transport.subtitle}</p>
          </div>

          <div className="editorial-grid-2">
            {data.transport.segments.map((seg) => (
              <article
                key={seg.id}
                className="editorial-card"
                style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="tag-inline cobalt">{seg.modeLabel}</span>
                  <span className="mono" style={{ fontWeight: 600 }}>~€{seg.estCostEur.toLocaleString()}</span>
                </div>
                <h3 style={{ margin: 0 }}>
                  {seg.from} → {seg.to}
                </h3>
                <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  Duration: {seg.duration}
                </div>
                {seg.languageNote && (
                  <div
                    style={{
                      fontSize: '0.79rem',
                      color: '#93c5fd',
                      background: 'rgba(37, 99, 235, 0.12)',
                      border: '1px solid rgba(59, 130, 246, 0.35)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '7px 10px',
                    }}
                  >
                    <strong>Language / Driver:</strong> {seg.languageNote}
                  </div>
                )}
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>{seg.highlights}</p>

                {seg.operators && seg.operators.length > 0 && (
                  <div
                    style={{
                      marginTop: 'auto',
                      paddingTop: 10,
                      borderTop: '1px solid var(--border-hairline)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 7,
                    }}
                  >
                    <span className="kicker" style={{ fontSize: '0.67rem' }}>
                      Verified Companies & Booking Links
                    </span>
                    {seg.operators.map((op) => (
                      <a
                        key={op.url}
                        href={op.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: 10,
                          padding: '8px 10px',
                          background: 'var(--bg-canvas)',
                          border: '1px solid var(--border-hairline)',
                          borderRadius: 'var(--radius-sm)',
                          textDecoration: 'none',
                          color: 'inherit',
                        }}
                      >
                        <span>
                          <strong style={{ display: 'block', fontSize: '0.82rem', color: '#93c5fd' }}>
                            {op.name}
                          </strong>
                          <small style={{ display: 'block', fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                            {op.note}
                          </small>
                        </span>
                        <ExternalLink size={14} color="#60a5fa" style={{ flexShrink: 0, marginTop: 2 }} />
                      </a>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="editorial-card prose-editorial" dangerouslySetInnerHTML={{ __html: data.transport.bodyHtml }} />
        </section>
      )}

      {/* RESTAURANTS */}
      {subTab === 'restaurants' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div>
            <h2 className="serif-title" style={{ fontSize: '1.5rem', margin: 0 }}>{data.restaurants.title}</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>{data.restaurants.subtitle}</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {data.restaurants.stops.map((cityBlock) => (
              <article key={cityBlock.stopId} className="editorial-card">
                <span className="kicker">Culinary Guide</span>
                <h3 style={{ marginBottom: 8 }}>{cityBlock.city}</h3>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '0 0 16px' }}>
                  {cityBlock.mustTry.map((dish) => (
                    <span key={dish} className="tag-inline cobalt">
                      {dish}
                    </span>
                  ))}
                </div>

                <div className="editorial-grid-3">
                  {cityBlock.spots.map((spot) => (
                    <div key={spot.name} className="visual-place-card">
                      <div className="place-card-media">
                        <img src={spot.photo} alt={spot.name} loading="lazy" />
                        <div className="place-card-media-badges">
                          <span className={`tag-inline ${spot.tier.includes('Splurge') ? 'terracotta' : 'sage'}`}>
                            {spot.tier}
                          </span>
                          <span className="place-price-pill">{spot.priceRange}</span>
                        </div>
                      </div>
                      <div className="place-card-body">
                        <h4 className="place-card-title">{spot.name}</h4>
                        <div className="place-card-meta">
                          <span>{spot.style}</span>
                        </div>
                        <div className="place-dish-callout">
                          <strong>Signature:</strong> {spot.signatureDish}
                        </div>
                        <p className="place-card-desc">{spot.note}</p>
                        <div className="place-card-footer">
                          <span style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>{spot.neighborhood.split('·')[0].trim()}</span>
                          <div className="place-card-actions">
                            <a
                              href={spot.mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-editorial"
                              style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                            >
                              <MapPin size={12} />
                              <span>Map</span>
                            </a>
                            <a
                              href={spot.bookingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-editorial primary"
                              style={{ padding: '4px 9px', fontSize: '0.72rem' }}
                            >
                              <span>Book</span>
                              <ExternalLink size={11} />
                            </a>
                          </div>
                        </div>
                      </div>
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
