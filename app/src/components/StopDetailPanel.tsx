import { useEffect, useState } from 'react';
import {
  Maximize2,
  Mountain,
  Thermometer,
  Navigation,
  Heart,
  BookOpen,
  Utensils,
  X,
} from 'lucide-react';
import type { PhotoCategory, TripPhoto, TripStop } from '../data/types';

interface StopDetailPanelProps {
  stop: TripStop;
  selectedDay: number | null;
  votes: Record<string, boolean>;
  onToggleVote: (choiceId: string) => void;
  onOpenCulture: (stopId: string) => void;
  onOpenLogistics: (subTab: 'hotels' | 'restaurants') => void;
}

export function StopDetailPanel({
  stop,
  selectedDay,
  votes,
  onToggleVote,
  onOpenCulture,
  onOpenLogistics,
}: StopDetailPanelProps) {
  const [photoFilter, setPhotoFilter] = useState<'all' | PhotoCategory>('all');
  const [photoIdx, setPhotoIdx] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<TripPhoto | null>(null);

  useEffect(() => {
    setPhotoFilter('all');
    setPhotoIdx(0);
  }, [stop.id]);

  const filteredPhotos =
    photoFilter === 'all' ? stop.photos : stop.photos.filter((p) => p.category === photoFilter);
  const safePhotos = filteredPhotos.length > 0 ? filteredPhotos : stop.photos;
  const activePhoto = safePhotos[photoIdx] ?? safePhotos[0];

  const availableCategories = Array.from(new Set(stop.photos.map((p) => p.category)));

  return (
    <>
      <aside className="atlas-panel detail-panel" aria-label={`Visual Guide for ${stop.name}`}>
        <div className="detail-scroll">
          {/* Curated Photography Stage */}
          {activePhoto && (
            <div className="photo-stage">
              <img src={activePhoto.url} alt={activePhoto.caption} loading="eager" />
              <button
                type="button"
                className="photo-expand-btn"
                onClick={() => setLightboxPhoto(activePhoto)}
                aria-label="Expand photograph"
              >
                <Maximize2 size={13} />
                <span>View Full</span>
              </button>
              <div className="photo-stage-overlay">
                <p className="photo-caption">{activePhoto.caption}</p>
                <span className="photo-credit">{activePhoto.credit}</span>
              </div>
            </div>
          )}

          {/* Photo Category Filter */}
          <div className="photo-category-bar">
            <div className="photo-cat-tabs" role="tablist" aria-label="Photo categories">
              <button
                type="button"
                className={`photo-cat-btn ${photoFilter === 'all' ? 'active' : ''}`}
                onClick={() => {
                  setPhotoFilter('all');
                  setPhotoIdx(0);
                }}
              >
                All ({stop.photos.length})
              </button>
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`photo-cat-btn ${photoFilter === cat ? 'active' : ''}`}
                  onClick={() => {
                    setPhotoFilter(cat);
                    setPhotoIdx(0);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
              {photoIdx + 1}/{safePhotos.length}
            </span>
          </div>

          {/* Photo Thumbnails */}
          {safePhotos.length > 1 && (
            <div className="photo-thumbs">
              {safePhotos.map((p, idx) => (
                <button
                  key={p.url}
                  type="button"
                  className={`photo-thumb-btn ${idx === photoIdx ? 'active' : ''}`}
                  onClick={() => setPhotoIdx(idx)}
                  aria-label={`View photo ${idx + 1}: ${p.caption}`}
                >
                  <img src={p.url} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}

          {/* Editorial Details */}
          <div className="detail-body">
            <div className="detail-heading">
              <span className="kicker">
                Stop {String(stop.order).padStart(2, '0')} · {stop.country} · Days {stop.dayStart}–{stop.dayEnd}
              </span>
              <h2>{stop.name}</h2>
              <p className="detail-tagline">{stop.tagline}</p>
            </div>

            <div className="vitals-grid">
              <div className="vital-item">
                <span className="vital-label">
                  <Mountain size={11} style={{ verticalAlign: -1, marginRight: 3 }} />
                  Elevation
                </span>
                <span className="vital-val">
                  {stop.altitudeM.toLocaleString()} m
                  {stop.maxAltitudeM > stop.altitudeM + 400 && (
                    <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>
                      {' '}
                      (↑{stop.maxAltitudeM.toLocaleString()})
                    </span>
                  )}
                </span>
              </div>
              <div className="vital-item">
                <span className="vital-label">
                  <Thermometer size={11} style={{ verticalAlign: -1, marginRight: 3 }} />
                  July Temp
                </span>
                <span className="vital-val">
                  {stop.tempDayC}° / {stop.tempNightC}°C
                </span>
              </div>
              <div className="vital-item">
                <span className="vital-label">
                  <Navigation size={11} style={{ verticalAlign: -1, marginRight: 3 }} />
                  Arrival
                </span>
                <span className="vital-val" style={{ textTransform: 'capitalize' }}>
                  {stop.transportFromPrev.mode}
                </span>
              </div>
            </div>

            {/* Family Pitch Callouts */}
            <div className="pitch-duo">
              <div className="pitch-note">
                <strong>For Our 3 Daughters (Ages 13, 15, 17)</strong>
                {stop.familyPitch.teens}
              </div>
              <div className="pitch-note parents">
                <strong>Comfort & Logistics Note</strong>
                {stop.familyPitch.parents}
              </div>
            </div>

            {/* Day-by-Day Schedule */}
            <div className="detail-days-list">
              {stop.days.map((d) => {
                const isFocusedDay = selectedDay === d.day;
                return (
                  <article
                    key={d.day}
                    className="day-entry"
                    style={
                      isFocusedDay
                        ? {
                            background: 'var(--accent-terracotta-soft)',
                            padding: '12px',
                            borderRadius: 'var(--radius-sm)',
                            borderTop: 'none',
                          }
                        : undefined
                    }
                  >
                    <div className="day-entry-header">
                      <span className="day-badge">
                        DAY {d.day} · {d.weekday.toUpperCase()} {d.date.slice(5)}
                      </span>
                      <span style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>{d.overnight}</span>
                    </div>
                    <h4>{d.title}</h4>
                    <p>{d.summary}</p>
                    <ul className="day-highlights">
                      {d.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>

                    {d.optionalChoices && d.optionalChoices.length > 0 && (
                      <div className="choice-vote-box">
                        <span className="choice-vote-title">Family Wishlist — Star Your Pick</span>
                        {d.optionalChoices.map((choice) => {
                          const isVoted = Boolean(votes[choice.id]);
                          return (
                            <button
                              key={choice.id}
                              id={`vote-${choice.id}`}
                              type="button"
                              className={`choice-vote-btn ${isVoted ? 'voted' : ''}`}
                              onClick={() => onToggleVote(choice.id)}
                            >
                              <span>
                                <strong>{choice.label}</strong>
                                <small>{choice.note}</small>
                              </span>
                              <Heart
                                size={16}
                                style={{ flexShrink: 0, marginTop: 2 }}
                                color={isVoted ? 'var(--accent-terracotta)' : 'var(--ink-muted)'}
                                fill={isVoted ? 'var(--accent-terracotta)' : 'none'}
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            <div className="detail-footer-actions">
              <button
                id="detail-open-culture-btn"
                type="button"
                className="btn-editorial"
                onClick={() => onOpenCulture(stop.id)}
              >
                <BookOpen size={14} />
                <span>Culture & History</span>
              </button>
              <button
                id="detail-open-food-btn"
                type="button"
                className="btn-editorial"
                onClick={() => onOpenLogistics('restaurants')}
              >
                <Utensils size={14} />
                <span>Food & Dining</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {lightboxPhoto && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setLightboxPhoto(null)}>
          <div className="lightbox-sheet" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxPhoto.url} alt={lightboxPhoto.caption} />
            <div className="lightbox-caption-bar">
              <div>
                <div style={{ fontSize: '0.92rem', fontWeight: 500 }}>{lightboxPhoto.caption}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.68)' }}>{lightboxPhoto.credit}</div>
              </div>
              <button
                type="button"
                className="btn-editorial"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close fullscreen image"
              >
                <X size={15} />
                <span>Close</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
