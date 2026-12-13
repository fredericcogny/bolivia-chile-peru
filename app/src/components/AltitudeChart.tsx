import type { TripStop } from '../data/types';

interface AltitudeChartProps {
  stops: TripStop[];
  selectedStopId: string;
  onSelectStop: (stopId: string) => void;
}

const SHORT_LABELS: Record<string, string> = {
  '01-santiago': 'Santiago',
  '02-valparaiso': 'Valparaíso',
  '03-san-pedro-atacama': 'San Pedro',
  '04-uyuni-expedition': 'Salar de Uyuni',
  '05-la-paz': 'La Paz',
  '06-lake-titicaca': 'Lake Titicaca',
  '07-sacred-valley-machu-picchu': 'Machu Picchu',
  '08-cusco': 'Cusco',
};

export function AltitudeChart({ stops, selectedStopId, onSelectStop }: AltitudeChartProps) {
  const width = 1080;
  const height = 240;
  const padLeft = 58;
  const padRight = 46;
  const padTop = 30;
  const padBottom = 64;
  const maxAlt = 5200;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const points = [
    ...stops.map((s) => ({
      id: s.id,
      label: SHORT_LABELS[s.id] ?? s.name,
      alt: s.altitudeM,
      peak: s.maxAltitudeM,
      tempDay: s.tempDayC,
      tempNight: s.tempNightC,
      clickable: true,
    })),
    {
      id: 'return-scl',
      label: 'Return SCL',
      alt: 570,
      peak: 570,
      tempDay: 16,
      tempNight: 4,
      clickable: false,
    },
  ];

  const getX = (i: number) => padLeft + (i / (points.length - 1)) * plotW;
  const getY = (alt: number) => padTop + plotH - (alt / maxAlt) * plotH;

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.alt).toFixed(1)}`)
    .join(' ');

  const peakPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.peak).toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${getX(points.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${padLeft} ${(
    padTop + plotH
  ).toFixed(1)} Z`;

  const gridLevels = [0, 1500, 3000, 4500];

  return (
    <section className="elevation-section" aria-label="Altitude and July Climate Profile">
      <div className="section-header-row">
        <div>
          <span className="kicker">Smart Acclimatization Strategy · July Andean Winter</span>
          <h2>Elevation & Climate Profile</h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 14, height: 3, background: 'var(--accent-terracotta)', display: 'inline-block' }} />
            Sleeping Elevation
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 14,
                height: 2,
                borderTop: '2px dashed var(--accent-ochre)',
                display: 'inline-block',
              }}
            />
            Daytime Excursion Peak
          </span>
        </div>
      </div>

      <div className="elevation-svg-wrap">
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" style={{ minWidth: 780, display: 'block' }}>
          <defs>
            <linearGradient id="andesElevFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b44b2f" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#b44b2f" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {gridLevels.map((lvl) => {
            const y = getY(lvl);
            return (
              <g key={lvl}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="rgba(27,39,53,0.1)"
                  strokeDasharray="3,4"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#76808a"
                >
                  {lvl.toLocaleString()}m
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="url(#andesElevFill)" />
          <path d={peakPath} fill="none" stroke="#c2882a" strokeWidth="1.8" strokeDasharray="5,5" opacity="0.85" />
          <path d={linePath} fill="none" stroke="#b44b2f" strokeWidth="2.8" strokeLinejoin="round" />

          {points.map((p, i) => {
            const cx = getX(i);
            const cy = getY(p.alt);
            const isSelected = p.id === selectedStopId;
            const hasPeakAbove = p.peak > p.alt + 350;
            // Place sleeping elevation label cleanly below node if a peak curve sits overhead
            const altLabelY = hasPeakAbove && p.alt > 900 ? cy + 19 : cy - 12;

            return (
              <g
                key={p.id}
                style={{ cursor: p.clickable ? 'pointer' : 'default' }}
                onClick={() => p.clickable && onSelectStop(p.id)}
              >
                {hasPeakAbove && (
                  <circle cx={cx} cy={getY(p.peak)} r="3.5" fill="#c2882a" stroke="#fffdf9" strokeWidth="1.5" />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 7.5 : 5}
                  fill={isSelected ? '#b44b2f' : '#1b2735'}
                  stroke="#fffdf9"
                  strokeWidth="2.2"
                />
                <text
                  x={cx}
                  y={altLabelY}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={isSelected ? '700' : '600'}
                  fontFamily="JetBrains Mono, monospace"
                  fill={isSelected ? '#b44b2f' : '#1b2735'}
                >
                  {p.alt.toLocaleString()}m
                </text>
                <text
                  x={cx}
                  y={padTop + plotH + 22}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight={isSelected ? '700' : '600'}
                  fill={isSelected ? '#b44b2f' : '#1b2735'}
                >
                  {p.label}
                </text>
                <text
                  x={cx}
                  y={padTop + plotH + 39}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#76808a"
                >
                  {p.tempDay}° / {p.tempNight}°C
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
