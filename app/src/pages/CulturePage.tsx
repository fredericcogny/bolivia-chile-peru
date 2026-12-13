import { useEffect, useState } from 'react';
import { marked } from 'marked';
import { Sparkles, MessageCircle, UtensilsCrossed, Check } from 'lucide-react';
import type { TripData } from '../data/types';

function renderInlineMd(text: string): string {
  return marked.parseInline(text, { async: false }) as string;
}

interface CulturePageProps {
  data: TripData;
  initialStopId?: string;
}

const BINGO_STORAGE_KEY = 'andes-2027-food-bingo-v1';

export function CulturePage({ data, initialStopId }: CulturePageProps) {
  const [selectedStopId, setSelectedStopId] = useState(initialStopId ?? data.stops[0].id);
  const [bingoChecked, setBingoChecked] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(BINGO_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (initialStopId) setSelectedStopId(initialStopId);
  }, [initialStopId]);

  useEffect(() => {
    try {
      localStorage.setItem(BINGO_STORAGE_KEY, JSON.stringify(bingoChecked));
    } catch {
      // ignore
    }
  }, [bingoChecked]);

  const stop = data.stops.find((s) => s.id === selectedStopId) ?? data.stops[0];
  const heroPhoto = stop.photos.find((p) => p.category === 'landscape') ?? stop.photos[0];
  const foodPhoto = stop.photos.find((p) => p.category === 'food');

  const allFoods = data.stops.flatMap((s) =>
    s.culture.typicalFoods.map((f) => ({
      id: `${s.id}::${f.name}`,
      stopName: s.name,
      country: s.country,
      name: f.name,
      kidAppeal: f.kidAppeal,
    })),
  );

  const bingoCount = allFoods.filter((f) => bingoChecked[f.id]).length;

  return (
    <main className="editorial-page">
      <div className="page-hero">
        <div>
          <span className="kicker">Culture, History & Gastronomy · Field Reader</span>
          <h1>Stories Behind Every Valley & Pass</h1>
          <p>
            Historical context, surprising fun facts for the road, iconic regional dishes, and Quechua, Aymara &
            Chilean Spanish phrases for each of our 8 stops.
          </p>
        </div>
      </div>

      <div className="culture-layout">
        {/* Destination Table of Contents */}
        <aside className="culture-toc" aria-label="Destinations table of contents">
          {data.stops.map((s) => (
            <button
              key={s.id}
              id={`culture-toc-${s.id}`}
              type="button"
              className={`culture-toc-btn ${s.id === stop.id ? 'active' : ''}`}
              onClick={() => setSelectedStopId(s.id)}
            >
              <span>
                {String(s.order).padStart(2, '0')} · {s.country}
              </span>
              <strong>{s.name}</strong>
            </button>
          ))}
        </aside>

        {/* Active Editorial Spread */}
        <article style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {heroPhoto && (
            <figure style={{ margin: 0 }}>
              <img src={heroPhoto.url} alt={heroPhoto.caption} className="magazine-hero-img" />
              <figcaption style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <span>{heroPhoto.caption}</span>
                <span>{heroPhoto.credit}</span>
              </figcaption>
            </figure>
          )}

          <div>
            <span className="kicker">
              Chapter {String(stop.order).padStart(2, '0')} · {stop.region} ({stop.country})
            </span>
            <h2 className="serif-title" style={{ fontSize: '2.5rem', margin: '6px 0 8px' }}>
              {stop.name}
            </h2>
            <p style={{ margin: 0, fontSize: '1.05rem', color: 'var(--ink-secondary)' }}>{stop.tagline}</p>
          </div>

          <div
            className="editorial-card prose-editorial"
            style={{ background: 'var(--bg-elevated)' }}
            dangerouslySetInnerHTML={{ __html: stop.bodyHtml }}
          />

          {/* Historical Background */}
          <section className="editorial-card">
            <span className="kicker">Historical Background</span>
            <h3>How {stop.name} Came to Be</h3>
            <p
              style={{ margin: 0, fontSize: '0.96rem', lineHeight: 1.72, color: 'var(--ink-primary)' }}
              dangerouslySetInnerHTML={{ __html: renderInlineMd(stop.culture.history) }}
            />
          </section>

          {/* Fun Facts */}
          <section className="editorial-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Sparkles size={17} color="var(--accent-terracotta)" />
              <h3 style={{ margin: 0 }}>Did You Know? — Road-Trip Fun Facts</h3>
            </div>
            <ul className="fun-fact-list">
              {stop.culture.funFacts.map((fact, idx) => (
                <li key={fact} className="fun-fact-item">
                  <span className="fun-fact-num">{idx + 1}</span>
                  <span dangerouslySetInnerHTML={{ __html: renderInlineMd(fact) }} />
                </li>
              ))}
            </ul>
          </section>

          {/* Typical Local Foods */}
          <section className="editorial-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <UtensilsCrossed size={17} color="var(--accent-sage)" />
              <h3 style={{ margin: 0 }}>Signature Local Foods in {stop.name}</h3>
            </div>

            {foodPhoto && (
              <div style={{ marginBottom: 16 }}>
                <img
                  src={foodPhoto.url}
                  alt={foodPhoto.caption}
                  style={{ width: '100%', maxHeight: 260, objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                />
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                  {foodPhoto.caption} ({foodPhoto.credit})
                </div>
              </div>
            )}

            <div className="editorial-grid-3">
              {stop.culture.typicalFoods.map((food) => (
                <div
                  key={food.name}
                  style={{
                    padding: '14px 15px',
                    background: 'var(--bg-canvas)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-hairline)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem' }}>{food.name}</strong>
                  <p
                    style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)', flex: 1 }}
                    dangerouslySetInnerHTML={{ __html: renderInlineMd(food.description) }}
                  />
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--accent-sage)',
                      fontWeight: 600,
                      paddingTop: 6,
                      borderTop: '1px dashed var(--border-hairline)',
                    }}
                  >
                    Family take: {food.kidAppeal}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Local Phrases */}
          {stop.culture.phrases && stop.culture.phrases.length > 0 && (
            <section className="editorial-card" style={{ background: 'var(--bg-paper)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <MessageCircle size={17} color="var(--accent-cobalt)" />
                <h3 style={{ margin: 0 }}>Words to Try on the Ground</h3>
              </div>
              <div className="editorial-grid-2">
                {stop.culture.phrases.map((phrase) => (
                  <div
                    key={phrase.term}
                    style={{
                      padding: '12px 14px',
                      background: 'var(--bg-elevated)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                      <strong className="serif-title" style={{ fontSize: '1.35rem' }}>{phrase.term}</strong>
                      <span className="tag-inline cobalt">{phrase.lang}</span>
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
                      {phrase.meaning}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>
      </div>

      {/* Family Food Bingo Challenge */}
      <section className="editorial-card" style={{ marginTop: 40 }}>
        <div className="section-header-row">
          <div>
            <span className="kicker">Interactive Family Game · Chile, Bolivia & Peru</span>
            <h2>Andean Food Tasting Bingo</h2>
          </div>
          <span className="tag-inline sage">
            <Check size={13} /> {bingoCount} / {allFoods.length} Marked to Try
          </span>
        </div>
        <p style={{ margin: '0 0 16px', color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>
          Click any regional specialty the family wants to hunt down during the trip (saved automatically in your browser!).
        </p>

        <div className="food-bingo-grid">
          {allFoods.map((item) => {
            const isChecked = Boolean(bingoChecked[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                className={`food-bingo-tile ${isChecked ? 'checked' : ''}`}
                onClick={() => setBingoChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
                    {item.stopName}
                  </span>
                  {isChecked && <Check size={14} color="var(--accent-sage)" />}
                </div>
                <strong style={{ fontSize: '0.9rem' }}>{item.name}</strong>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
