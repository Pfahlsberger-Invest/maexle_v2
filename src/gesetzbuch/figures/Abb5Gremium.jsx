import { useEffect, useRef, useState } from 'react';
import { PARAGRAPHEN } from '../content.js';
import { GesetzText, IconPlay, IconReset } from '../ui.jsx';

// Nachbau der Grafik "Mäxle-Gremium / Eskalationsumfeld" (§ 4).
const INK = 'var(--ink-strong)';

// ---------- Piktogramme (Ursprung: Kopfmitte oben, Höhe ca. 96) ----------
function Mann({ variante = 'hell' }) {
  const jacke = variante === 'dunkel' ? INK : '#fff';
  const hose = variante === 'hell' ? '#fff' : INK;
  return (
    <g>
      <path d="M-15 25 Q-15 20 -10 20 H10 Q15 20 15 25 V58 H-15 Z" fill={jacke} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      {variante !== 'dunkel' && (
        <>
          <line x1="-9.5" y1="28" x2="-9.5" y2="58" stroke={INK} strokeWidth="1.6" />
          <line x1="9.5" y1="28" x2="9.5" y2="58" stroke={INK} strokeWidth="1.6" />
        </>
      )}
      <path d="M-5 20 L0 30 L5 20 Z" fill="#fff" stroke={INK} strokeWidth="1.2" />
      <path d="M-1.8 22 H1.8 L2.8 40 L0 44 L-2.8 40 Z" fill={INK} />
      <rect x="-12.5" y="58" width="10.5" height="38" fill={hose} stroke={INK} strokeWidth="2" />
      <rect x="2" y="58" width="10.5" height="38" fill={hose} stroke={INK} strokeWidth="2" />
      <circle cx="0" cy="9" r="8.5" fill="#fff" stroke={INK} strokeWidth="2" />
    </g>
  );
}

function Frau({ hell = false }) {
  const f = hell ? '#fff' : INK;
  return (
    <g>
      <path d="M-12 25 Q-12 20 -8 20 H8 Q12 20 12 25 V48 H-12 Z" fill={f} stroke={INK} strokeWidth="2" />
      <path d="M-4 20 L0 27 L4 20 Z" fill="#fff" stroke={INK} strokeWidth="1" />
      <path d="M-12 48 H12 L17 75 H-17 Z" fill={f} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <rect x="-8" y="75" width="5" height="21" fill={INK} />
      <rect x="3" y="75" width="5" height="21" fill={INK} />
      <path d="M-10.5 15 Q-12 -1 0 -1 Q12 -1 10.5 15 L10.5 18 H-10.5 Z" fill={INK} />
      <circle cx="0" cy="10" r="7" fill="#fff" stroke={INK} strokeWidth="2" />
    </g>
  );
}

function Kind() {
  return (
    <g>
      <path d="M-10 21 Q-10 16 -6 16 H6 Q10 16 10 21 V42 H-10 Z" fill={INK} />
      <rect x="-8" y="42" width="7" height="22" fill={INK} />
      <rect x="1" y="42" width="7" height="22" fill={INK} />
      <circle cx="0" cy="7.5" r="6.5" fill="#fff" stroke={INK} strokeWidth="2" />
    </g>
  );
}

function Senior() {
  return (
    <g>
      <path d="M-9 28 Q-2 19 11 24 L13 31 L7 60 H-9 Z" fill={INK} />
      <path d="M8 33 L22 46" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M18 46 Q22 39 27 44" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      <line x1="25" y1="45" x2="26" y2="96" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <rect x="-8" y="60" width="6.5" height="36" fill={INK} />
      <rect x="0.5" y="60" width="6.5" height="36" fill={INK} />
      <circle cx="9" cy="14" r="8" fill="#fff" stroke={INK} strokeWidth="2" />
    </g>
  );
}

