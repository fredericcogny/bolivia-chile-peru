import { useState } from 'react';
import { Mountain, BedDouble, Utensils, Navigation, ExternalLink, MapPin, Sparkles } from 'lucide-react';
import type { TripData, TripStop } from '../data/types';
import { AltitudeChart } from './AltitudeChart';
import { HotelVisualCards } from './HotelVisualCards';
import { LocalSpotMap, type LocalPin } from './LocalSpotMap';

export type BottomTab = 'altitude' | 'stay' | 'eat' | 'transport';

interface BottomContextPanelProps {
  data: TripData;
  selectedStop: TripStop;
  activeTab: BottomTab;
  onSelectTab: (tab: BottomTab) => void;
  onSelectStop: (stopId: string) => void;
}

export function BottomContextPanel({
  data,
  selectedStop,
  activeTab,
  onSelectTab,
  onSelectStop,
}: BottomContextPanelProps) {
  const [selectedDishFilter, setSelectedDishFilter] = useState<'all' | 'Casual' | 'Comfortable' | 'Splurge'>('all');

  const isChuquicamataStopover = selectedStop.id === '02-chuquicamata-calama';
  const stayForStop =
    data.hotels.stays.find((s) => s.stopId === selectedStop.id) ??
    (isChuquicamataStopover
      ? data.hotels.stays.find((s) => s.stopId === '03-san-pedro-atacama')
      : undefined);
  const diningForStop = data.restaurants.stops.find((r) => r.stopId === selectedStop.id);

  const segmentMap: Record<string, string[]> = {
    '01-santiago': ['scl-cajon'],
    '02-chuquicamata-calama': ['cjc-chuqui-sanpedro'],
    '03-san-pedro-atacama': ['cjc-chuqui-sanpedro'],
    '04-uyuni-expedition': ['atacama-uyuni-4x4'],
    '05-la-paz': ['uyuni-lapaz', 'lapaz-teleferico'],
    '06-lake-titicaca': ['lapaz-titicaca-puno'],
    '07-sacred-valley-machu-picchu': ['puno-cusco', 'sacred-valley-mp'],
    '08-cusco': ['sacred-valley-mp'],
  };
  const matchingSegments = data.transport.segments.filter((seg) =>
    (segmentMap[selectedStop.id] ?? []).includes(seg.id),
  );

  const tabs: Array<{ id: BottomTab; label: string; icon: typeof Mountain }> = [
    { id: 'altitude', label: 'Altitude & Climate', icon: Mountain },
    { id: 'stay', label: `Where to Stay (${selectedStop.name.split('&')[0].trim()})`, icon: BedDouble },
    { id: 'eat', label: `Where to Eat (${selectedStop.name.split('&')[0].trim()})`, icon: Utensils },
    { id: 'transport', label: 'Getting Here & Operators', icon: Navigation },
  ];

  const diningSpots = diningForStop?.spots ?? [];
  const filteredDining =
    selectedDishFilter === 'all'
      ? diningSpots
      : diningSpots.filter((sp) => sp.tier.toLowerCase().includes(selectedDishFilter.toLowerCase()));

  const restaurantPins: LocalPin[] = diningSpots.map((sp, i) => ({
    id: `${selectedStop.id}-rest-${i}`,
    label: sp.name,
    sublabel: `${sp.style} · ${sp.priceRange}`,
    coordinates: sp.coordinates,
    variant: sp.tier.includes('Splurge') ? 'primary' : 'secondary',
  }));

  const restCenter: [number, number] =
    diningSpots.length > 0
      ? [
          diningSpots.reduce((acc, s) => acc + s.coordinates[0], 0) / diningSpots.length,
          diningSpots.reduce((acc, s) => acc + s.coordinates[1], 0) / diningSpots.length,
        ]
      : selectedStop.coordinates;

  return (
    <section className="bottom-context-shell" aria-label="Destination Deep Dive Tabs">
      <div className="bottom-tabs-bar" role="tablist" aria-label="Stop details below map">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`bottom-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            className={`bottom-tab-btn ${activeTab === id ? 'active' : ''}`}
            onClick={() => onSelectTab(id)}
          >
            <Icon size={15} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="bottom-tab-content">
        {/* TAB 1: ALTITUDE & CLIMATE */}
        {activeTab === 'altitude' && (
          <AltitudeChart
            stops={data.stops}
            selectedStopId={selectedStop.id}
            onSelectStop={onSelectStop}
            embedded
          />
        )}

        {/* TAB 2: WHERE TO STAY */}
        {activeTab === 'stay' && stayForStop && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="section-header-row" style={{ marginBottom: 4 }}>
              <div>
                <span className="kicker">
                  Stop {String(selectedStop.order).padStart(2, '0')} · {stayForStop.nights}{' '}
                  {stayForStop.nights === 1 ? 'Night' : 'Nights'} · {stayForStop.dates}
                </span>
                <h2>
                  {isChuquicamataStopover
                    ? 'Overnight Base After Chuquicamata: San Pedro de Atacama'
                    : `Where to Stay in ${selectedStop.name}`}
                </h2>
              </div>
              <span className="tag-inline">2 Family Rooms (1 Double + 1 Triple)</span>
            </div>

            {isChuquicamataStopover && (
              <div
                style={{
                  fontSize: '0.84rem',
                  color: '#93c5fd',
                  background: 'rgba(37, 99, 235, 0.12)',
                  border: '1px solid rgba(59, 130, 246, 0.35)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 14px',
                }}
              >
                <strong>No night in industrial Calama:</strong> After Codelco&apos;s free 1:00–5:00 PM Chuquicamata
                tour, our Spanish-speaking private van drives 1h 15m directly to San Pedro de Atacama (Night 1 of 5).
              </div>
            )}

            <HotelVisualCards
              stay={stayForStop}
              showLocalMap
              mapIdPrefix="bottom-hotel-map"
            />
          </div>
        )}

        {/* TAB 3: WHERE TO EAT */}
        {activeTab === 'eat' && diningForStop && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="section-header-row" style={{ marginBottom: 4 }}>
              <div>
                <span className="kicker">
                  Stop {String(selectedStop.order).padStart(2, '0')} · Local Cuisine & Family Picks
                </span>
                <h2>Where to Eat in {diningForStop.city}</h2>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(['all', 'Casual', 'Comfortable', 'Splurge'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    className={`vibe-chip ${selectedDishFilter === tier ? 'active' : ''}`}
                    onClick={() => setSelectedDishFilter(tier)}
                  >
                    {tier === 'all' ? 'All Spots' : tier}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="vibe-label">Must-try dishes:</span>
              {diningForStop.mustTry.map((dish) => (
                <span key={dish} className="tag-inline cobalt">
                  {dish}
                </span>
              ))}
            </div>

            <div className="visual-stay-grid with-map">
              <div className="editorial-grid-2">
                {(filteredDining.length > 0 ? filteredDining : diningSpots).map((spot, idx) => (
                  <article key={spot.name} className="visual-place-card">
                    <div className="place-card-media">
                      <img src={spot.photo} alt={spot.name} loading="lazy" />
                      <div className="place-card-media-badges">
                        <span className={`tag-inline ${spot.tier.includes('Splurge') ? 'terracotta' : 'sage'}`}>
                          #{idx + 1} · {spot.tier}
                        </span>
                        <span className="place-price-pill">{spot.priceRange}</span>
                      </div>
                    </div>

                    <div className="place-card-body">
                      <h4 className="place-card-title">{spot.name}</h4>
                      <div className="place-card-meta">
                        <span>{spot.style}</span>
                        <span>·</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={12} />
                          {spot.neighborhood}
                        </span>
                      </div>

                      <div className="place-dish-callout">
                        <strong>Signature:</strong> {spot.signatureDish}
                      </div>

                      <p className="place-card-desc">{spot.note}</p>

                      <div className="place-card-footer">
                        <span style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>Family-friendly</span>
                        <div className="place-card-actions">
                          <a
                            href={spot.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-editorial"
                            style={{ padding: '5px 9px', fontSize: '0.74rem' }}
                          >
                            <MapPin size={13} />
                            <span>Location</span>
                          </a>
                          <a
                            href={spot.bookingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-editorial primary"
                            style={{ padding: '5px 10px', fontSize: '0.74rem' }}
                          >
                            <span>Reserve / Menu</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="local-map-card">
                <div className="local-map-header">
                  <span className="kicker">Restaurant Locations · {diningForStop.city}</span>
                  <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                    Hover pins for dishes & price
                  </span>
                </div>
                <LocalSpotMap
                  mapId={`bottom-eat-map-${selectedStop.id}`}
                  center={restCenter}
                  pins={restaurantPins}
                  height={290}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: GETTING HERE & UPGRADES */}
        {activeTab === 'transport' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="section-header-row" style={{ marginBottom: 4 }}>
              <div>
                <span className="kicker">
                  Stop {String(selectedStop.order).padStart(2, '0')} · Route & Transport Options
                </span>
                <h2>Getting to {selectedStop.name}</h2>
              </div>
              <span className="tag-inline cobalt" style={{ textTransform: 'capitalize' }}>
                Mode: {selectedStop.transportFromPrev.mode} · {selectedStop.transportFromPrev.duration}
              </span>
            </div>

            <div className="editorial-grid-2">
              <article className="editorial-card" style={{ background: 'var(--bg-paper)' }}>
                <span className="tag-inline sage">Primary Planned Route</span>
                <h3 style={{ marginTop: 8 }}>{selectedStop.transportFromPrev.label}</h3>
                <div className="mono" style={{ color: 'var(--ink-secondary)', marginBottom: 8 }}>
                  Duration: {selectedStop.transportFromPrev.duration} · Approx.{' '}
                  {selectedStop.transportFromPrev.distanceKm.toLocaleString()} km
                </div>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                  {selectedStop.familyPitch.parents}
                </p>
              </article>

              {selectedStop.transportFromPrev.alternativeRoute ? (
                <article
                  className="editorial-card"
                  style={{ background: 'rgba(37, 99, 235, 0.12)', borderColor: '#3b82f6' }}
                >
                  <span className="tag-inline terracotta">
                    <Sparkles size={12} /> Highlighted Upgrade Alternative on Map
                  </span>
                  <h3 style={{ marginTop: 8 }}>{selectedStop.transportFromPrev.alternativeRoute.label}</h3>
                  <div className="mono" style={{ color: '#93c5fd', marginBottom: 8 }}>
                    {selectedStop.transportFromPrev.alternativeRoute.duration}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-primary)' }}>
                    {selectedStop.transportFromPrev.alternativeRoute.note}
                  </p>
                </article>
              ) : (
                <article className="editorial-card" style={{ background: 'var(--bg-paper)' }}>
                  <span className="tag-inline">Stop Essentials</span>
                  <h3 style={{ marginTop: 8 }}>Elevation & Climate Snapshot</h3>
                  <p style={{ margin: '0 0 8px', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                    Base elevation <strong>{selectedStop.altitudeM.toLocaleString()} m</strong> (excursion peak{' '}
                    <strong>{selectedStop.maxAltitudeM.toLocaleString()} m</strong>). July highs{' '}
                    <strong>{selectedStop.tempDayC}°C</strong>, nights <strong>{selectedStop.tempNightC}°C</strong>.
                  </p>
                  {selectedStop.extraNightsNote && (
                    <p style={{ margin: 0, fontSize: '0.82rem', color: '#93c5fd' }}>{selectedStop.extraNightsNote}</p>
                  )}
                </article>
              )}
            </div>

            {matchingSegments.length > 0 && (
              <div className="editorial-grid-2">
                {matchingSegments.map((seg) => (
                  <article key={seg.id} className="editorial-card" style={{ background: 'var(--bg-paper)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span className="kicker">Verified Companies to Check · {seg.from} → {seg.to}</span>
                      <span className="mono" style={{ fontSize: '0.78rem', color: '#93c5fd' }}>
                        ~€{seg.estCostEur.toLocaleString()}
                      </span>
                    </div>
                    {seg.languageNote && (
                      <p style={{ margin: '6px 0 10px', fontSize: '0.8rem', color: '#93c5fd' }}>
                        <strong>Language:</strong> {seg.languageNote}
                      </p>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      {(seg.operators ?? []).map((op) => (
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
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
