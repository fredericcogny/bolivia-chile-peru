import { X, ArrowRight, Users, Mountain, Calendar, Globe2 } from 'lucide-react';
import type { TripOverview, TripStop } from '../data/types';

interface PitchModalProps {
  overview: TripOverview;
  stops: TripStop[];
  onClose: () => void;
  onJumpToStop: (stopId: string) => void;
}

export function PitchModal({ overview, stops, onClose, onJumpToStop }: PitchModalProps) {
  const icons = [Calendar, Globe2, Mountain, Users];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="pitch-modal-title" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <button
          id="close-pitch-modal"
          type="button"
          className="btn-editorial"
          onClick={onClose}
          style={{ position: 'absolute', top: 20, right: 20 }}
          aria-label="Close Family Pitch"
        >
          <X size={16} />
          <span>Close</span>
        </button>

        <span className="kicker">The Summer 2027 Family Pitch</span>
        <h2 id="pitch-modal-title" className="serif-title" style={{ fontSize: '2.5rem', margin: '6px 0 8px' }}>
          Four Planets in One Summer
        </h2>
        <p style={{ margin: '0 0 22px', color: 'var(--ink-secondary)', maxWidth: 680 }}>
          {overview.subtitle} · <strong>{overview.windowLabel}</strong>
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: 12,
            marginBottom: 26,
          }}
        >
          {overview.stats.map((stat, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <div
                key={stat.label}
                style={{
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-hairline)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '12px 14px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-terracotta)' }}>
                  <Icon size={14} />
                  <span className="vital-label">{stat.label}</span>
                </div>
                <div className="serif-title" style={{ fontSize: '1.55rem', marginTop: 4 }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{stat.detail}</div>
              </div>
            );
          })}
        </div>

        <h3 className="serif-title" style={{ fontSize: '1.5rem', margin: '0 0 12px' }}>
          The Four Acts of Our Expedition
        </h3>
        <div className="editorial-grid-2" style={{ marginBottom: 26 }}>
          {overview.planets.map((planet) => {
            const firstStop = stops.find((s) => s.id === planet.stops[0]);
            const thumb = firstStop?.photos[0]?.url;
            return (
              <div
                key={planet.id}
                className="editorial-card"
                style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
              >
                {thumb && (
                  <img
                    src={thumb}
                    alt={planet.title}
                    style={{ width: '100%', height: 140, objectFit: 'cover' }}
                  />
                )}
                <div style={{ padding: '14px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="kicker">
                    Chapter {planet.numeral} · {planet.places}
                  </span>
                  <h4 className="serif-title" style={{ fontSize: '1.3rem', margin: 0 }}>
                    {planet.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)', flex: 1 }}>
                    {planet.hook}
                  </p>
                  {firstStop && (
                    <button
                      type="button"
                      className="btn-editorial"
                      style={{ marginTop: 8, alignSelf: 'flex-start' }}
                      onClick={() => {
                        onJumpToStop(firstStop.id);
                        onClose();
                      }}
                    >
                      <span>Explore on Map</span>
                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div
          className="prose-editorial"
          style={{
            background: 'var(--bg-paper)',
            padding: '18px 22px',
            borderRadius: 'var(--radius-md)',
            marginBottom: 20,
          }}
          dangerouslySetInnerHTML={{ __html: overview.bodyHtml }}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {overview.travelers.roster.map((member) => (
              <span key={member.name} className="tag-inline">
                <strong>{member.name}:</strong>&nbsp;{member.detail.split('—')[0].trim()}
              </span>
            ))}
          </div>
          <button type="button" className="btn-editorial primary" onClick={onClose}>
            <span>Start Exploring the Atlas</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
