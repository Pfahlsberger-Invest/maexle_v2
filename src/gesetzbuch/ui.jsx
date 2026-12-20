import { Fragment, createContext, useContext, useEffect, useRef, useState } from 'react';
import { findeAbsatz, gendern } from './content.js';

// Ansprache im Gesetzestext: 'm' = Mitspieler (er), 'w' = Mitspielerin (sie).
export const GenusContext = createContext('m');
export const useGenus = () => useContext(GenusContext);

// ---------------------------------------------------------------------------
// Würfel-Logik (§ 2 Abs. 1)
// ---------------------------------------------------------------------------
export const REIHENFOLGE = [31, 32, 41, 42, 43, 51, 52, 53, 54, 61, 62, 63, 64, 65, 11, 22, 33, 44, 55, 66, 21];

export function wurfWert(a, b) {
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  return hi * 10 + lo;
}

export function wurfAugen(wert) {
  return [Math.floor(wert / 10), wert % 10];
}

export function wurfArt(wert) {
  if (wert === 21) return 'Mäxle';
  if (wert % 11 === 0) return 'Pasch';
  return 'Normaler Wurf';
}

export const fmt = (n) =>
  typeof n === 'number' ? n.toLocaleString('de-DE', { maximumFractionDigits: 1 }) : n;

export const zufallsAuge = () => 1 + Math.floor(Math.random() * 6);

// ---------------------------------------------------------------------------
// Würfel
// ---------------------------------------------------------------------------
const PIPS = {
  1: [[50, 50]],
  2: [[29, 29], [71, 71]],
  3: [[27, 27], [50, 50], [73, 73]],
  4: [[29, 29], [71, 29], [29, 71], [71, 71]],
  5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
  6: [[29, 25], [71, 25], [29, 50], [71, 50], [29, 75], [71, 75]],
};

export function DiePips({ value, x = 0, y = 0, size = 100, dark = false, rx = 18 }) {
  const k = size / 100;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect
        x="3"
        y="3"
        width="94"
        height="94"
        rx={rx}
        fill={dark ? 'var(--ink-strong)' : '#fff'}
        stroke="var(--ink-strong)"
        strokeWidth="5"
      />
      {(PIPS[value] || []).map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="9.5" fill={dark ? '#fff' : 'var(--ink-strong)'} />
      ))}
    </g>
  );
}

export function Die({ value, size = 40, rolling = false, onClick, label, className = '' }) {
  const svg = (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" className="die-svg">
      <DiePips value={value} />
    </svg>
  );
  if (!onClick) return <span className={`die ${rolling ? 'is-rolling' : ''} ${className}`}>{svg}</span>;
  return (
    <button
      type="button"
      className={`die die-btn ${rolling ? 'is-rolling' : ''} ${className}`}
      onClick={onClick}
      aria-label={label || `Würfel zeigt ${value}`}
    >
      {svg}
    </button>
  );
}

// Rollt zwei Würfel mit kurzer Animation und liefert das Ergebnis an onDone.
export function useWuerfelRoll(onDone) {
  const [rolling, setRolling] = useState(false);
  const [faces, setFaces] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);
  const roll = () => {
    if (rolling) return;
    setRolling(true);
    let ticks = 0;
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      ticks += 1;
      const a = zufallsAuge();
      const b = zufallsAuge();
      setFaces([a, b]);
      if (ticks >= 9) {
        clearInterval(timer.current);
        setRolling(false);
        setFaces(null);
        onDone(a, b);
      }
    }, 70);
  };
  return { rolling, faces, roll };
}

// ---------------------------------------------------------------------------
// Querverweise im Gesetzestext ("§1 Absatz (2)", "§3 (4)", "§4", ...)
// ---------------------------------------------------------------------------
const TOKEN =
  /§(\d)(?:\s+Absatz\s+\((\d+)\)|\s+Absatz\s+(\d+)(?:\s+Satz\s+(\d+))?|\s+\((\d+)\))?|\(\*zensiert\*\)|siehe nächste Grafik/g;

