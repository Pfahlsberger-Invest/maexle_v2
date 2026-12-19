import { useState } from 'react';

// Nachbau der Grafik "Prozentuale Veränderung von Ehre, Macht und Ansehen"
// in Abhängigkeit der initial angesagten Würfelzahl bei Rundenbeginn.
const OX = 100; // Ursprung
const OY = 262;
const EX = 488; // gepunktete Linie (Spielende)

const LINIEN = [
  { key: '65<', y: 98, farbe: 'var(--c-green)', tendenz: 'Steil steigend', bereich: 'arroganz' },
  { key: '64', y: 172, farbe: 'var(--c-yellow)', tendenz: 'Steigend', bereich: 'macht' },
  { key: '63', y: 240, farbe: 'var(--ink-strong)', tendenz: 'Leicht steigend', bereich: null },
  { key: '62', y: 294, farbe: 'var(--ink-strong)', tendenz: 'Leicht fallend', bereich: null },
  { key: '<54', y: 352, farbe: 'var(--c-red)', tendenz: 'Stark fallend', bereich: 'schande' },
];

const BEREICHE = {
  arroganz: {
    name: 'Bereich der übertriebenen Arroganz',
    zeilen: ['Bereich der', 'übertriebenen', 'Arroganz'],
    poly: `${OX},${OY} ${EX},98 ${EX},62 ${OX},62`,
    label: [190, 128],
  },
  macht: {
    name: 'Bereich der Machtdemonstration',
    zeilen: ['Bereich der', 'Machtdemonstration'],
    poly: `${OX},${OY} ${EX},98 ${EX},172`,
    label: [425, 153],
  },
  schande: {
    name: 'Bereich der tiefgreifenden Schande',
    zeilen: ['Bereich der', 'tiefgreifenden Schande'],
    poly: `${OX},${OY} ${EX},352 ${EX},452 ${OX},452`,
    label: [205, 326],
  },
};

export default function Abb4Ehre() {
  const [auswahl, setAuswahl] = useState('64');
  const [hoverBereich, setHoverBereich] = useState(null);
  const linie = LINIEN.find((l) => l.key === auswahl);
  const aktiverBereich = hoverBereich || linie?.bereich;

  return (
    <div className="abb4">
      <svg viewBox="0 0 580 480" className="fig-svg chart-svg" role="img" aria-label="Prozentuale Veränderung von Ehre, Macht und Ansehen nach initial angesagter Würfelzahl">
        <defs>
          <marker id="e-pfeil" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-strong)" />
          </marker>
        </defs>

        {/* Bereiche */}
        {Object.entries(BEREICHE).map(([k, b]) => (
          <g
            key={k}
            className={`bereich ${aktiverBereich === k ? 'is-active' : ''}`}
            onPointerEnter={() => setHoverBereich(k)}
            onPointerLeave={() => setHoverBereich(null)}
          >
            <polygon points={b.poly} className={`bereich-fill bereich-${k}`} />
            <text className="bereich-label" x={b.label[0]} y={b.label[1]} textAnchor="middle">
              {b.zeilen.map((z, i) => (
                <tspan key={i} x={b.label[0]} dy={i === 0 ? 0 : 17}>
                  {z}
                </tspan>
              ))}
            </text>
          </g>
        ))}

        {/* Achsen */}
        <line x1={OX} y1="452" x2={OX} y2="70" stroke="var(--ink-strong)" strokeWidth="7" markerEnd="url(#e-pfeil)" />
        <line x1={OX} y1={OY} x2={EX - 4} y2={OY} stroke="var(--ink-strong)" strokeWidth="7" markerEnd="url(#e-pfeil)" />
        <text className="axis-label axis-label-xs" x={EX - 10} y={OY + 18} textAnchor="end">
          Zeit bis Spielende
        </text>
        <g fill="var(--ink-strong)">
          <rect x="52" y="86" width="30" height="9" rx="1.5" />
          <rect x="62.5" y="75.5" width="9" height="30" rx="1.5" />
          <rect x="52" y="420" width="30" height="10" rx="1.5" />
        </g>
        <text className="axis-label" transform="translate(30 262) rotate(-90)" textAnchor="middle">
          <tspan x="0" dy="-8">Prozentuale Veränderung von</tspan>
          <tspan x="0" dy="22">Ehre, Macht und Ansehen</tspan>
        </text>

        {/* Gepunktete Linie mit Überschrift */}
        <line x1={EX} y1="70" x2={EX} y2="458" stroke="var(--ink-strong)" strokeWidth="1.6" strokeDasharray="2 4" />
        <text className="axis-label axis-label-sm" x={EX + 8} y="20">
          <tspan x={EX + 8} dy="0">Initial angesagte</tspan>
          <tspan x={EX + 8} dy="17">Würfelzahl bei</tspan>
          <tspan x={EX + 8} dy="17">Rundenbeginn</tspan>
        </text>

        {/* Linien */}
        {LINIEN.map((l) => {
          const sel = l.key === auswahl;
          return (
            <g
              key={l.key}
              className={`ehre-linie ${sel ? 'is-active' : 'is-dim'}`}
              onClick={() => setAuswahl(l.key)}
              role="button"
              tabIndex={0}
              aria-label={`Initial angesagt ${l.key}: ${l.tendenz}`}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setAuswahl(l.key))}
            >
              <line x1={OX} y1={OY} x2={EX} y2={l.y} stroke="transparent" strokeWidth="16" />
              <line x1={OX} y1={OY} x2={EX} y2={l.y} stroke={l.farbe} strokeWidth={sel ? 4.5 : 2.6} strokeLinecap="round" />
              {sel && <circle cx={EX} cy={l.y} r="15" className="pulse-ring" stroke={l.farbe} />}
              <circle cx={EX} cy={l.y} r="9" fill="var(--ink-strong)" />
              <text x={EX + 16} y={l.y + 5} className="end-label">
                {l.key}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="fig-controls">
        <div className="seg" role="radiogroup" aria-label="Initial angesagte Würfelzahl bei Rundenbeginn">
          <span className="seg-label">Initial angesagte Würfelzahl:</span>
          {LINIEN.slice()
            .reverse()
            .map((l) => (
              <button
                key={l.key}
                type="button"
                role="radio"
                aria-checked={l.key === auswahl}
                className={`seg-btn ${l.key === auswahl ? 'is-active' : ''}`}
                onClick={() => setAuswahl(l.key)}
              >
                <span className="swatch" style={{ background: l.farbe }} />
                {l.key}
              </button>
            ))}
        </div>
        <div className={`fig-readout ${linie?.bereich === 'schande' ? 'is-alert' : ''}`} aria-live="polite">
          {hoverBereich ? (
            <>
              <strong>{BEREICHE[hoverBereich].name}</strong>
            </>
          ) : (
            <>
              <strong>Ansage {linie.key}:</strong> {linie.tendenz} bis Spielende
              {linie.bereich ? (
                <>
                  {' '}– <em>{BEREICHE[linie.bereich].name}</em>
                </>
              ) : null}
              .
            </>
          )}
        </div>
      </div>
    </div>
  );
}
