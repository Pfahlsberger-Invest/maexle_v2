import { useEffect, useMemo, useState } from 'react';
import { ABBILDUNGEN, FUSSZEILE, GESETZ_TITEL, PARAGRAPHEN, PRAEAMBEL, TITELBLATT, gendern } from './content.js';
import { GenusContext, useGenus, GesetzText, IconArrowUpRight, IconLink, IconPrint } from './ui.jsx';
import Siegel from './Siegel.jsx';
import Ruhmeshalle from './Ruhmeshalle.jsx';
import { GaestebuchBanner, GaestebuchDialog, IconFeder, useGaestebuch } from './Gaestebuch.jsx';
import Abb1Wahrscheinlichkeiten from './figures/Abb1Wahrscheinlichkeiten.jsx';
import Abb2Zielkonflikt from './figures/Abb2Zielkonflikt.jsx';
import Abb3Risiko from './figures/Abb3Risiko.jsx';
import Abb4Ehre from './figures/Abb4Ehre.jsx';
import Abb5Gremium from './figures/Abb5Gremium.jsx';

const APP_URL = '/scoreboard/';

const FIGUR_KOMPONENTE = {
  1: Abb1Wahrscheinlichkeiten,
  2: Abb2Zielkonflikt,
  3: Abb3Risiko,
  4: Abb4Ehre,
  5: Abb5Gremium,
};

const HINWEIS = {
  1: 'Würfel einstellen, würfeln oder eine Zeile wählen.',
  2: 'Regler verschieben oder ein Ziel anklicken.',
  3: 'Über das Diagramm fahren, Strategie wählen oder abspielen.',
  4: 'Ansage wählen oder Linien und Bereiche überfahren.',
  5: 'Elemente überfahren, Kandidat:in wählen und Berufung abspielen.',
};

// ---------------------------------------------------------------------------
function OpenAppButton({ className = '' }) {
  return (
    <a href={APP_URL} className={`btn btn-app ${className}`} title="Mäxle Score-Board öffnen">
      Open App <IconArrowUpRight />
    </a>
  );
}

function Kopfzeile({ aktiv }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a href="#top" className="brand" aria-label="Zum Seitenanfang">
          <span className="brand-mark" aria-hidden="true">
            §
          </span>
          <span className="brand-text">
            <span className="brand-abbr">MEG</span>
            <span className="brand-full">Mäxle-Eskalations-Gesetzbuch</span>
          </span>
        </a>
        <nav className="topnav" aria-label="Hauptnavigation">
          <a href="#praeambel" className={aktiv === 'praeambel' ? 'is-active' : ''}>
            Präambel
          </a>
          <a href="#gaestebuch" className={aktiv === 'gaestebuch' ? 'is-active' : ''}>
            Gästebuch
          </a>
          <a href="#gesetz" className={aktiv?.startsWith('p') && aktiv !== 'praeambel' ? 'is-active' : ''}>
            Gesetzestext
          </a>
          <a href="#abbildungen" className={aktiv === 'abbildungen' ? 'is-active' : ''}>
            Abbildungen
          </a>
        </nav>
        <OpenAppButton />
      </div>
    </header>
  );
}

function Titelblatt({ onGaestebuch }) {
  return (
    <section className="titelblatt" id="top">
      <div className="titelblatt-inner">
        <div className="titelblatt-text">
          <div className="eyebrow">{TITELBLATT.kurz}</div>
          <h1 className="titel">
            Mäxle-Eskalations-<wbr />
            Gesetzbuch
            {' '}
            <span className="titel-abk">(MEG)</span>
          </h1>
          <div className="titel-meta">
            <span>53. Auflage 2026 ©</span>
            <span className="dot" aria-hidden="true" />
            <span>§§ 1–6</span>
            <span className="dot" aria-hidden="true" />
            <span>5 Abbildungen</span>
          </div>
          <p className="titel-intro">{TITELBLATT.intro}</p>
          <div className="titel-actions">
            <a href="#gesetz" className="btn btn-paper">
              Zum Gesetzestext
            </a>
            <button type="button" className="btn btn-outline-light" onClick={onGaestebuch}>
              <IconFeder /> Gästebuch eintragen
            </button>
            <OpenAppButton className="btn-outline-light" />
          </div>
        </div>
        <div className="titelblatt-siegel">
          <Siegel />
        </div>
      </div>
    </section>
  );
}

