import { useEffect, useRef, useState } from 'react';
import { IconPlay } from '../ui.jsx';

// Nachbau der Grafik "Risikobereitschaft / Zeit bis Spielende".
const X0 = 80;
const Y0 = 400;
const W = 400;
const H = 300;

const KURVEN = [
  { key: 'esk', name: 'Eskalationsstrategie', farbe: 'var(--c-red)', f: (x) => 1 - Math.pow(1 - x, 2.3) },
  { key: 'neu', name: 'Neutrale Strategie', farbe: 'var(--c-yellow)', f: (x) => x, zusatz: 'Voddi-Linie' },
  { key: 'pus', name: 'Pussy Strategie', farbe: 'var(--c-green)', f: (x) => Math.pow(x, 2.5) },
];

const px = (x) => X0 + x * W;
const py = (y) => Y0 - y * H;

function pfad(f) {
  const pts = [];
  for (let i = 0; i <= 60; i += 1) {
    const x = i / 60;
    pts.push(`${i === 0 ? 'M' : 'L'}${px(x).toFixed(1)},${py(f(x)).toFixed(1)}`);
  }
  return pts.join(' ');
}

export default function Abb3Risiko() {
  const [cursor, setCursor] = useState(null); // 0..1
  const [fokus, setFokus] = useState(null);
  const [spielt, setSpielt] = useState(false);
  const svgRef = useRef(null);
  const raf = useRef(null);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const abspielen = () => {
    cancelAnimationFrame(raf.current);
    setSpielt(true);
    const start = performance.now();
    const dauer = 3200;
    const step = (t) => {
      const k = Math.min(1, (t - start) / dauer);
      setCursor(k);
      if (k < 1) raf.current = requestAnimationFrame(step);
      else setSpielt(false);
    };
    raf.current = requestAnimationFrame(step);
  };

  const onMove = (e) => {
    if (spielt) return;
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const x = (p.x - X0) / W;
    setCursor(x < 0 || x > 1 ? null : Math.max(0, Math.min(1, x)));
  };

  const aktiv = (k) => !fokus || fokus === k;

  return (
    <div className="abb3">
      <svg
        ref={svgRef}
        viewBox="0 0 560 470"
        className="fig-svg chart-svg"
        role="img"
        aria-label="Risikobereitschaft im Zeitverlauf bis Spielende: Eskalationsstrategie, Neutrale Strategie (Voddi-Linie), Pussy Strategie"
        onPointerMove={onMove}
        onPointerLeave={() => !spielt && setCursor(null)}
      >
        <defs>
          <marker id="r-pfeil" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-strong)" />
          </marker>
        </defs>
        <rect x={X0} y={Y0 - H - 20} width={W + 20} height={H + 20} fill="transparent" />

        {/* Achsen */}
        <line x1={X0} y1={Y0 + 2} x2={X0} y2={Y0 - H - 28} stroke="var(--ink-strong)" strokeWidth="4" markerEnd="url(#r-pfeil)" />
        <line x1={X0 - 2} y1={Y0} x2={X0 + W + 28} y2={Y0} stroke="var(--ink-strong)" strokeWidth="4" markerEnd="url(#r-pfeil)" />
        <text className="axis-label" transform={`translate(${X0 - 22} ${Y0 - H + 40}) rotate(-90)`} textAnchor="end">
          Risikobereitschaft
        </text>
        <text className="axis-label" x={X0 + W + 10} y={Y0 + 32} textAnchor="end">
          Zeit bis Spielende
        </text>

        {/* Kurven */}
        {KURVEN.map((k) => (
          <path
            key={k.key}
            d={pfad(k.f)}
            fill="none"
            stroke={k.farbe}
            strokeWidth={fokus === k.key ? 5 : 3.2}
            strokeLinecap="round"
            className={`kurve ${aktiv(k.key) ? '' : 'is-dim'}`}
            onPointerEnter={() => setFokus(k.key)}
            onPointerLeave={() => setFokus(null)}
          />
        ))}

        {/* Voddi-Linie Beschriftung */}
        <text
          className={`curve-note ${aktiv('neu') ? '' : 'is-dim'}`}
          transform={`translate(${px(0.4)} ${py(0.4) - 8}) rotate(${(-Math.atan2(H, W) * 180) / Math.PI})`}
          textAnchor="middle"
        >
          Voddi-Linie
        </text>

        {/* Beschriftungen mit Führungslinien */}
        <g className={`leader ${aktiv('esk') ? '' : 'is-dim'}`}>
          <line x1={px(0.25)} y1={py(KURVEN[0].f(0.25))} x2={px(0.22)} y2={Y0 - H + 12} />
          <text x={px(0.22)} y={Y0 - H + 2} textAnchor="middle" className="series-label">
            Eskalationsstrategie
          </text>
        </g>
        <g className={`leader ${aktiv('neu') ? '' : 'is-dim'}`}>
          <line x1={px(0.58)} y1={py(0.58)} x2={px(0.76)} y2={Y0 - H - 28} />
          <text x={px(0.76)} y={Y0 - H - 36} textAnchor="middle" className="series-label">
            Neutrale Strategie
          </text>
        </g>
        <g className={`leader ${aktiv('pus') ? '' : 'is-dim'}`}>
          <line x1={px(0.8)} y1={py(KURVEN[2].f(0.8))} x2={px(0.93)} y2={py(0.26)} />
          <text x={px(0.93)} y={py(0.26) + 20} textAnchor="middle" className="series-label">
            Pussy Strategie
          </text>
        </g>

        {/* Spielende */}
        <circle cx={px(1)} cy={py(1)} r="8" fill="var(--ink-strong)" />
        <text x={px(1) + 14} y={py(1) + 5} className="curve-note">
          Spielende
        </text>

        {/* Cursor */}
        {cursor !== null && (
          <g className="cursor">
            <line x1={px(cursor)} y1={Y0} x2={px(cursor)} y2={Y0 - H} />
            {KURVEN.map((k) =>
              aktiv(k.key) ? (
                <circle key={k.key} cx={px(cursor)} cy={py(k.f(cursor))} r="6.5" fill="#fff" stroke={k.farbe} strokeWidth="3.5" />
              ) : null
            )}
          </g>
        )}
      </svg>

      <div className="fig-controls">
        <div className="legend" role="group" aria-label="Strategie hervorheben">
          {KURVEN.map((k) => (
            <button
              key={k.key}
              type="button"
              className={`legend-item ${fokus === k.key ? 'is-active' : ''}`}
              onClick={() => setFokus((f) => (f === k.key ? null : k.key))}
              aria-pressed={fokus === k.key}
            >
              <span className="swatch" style={{ background: k.farbe }} />
              {k.name}
              {k.zusatz && <em className="legend-sub"> ({k.zusatz})</em>}
            </button>
          ))}
          <button type="button" className="btn btn-ghost btn-sm" onClick={abspielen} disabled={spielt}>
            <IconPlay /> Spielverlauf abspielen
          </button>
        </div>
        <div className="fig-readout" aria-live="polite">
          {cursor === null ? (
            <>Mit der Maus über das Diagramm fahren oder den Spielverlauf abspielen.</>
          ) : (
            <div className="readout-grid">
              <span className="readout-row readout-row-head">
                <span className="swatch swatch-empty" />
                <span className="readout-key">Spielfortschritt</span>
                <span className="readout-bar">
                  <span style={{ width: `${cursor * 100}%`, background: 'var(--ink-strong)' }} />
                </span>
                <span className="readout-val">{Math.round(cursor * 100)} %</span>
              </span>
              {KURVEN.map((k) => (
                <span key={k.key} className={`readout-row ${aktiv(k.key) ? '' : 'is-dim'}`}>
                  <span className="swatch" style={{ background: k.farbe }} />
                  <span className="readout-key">{k.name}</span>
                  <span className="readout-bar">
                    <span style={{ width: `${k.f(cursor) * 100}%`, background: k.farbe }} />
                  </span>
                  <span className="readout-val">{Math.round(k.f(cursor) * 100)} %</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
