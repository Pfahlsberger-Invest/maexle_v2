import { useCallback, useEffect, useRef, useState } from 'react';
import { NAME_MAX, STUFEN, STUFE_STANDARD, TEXT_MAX, pruefeEintrag, stufe, zeichen } from './gaestebuch-regeln.js';

// Gästebuch: Einträge laden/speichern über /api/guestbook (Neon, siehe gaestebuch-schema.sql),
// Eintragsfenster (Dialog) und Banner mit Slider zwischen Präambel und Gesetzestext.

const API = '/api/guestbook';
const NAME_KEY = 'meg-gaestebuch-name';
const datum = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });

export function useGaestebuch() {
  const [eintraege, setEintraege] = useState([]);
  const [verteilung, setVerteilung] = useState([0, 0, 0, 0, 0]); // Stimmen je Expertenstufe 1–5
  const [status, setStatus] = useState('laden'); // laden | ok | fehler

  useEffect(() => {
    let aktiv = true;
    fetch(API, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        if (!aktiv) return;
        setEintraege(Array.isArray(d.entries) ? d.entries : []);
        if (Array.isArray(d.verteilung) && d.verteilung.length === 5) setVerteilung(d.verteilung.map((n) => Number(n) || 0));
        setStatus('ok');
      })
      .catch(() => aktiv && setStatus('fehler'));
    return () => {
      aktiv = false;
    };
  }, []);

  const hinzufuegen = useCallback((e) => {
    setEintraege((alt) => [e, ...alt.filter((x) => x.id !== e.id)]);
    if (stufe(e.level)) setVerteilung((v) => v.map((n, i) => (i === e.level - 1 ? n + 1 : n)));
    setStatus('ok');
  }, []);

  return { eintraege, verteilung, status, hinzufuegen };
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------
export function IconFeder() {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M13.6 3.2l3.2 3.2-9.3 9.3-4 .8.8-4 9.3-9.3z" strokeLinejoin="round" />
      <path d="M11.8 5l3.2 3.2" />
    </svg>
  );
}
function IconPfeil({ richtung }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path
        d={richtung === 'links' ? 'M12.5 4.5L7 10l5.5 5.5' : 'M7.5 4.5L13 10l-5.5 5.5'}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function IconSchliessen() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Expertenniveau: Slider im Eintragsfenster und Statistik im Banner
// ---------------------------------------------------------------------------
function ExpertenSlider({ wert, onChange, fehler }) {
  const s = stufe(wert) || stufe(STUFE_STANDARD);
  const anteil = ((s.wert - 1) / (STUFEN.length - 1)) * 100;
  return (
    <div className="gb-feld gb-niveau">
      <span className="gb-feld-label" id="gb-niveau-label">
        Expertenniveau
        <span className="gb-zaehler">Stufe {s.wert} von {STUFEN.length}</span>
      </span>
      <div className="gb-niveau-anzeige" aria-hidden="true">
        <span className="gb-niveau-name">{s.name}</span>
        <span className="gb-niveau-info">{s.info}</span>
      </div>
      <input
        type="range"
        className="gb-range"
        min={1}
        max={STUFEN.length}
        step={1}
        value={s.wert}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--anteil': `${anteil}%` }}
        aria-labelledby="gb-niveau-label"
        aria-valuetext={`Stufe ${s.wert}: ${s.name}`}
      />
      <div className="gb-niveau-skala" aria-hidden="true">
        {STUFEN.map((x) => (
          <button
            key={x.wert}
            type="button"
            tabIndex={-1}
            className={x.wert === s.wert ? 'is-active' : ''}
            onClick={() => onChange(x.wert)}
            title={x.name}
          >
            {x.wert}
          </button>
        ))}
      </div>
      <div className="gb-niveau-enden" aria-hidden="true">
        <span>{STUFEN[0].name}</span>
        <span>{STUFEN[STUFEN.length - 1].name}</span>
      </div>
      {fehler && <span className="gb-fehler">{fehler}</span>}
    </div>
  );
}

const komma = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function NiveauStatistik({ verteilung }) {
  const stimmen = verteilung.reduce((a, b) => a + b, 0);
  if (!stimmen) {
    return (
      <div className="gb-stat gb-stat-leer">
        <span className="gb-stat-kicker">Expertenniveau der Gäste</span>
        <span>Noch keine Stimmen – der erste Eintrag legt das Niveau fest.</span>
      </div>
    );
  }
  const schnitt = verteilung.reduce((summe, n, i) => summe + n * (i + 1), 0) / stimmen;
  const typisch = stufe(Math.round(schnitt));
  const max = Math.max(...verteilung);
  return (
    <div className="gb-stat">
      <div className="gb-stat-held">
        <span className="gb-stat-kicker">Expertenniveau der Gäste</span>
        <span className="gb-stat-zahl">
          <span className="gb-stat-ds">Ø</span> {komma.format(schnitt)}
          <span className="gb-stat-von"> / {STUFEN.length}</span>
        </span>
        <span className="gb-stat-typ">{typisch.name}</span>
        <span className="gb-stat-stimmen">
          {stimmen} {stimmen === 1 ? 'Stimme' : 'Stimmen'}
        </span>
      </div>
      <ul className="gb-stat-balken" aria-label="Verteilung der Expertenstufen">
        {[...STUFEN].reverse().map((x) => {
          const n = verteilung[x.wert - 1];
          const pct = Math.round((n / stimmen) * 100);
          return (
            <li key={x.wert} className="gb-stat-zeile" title={`${x.name}: ${n} von ${stimmen} Stimmen (${pct} %)`}>
              <span className="gb-stat-name">{x.name}</span>
              <span className="gb-stat-spur">
                {n > 0 && <span className="gb-stat-bar" style={{ width: `${(n / max) * 100}%` }} />}
              </span>
              <span className="gb-stat-n">
                {n}
                <span className="gb-stat-pct"> · {pct} %</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Eintragsfenster
// ---------------------------------------------------------------------------
export function GaestebuchDialog({ offen, onClose, onErfolg }) {
  const ref = useRef(null);
  const nameRef = useRef(null);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [level, setLevel] = useState(STUFE_STANDARD);
  const [falle, setFalle] = useState(''); // Honeypot gegen Bots
  const [fehler, setFehler] = useState({});
  const [allgemein, setAllgemein] = useState('');
  const [sendet, setSendet] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (offen && !d.open) {
      try {
        setName((n) => n || localStorage.getItem(NAME_KEY) || '');
      } catch {}
      setAllgemein('');
      setFehler({});
      d.showModal();
      requestAnimationFrame(() => nameRef.current?.focus());
    } else if (!offen && d.open) {
      d.close();
    }
  }, [offen]);

  const absenden = async (e) => {
    e.preventDefault();
    if (sendet) return;
    const pruefung = pruefeEintrag({ name, message: text, level });
    setFehler(pruefung.fehler);
    setAllgemein('');
    if (!pruefung.ok) return;

    setSendet(true);
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: pruefung.name, message: pruefung.message, level: pruefung.level, website: falle }),
      });
      const daten = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (daten.fehler) setFehler(daten.fehler);
        else setAllgemein(daten.error || 'Das hat leider nicht geklappt. Bitte versuch es später noch einmal.');
        return;
      }
      try {
        localStorage.setItem(NAME_KEY, pruefung.name);
      } catch {}
      setText('');
      onErfolg(daten);
    } catch {
      setAllgemein('Keine Verbindung zum Gästebuch. Bitte versuch es später noch einmal.');
    } finally {
      setSendet(false);
    }
  };

  const rest = TEXT_MAX - zeichen(text);

  return (
    <dialog
      ref={ref}
      className="gb-dialog"
      aria-labelledby="gb-dialog-titel"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Klick auf den abgedunkelten Hintergrund schließt das Fenster
        if (e.target === ref.current) onClose();
      }}
    >
      <form className="gb-form" onSubmit={absenden} noValidate>
        <div className="gb-dialog-kopf">
          <div>
            <div className="section-kicker">Gästebuch</div>
            <h2 id="gb-dialog-titel" className="gb-dialog-titel">
              Eintrag ins Gästebuch
            </h2>
          </div>
          <button type="button" className="gb-schliessen" onClick={onClose} aria-label="Fenster schließen">
            <IconSchliessen />
          </button>
        </div>
        <p className="gb-dialog-intro">
          Hinterlasse dem Mäxle-Gremium einen kurzen Kommentar. Einträge sind öffentlich auf dieser Seite sichtbar.
        </p>

        <label className="gb-feld">
          <span className="gb-feld-label">Name</span>
          <input
            ref={nameRef}
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fehler.name) setFehler((f) => ({ ...f, name: undefined }));
            }}
            maxLength={NAME_MAX}
            autoComplete="nickname"
            aria-invalid={!!fehler.name}
            aria-describedby={fehler.name ? 'gb-fehler-name' : undefined}
            placeholder="z. B. Mäxle-Novize aus Stuttgart"
          />
          {fehler.name && (
            <span id="gb-fehler-name" className="gb-fehler">
              {fehler.name}
            </span>
          )}
        </label>

        <ExpertenSlider wert={level} onChange={setLevel} fehler={fehler.level} />

        <label className="gb-feld">
          <span className="gb-feld-label">
            Kommentar
            <span className={`gb-zaehler ${rest < 0 ? 'is-over' : rest <= 50 ? 'is-knapp' : ''}`} aria-live="polite">
              {zeichen(text)} / {TEXT_MAX}
            </span>
          </span>
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (fehler.message) setFehler((f) => ({ ...f, message: undefined }));
            }}
            rows={6}
            maxLength={TEXT_MAX * 2}
            aria-invalid={!!fehler.message}
            aria-describedby={fehler.message ? 'gb-fehler-text' : undefined}
            placeholder="Dein Kommentar zum Gesetzbuch …"
          />
          {fehler.message && (
            <span id="gb-fehler-text" className="gb-fehler">
              {fehler.message}
            </span>
          )}
        </label>

        {/* Honeypot: für Menschen unsichtbar */}
        <label className="gb-falle" aria-hidden="true">
          Website
          <input type="text" tabIndex={-1} autoComplete="off" value={falle} onChange={(e) => setFalle(e.target.value)} />
        </label>

        {allgemein && (
          <p className="gb-fehler gb-fehler-allgemein" role="alert">
            {allgemein}
          </p>
        )}

        <div className="gb-aktionen">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Abbrechen
          </button>
          <button type="submit" className="btn btn-primary" disabled={sendet || rest < 0}>
            {sendet ? 'Wird eingetragen …' : 'Eintragen'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

// ---------------------------------------------------------------------------
// Banner mit Slider
// ---------------------------------------------------------------------------
export function GaestebuchBanner({ eintraege, verteilung, status, fokusId, danke, onSchreiben }) {
  const [index, setIndex] = useState(0);
  const [richtung, setRichtung] = useState('vor');
  const start = useRef(null);
  const anzahl = eintraege.length;

  useEffect(() => {
    if (!fokusId) return;
    const i = eintraege.findIndex((e) => e.id === fokusId);
    if (i >= 0) {
      setRichtung('vor');
      setIndex(i);
    }
  }, [fokusId, eintraege]);

  useEffect(() => {
    if (index > 0 && index >= anzahl) setIndex(Math.max(0, anzahl - 1));
  }, [anzahl, index]);

  const gehe = (schritt) => {
    if (anzahl < 2) return;
    setRichtung(schritt > 0 ? 'vor' : 'zurueck');
    setIndex((i) => (i + schritt + anzahl) % anzahl);
  };
  const springe = (i) => {
    setRichtung(i >= index ? 'vor' : 'zurueck');
    setIndex(i);
  };

  const e = eintraege[Math.min(index, anzahl - 1)];

  return (
    <section id="gaestebuch" className="gb-banner" data-spy="gaestebuch" aria-labelledby="gb-titel">
      <div className="gb-banner-kopf">
        <div>
          <div className="gb-kicker">Gästebuch</div>
          <h2 id="gb-titel" className="gb-titel">
            Stimmen zum Gesetzbuch
          </h2>
        </div>
        <button type="button" className="btn btn-app btn-sm" onClick={onSchreiben}>
          <IconFeder /> Gästebuch eintragen
        </button>
      </div>

      {danke && (
        <p className="gb-danke" role="status">
          Danke! Dein Eintrag steht jetzt im Gästebuch.
        </p>
      )}

      <div
        className="gb-buehne"
        role="region"
        aria-roledescription="Karussell"
        aria-label="Gästebuch-Einträge"
        tabIndex={anzahl > 1 ? 0 : -1}
        onKeyDown={(ev) => {
          if (ev.key === 'ArrowLeft') gehe(-1);
          if (ev.key === 'ArrowRight') gehe(1);
        }}
        onPointerDown={(ev) => (start.current = ev.clientX)}
        onPointerUp={(ev) => {
          if (start.current == null) return;
          const dx = ev.clientX - start.current;
          start.current = null;
          if (Math.abs(dx) > 45) gehe(dx < 0 ? 1 : -1);
        }}
      >
        {anzahl > 1 && (
          <button type="button" className="gb-pfeil gb-pfeil-links" onClick={() => gehe(-1)} aria-label="Vorheriger Eintrag">
            <IconPfeil richtung="links" />
          </button>
        )}

        <div className="gb-karte-rahmen" aria-live="polite">
          {status === 'laden' && <div className="gb-leer">Einträge werden geladen …</div>}
          {status === 'fehler' && <div className="gb-leer">Das Gästebuch ist gerade nicht erreichbar.</div>}
          {status === 'ok' && !e && (
            <div className="gb-leer">
              Noch keine Einträge.{' '}
              <button type="button" className="gb-link" onClick={onSchreiben}>
                Jetzt den ersten Eintrag schreiben
              </button>
            </div>
          )}
          {status === 'ok' && e && (
            <figure
              key={e.id}
              className={`gb-karte gb-${richtung}`}
              aria-roledescription="Eintrag"
              aria-label={`${index + 1} von ${anzahl}`}
            >
              <blockquote className="gb-text">{e.message}</blockquote>
              <figcaption className="gb-autor">
                <span className="gb-name">{e.name}</span>
                {stufe(e.level) && <span className="gb-stufe">{stufe(e.level).name}</span>}
                {e.created_at && (
                  <time dateTime={e.created_at} className="gb-datum">
                    {datum.format(new Date(e.created_at))}
                  </time>
                )}
              </figcaption>
            </figure>
          )}
        </div>

        {anzahl > 1 && (
          <button type="button" className="gb-pfeil gb-pfeil-rechts" onClick={() => gehe(1)} aria-label="Nächster Eintrag">
            <IconPfeil richtung="rechts" />
          </button>
        )}
      </div>

      {anzahl > 1 && (
        <div className="gb-fuss">
          {anzahl <= 12 ? (
            <div className="gb-punkte">
              {eintraege.map((x, i) => (
                <button
                  key={x.id}
                  type="button"
                  className={`gb-punkt ${i === index ? 'is-active' : ''}`}
                  onClick={() => springe(i)}
                  aria-label={`Eintrag ${i + 1}`}
                  aria-current={i === index}
                />
              ))}
            </div>
          ) : (
            <span />
          )}
          <span className="gb-zahl">
            {index + 1} / {anzahl}
          </span>
        </div>
      )}

      {status === 'ok' && <NiveauStatistik verteilung={verteilung} />}
    </section>
  );
}
