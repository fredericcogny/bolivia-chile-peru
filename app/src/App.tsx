import { useEffect, useState } from 'react';
import { tripData } from './data/tripLoader';
import { Header, type PageTab } from './components/Header';
import { PitchModal } from './components/PitchModal';
import { MapExplorerPage } from './pages/MapExplorerPage';
import { LogisticsPage, type LogisticsSubTab } from './pages/LogisticsPage';
import { CulturePage } from './pages/CulturePage';
import { BudgetPage } from './pages/BudgetPage';

const VOTES_STORAGE_KEY = 'andes-2027-family-votes-v1';

function parseHashTab(): PageTab {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'logistics' || hash === 'culture' || hash === 'budget' || hash === 'map') {
    return hash;
  }
  return 'map';
}

export function App() {
  const [activeTab, setActiveTab] = useState<PageTab>(() => parseHashTab());
  const [selectedStopId, setSelectedStopId] = useState<string>(tripData.stops[0]?.id ?? '01-santiago');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [logisticsSubTab, setLogisticsSubTab] = useState<LogisticsSubTab>('flights');
  const [isPitchOpen, setIsPitchOpen] = useState<boolean>(false);

  const [votes, setVotes] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(VOTES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : { 'valpo-sandboard': true, 'cusco-palcoyo': true };
    } catch {
      return { 'valpo-sandboard': true, 'cusco-palcoyo': true };
    }
  });

  useEffect(() => {
    const onHashChange = () => setActiveTab(parseHashTab());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(votes));
    } catch {
      // Ignore storage errors
    }
  }, [votes]);

  const navigateTab = (tab: PageTab) => {
    setActiveTab(tab);
    if (window.location.hash !== `#${tab}`) {
      window.history.replaceState(null, '', `#${tab}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectStop = (stopId: string, day?: number) => {
    setSelectedStopId(stopId);
    setSelectedDay(day ?? null);
  };

  const handleToggleVote = (choiceId: string) => {
    setVotes((prev) => ({ ...prev, [choiceId]: !prev[choiceId] }));
  };

  const voteCount = Object.values(votes).filter(Boolean).length;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header
        overview={tripData.overview}
        activeTab={activeTab}
        onSelectTab={navigateTab}
        onOpenPitch={() => setIsPitchOpen(true)}
        voteCount={voteCount}
      />

      <div style={{ flex: 1 }}>
        {activeTab === 'map' && (
          <MapExplorerPage
            data={tripData}
            selectedStopId={selectedStopId}
            selectedDay={selectedDay}
            votes={votes}
            onSelectStop={handleSelectStop}
            onToggleVote={handleToggleVote}
            onOpenCulture={(stopId) => {
              setSelectedStopId(stopId);
              navigateTab('culture');
            }}
            onOpenLogistics={(subTab) => {
              setLogisticsSubTab(subTab);
              navigateTab('logistics');
            }}
          />
        )}

        {activeTab === 'logistics' && <LogisticsPage data={tripData} initialSubTab={logisticsSubTab} />}

        {activeTab === 'culture' && <CulturePage data={tripData} initialStopId={selectedStopId} />}

        {activeTab === 'budget' && <BudgetPage data={tripData} />}
      </div>

      <footer className="editorial-footer">
        <div className="editorial-footer-inner">
          <div>
            <strong>{tripData.overview.title}</strong> · {tripData.overview.windowLabel} · Planned from{' '}
            {tripData.overview.originCity}
          </div>
          <div>
            Powered directly by editable Markdown files in <code>trip/</code> · Photography via Wikimedia Commons
          </div>
        </div>
      </footer>

      {isPitchOpen && (
        <PitchModal
          overview={tripData.overview}
          stops={tripData.stops}
          onClose={() => setIsPitchOpen(false)}
          onJumpToStop={(stopId) => {
            handleSelectStop(stopId);
            navigateTab('map');
          }}
        />
      )}
    </div>
  );
}

export default App;
