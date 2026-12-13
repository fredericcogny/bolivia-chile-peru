import { useState } from 'react';
import type { TripData, VibeTag } from '../data/types';
import { TimelinePanel } from '../components/TimelinePanel';
import { ExpeditionMap } from '../components/ExpeditionMap';
import { StopDetailPanel } from '../components/StopDetailPanel';
import { BottomContextPanel, type BottomTab } from '../components/BottomContextPanel';

interface MapExplorerPageProps {
  data: TripData;
  selectedStopId: string;
  selectedDay: number | null;
  votes: Record<string, boolean>;
  onSelectStop: (stopId: string, day?: number) => void;
  onToggleVote: (choiceId: string) => void;
  onOpenCulture: (stopId: string) => void;
  onOpenLogistics: (subTab: 'hotels' | 'restaurants') => void;
}

const VIBES: Array<{ id: VibeTag | 'all'; label: string }> = [
  { id: 'all', label: 'All Stops' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'photography', label: 'Photography' },
  { id: 'food', label: 'Food' },
  { id: 'wildlife', label: 'Wildlife' },
  { id: 'culture', label: 'Culture' },
  { id: 'chill', label: 'Chill' },
];

export function MapExplorerPage({
  data,
  selectedStopId,
  selectedDay,
  votes,
  onSelectStop,
  onToggleVote,
  onOpenCulture,
  onOpenLogistics,
}: MapExplorerPageProps) {
  const [activeVibe, setActiveVibe] = useState<VibeTag | 'all'>('all');
  const [bottomTab, setBottomTab] = useState<BottomTab>('altitude');
  const selectedStop = data.stops.find((s) => s.id === selectedStopId) ?? data.stops[0];

  return (
    <main>
      {/* Editorial Intro & Vibe Filter Strip */}
      <div className="explorer-topbar">
        <div className="explorer-topbar-inner">
          <div className="trip-summary-strip">
            <h1>{data.overview.subtitle}</h1>
            <span className="trip-summary-meta">
              {data.overview.windowLabel} · {data.overview.travelers.total} Travelers ({data.overview.travelers.adults}{' '}
              Adults, {data.overview.travelers.teens} Teens)
            </span>
          </div>

          <div className="vibe-filter-bar" role="group" aria-label="Filter stops by family interest">
            <span className="vibe-label">Spotlight:</span>
            {VIBES.map((v) => (
              <button
                key={v.id}
                id={`vibe-filter-${v.id}`}
                type="button"
                className={`vibe-chip ${activeVibe === v.id ? 'active' : ''}`}
                onClick={() => setActiveVibe(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Flagship 3-Panel Interactive Atlas */}
      <div className="atlas-shell">
        <div className="atlas-grid">
          <TimelinePanel
            stops={data.stops}
            selectedStopId={selectedStop.id}
            selectedDay={selectedDay}
            activeVibe={activeVibe}
            onSelectStop={onSelectStop}
          />

          <ExpeditionMap
            stops={data.stops}
            selectedStopId={selectedStop.id}
            activeVibe={activeVibe}
            onSelectStop={(id) => onSelectStop(id)}
          />

          <StopDetailPanel
            stop={selectedStop}
            allStops={data.stops}
            selectedDay={selectedDay}
            votes={votes}
            onToggleVote={onToggleVote}
            onOpenCulture={onOpenCulture}
            onOpenLogistics={(subTab) => {
              if (subTab === 'restaurants') {
                setBottomTab('eat');
              } else {
                onOpenLogistics(subTab);
              }
            }}
          />
        </div>

        {/* 4-Tab Interactive Deep-Dive Panel below the Map */}
        <BottomContextPanel
          data={data}
          selectedStop={selectedStop}
          activeTab={bottomTab}
          onSelectTab={setBottomTab}
          onSelectStop={(id) => onSelectStop(id)}
        />
      </div>
    </main>
  );
}
