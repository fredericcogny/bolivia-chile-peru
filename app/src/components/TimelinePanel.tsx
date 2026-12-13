import { useState } from 'react';
import { Mountain, CalendarDays } from 'lucide-react';
import type { TripStop, VibeTag } from '../data/types';

interface TimelinePanelProps {
  stops: TripStop[];
  selectedStopId: string;
  selectedDay: number | null;
  activeVibe: VibeTag | 'all';
  onSelectStop: (stopId: string, day?: number) => void;
}

function formatShortDate(iso: string): string {
  const [, m, d] = iso.split('-');
  const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[Number(m)]} ${Number(d)}`;
}

export function TimelinePanel({
  stops,
  selectedStopId,
  selectedDay,
  activeVibe,
  onSelectStop,
}: TimelinePanelProps) {
  const [viewMode, setViewMode] = useState<'stops' | 'days'>('stops');

  return (
    <aside className="atlas-panel timeline-panel" aria-label="25-Day Calendar Timeline">
      <div className="panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <CalendarDays size={16} color="var(--accent-terracotta)" />
          <h2>July 2027 Timeline</h2>
        </div>

        <div className="timeline-mode-toggle" role="group" aria-label="Timeline granularity">
          <button
            id="timeline-mode-stops"
            type="button"
            className={viewMode === 'stops' ? 'active' : ''}
            onClick={() => setViewMode('stops')}
          >
            8 Stops
          </button>
          <button
            id="timeline-mode-days"
            type="button"
            className={viewMode === 'days' ? 'active' : ''}
            onClick={() => setViewMode('days')}
          >
            25 Days
          </button>
        </div>
      </div>

      <div className="timeline-scroll">
        {viewMode === 'stops'
          ? stops.map((stop) => {
              const isSelected = stop.id === selectedStopId;
              const matchesVibe = activeVibe === 'all' || stop.vibes.includes(activeVibe);

              return (
                <button
                  key={stop.id}
                  id={`timeline-stop-${stop.id}`}
                  type="button"
                  className={`timeline-stop-card ${isSelected ? 'active' : ''} ${!matchesVibe ? 'dimmed' : ''}`}
                  onClick={() => onSelectStop(stop.id)}
                >
                  <div className="timeline-stop-top">
                    <span className="timeline-index">
                      {String(stop.order).padStart(2, '0')} · DAYS {stop.dayStart}–{stop.dayEnd}
                    </span>
                    <span className="timeline-dates">
                      {formatShortDate(stop.dateStart)} – {formatShortDate(stop.dateEnd)}
                    </span>
                  </div>
                  <div className="timeline-stop-name">{stop.name}</div>
                  <div className="timeline-stop-sub">
                    <span>{stop.country}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <Mountain size={12} />
                      {stop.altitudeM.toLocaleString()} m
                    </span>
                  </div>
                </button>
              );
            })
          : stops.map((stop) => {
              const matchesVibe = activeVibe === 'all' || stop.vibes.includes(activeVibe);
              return (
                <div
                  key={stop.id}
                  style={{
                    marginBottom: 8,
                    opacity: matchesVibe ? 1 : 0.42,
                  }}
                >
                  <div
                    style={{
                      padding: '4px 8px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      letterSpacing: '0.09em',
                      textTransform: 'uppercase',
                      color: 'var(--accent-terracotta)',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>
                      {String(stop.order).padStart(2, '0')} · {stop.name}
                    </span>
                    <span>{stop.country}</span>
                  </div>
                  {stop.days.map((d) => {
                    const isDayActive = selectedStopId === stop.id && selectedDay === d.day;
                    return (
                      <button
                        key={d.day}
                        id={`timeline-day-${d.day}`}
                        type="button"
                        className={`timeline-day-row ${isDayActive ? 'active' : ''}`}
                        onClick={() => onSelectStop(stop.id, d.day)}
                      >
                        <div className="timeline-day-meta">
                          <span>DAY {d.day}</span>
                          <span>
                            {d.weekday}, {formatShortDate(d.date)}
                          </span>
                        </div>
                        <div className="timeline-day-title">{d.title}</div>
                      </button>
                    );
                  })}
                </div>
              );
            })}
      </div>
    </aside>
  );
}
