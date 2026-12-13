import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Maximize2,
  Mountain,
  Thermometer,
  Navigation,
  Heart,
  BookOpen,
  Utensils,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import type { PhotoCategory, TripPhoto, TripStop } from '../data/types';

interface StopDetailPanelProps {
  stop: TripStop;
  allStops?: TripStop[];
  selectedDay: number | null;
  votes: Record<string, boolean>;
  onToggleVote: (choiceId: string) => void;
  onOpenCulture: (stopId: string) => void;
  onOpenLogistics: (subTab: 'hotels' | 'restaurants') => void;
}

interface CarouselSlide {
  photo: TripPhoto;
  stop: TripStop;
  explanation: string;
}

function buildPhotoExplanation(stop: TripStop, photo: TripPhoto): string {
  if (photo.footnote) return photo.footnote;

  if (photo.category === 'food') {
    const firstDish = stop.culture.typicalFoods[0];
    if (firstDish) {
      return `${firstDish.description} Family take: ${firstDish.kidAppeal}`;
    }
  }
  if (photo.category === 'activity') {
    return `${stop.familyPitch.teens}`;
  }
  return `${stop.tagline}. Base elevation ${stop.altitudeM.toLocaleString()} m (July highs ${stop.tempDayC}°C / nights ${stop.tempNightC}°C) — ${stop.familyPitch.parents}`;
}

