import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import type { BudgetCategory, TripData } from '../data/types';

interface BudgetPageProps {
  data: TripData;
}

type Tier = 'comfortable' | 'luxury';

const CATEGORY_COLORS: Record<BudgetCategory['id'], string> = {
  flights: '#e06b48',
  transports: '#5ba4d6',
  tours: '#e3a947',
  accommodation: '#94a8bd',
  food: '#59b397',
};

export function BudgetPage({ data }: BudgetPageProps) {
  const { budget } = data;

  const [categoryTiers, setCategoryTiers] = useState<Record<BudgetCategory['id'], Tier>>({
    flights: 'comfortable',
    transports: 'comfortable',
    tours: 'comfortable',
    accommodation: 'comfortable',
    food: 'comfortable',
  });

  const [enabledUpgrades, setEnabledUpgrades] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    budget.optionalUpgrades.forEach((u) => {
      initial[u.id] = u.defaultEnabled;
    });
    return initial;
  });

  const [activePreset, setActivePreset] = useState<'comfortable' | 'smart' | 'luxury' | 'custom'>('smart');

  const [expandedCat, setExpandedCat] = useState<Record<string, boolean>>({
    flights: true,
    accommodation: true,
  });

  const applyPreset = (preset: 'comfortable' | 'smart' | 'luxury') => {
    setActivePreset(preset);
    if (preset === 'comfortable') {
      setCategoryTiers({
        flights: 'comfortable',
        transports: 'comfortable',
        tours: 'comfortable',
        accommodation: 'comfortable',
        food: 'comfortable',
      });
      const off: Record<string, boolean> = {};
      budget.optionalUpgrades.forEach((u) => {
        off[u.id] = false;
      });
      setEnabledUpgrades(off);
    } else if (preset === 'smart') {
      setCategoryTiers({
        flights: 'comfortable',
        transports: 'comfortable',
        tours: 'comfortable',
        accommodation: 'comfortable',
        food: 'comfortable',
      });
      const defaults: Record<string, boolean> = {};
      budget.optionalUpgrades.forEach((u) => {
        defaults[u.id] = u.defaultEnabled;
      });
      setEnabledUpgrades(defaults);
    } else {
      setCategoryTiers({
        flights: 'luxury',
        transports: 'luxury',
        tours: 'luxury',
        accommodation: 'luxury',
        food: 'luxury',
      });
      const luxUpgrades: Record<string, boolean> = {};
      budget.optionalUpgrades.forEach((u) => {
        // Salt hotel & fine dining are already included in Luxury category tier
        luxUpgrades[u.id] = u.id === 'fly-uyuni-lapaz' || u.id === 'second-4x4-guide';
      });
      setEnabledUpgrades(luxUpgrades);
    }
  };

  const totals = useMemo(() => {
    const byCategory: Record<BudgetCategory['id'], number> = {
      flights: 0,
      transports: 0,
      tours: 0,
      accommodation: 0,
      food: 0,
    };

    budget.categories.forEach((cat) => {
      byCategory[cat.id] = categoryTiers[cat.id] === 'luxury' ? cat.luxuryEur : cat.comfortableEur;
    });

    let upgradesTotal = 0;
    budget.optionalUpgrades.forEach((u) => {
      if (!enabledUpgrades[u.id]) return;
      // Avoid double-counting Salt Hotel upgrade if Accommodation is already Luxury
      if (u.id === 'salt-hotel-palacio' && categoryTiers.accommodation === 'luxury') return;
      // Avoid double-counting Fine Dining Trio if Food is already Luxury
      if (u.id === 'fine-dining-trio' && categoryTiers.food === 'luxury') return;
      byCategory[u.category] += u.deltaEur;
      upgradesTotal += u.deltaEur;
    });

    const grandTotal = Object.values(byCategory).reduce((a, b) => a + b, 0);
    return {
      byCategory,
      upgradesTotal,
      grandTotal,
      perPerson: Math.round(grandTotal / budget.travelers),
      perDay: Math.round(grandTotal / budget.durationDays),
    };
  }, [budget, categoryTiers, enabledUpgrades]);

  return (
    <main className="editorial-page">
      <div className="page-hero">
        <div>
          <span className="kicker">
            Transparent Family Simulator · {budget.travelers} Travelers · {budget.durationDays} Days
          </span>
          <h1>{budget.title}</h1>
          <p>{budget.subtitle}</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            id="budget-preset-comfortable"
            type="button"
            className={`btn-editorial ${activePreset === 'comfortable' ? 'primary' : ''}`}
            onClick={() => applyPreset('comfortable')}
          >
            Comfortable Baseline
          </button>
          <button
            id="budget-preset-smart"
            type="button"
            className={`btn-editorial ${activePreset === 'smart' ? 'primary' : ''}`}
            onClick={() => applyPreset('smart')}
          >
            <Sparkles size={14} />
            <span>Smart Comfort (Recommended)</span>
          </button>
          <button
            id="budget-preset-luxury"
            type="button"
            className={`btn-editorial ${activePreset === 'luxury' ? 'primary' : ''}`}
            onClick={() => applyPreset('luxury')}
          >
            Full Luxury
          </button>
        </div>
      </div>

      {/* Live KPI Summary Strip */}
      <div className="budget-kpi-strip">
        <div className="budget-kpi featured">
          <span className="vital-label">Estimated Total (Family of {budget.travelers})</span>
          <div id="budget-grand-total" className="budget-kpi-value">
            {budget.symbol}
            {totals.grandTotal.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'rgba(250,246,240,0.72)', marginTop: 4 }}>
            Includes {budget.symbol}
            {totals.upgradesTotal.toLocaleString()} in selected upgrades
          </div>
        </div>

        <div className="budget-kpi">
          <span className="vital-label">Per Traveler</span>
          <div id="budget-per-person" className="budget-kpi-value">
            {budget.symbol}
            {totals.perPerson.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 4 }}>
            2 Adults + 3 Teenagers
          </div>
        </div>

        <div className="budget-kpi">
          <span className="vital-label">Family Daily Average</span>
          <div className="budget-kpi-value">
            {budget.symbol}
            {totals.perDay.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 4 }}>
            Across {budget.durationDays} days ({budget.groundNights} ground nights)
          </div>
        </div>

        <div className="budget-kpi">
          <span className="vital-label">Largest Share</span>
          <div className="budget-kpi-value" style={{ fontSize: '1.65rem', paddingTop: 6 }}>
            {budget.categories
              .slice()
              .sort((a, b) => totals.byCategory[b.id] - totals.byCategory[a.id])[0]?.label}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 4 }}>
            Edit live in <code>trip/budget.md</code>
          </div>
        </div>
      </div>

      {/* Proportional Visual Breakdown Bar */}
      <section className="editorial-card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span className="kicker">Cost Share Across Categories</span>
          <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            100% = {budget.symbol}
            {totals.grandTotal.toLocaleString()}
          </span>
        </div>

        <div className="budget-bar-track" role="img" aria-label="Proportional budget breakdown by category">
          {budget.categories.map((cat) => {
            const val = totals.byCategory[cat.id];
            const pct = totals.grandTotal > 0 ? (val / totals.grandTotal) * 100 : 0;
            return (
              <div
                key={cat.id}
                className="budget-bar-segment"
                style={{ width: `${pct}%`, background: CATEGORY_COLORS[cat.id] }}
                title={`${cat.label}: ${budget.symbol}${val.toLocaleString()} (${pct.toFixed(1)}%)`}
              />
            );
          })}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 18px', fontSize: '0.82rem' }}>
          {budget.categories.map((cat) => {
            const val = totals.byCategory[cat.id];
            const pct = totals.grandTotal > 0 ? Math.round((val / totals.grandTotal) * 100) : 0;
            return (
              <span key={cat.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 2,
                    background: CATEGORY_COLORS[cat.id],
                    display: 'inline-block',
                  }}
                />
                <strong>{cat.label}</strong>
                <span className="mono" style={{ color: 'var(--ink-secondary)' }}>
                  {budget.symbol}
                  {val.toLocaleString()} ({pct}%)
                </span>
              </span>
            );
          })}
        </div>
      </section>

      {/* Per-Category Mix & Match Breakdown */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 28 }}>
        {budget.categories.map((cat) => {
          const tier = categoryTiers[cat.id];
          const isOpen = Boolean(expandedCat[cat.id]);
          const catVal = totals.byCategory[cat.id];

          return (
            <article key={cat.id} className="editorial-card" style={{ padding: '18px 22px' }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      width: 10,
                      height: 36,
                      borderRadius: 3,
                      background: CATEGORY_COLORS[cat.id],
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <h3 style={{ margin: 0 }}>{cat.label}</h3>
                    <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>{cat.description}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <div className="tier-segmented" role="group" aria-label={`${cat.label} comfort tier`}>
                    <button
                      id={`tier-${cat.id}-comfortable`}
                      type="button"
                      className={tier === 'comfortable' ? 'active' : ''}
                      onClick={() => setCategoryTiers((prev) => ({ ...prev, [cat.id]: 'comfortable' }))}
                    >
                      Comfortable
                    </button>
                    <button
                      id={`tier-${cat.id}-luxury`}
                      type="button"
                      className={tier === 'luxury' ? 'active' : ''}
                      onClick={() => setCategoryTiers((prev) => ({ ...prev, [cat.id]: 'luxury' }))}
                    >
                      Luxury
                    </button>
                  </div>

                  <div style={{ minWidth: 96, textAlign: 'right' }}>
                    <strong className="serif-title" style={{ fontSize: '1.55rem' }}>
                      {budget.symbol}
                      {catVal.toLocaleString()}
                    </strong>
                  </div>

                  <button
                    type="button"
                    className="btn-editorial"
                    style={{ padding: '6px 9px' }}
                    onClick={() => setExpandedCat((prev) => ({ ...prev, [cat.id]: !prev[cat.id] }))}
                    aria-label={`Toggle ${cat.label} line items`}
                  >
                    {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div
                  style={{
                    marginTop: 14,
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-hairline)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  {cat.items.map((item) => {
                    const price = tier === 'luxury' ? item.luxuryEur : item.comfortableEur;
                    return (
                      <div
                        key={item.name}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 12,
                          fontSize: '0.86rem',
                          padding: '6px 0',
                          borderBottom: '1px dashed var(--border-hairline)',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600 }}>{item.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{item.note}</div>
                        </div>
                        <div className="mono" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {budget.symbol}
                          {price.toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Interactive Optional Upgrades */}
      <section className="editorial-card" style={{ marginBottom: 24 }}>
        <span className="kicker">Smart Trade-Offs & Optional Splurges</span>
        <h3>Toggle Individual Upgrades</h3>
        <p style={{ margin: '0 0 16px', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
          Fine-tune the family experience without jumping to full 5-star luxury across every stop.
        </p>

        <div className="editorial-grid-2">
          {budget.optionalUpgrades.map((u) => {
            const isChecked = Boolean(enabledUpgrades[u.id]);
            const includedInLux =
              (u.id === 'salt-hotel-palacio' && categoryTiers.accommodation === 'luxury') ||
              (u.id === 'fine-dining-trio' && categoryTiers.food === 'luxury');

            return (
              <label key={u.id} className={`upgrade-switch-card ${isChecked || includedInLux ? 'enabled' : ''}`} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <input
                    id={`upgrade-${u.id}`}
                    type="checkbox"
                    checked={isChecked || includedInLux}
                    disabled={includedInLux}
                    onChange={() => setEnabledUpgrades((prev) => ({ ...prev, [u.id]: !prev[u.id] }))}
                    style={{ marginTop: 4, width: 17, height: 17, accentColor: 'var(--accent-terracotta)' }}
                  />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{u.label}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
                      {includedInLux ? 'Already included in your Luxury tier selection above.' : u.rationale}
                    </div>
                  </div>
                </div>
                <span className="mono" style={{ fontWeight: 700, color: 'var(--accent-terracotta)', whiteSpace: 'nowrap' }}>
                  {includedInLux ? 'Included' : `+${budget.symbol}${u.deltaEur.toLocaleString()}`}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      <div className="editorial-card prose-editorial" dangerouslySetInnerHTML={{ __html: budget.bodyHtml }} />
    </main>
  );
}
