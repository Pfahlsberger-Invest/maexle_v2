import { useState } from 'react';
import { useGenus } from '../ui.jsx';
import { gendern } from '../content.js';

// Nachbau der Grafik "Zielkonflikt". Der Regler verschiebt die Spielsituation
// zwischen den beiden Zielen; das gefährdete Ziel und seine Strategie werden hervorgehoben.
const ZIELE = {
  links: {
    zeilen: ['{Mitspieler|Mitspielerinnen}', 'betrunkener', 'machen als man', 'selbst ist'],
    strategie: ['Taktisches Spiel', 'mit richtigem Verhältnis aus', 'Lüge und Wahrheit'],
  },
  rechts: {
    zeilen: ['Am Spielende nicht', 'betrunken genug', 'sein, um zu', 'eskalieren'],
    strategie: ['Solidarisches', 'Mittrinkszenario einleiten', 'oder Risiko erhöhen'],
  },
};

function Ziel({ seite, x, aktiv, gedimmt, onSelect }) {
  const genus = useGenus();
  const z = { ...ZIELE[seite], zeilen: ZIELE[seite].zeilen.map((t) => gendern(t, genus)) };
  const cx = x + 185;
  return (
    <g
      className={`zk-ziel ${aktiv ? 'is-active' : ''} ${gedimmt ? 'is-dim' : ''}`}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect())}
      aria-label={`${z.zeilen.join(' ')} – Strategie: ${z.strategie.join(' ')}`}
    >
      <rect className="zk-box" x={x} y="78" width="370" height="270" rx="2" />
      <ellipse className="zk-ellipse" cx={cx} cy="213" rx="138" ry="68" />
      <text className="zk-ellipse-text" x={cx} y="178" textAnchor="middle">
        {z.zeilen.map((t, i) => (
          <tspan key={i} x={cx} dy={i === 0 ? 0 : 24}>
            {t}
          </tspan>
        ))}
      </text>
      {aktiv && (
        <text className="zk-alarm" x={x + 185} y="66" textAnchor="middle">
          ▲ Ziel gefährdet
        </text>
      )}
      <text className="zk-strategie" x={x + 22} y="392">
        <tspan className="zk-strategie-label">Strategie:</tspan>
        <tspan> {z.strategie[0]}</tspan>
        {z.strategie.slice(1).map((t, i) => (
          <tspan key={i} x={x + 22} dy="30">
            {t}
          </tspan>
        ))}
      </text>
    </g>
  );
}

export default function Abb2Zielkonflikt() {
  const genus = useGenus();
  const [lage, setLage] = useState(0); // -100 (selbst zu betrunken) … +100 (selbst zu nüchtern)
  const gefaehrdet = lage <= -25 ? 'links' : lage >= 25 ? 'rechts' : null;
  const markerX = 450 + (lage / 100) * 80;

  return (
    <div className="abb2">
      <svg viewBox="0 40 900 460" className="fig-svg" role="img" aria-label="Zielkonflikt">
        <defs>
          <marker id="zk-pfeil" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-strong)" />
          </marker>
        </defs>
        <Ziel
          seite="links"
          x={20}
          aktiv={gefaehrdet === 'links'}
          gedimmt={gefaehrdet === 'rechts'}
          onSelect={() => setLage(-75)}
        />
        <Ziel
          seite="rechts"
          x={510}
          aktiv={gefaehrdet === 'rechts'}
          gedimmt={gefaehrdet === 'links'}
          onSelect={() => setLage(75)}
        />
        <line
          x1="345"
          y1="213"
          x2="555"
          y2="213"
          stroke="var(--ink-strong)"
          strokeWidth="4"
          markerStart="url(#zk-pfeil)"
          markerEnd="url(#zk-pfeil)"
        />
        <g className="zk-marker" style={{ transform: `translateX(${markerX}px)` }}>
          <circle cx="0" cy="213" r="13" />
          <circle cx="0" cy="213" r="5" className="zk-marker-core" />
        </g>
      </svg>

      <div className="fig-controls">
        <label className="range-label" htmlFor="zk-range">
          Spielsituation verschieben
        </label>
        <input
          id="zk-range"
          type="range"
          min="-100"
          max="100"
          step="1"
          value={lage}
          onChange={(e) => setLage(Number(e.target.value))}
          className="range"
        />
        <div className="range-scale">
          <span>Selbst betrunkener als die {genus === 'w' ? 'Mitspielerinnen' : 'Mitspieler'}</span>
          <span>ausgewogen</span>
          <span>Selbst zu nüchtern</span>
        </div>
        <div className={`fig-readout ${gefaehrdet ? 'is-alert' : ''}`} aria-live="polite">
          {gefaehrdet ? (
            <>
              <strong>Gefährdetes Ziel:</strong> {gendern(ZIELE[gefaehrdet].zeilen.join(' '), genus)}.{' '}
              <strong>Strategie:</strong> {ZIELE[gefaehrdet].strategie.join(' ')}.
            </>
          ) : (
            <>Beide Ziele sind im Gleichgewicht – den Regler verschieben oder ein Ziel anklicken.</>
          )}
        </div>
      </div>
    </div>
  );
}