function Inhaltsverzeichnis({ aktiv }) {
  return (
    <nav className="toc" aria-label="Inhaltsübersicht">
      <div className="toc-head">Inhaltsübersicht</div>
      <ol className="toc-list">
        <li>
          <a href="#praeambel" className={aktiv === 'praeambel' ? 'is-active' : ''}>
            <span className="toc-num" />
            <span>Präambel</span>
          </a>
        </li>
        <li>
          <a href="#gaestebuch" className={aktiv === 'gaestebuch' ? 'is-active' : ''}>
            <span className="toc-num" />
            <span>Gästebuch</span>
          </a>
        </li>
        {PARAGRAPHEN.map((p) => (
          <li key={p.nr}>
            <a href={`#p${p.nr}`} className={aktiv === `p${p.nr}` ? 'is-active' : ''}>
              <span className="toc-num">§ {p.nr}</span>
              <span>{p.titel}</span>
            </a>
          </li>
        ))}
      </ol>
      <div className="toc-head toc-head-2">Abbildungen</div>
      <ol className="toc-list toc-list-fig">
        {ABBILDUNGEN.map((a) => (
          <li key={a.nr}>
            <a href={`#abb-${a.nr}`} className={aktiv === `abb-${a.nr}` ? 'is-active' : ''}>
              <span className="toc-num">Abb. {a.nr}</span>
              <span>{a.titel}</span>
            </a>
          </li>
        ))}
      </ol>
      <div className="toc-app">
        <div className="toc-app-title">Mäxle Score-Board</div>
        <p>Spielstände, Statistik und Schande-Score.</p>
        <OpenAppButton className="btn-sm btn-block" />
      </div>
    </nav>
  );
}

