import { Map, BedDouble, Briefcase, BookOpen, Wallet, Compass } from 'lucide-react';
import type { TripOverview } from '../data/types';

export type PageTab = 'map' | 'hotels' | 'logistics' | 'culture' | 'budget' | 'options';

interface HeaderProps {
  overview: TripOverview;
  activeTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
}

export function Header({ overview, activeTab, onSelectTab }: HeaderProps) {
  const navItems: Array<{ id: PageTab; label: string; icon: typeof Map }> = [
    { id: 'map', label: 'Expedition Map', icon: Map },
    { id: 'hotels', label: 'Hotels & Stays', icon: BedDouble },
    { id: 'logistics', label: 'Logistics', icon: Briefcase },
    { id: 'culture', label: 'Culture & History', icon: BookOpen },
    { id: 'budget', label: 'Budget', icon: Wallet },
    { id: 'options', label: 'Options to Discuss', icon: Compass },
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
            {overview.countries.join(' · ')} · Jul 18 – Aug 13, 2027 · Booked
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
      </div>
    </header>
  );
}