function Braut() {
  return (
    <g>
      <path d="M2 2 Q-17 8 -19 62 L-5 28 Z" fill="#f4f4f4" stroke={INK} strokeWidth="1.4" />
      <path d="M-9 20 H9 L11 41 L21 96 H-21 L-11 41 Z" fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <line x1="-11" y1="41" x2="11" y2="41" stroke={INK} strokeWidth="1.6" />
      <circle cx="0" cy="10" r="7.5" fill="#fff" stroke={INK} strokeWidth="2" />
    </g>
  );
}

const FIGUR = {
  hell: () => <Mann variante="hell" />,
  hemd: () => <Mann variante="hemd" />,
  dunkel: () => <Mann variante="dunkel" />,
  frau: () => <Frau />,
  frauHell: () => <Frau hell />,
  kind: () => <Kind />,
  senior: () => <Senior />,
  braut: () => <Braut />,
};

function Tempel() {
  return (
    <g fill="#fff" stroke={INK} strokeWidth="2.4" strokeLinejoin="round">
      <path d="M-42 -14 L0 -36 L42 -14 Z" />
      <rect x="-40" y="-14" width="80" height="8" />
      {[-26, -9, 9, 26].map((c) => (
        <g key={c}>
          <rect x={c - 5} y="-6" width="10" height="31" />
          <line x1={c} y1="-3" x2={c} y2="22" strokeWidth="1.4" />
        </g>
      ))}
      <rect x="-42" y="25" width="84" height="6" />
      <rect x="-47" y="31" width="94" height="7" />
    </g>
  );
}

function Uhr({ minuten }) {
  return (
    <g>
      <circle r="31" fill="#fff" stroke={INK} strokeWidth="3" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1="0"
          y1="-26"
          x2="0"
          y2={i % 3 === 0 ? -20 : -23}
          stroke={INK}
          strokeWidth={i % 3 === 0 ? 2.6 : 1.4}
          transform={`rotate(${i * 30})`}
        />
      ))}
      <line x1="0" y1="2" x2="0" y2="-15" stroke={INK} strokeWidth="3.2" strokeLinecap="round" transform={`rotate(${120 + minuten / 12})`} />
      <line x1="0" y1="3" x2="0" y2="-23" stroke={INK} strokeWidth="2" strokeLinecap="round" transform={`rotate(${300 + minuten})`} />
      <circle r="2.6" fill={INK} />
    </g>
  );
}

function GlasFlasche() {
  return (
    <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
      <path d="M0 14 H30 L27 46 H3 Z" fill="#fff" />
      <path d="M2.2 24 H27.8 L27 46 H3 Z" fill={INK} stroke="none" />
      <path d="M8 28 h4 M15 33 h4" stroke="#fff" strokeWidth="2" />
      <path d="M20 16 L32 -2 H40" fill="none" strokeLinecap="round" />
      <path d="M44 46 V12 Q44 6 48 3 V-14 H56 V3 Q60 6 60 12 V46 Z" fill="#fff" />
      <rect x="48" y="20" width="8" height="15" fill="#fff" strokeWidth="1.6" />
    </g>
  );
}

function PersonPlus() {
  return (
    <g fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round">
      <circle cx="0" cy="-12" r="10" />
      <path d="M-24 26 V18 Q-24 4 -10 3 H10 Q24 4 24 18 V26" />
      <path d="M30 -18 V-2 M22 -10 H38" stroke={INK} strokeWidth="5" />
    </g>
  );
}

function Plus({ x, y }) {
  return (
    <g fill="var(--navy)">
      <rect x={x - 17} y={y - 6} width="34" height="12" rx="1.5" />
      <rect x={x - 6} y={y - 17} width="12" height="34" rx="1.5" />
    </g>
  );
}

