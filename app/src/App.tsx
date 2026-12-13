import { useEffect, useState } from 'react';
import { tripData } from './data/tripLoader';
import { Header, type PageTab } from './components/Header';
import { MapExplorerPage } from './pages/MapExplorerPage';
import { HotelsPage } from './pages/HotelsPage';
import { LogisticsPage, type LogisticsSubTab } from './pages/LogisticsPage';
import { CulturePage } from './pages/CulturePage';
import { BudgetPage } from './pages/BudgetPage';
import { OptionsPage } from './pages/OptionsPage';

const VOTES_STORAGE_KEY = 'andes-2027-family-votes-v1';

function parseHashTab(): PageTab {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (
    hash === 'hotels' ||
    hash === 'logistics' ||
    hash === 'culture' ||
    hash === 'budget' ||
    hash === 'options' ||
    hash === 'map'
  ) {
    return hash;
  }
  return 'map';
}

export function App() {
  const [activeTab, setActiveTab] = useState<PageTab>(() => parseHashTab());
  const [selectedStopId, setSelectedStopId] = useState<string>(tripData.stops[0]?.id ?? '01-santiago');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [logisticsSubTab, setLogisticsSubTab] = useState<LogisticsSubTab>('flights');

  const [votes, setVotes] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(VOTES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : { 'santiago-cajon': true, 'cusco-palcoyo': true };
    } catch {
      return { 'santiago-cajon': true, 'cusco-palcoyo': true };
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

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header overview={tripData.overview} activeTab={activeTab} onSelectTab={navigateTab} />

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
              if (subTab === 'hotels') {
                navigateTab('hotels');
              } else {
                setLogisticsSubTab(subTab);
                navigateTab('logistics');
              }
            }}
          />
        )}

        {activeTab === 'hotels' && <HotelsPage data={tripData} />}

        {activeTab === 'logistics' && <LogisticsPage data={tripData} initialSubTab={logisticsSubTab} />}

        {activeTab === 'culture' && <CulturePage data={tripData} initialStopId={selectedStopId} />}

        {activeTab === 'budget' && <BudgetPage data={tripData} />}

        {activeTab === 'options' && (
          <OptionsPage data={tripData} votes={votes} onToggleVote={handleToggleVote} />
        )}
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
    </div>
  );
}

export default App;
