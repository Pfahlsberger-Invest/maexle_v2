import { useCallback, useEffect, useRef, useState } from 'react';

// Während des Rollens wechseln die Seiten nur zwischen 1 und 2 – es erscheint nie etwas anderes als Mäxle-Augen.
const mäxleAuge = (alt) => (alt === 1 ? 2 : 1);

// MEG-Dienstsiegel: Paragraphenzeichen, "MEG" und zwei Mäxle-Paare (1 + 2).
// Die Würfel überschlagen sich in regelmäßigen Abständen (und beim Klick)
// und landen immer wieder auf einem Mäxle. Die Buchstaben wackeln und schimmern.

const MAEXLE = [1, 2, 1, 2]; // oben: 1 | 2, unten: 1 | 2
const POS = [
  [93, 93],
  [227, 93],
  [93, 227],
  [227, 227],
];
const PIPS = {
  1: [[0, 0]],
  2: [[-9, -9], [9, 9]],
};
const PAUSE_MS = 5200;
const ROLL_MS = 1100;
const FLICKER_MS = 85;
const VERSATZ_MS = 140;

function SiegelWuerfel({ x, y, wert, rollt }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="2" cy="22" rx="17" ry="4" className="sw-schatten" />
      <g className={`sw ${rollt ? 'is-rolling' : 'is-landed'}`}>
        <rect x="-20" y="-20" width="40" height="40" rx="9" fill="url(#sw-koerper)" stroke="#0a1730" strokeWidth="1.5" />
        <rect x="-17" y="-17" width="34" height="34" rx="7" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" />
        <path d="M-15 -12 Q-15 -16 -11 -16 H8" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeLinecap="round" fill="none" />
        {(PIPS[wert] || []).map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={wert === 1 ? 5.4 : 4.4} fill="url(#sw-auge)" />
        ))}
      </g>
    </g>
  );
}