// ---------- Kandidaten im Eskalationsumfeld ----------
const UMFELD = [
  { id: 'a1', fig: 'hell', x: 466, y: 232, s: 0.66, waehlbar: true },
  { id: 'a2', fig: 'frau', x: 506, y: 232, s: 0.66, waehlbar: true },
  { id: 'a3', fig: 'kind', x: 486, y: 262, s: 0.62 },
  { id: 'b1', fig: 'hemd', x: 650, y: 228, s: 0.54, waehlbar: true },
  { id: 'c1', fig: 'dunkel', x: 454, y: 372, s: 0.66, waehlbar: true },
  { id: 'c2', fig: 'braut', x: 494, y: 372, s: 0.66, waehlbar: true },
  { id: 'd1', fig: 'senior', x: 572, y: 356, s: 0.7, waehlbar: true },
  { id: 'e1', fig: 'hell', x: 652, y: 372, s: 0.62, waehlbar: true },
  { id: 'e2', fig: 'frauHell', x: 688, y: 372, s: 0.62, waehlbar: true },
  { id: 'e3', fig: 'kind', x: 670, y: 400, s: 0.56 },
];

const INFO = {
  gremium: { titel: 'Mäxle-Gremium', abs: [2] },
  mitglieder: { titel: 'Aktive Eskalationsgruppenmitglieder', abs: [2, 4] },
  temp: { titel: 'Wechselndes temporäres Mitglied', abs: [3] },
  tempel: { titel: 'Gesetzesänderungen', abs: [1] },
  uhr: { titel: 'Zeitkorridor von drei Monaten', abs: [3] },
  wahl: { titel: 'Wahl mit ¾ Mehrheit', abs: [3, 4] },
  umfeld: { titel: 'Eskalationsumfeld', abs: [3], hinweis: 'Person anklicken, um sie als Kandidat:in auszuwählen.' },
  rueck: { titel: 'Temporär auf 3 Monate', abs: [3] },
};

const P4 = PARAGRAPHEN.find((p) => p.nr === 4);

const PHASEN = [
  { key: 'wahl', bis: 1100, text: 'Wahl mit ¾ Mehrheit …' },
  { key: 'kandidat', bis: 1900, text: 'Kandidat:in aus dem Eskalationsumfeld wird bestimmt …' },
  { key: 'reise', bis: 3500, text: 'Einberufung in das Mäxle-Gremium …' },
  { key: 'amt', bis: 5600, text: 'Temporär auf 3 Monate im Amt …' },
];

