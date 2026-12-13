import { Compass, Map, Briefcase, BookOpen, Wallet, Sparkles, Heart } from 'lucide-react';
import type { TripOverview } from '../data/types';

export type PageTab = 'map' | 'logistics' | 'culture' | 'budget';

interface HeaderProps {
  overview: TripOverview;
  activeTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
  onOpenPitch: () => void;
  voteCount: number;
}

export function Header({ overview, activeTab, onSelectTab, onOpenPitch, voteCount }: HeaderProps) {
  const navItems: Array<{ id: PageTab; label: string; icon: typeof Map }> = [
    { id: 'map', label: 'Expedition Map', icon: Map },
    { id: 'logistics', label: 'Logistics', icon: Briefcase },
    { id: 'culture', label: 'Culture & History', icon: BookOpen },
    { id: 'budget', label: 'Budget', icon: Wallet },
  ];

  return (
    <header className="masthead">
      <div className="masthead-inner">
        <button
          id="brand-home-btn"
          type="button"
          className="brand-block"
          onClick={() => onSelectTab('map')}
        >
          <span className="brand-eyebrow">
            {overview.countries.join(' · ')} · July 2027
          </span>
          <span className="brand-title">{overview.title}</span>
        </button>

        <nav className="primary-nav" aria-label="Primary navigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              id={`nav-tab-${id}`}
              type="button"
              className={`nav-tab ${activeTab === id ? 'active' : ''}`}
              aria-current={activeTab === id ? 'page' : undefined}
              onClick={() => onSelectTab(id)}
            >
              <Icon size={16} strokeWidth={1.9} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="masthead-actions">
          <button
            id="open-pitch-btn"
            type="button"
            className="btn-editorial primary"
            onClick={onOpenPitch}
          >
            <Sparkles size={15} />
            <span>Family Pitch</span>
          </button>
          <span
            className="btn-editorial"
            title="Optional adventures starred by the family"
            style={{ cursor: 'default' }}
          >
            <Heart size={14} fill={voteCount > 0 ? 'currentColor' : 'none'} />
            <span>Wishlist</span>
            <span className="vote-counter-badge">{voteCount}</span>
          </span>
          <span className="mono" style={{ color: 'var(--ink-muted)', display: 'none' }}>
            <Compass size={14} />
          </span>
        </div>
      </div>
    </header>
  );
}