function Praeambel() {
  const [offen, setOffen] = useState(false);
  return (
    <section id="praeambel" className="praeambel" data-spy="praeambel">
      <div className="section-kicker">{PRAEAMBEL.titel}</div>
      <h2 className="section-title">Präambel</h2>
      <p className="praeambel-lead">{PRAEAMBEL.einleitung}</p>
      <button
        type="button"
        className={`btn btn-ghost zitate-toggle ${offen ? 'is-open' : ''}`}
        onClick={() => setOffen((o) => !o)}
        aria-expanded={offen}
        aria-controls="zitate-liste"
      >
        {offen ? 'Zitate der Zeitgeschichte einklappen' : 'Zitate der Zeitgeschichte ausklappen'}
        <span className="zitate-anzahl">{PRAEAMBEL.zitate.length}</span>
        <svg className="chevron" viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M5 8l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id="zitate-liste" className="zitate" hidden={!offen}>
        {PRAEAMBEL.zitate.map((z, i) => (
          <figure key={i} className={`zitat ${i >= PRAEAMBEL.zitate.length - 2 ? 'zitat-wide' : ''}`}>
            <blockquote>
              {z.zeilen.map((zeile, j) => (
                <span key={j} className="zitat-zeile">
                  {j === 0 ? '„' : ''}
                  {zeile}
                  {j === z.zeilen.length - 1 ? '“' : ''}
                </span>
              ))}
            </blockquote>
            <figcaption>
              – {z.autor} –{z.anlass && <span className="zitat-anlass">{z.anlass}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function KopierLink({ id, label }) {
  const [ok, setOk] = useState(false);
  const kopieren = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.location.hash = id;
    }
    setOk(true);
    setTimeout(() => setOk(false), 1600);
  };
  return (
    <button type="button" className={`copy-link ${ok ? 'is-ok' : ''}`} onClick={kopieren} title={`Link zu ${label} kopieren`}>
      <IconLink />
      <span>{ok ? 'Kopiert' : 'Link'}</span>
    </button>
  );
}

function Punkt({ pnr, anr, punkt }) {
  const tief = /^\d+\.\d+$/.test(punkt.nr);
  const id = `p${pnr}-a${anr}-n${punkt.nr.replace(/\.$/, '').replace('.', '-')}`;
  return (
    <li id={id} className={`punkt ${tief ? 'punkt-tief' : ''} ${punkt.vermerk ? 'punkt-aufgehoben' : ''}`}>
      <span className="punkt-nr">{punkt.nr}</span>
      <div className="punkt-text">
        {punkt.vermerk && <span className="vermerk">{punkt.vermerk}</span>} <GesetzText text={punkt.text} />
      </div>
    </li>
  );
}

function Paragraph({ p }) {
  return (
    <section id={`p${p.nr}`} className="paragraph" data-spy={`p${p.nr}`} aria-labelledby={`p${p.nr}-titel`}>
      <header className="paragraph-head">
        <h3 className="paragraph-h" id={`p${p.nr}-titel`}>
          <a href={`#p${p.nr}`} className="paragraph-nr">
            § {p.nr}
          </a>{' '}
          <span className="paragraph-titel">{p.titel}</span>
        </h3>
        <KopierLink id={`p${p.nr}`} label={`§ ${p.nr}`} />
      </header>
      <div className="absaetze">
        {p.absaetze.map((a) => (
          <div key={a.nr} id={`p${p.nr}-a${a.nr}`} className="absatz">
            <a href={`#p${p.nr}-a${a.nr}`} className="absatz-nr" title={`§ ${p.nr} Abs. ${a.nr}`}>
              ({a.nr})
            </a>
            <div className="absatz-body">
              <p>
                <GesetzText text={a.text} />
              </p>
              {a.punkte && (
                <ol className="punkte">
                  {a.punkte.map((pt) => (
                    <Punkt key={pt.nr} pnr={p.nr} anr={a.nr} punkt={pt} />
                  ))}
                </ol>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Abbildung({ nr }) {
  const genus = useGenus();
  const meta = ABBILDUNGEN.find((a) => a.nr === nr);
  const Komponente = FIGUR_KOMPONENTE[nr];
  return (
    <figure id={`abb-${nr}`} className="abbildung" data-spy={`abb-${nr}`}>
      <figcaption className="abbildung-head">
        <span className="abbildung-nr">Abbildung {nr}</span>
        <h4 className="abbildung-titel">{meta.titel}</h4>
        <span className="abbildung-bezug">{meta.bezug}</span>
        <p className="abbildung-beschreibung">{gendern(meta.beschreibung, genus)}</p>
      </figcaption>
      <div className="abbildung-body">
        <Komponente />
      </div>
      <div className="abbildung-foot">
        <span className="interaktiv-badge">Interaktiv</span> {HINWEIS[nr]}
      </div>
    </figure>
  );
}

function Abbildungsverzeichnis() {
  return (
    <section id="abbildungen" className="verzeichnis" data-spy="abbildungen">
      <div className="section-kicker">Anhang</div>
      <h2 className="section-title section-title-sm">Abbildungsverzeichnis</h2>
      <ol className="verzeichnis-list">
        {ABBILDUNGEN.map((a) => (
          <li key={a.nr}>
            <a href={`#abb-${a.nr}`}>
              <span className="verzeichnis-nr">Abb. {a.nr}</span>
              <span className="verzeichnis-titel">{a.titel}</span>
              <span className="verzeichnis-fill" aria-hidden="true" />
              <span className="verzeichnis-bezug">{a.bezug}</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

function useScrollSpy() {
  const [aktiv, setAktiv] = useState('praeambel');
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-spy]'));
    const sichtbar = new Map();
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => sichtbar.set(e.target.dataset.spy, e.isIntersecting ? e.boundingClientRect.top : null));
        // oberstes sichtbares Element gewinnt; Abbildungen haben Vorrang vor ihrem Paragraphen
        const kandidaten = [...sichtbar.entries()].filter(([, top]) => top !== null);
        if (!kandidaten.length) return;
        const fig = kandidaten.find(([k, top]) => k.startsWith('abb-') && top < window.innerHeight * 0.35);
        if (fig) return setAktiv(fig[0]);
        kandidaten.sort((a, b) => a[1] - b[1]);
        const oben = kandidaten.filter(([k, top]) => !k.startsWith('abb-') && top < window.innerHeight * 0.35);
        setAktiv((oben.length ? oben[oben.length - 1] : kandidaten[0])[0]);
      },
      { rootMargin: '-88px 0px -55% 0px', threshold: [0, 0.01] }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  return aktiv;
}

const GENUS_KEY = 'meg-ansprache';

function GenusSchalter({ genus, setGenus }) {
  const optionen = [
    ['m', 'Mitspieler'],
    ['w', 'Mitspielerin'],
  ];
  return (
    <div className="genus-schalter" role="radiogroup" aria-label="Ansprache im Gesetzestext">
      <span className="genus-label">Ansprache</span>
      <div className={`genus-pill ${genus === 'w' ? 'is-w' : ''}`}>
        <span className="genus-indikator" aria-hidden="true" />
        {optionen.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={genus === key}
            className={`genus-btn ${genus === key ? 'is-active' : ''}`}
            onClick={() => setGenus(key)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function GesetzbuchApp() {
  const aktiv = useScrollSpy();
  const [genus, setGenusState] = useState('m');
  const gaestebuch = useGaestebuch();
  const [gbOffen, setGbOffen] = useState(false);
  const [gbNeu, setGbNeu] = useState(null);
  const gbErfolg = (eintrag) => {
    gaestebuch.hinzufuegen(eintrag);
    setGbNeu(eintrag.id);
    setGbOffen(false);
    requestAnimationFrame(() => document.getElementById('gaestebuch')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  };
  useEffect(() => {
    try {
      if (localStorage.getItem(GENUS_KEY) === 'w') setGenusState('w');
    } catch {}
  }, []);
  const setGenus = (g) => {
    setGenusState(g);
    try {
      localStorage.setItem(GENUS_KEY, g);
    } catch {}
  };
  const inhalt = useMemo(
    () =>
      PARAGRAPHEN.map((p) => (
        <div key={p.nr}>
          <Paragraph p={p} />
          {p.figuren?.map((f) => (
            <Abbildung key={f} nr={f} />
          ))}
        </div>
      )),
    []
  );

  return (
    <GenusContext.Provider value={genus}>
    <div className="meg">
      <Kopfzeile aktiv={aktiv} />
      <Ruhmeshalle />
      <Titelblatt onGaestebuch={() => setGbOffen(true)} />
      <div className="layout">
        <aside className="layout-aside">
          <Inhaltsverzeichnis aktiv={aktiv} />
        </aside>
        <main className="doc">
          <details
            className="toc-mobile"
            onClick={(e) => {
              if (e.target.closest('a')) e.currentTarget.open = false;
            }}
          >
            <summary>Inhaltsübersicht</summary>
            <Inhaltsverzeichnis aktiv={aktiv} />
          </details>
          <Praeambel />
          <GaestebuchBanner
            eintraege={gaestebuch.eintraege}
            verteilung={gaestebuch.verteilung}
            status={gaestebuch.status}
            fokusId={gbNeu}
            danke={!!gbNeu}
            onSchreiben={() => setGbOffen(true)}
          />
          <section id="gesetz" className="gesetz">
            <div className="gesetz-kopf">
              <div className="section-kicker">Gesetzestext</div>
              <h2 className="gesetz-titel">{GESETZ_TITEL}</h2>
              <GenusSchalter genus={genus} setGenus={setGenus} />
              <button type="button" className="btn btn-ghost btn-sm print-btn" onClick={() => window.print()}>
                <IconPrint /> Drucken
              </button>
            </div>
            {inhalt}
          </section>
          <Abbildungsverzeichnis />
        </main>
      </div>
      <footer className="fusszeile">
        <div className="fusszeile-inner">
          <div>
            <div className="fusszeile-team">{FUSSZEILE.team}</div>
            <div className="fusszeile-kontakt">{FUSSZEILE.kontakt}</div>
          </div>
          <div className="fusszeile-rechts">
            <span>{GESETZ_TITEL}</span>
            <OpenAppButton className="btn-sm" />
          </div>
        </div>
      </footer>
      <GaestebuchDialog offen={gbOffen} onClose={() => setGbOffen(false)} onErfolg={gbErfolg} />
    </div>
    </GenusContext.Provider>
  );
}