export default function Abb5Gremium() {
  const [info, setInfo] = useState('gremium');
  const [kandidat, setKandidat] = useState('d1');
  const [ablauf, setAblauf] = useState(null); // { phase, k }
  const [berufen, setBerufen] = useState(null); // id des berufenen Mitglieds
  const pfadRef = useRef(null);
  const raf = useRef(null);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const start = () => {
    cancelAnimationFrame(raf.current);
    setBerufen(null);
    setInfo('wahl');
    const t0 = performance.now();
    const step = (t) => {
      const dt = t - t0;
      const idx = PHASEN.findIndex((p) => dt < p.bis);
      if (idx === -1) {
        setAblauf({ phase: 'fertig', k: 1 });
        setBerufen(kandidat);
        setInfo('temp');
        return;
      }
      const von = idx === 0 ? 0 : PHASEN[idx - 1].bis;
      const k = (dt - von) / (PHASEN[idx].bis - von);
      const phase = PHASEN[idx].key;
      setAblauf({ phase, k });
      if (phase === 'reise' || phase === 'amt') setBerufen(phase === 'amt' ? kandidat : null);
      if (phase === 'kandidat') setInfo('umfeld');
      if (phase === 'reise') setInfo('rueck');
      if (phase === 'amt') setInfo('uhr');
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const reset = () => {
    cancelAnimationFrame(raf.current);
    setAblauf(null);
    setBerufen(null);
    setInfo('gremium');
  };

  const phase = ablauf?.phase;
  const laeuft = ablauf && phase !== 'fertig';

  // Token entlang des Rückpfeils
  let token = null;
  if (phase === 'reise' && pfadRef.current) {
    const len = pfadRef.current.getTotalLength();
    const e = ablauf.k < 0.5 ? 2 * ablauf.k * ablauf.k : 1 - Math.pow(-2 * ablauf.k + 2, 2) / 2;
    const p = pfadRef.current.getPointAtLength(e * len);
    token = p;
  }
  const minuten = phase === 'amt' ? ablauf.k * 360 * 3 : phase === 'fertig' ? 0 : 0;

  const hover = (key) => ({
    onPointerEnter: () => !laeuft && setInfo(key),
    onFocus: () => !laeuft && setInfo(key),
    tabIndex: 0,
  });

  const kand = UMFELD.find((u) => u.id === kandidat);
  const tempFigur = berufen ? UMFELD.find((u) => u.id === berufen)?.fig : 'frau';
  const i = INFO[info];

  return (
    <div className="abb5">
      <svg viewBox="0 0 760 560" className="fig-svg" role="img" aria-label="Mäxle-Gremium und Eskalationsumfeld">
        <defs>
          <marker id="g-pfeil" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--navy)" />
          </marker>
        </defs>

        {/* ---------------- Mäxle-Gremium ---------------- */}
        <g className={`g-zone ${info === 'gremium' ? 'is-hot' : ''}`} {...hover('gremium')}>
          <rect x="40" y="70" width="320" height="262" className="dash-box" />
          <rect x="60" y="58" width="150" height="26" fill="var(--fig-bg)" />
          <text x="72" y="77" className="box-title">
            Mäxle-Gremium
          </text>
          <rect x="296" y="36" width="52" height="64" fill="var(--fig-bg)" />
          <text x="322" y="92" textAnchor="middle" className="para-glyph">
            §
          </text>
        </g>

        <g className={`g-hit ${info === 'mitglieder' ? 'is-hot' : ''}`} {...hover('mitglieder')}>
          <rect x="70" y="96" width="156" height="104" fill="transparent" />
          <g transform="translate(96 100)">
            <Mann variante="hemd" />
          </g>
          <g transform="translate(148 100)">
            <Mann variante="hell" />
          </g>
          <g transform="translate(200 100)">
            <Mann variante="dunkel" />
          </g>
          <path d="M76 206 v8 H220 v-8 M148 214 v10" fill="none" stroke={INK} strokeWidth="2" />
        </g>

        <g className={`g-hit ${info === 'temp' ? 'is-hot' : ''} ${berufen ? 'is-new' : ''}`} {...hover('temp')}>
          <rect x="232" y="96" width="110" height="104" fill="transparent" />
          <Plus x={248} y={150} />
          <g transform="translate(306 100)" key={tempFigur}>
            <g className={berufen ? 'pop-in' : ''}>{FIGUR[tempFigur]()}</g>
          </g>
          {berufen && (
            <g className="badge-neu">
              <rect x="288" y="203" width="36" height="18" rx="9" />
              <text x="306" y="216" textAnchor="middle">
                neu
              </text>
            </g>
          )}
        </g>

        <g className={`g-hit ${info === 'tempel' ? 'is-hot' : ''}`} {...hover('tempel')}>
          <rect x="96" y="222" width="104" height="84" fill="transparent" />
          <g transform="translate(148 266)">
            <Tempel />
          </g>
        </g>

        <g className={`g-hit ${info === 'uhr' ? 'is-hot' : ''}`} {...hover('uhr')}>
          <circle cx="306" cy="268" r="38" fill="transparent" />
          <g transform="translate(306 268)">
            <Uhr minuten={minuten} />
          </g>
        </g>

        {/* ---------------- Wahl-Pfeil ---------------- */}
        <g className={`g-arrow ${info === 'wahl' ? 'is-hot' : ''} ${phase === 'wahl' ? 'is-flow' : ''}`} {...hover('wahl')}>
          <path d="M380 118 C 420 70, 486 74, 502 150" className="arrow-hit" />
          <path d="M380 118 C 420 70, 486 74, 502 150" className="arrow-path" markerEnd="url(#g-pfeil)" />
          <text x="516" y="112" className="arrow-label">
            Wahl mit ¾ Mehrheit
          </text>
        </g>

        {/* ---------------- Eskalationsumfeld ---------------- */}
        <g className={`g-zone ${info === 'umfeld' ? 'is-hot' : ''}`} {...hover('umfeld')}>
          <rect x="410" y="190" width="320" height="300" className="dash-box" />
          <rect x="430" y="178" width="164" height="26" fill="var(--fig-bg)" />
          <text x="442" y="197" className="box-title">
            Eskalationsumfeld
          </text>
          <rect x="652" y="150" width="70" height="60" fill="var(--fig-bg)" />
          <g transform="translate(660 160) scale(0.82)">
            <GlasFlasche />
          </g>
        </g>

        {UMFELD.map((u) => {
          const gewaehlt = kandidat === u.id;
          const istWeg = berufen === u.id || (phase === 'reise' && kandidat === u.id);
          return (
            <g
              key={u.id}
              className={`kandidat ${u.waehlbar ? 'is-waehlbar' : ''} ${gewaehlt ? 'is-selected' : ''} ${
                phase === 'kandidat' && gewaehlt ? 'is-pulse' : ''
              } ${istWeg ? 'is-gone' : ''}`}
              transform={`translate(${u.x} ${u.y}) scale(${u.s})`}
              onClick={() => {
                if (!u.waehlbar || laeuft) return;
                setKandidat(u.id);
                setInfo('umfeld');
                if (phase === 'fertig') {
                  setAblauf(null);
                  setBerufen(null);
                }
              }}
              onPointerEnter={() => !laeuft && setInfo('umfeld')}
              role={u.waehlbar ? 'button' : undefined}
              tabIndex={u.waehlbar ? 0 : undefined}
              aria-label={u.waehlbar ? 'Als Kandidat:in auswählen' : undefined}
              onKeyDown={(e) => {
                if (u.waehlbar && !laeuft && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  setKandidat(u.id);
                }
              }}
            >
              {gewaehlt && <ellipse cx="0" cy="98" rx="26" ry="6" className="kandidat-shadow" />}
              {FIGUR[u.fig]()}
            </g>
          );
        })}

        {/* ---------------- Rückpfeil ---------------- */}
        <g className={`g-arrow ${info === 'rueck' ? 'is-hot' : ''} ${phase === 'reise' ? 'is-flow' : ''}`} {...hover('rueck')}>
          <path d="M404 446 C 392 492, 318 492, 318 350" className="arrow-hit" />
          <path ref={pfadRef} d="M404 446 C 392 492, 318 492, 318 350" className="arrow-path" markerEnd="url(#g-pfeil)" />
          <g transform="translate(250 488)">
            <PersonPlus />
          </g>
          <text x="262" y="540" textAnchor="middle" className="arrow-label">
            Temporär auf 3 Monate
          </text>
        </g>

        {token && (
          <g transform={`translate(${token.x} ${token.y - 30}) scale(0.5)`} className="token">
            {FIGUR[kand.fig]()}
          </g>
        )}
      </svg>

      <div className="fig-controls">
        <div className="legend">
          <button type="button" className="btn btn-primary btn-sm" onClick={start} disabled={laeuft}>
            <IconPlay /> Berufung durchspielen
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={reset} disabled={!ablauf}>
            <IconReset /> Zurücksetzen
          </button>
          <span className="legend-note">
            {laeuft
              ? PHASEN.find((p) => p.key === phase)?.text
              : phase === 'fertig'
                ? 'Berufen – das neue Mitglied ist temporär auf 3 Monate im Mäxle-Gremium.'
                : 'Elemente anklicken oder überfahren; Kandidat:in im Eskalationsumfeld wählen.'}
          </span>
        </div>
        <div className="fig-info" aria-live="polite">
          <div className="fig-info-title">{i.titel}</div>
          {i.hinweis && <p className="fig-info-hint">{i.hinweis}</p>}
          {i.abs.map((n) => {
            const a = P4.absaetze.find((x) => x.nr === n);
            return (
              <p key={n} className="fig-info-quote">
                <a href={`#p4-a${n}`} className="ref-link">
                  § 4 Abs. {n}
                </a>{' '}
                <GesetzText text={a.text} />
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
}
