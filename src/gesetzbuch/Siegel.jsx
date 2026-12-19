import { useEffect, useRef, useState } from 'react';
import { DiePips, zufallsAuge } from './ui.jsx';

// Nachbau des MEG-Logos (Paragraphenzeichen, vier Würfel, "MEG") als Dienstsiegel.
// Klick auf das Siegel würfelt die vier Würfel neu.
export default function Siegel({ size = 340 }) {
  const [augen, setAugen] = useState([1, 1, 2, 3]);
  const [rolling, setRolling] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);

  const wuerfeln = () => {
    if (rolling) return;
    setRolling(true);
    let n = 0;
    timer.current = setInterval(() => {
      n += 1;
      setAugen([zufallsAuge(), zufallsAuge(), zufallsAuge(), zufallsAuge()]);
      if (n > 8) {
        clearInterval(timer.current);
        setRolling(false);
      }
    }, 75);
  };

  const pos = [
    [74, 74],
    [208, 74],
    [74, 208],
    [208, 208],
  ];

  return (
    <button
      type="button"
      className={`siegel ${rolling ? 'is-rolling' : ''}`}
      onClick={wuerfeln}
      aria-label="MEG-Siegel – klicken zum Würfeln"
      title="Klicken zum Würfeln"
    >
      <svg viewBox="0 0 320 320" width={size} height={size} role="img" aria-hidden="true">
        <defs>
          <path id="siegel-ring" d="M160,160 m-134,0 a134,134 0 1,1 268,0 a134,134 0 1,1 -268,0" />
          <radialGradient id="siegel-bg" cx="50%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#fffdf8" />
            <stop offset="100%" stopColor="#ece6d6" />
          </radialGradient>
        </defs>
        <circle cx="160" cy="160" r="156" fill="url(#siegel-bg)" stroke="var(--gold)" strokeWidth="2" />
        <circle cx="160" cy="160" r="150" fill="none" stroke="var(--ink-strong)" strokeWidth="3" />
        <circle cx="160" cy="160" r="118" fill="#fff" stroke="var(--ink-strong)" strokeWidth="1.5" />
        <g className="siegel-ring">
          <text fontFamily="var(--font-sans)" fontSize="15" fontWeight="700" fill="var(--ink-strong)">
            <textPath href="#siegel-ring" startOffset="0" textLength="832" lengthAdjust="spacing">
              MÄXLE-ESKALATIONS-GESETZBUCH ✦ 53. AUFLAGE 2026 ✦
            </textPath>
          </text>
        </g>
        <text
          x="160"
          y="238"
          textAnchor="middle"
          fontFamily="var(--font-serif)"
          fontSize="240"
          fill="none"
          stroke="#b9b9b9"
          strokeWidth="9"
        >
          §
        </text>
        {pos.map(([x, y], i) => (
          <g key={i} className="siegel-die">
            <DiePips value={augen[i]} x={x} y={y} size={38} rx={14} dark />
          </g>
        ))}
        <text
          x="160"
          y="186"
          textAnchor="middle"
          fontFamily="var(--font-serif)"
          fontWeight="800"
          fontSize="82"
          letterSpacing="-2"
          fill="var(--ink-strong)"
        >
          MEG
        </text>
      </svg>
    </button>
  );
}