export default function Siegel({ size = 340 }) {
  const [augen, setAugen] = useState(MAEXLE);
  const [rollt, setRollt] = useState([false, false, false, false]);
  const timer = useRef([]);
  const laeuft = useRef(false);

  const aufraeumen = () => {
    timer.current.forEach((t) => clearTimeout(t) || clearInterval(t));
    timer.current = [];
  };

  const wuerfeln = useCallback(() => {
    if (laeuft.current) return;
    laeuft.current = true;
    MAEXLE.forEach((ziel, i) => {
      const start = setTimeout(() => {
        setRollt((r) => r.map((v, j) => (j === i ? true : v)));
        const flacker = setInterval(() => {
          setAugen((a) => a.map((v, j) => (j === i ? mäxleAuge(v) : v)));
        }, FLICKER_MS);
        timer.current.push(flacker);
        const ende = setTimeout(() => {
          clearInterval(flacker);
          setAugen((a) => a.map((v, j) => (j === i ? ziel : v)));
          setRollt((r) => r.map((v, j) => (j === i ? false : v)));
          if (i === MAEXLE.length - 1) laeuft.current = false;
        }, ROLL_MS);
        timer.current.push(ende);
      }, i * VERSATZ_MS);
      timer.current.push(start);
    });
  }, []);

  useEffect(() => {
    const ruhig = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const loop = ruhig ? null : setInterval(wuerfeln, PAUSE_MS);
    const erst = ruhig ? null : setTimeout(wuerfeln, 900);
    return () => {
      clearInterval(loop);
      clearTimeout(erst);
      aufraeumen();
    };
  }, [wuerfeln]);

  return (
    <button
      type="button"
      className="siegel"
      onClick={wuerfeln}
      aria-label="MEG-Siegel – klicken, um die Mäxle-Würfel rollen zu lassen"
      title="Klicken zum Würfeln"
    >
      <svg viewBox="0 0 320 320" width={size} height={size} aria-hidden="true">
        <defs>
          <path id="siegel-ring" d="M160,160 m-134,0 a134,134 0 1,1 268,0 a134,134 0 1,1 -268,0" />
          <radialGradient id="siegel-bg" cx="50%" cy="38%" r="70%">
            <stop offset="0%" stopColor="#fffdf7" />
            <stop offset="100%" stopColor="#e9e1cc" />
          </radialGradient>
          <linearGradient id="siegel-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e7cf8f" />
            <stop offset="45%" stopColor="#b48b3c" />
            <stop offset="100%" stopColor="#7d5c1f" />
          </linearGradient>
          <radialGradient id="siegel-innen" cx="50%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#f2eee4" />
          </radialGradient>
          <linearGradient id="sw-koerper" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2a4a80" />
            <stop offset="55%" stopColor="#14284b" />
            <stop offset="100%" stopColor="#0a1730" />
          </linearGradient>
          <radialGradient id="sw-auge" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#d8dde8" />
          </radialGradient>
          {/* Schimmer, der über die Buchstaben wandert */}
          <linearGradient id="meg-glanz" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="280" y2="40">
            <stop offset="0" stopColor="#14284b" />
            <stop offset="0.38" stopColor="#14284b" />
            <stop offset="0.47" stopColor="#3b5f99" />
            <stop offset="0.5" stopColor="#f1dc9f" />
            <stop offset="0.53" stopColor="#3b5f99" />
            <stop offset="0.62" stopColor="#14284b" />
            <stop offset="1" stopColor="#14284b" />
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              values="-260 0; 260 0; 260 0"
              keyTimes="0; 0.55; 1"
              dur="4.2s"
              repeatCount="indefinite"
            />
          </linearGradient>
          <filter id="meg-schatten" x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#0d1f3c" floodOpacity="0.28" />
          </filter>
        </defs>

        {/* Ränder */}
        <circle cx="160" cy="160" r="157" fill="url(#siegel-bg)" stroke="url(#siegel-gold)" strokeWidth="3" />
        <circle cx="160" cy="160" r="150" fill="none" stroke="var(--ink-strong)" strokeWidth="3" />
        <circle
          cx="160"
          cy="160"
          r="145"
          fill="none"
          stroke="var(--ink-strong)"
          strokeWidth="1"
          strokeDasharray="1.5 4.2"
          opacity="0.55"
        />
        <circle cx="160" cy="160" r="120" fill="url(#siegel-innen)" stroke="var(--ink-strong)" strokeWidth="2" />
        <circle cx="160" cy="160" r="114" fill="none" stroke="url(#siegel-gold)" strokeWidth="1.2" />

        {/* Umlaufende Schrift */}
        <g className="siegel-ring">
          <text fontFamily="var(--font-sans)" fontSize="15" fontWeight="700" fill="var(--ink-strong)">
            <textPath href="#siegel-ring" startOffset="0" textLength="832" lengthAdjust="spacing">
              MÄXLE-ESKALATIONS-GESETZBUCH ✦ 53. AUFLAGE 2026 ✦
            </textPath>
          </text>
        </g>

        {/* Paragraphenzeichen im Hintergrund */}
        <text
          x="160"
          y="238"
          textAnchor="middle"
          fontFamily="var(--font-serif)"
          fontSize="236"
          fill="none"
          stroke="#c3c3c3"
          strokeWidth="8"
          opacity="0.85"
        >
          §
        </text>

        {/* Mäxle-Würfel */}
        {POS.map(([x, y], i) => (
          <SiegelWuerfel key={i} x={x} y={y} wert={augen[i]} rollt={rollt[i]} />
        ))}

        {/* MEG – Buchstaben einzeln, damit sie wackeln können */}
        <g filter="url(#meg-schatten)">
          {[
            ['M', 101],
            ['E', 167],
            ['G', 224],
          ].map(([b, x], i) => (
            <text
              key={b}
              x={x}
              y="187"
              textAnchor="middle"
              fontFamily="var(--font-serif)"
              fontWeight="800"
              fontSize="82"
              fill="url(#meg-glanz)"
              stroke="#0a1730"
              strokeWidth="0.6"
              className="meg-buchstabe"
              style={{ animationDelay: `${i * 0.28}s` }}
            >
              {b}
            </text>
          ))}
        </g>
      </svg>
    </button>
  );
}