export function StopDetailPanel({
  stop,
  allStops,
  selectedDay,
  votes,
  onToggleVote,
  onOpenCulture,
  onOpenLogistics,
}: StopDetailPanelProps) {
  const [photoFilter, setPhotoFilter] = useState<'all' | PhotoCategory>('all');
  const [photoIdx, setPhotoIdx] = useState(0);
  const [carouselOpen, setCarouselOpen] = useState(false);
  const [carouselScope, setCarouselScope] = useState<'stop' | 'all'>('stop');
  const [carouselIndex, setCarouselIndex] = useState(0);

  useEffect(() => {
    setPhotoFilter('all');
    setPhotoIdx(0);
    setCarouselOpen(false);
  }, [stop.id]);

  const filteredPhotos =
    photoFilter === 'all' ? stop.photos : stop.photos.filter((p) => p.category === photoFilter);
  const safePhotos = filteredPhotos.length > 0 ? filteredPhotos : stop.photos;
  const activePhoto = safePhotos[photoIdx] ?? safePhotos[0];

  const availableCategories = Array.from(new Set(stop.photos.map((p) => p.category)));

  const stopSlides: CarouselSlide[] = useMemo(
    () =>
      stop.photos.map((p) => ({
        photo: p,
        stop,
        explanation: buildPhotoExplanation(stop, p),
      })),
    [stop],
  );

  const expeditionSlides: CarouselSlide[] = useMemo(() => {
    const sourceStops = allStops && allStops.length > 0 ? allStops : [stop];
    return sourceStops.flatMap((s) =>
      s.photos.map((p) => ({
        photo: p,
        stop: s,
        explanation: buildPhotoExplanation(s, p),
      })),
    );
  }, [allStops, stop]);

  const activeSlides = carouselScope === 'all' ? expeditionSlides : stopSlides;
  const currentSlide = activeSlides[carouselIndex] ?? activeSlides[0];

  const openCarouselAtCurrentPhoto = () => {
    const idxInStop = stop.photos.findIndex((p) => p.url === activePhoto?.url);
    setCarouselScope('stop');
    setCarouselIndex(idxInStop >= 0 ? idxInStop : 0);
    setCarouselOpen(true);
  };

  const switchScope = (nextScope: 'stop' | 'all') => {
    if (nextScope === carouselScope) return;
    const currentUrl = currentSlide?.photo.url;
    const nextList = nextScope === 'all' ? expeditionSlides : stopSlides;
    const matchedIdx = nextList.findIndex((s) => s.photo.url === currentUrl);
    setCarouselScope(nextScope);
    setCarouselIndex(matchedIdx >= 0 ? matchedIdx : 0);
  };

  const stepCarousel = (delta: number) => {
    setCarouselIndex((prev) => (prev + delta + activeSlides.length) % activeSlides.length);
  };

  useEffect(() => {
    if (!carouselOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCarouselOpen(false);
      } else if (e.key === 'ArrowRight') {
        setCarouselIndex((prev) => (prev + 1) % activeSlides.length);
      } else if (e.key === 'ArrowLeft') {
        setCarouselIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [carouselOpen, activeSlides.length]);

  return (
    <>
      <aside className="atlas-panel detail-panel" aria-label={`Visual Guide for ${stop.name}`}>
        <div className="detail-scroll">
          {/* Curated Photography Stage */}
          {activePhoto && (
            <div className="photo-stage" onClick={openCarouselAtCurrentPhoto}>
              <img src={activePhoto.url} alt={activePhoto.caption} loading="eager" />
              <button
                id="photo-expand-btn"
                type="button"
                className="photo-expand-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  openCarouselAtCurrentPhoto();
                }}
                aria-label={`Open full-screen photo carousel for ${stop.name}`}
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

      {carouselOpen &&
        currentSlide &&
        createPortal(
          <div
            id="photo-carousel-modal"
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`Photo gallery for ${currentSlide.stop.name}`}
            onClick={() => setCarouselOpen(false)}
          >
            <div className="lightbox-sheet" onClick={(e) => e.stopPropagation()}>
              {/* Top Carousel Header */}
              <div className="lightbox-topbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span className="mono" style={{ color: '#60a5fa', fontWeight: 600 }}>
                    {String(carouselIndex + 1).padStart(2, '0')} / {String(activeSlides.length).padStart(2, '0')}
                  </span>
                  <span style={{ color: 'rgba(148,163,184,0.45)' }}>·</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                    Stop {String(currentSlide.stop.order).padStart(2, '0')} — {currentSlide.stop.name} (
                    {currentSlide.stop.country})
                  </span>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 600,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      padding: '2px 7px',
                      borderRadius: 4,
                      background: 'rgba(59, 130, 246, 0.22)',
                      color: '#93c5fd',
                    }}
                  >
                    {currentSlide.photo.category}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {expeditionSlides.length > stopSlides.length && (
                    <div className="lightbox-scope-toggle" role="group" aria-label="Gallery scope">
                      <button
                        id="carousel-scope-stop"
                        type="button"
                        className={carouselScope === 'stop' ? 'active' : ''}
                        onClick={() => switchScope('stop')}
                      >
                        This Stop ({stopSlides.length})
                      </button>
                      <button
                        id="carousel-scope-all"
                        type="button"
                        className={carouselScope === 'all' ? 'active' : ''}
                        onClick={() => switchScope('all')}
                      >
                        All Trip ({expeditionSlides.length})
                      </button>
                    </div>
                  )}

                  <button
                    id="carousel-close-btn"
                    type="button"
                    className="btn-editorial"
                    style={{ padding: '5px 10px' }}
                    onClick={() => setCarouselOpen(false)}
                    aria-label="Close photo carousel"
                  >
                    <X size={15} />
                    <span>Close</span>
                  </button>
                </div>
              </div>

              {/* Center Photo Stage with Prev/Next Arrows */}
              <div className="lightbox-stage">
                {activeSlides.length > 1 && (
                  <button
                    id="carousel-prev-btn"
                    type="button"
                    className="lightbox-nav-btn prev"
                    onClick={() => stepCarousel(-1)}
                    aria-label="Previous photograph"
                  >
                    <ChevronLeft size={22} />
                  </button>
                )}

                <img src={currentSlide.photo.url} alt={currentSlide.photo.caption} />

                {activeSlides.length > 1 && (
                  <button
                    id="carousel-next-btn"
                    type="button"
                    className="lightbox-nav-btn next"
                    onClick={() => stepCarousel(1)}
                    aria-label="Next photograph"
                  >
                    <ChevronRight size={22} />
                  </button>
                )}
              </div>

              {/* Bottom Footnotes & Editorial Explanation */}
              <div className="lightbox-footnotes">
                <h3 className="lightbox-caption-title">{currentSlide.photo.caption}</h3>
                <p className="lightbox-explanation">{currentSlide.explanation}</p>
                <div className="lightbox-meta-row">
                  <span>
                    Days {currentSlide.stop.dayStart}–{currentSlide.stop.dayEnd} ·{' '}
                    {currentSlide.stop.altitudeM.toLocaleString()} m · July {currentSlide.stop.tempDayC}° /{' '}
                    {currentSlide.stop.tempNightC}°C
                  </span>
                  <span>
                    Photo credit: {currentSlide.photo.credit} · Use ← / → arrow keys or Esc
                  </span>
                </div>
              </div>

              {/* Bottom Filmstrip Thumbnails */}
              {activeSlides.length > 1 && (
                <div className="lightbox-filmstrip" aria-label="Gallery thumbnails">
                  {activeSlides.map((slide, idx) => (
                    <button
                      key={`${slide.stop.id}-${slide.photo.url}`}
                      type="button"
                      className={`lightbox-thumb ${idx === carouselIndex ? 'active' : ''}`}
                      onClick={() => setCarouselIndex(idx)}
                      aria-label={`Jump to photo ${idx + 1}: ${slide.photo.caption}`}
                    >
                      <img src={slide.photo.url} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