function kuerze(text, max = 260) {
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, '') + ' …';
}

function RefLink({ p, a, n, children }) {
  const genus = useGenus();
  const ziel = findeAbsatz(p, a);
  const href = a ? (n ? `#p${p}-a${a}-n${n}` : `#p${p}-a${a}`) : `#p${p}`;
  let vorschau = null;
  if (ziel?.par) {
    const abs = ziel.abs || ziel.par.absaetze[0];
    const punkt = n && abs?.punkte?.find((x) => x.nr === `${n}.`);
    vorschau = (
      <>
        <span className="ref-pop-head">
          § {p}
          {a ? ` Abs. ${a}` : ''}
          {punkt ? ` Nr. ${n}` : ''} · {ziel.par.titel}
        </span>
        <span className="ref-pop-text">{kuerze(gendern(punkt ? punkt.text : abs.text, genus))}</span>
      </>
    );
  }
  // Popover beim Einblenden horizontal im Viewport halten
  const ausrichten = (e) => {
    const pop = e.currentTarget.querySelector('.ref-pop');
    if (!pop) return;
    pop.style.setProperty('--shift', '0px');
    requestAnimationFrame(() => {
      const r = pop.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      let shift = 0;
      if (r.right > vw - 12) shift = vw - 12 - r.right;
      if (r.left + shift < 12) shift = 12 - r.left;
      pop.style.setProperty('--shift', `${Math.round(shift)}px`);
    });
  };
  return (
    <span className="ref" onPointerEnter={ausrichten} onFocus={ausrichten}>
      <a href={href} className="ref-link">
        {children}
      </a>
      {vorschau && (
        <span className="ref-pop" role="tooltip">
          {vorschau}
        </span>
      )}
    </span>
  );
}

export function GesetzText({ text: quelle }) {
  const text = gendern(quelle, useGenus());
  const teile = [];
  let last = 0;
  let m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(text))) {
    if (m.index > last) teile.push(text.slice(last, m.index));
    const roh = m[0];
    if (roh === '(*zensiert*)') {
      teile.push(
        <span key={m.index}>
          (<span className="zensiert" title="zensiert">zensiert</span>)
        </span>
      );
    } else if (roh === 'siehe nächste Grafik') {
      teile.push(
        <a key={m.index} href="#abb-1" className="ref-link">
          {roh}
        </a>
      );
    } else {
      const p = Number(m[1]);
      const a = Number(m[2] || m[3] || m[5]) || null;
      const n = Number(m[4]) || null;
      teile.push(
        <RefLink key={m.index} p={p} a={a} n={n}>
          {roh}
        </RefLink>
      );
    }
    last = m.index + roh.length;
  }
  if (last < text.length) teile.push(text.slice(last));
  return teile.map((t, i) => <Fragment key={i}>{t}</Fragment>);
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------
export function IconArrowUpRight(props) {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path d="M6 14 14 6M7.5 6H14v6.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconLink(props) {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" {...props}>
      <path
        d="M8.5 11.5a3.2 3.2 0 0 0 4.6.2l2.4-2.4a3.2 3.2 0 0 0-4.6-4.6l-1 1M11.5 8.5a3.2 3.2 0 0 0-4.6-.2L4.5 10.7a3.2 3.2 0 0 0 4.6 4.6l1-1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconPrint(props) {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path d="M5.5 7V3.5h9V7M5.5 14H3.5V8.5a1.5 1.5 0 0 1 1.5-1.5h10a1.5 1.5 0 0 1 1.5 1.5V14h-2" strokeLinejoin="round" />
      <path d="M5.5 11.5h9v5h-9z" strokeLinejoin="round" />
    </svg>
  );
}

export function IconPlay(props) {
  return (
    <svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor" {...props}>
      <path d="M6 4.2v11.6L15.5 10z" />
    </svg>
  );
}

export function IconReset(props) {
  return (
    <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path d="M4 10a6 6 0 1 0 1.8-4.3M4 3.5v3.2h3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
