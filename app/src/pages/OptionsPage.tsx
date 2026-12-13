import { Compass, Heart, MapPin, ExternalLink, Clock, Snowflake, Repeat } from 'lucide-react';
import type { TripData } from '../data/types';
import { LocalSpotMap, type LocalPin } from '../components/LocalSpotMap';

interface OptionsPageProps {
  data: TripData;
  votes: Record<string, boolean>;
  onToggleVote: (id: string) => void;
}

export function OptionsPage({ data, votes, onToggleVote }: OptionsPageProps) {
  const { options } = data;
  const starredCount = options.options.filter((o) => Boolean(votes[o.id])).length;

  const mapPins: LocalPin[] = options.options.map((opt, idx) => ({
    id: opt.id,
    label: `${idx + 1}. ${opt.name}`,
    sublabel: `${opt.country} · ${opt.daysNeeded}`,
    coordinates: opt.coordinates,
    variant: votes[opt.id] ? 'primary' : 'secondary',
  }));

  return (
    <main className="editorial-page">
      <div className="page-hero">
        <div>
          <span className="kicker">
            <Compass size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
            Off-Route Ideas · Not on Current 27-Day Plan · Editable in <code>trip/options.md</code>
          </span>
          <h1>{options.title}</h1>
          <p>{options.subtitle}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="tag-inline cobalt">{options.options.length} Ideas to Debate</span>
          <span className="tag-inline terracotta">
            <Heart size={12} fill={starredCount > 0 ? 'currentColor' : 'none'} />
            {starredCount} Starred by Family
          </span>
        </div>
      </div>

      {/* Overview Map of Off-Route Options */}
      <section className="editorial-card" style={{ marginBottom: 24, padding: '16px 18px' }}>
        <div className="section-header-row" style={{ marginBottom: 12 }}>
          <div>
            <span className="kicker">Geographic Context · Chile & Argentina</span>
            <h2 style={{ margin: '2px 0 0', fontSize: '1.15rem' }}>Where These 6 Optional Detours Sit</h2>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            Blue pins = Starred by family · Grey pins = Other ideas
          </span>
        </div>
        <LocalSpotMap
          mapId="family-options-overview-map"
          center={[-29.8, -70.4]}
          pins={mapPins}
          height={260}
        />
      </section>

      {/* Visual Options Grid */}
      <section className="editorial-grid-2" style={{ gap: 22 }}>
        {options.options.map((opt) => {
          const isStarred = Boolean(votes[opt.id]);
          return (
            <article
              key={opt.id}
              id={`option-card-${opt.id}`}
              className="visual-place-card"
              style={{
                borderColor: isStarred ? '#3b82f6' : undefined,
                boxShadow: isStarred ? '0 0 0 1px rgba(59, 130, 246, 0.35)' : undefined,
              }}
            >
              <div className="place-card-media" style={{ height: 220 }}>
                <img src={opt.photo} alt={opt.name} loading="lazy" />
                <div className="place-card-media-badges">
                  <span className="tag-inline cobalt">{opt.country}</span>
                  <span className="place-price-pill">
                    <Clock size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
                    {opt.daysNeeded}
                  </span>
                </div>
              </div>

              <div className="place-card-body" style={{ padding: '16px 18px', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <span className="kicker" style={{ fontSize: '0.68rem' }}>
                      {opt.vibe}
                    </span>
                    <h3 className="place-card-title" style={{ fontSize: '1.14rem', marginTop: 2 }}>
                      {opt.name}
                    </h3>
                    <div className="place-card-meta">
                      <MapPin size={12} />
                      <span>{opt.region}</span>
                    </div>
                  </div>

                  <button
                    id={`star-option-${opt.id}`}
                    type="button"
                    className={`btn-editorial ${isStarred ? 'primary' : ''}`}
                    style={{ padding: '6px 11px', fontSize: '0.76rem', flexShrink: 0 }}
                    onClick={() => onToggleVote(opt.id)}
                  >
                    <Heart size={13} fill={isStarred ? 'currentColor' : 'none'} />
                    <span>{isStarred ? 'Interested' : 'Star Idea'}</span>
                  </button>
                </div>

                <p className="place-card-desc" style={{ color: 'var(--ink-primary)', fontSize: '0.85rem' }}>
                  {opt.whyCool}
                </p>

                <div className="place-dish-callout" style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
                  <Snowflake size={14} style={{ flexShrink: 0, marginTop: 2, color: '#60a5fa' }} />
                  <span>
                    <strong>July Winter Fit:</strong> {opt.winterFit}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--ink-secondary)',
                    background: 'rgba(15, 23, 42, 0.55)',
                    border: '1px solid var(--border-hairline)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '9px 11px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 5,
                  }}
                >
                  <div>
                    <strong style={{ color: 'var(--ink-primary)' }}>Trade-off:</strong> {opt.tradeOff}
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', color: '#93c5fd' }}>
                    <Repeat size={13} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>
                      <strong>How to fit it:</strong> {opt.howToSwap}
                    </span>
                  </div>
                </div>

                <div className="place-card-footer" style={{ marginTop: 'auto', paddingTop: 6 }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>{opt.credit}</span>
                  <div className="place-card-actions">
                    <a
                      href={opt.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-editorial"
                      style={{ padding: '5px 9px', fontSize: '0.74rem' }}
                    >
                      <MapPin size={12} />
                      <span>Map</span>
                    </a>
                    <a
                      href={opt.infoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-editorial primary"
                      style={{ padding: '5px 10px', fontSize: '0.74rem' }}
                    >
                      <span>Explore</span>
                      <ExternalLink size={11} />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <div
        className="editorial-card prose-editorial"
        style={{ marginTop: 28 }}
        dangerouslySetInnerHTML={{ __html: options.bodyHtml }}
      />
    </main>
  );
}
