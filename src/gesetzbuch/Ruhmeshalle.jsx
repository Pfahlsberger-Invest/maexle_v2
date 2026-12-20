import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// Ruhmeshalle: kleines Band rechts unter dem Menüband. Zeigt den letzten
// Sessionsieger aus dem Score-Board und schaltet dann durch die All-Time-Rekorde.
// Daten kommen aus /api/ruhmeshalle; ohne Daten (Fehler, keine DB) bleibt es unsichtbar.

const APP_URL = '/scoreboard/';
const INTERVALL_MS = 6000;

// ------------------------------------------------------------------ Icons
const Svg = ({ children }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const IconPokal = () => (
  <Svg>
    <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
    <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4" />
  </Svg>
);
const IconKrone = () => (
  <Svg>
    <path d="m3.5 8 4.2 3.6L12 5l4.3 6.6L20.5 8l-1.8 10H5.3L3.5 8Z" />
    <path d="M5.5 21h13" />
  </Svg>
);
const IconFlamme = () => (
  <Svg>
    <path d="M12 21a6 6 0 0 0 6-6c0-3.5-2.5-5.5-3.5-8.5-1 2-2 3-3.5 3.5C11 7 10 5 8.5 3 8.5 7 6 9.5 6 13.5A6 6 0 0 0 12 21Z" />
    <path d="M12 21a2.5 2.5 0 0 1-2.5-2.5c0-1.6 1.3-2.4 2.5-4 1.2 1.6 2.5 2.4 2.5 4A2.5 2.5 0 0 1 12 21Z" />
  </Svg>
);
const IconZiel = () => (
  <Svg>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="12" cy="12" r="1" fill="currentColor" />
  </Svg>
);
const IconWuerfel = () => (
  <Svg>
    <rect x="4" y="4" width="16" height="16" rx="3.5" />
    <circle cx="9" cy="9" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="15" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="9" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="9" cy="15" r="1.1" fill="currentColor" stroke="none" />
  </Svg>
);
const IconSanduhr = () => (
  <Svg>
    <path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9" />
  </Svg>
);
const IconPause = () => (
  <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
    <rect x="3.5" y="3" width="3" height="10" rx="1" />
    <rect x="9.5" y="3" width="3" height="10" rx="1" />
  </svg>
);
const IconPlay = () => (
  <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
    <path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5Z" />
  </svg>
);

// ------------------------------------------------------------------ Formatierung
const zahl = (n) => new Intl.NumberFormat('de-DE').format(n);
const plural = (n, eins, mehr) => `${zahl(n)} ${n === 1 ? eins : mehr}`;

function datumText(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const tag = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((tag(new Date()) - tag(d)) / 86400000);
  if (diff === 0) return 'heute';
  if (diff === 1) return 'gestern';
  return d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

const sessionName = (s) => `Session #${s.nr}${s.name ? ` „${s.name}“` : ''}`;

// Baut aus den API-Daten die Einträge des Bands.
function eintraegeAus(daten) {
  const liste = [];
  const { letzte, rekorde = [] } = daten;

  if (letzte) {
    const geteilt = letzte.sieger.length > 1;
    liste.push({
      key: 'letzte',
      stufe: 'gold',
      Icon: IconPokal,
      kicker: geteilt ? 'Letzte Session · geteilter Sieg' : 'Letzter Sessionsieger',
      halter: letzte.sieger,
      chip: `#${letzte.nr}`,
      detail: `${datumText(letzte.datum)}${letzte.name ? ` · „${letzte.name}“` : ''} · ${plural(
        letzte.punkte,
        'Niederlage',
        'Niederlagen'
      )} in ${plural(letzte.runden, 'Runde', 'Runden')}`,
    });
  } else {
    liste.push({
      key: 'frei',
      stufe: 'gold',
      Icon: IconPokal,
      kicker: 'Ruhmeshalle',
      titel: 'Der Thron ist frei',
      detail: 'Noch kein Sessionsieger – jetzt eine Session starten',
    });
  }

  for (const r of rekorde) {
    if (r.typ === 'siege') {
      liste.push({
        key: 'siege',
        stufe: 'gold',
        Icon: IconKrone,
        kicker: 'Rekord · Meiste Session-Siege',
        halter: r.halter,
        detail: plural(r.wert, 'Session-Sieg', 'Session-Siege'),
      });
    } else if (r.typ === 'serie') {
      liste.push({
        key: 'serie',
        stufe: 'feuer',
        Icon: IconFlamme,
        kicker: 'Rekord · Längste Siegesserie',
        halter: r.halter,
        detail: `${zahl(r.wert)} Sessions in Folge${r.laeuft ? ' · Serie läuft!' : ''}`,
      });
    } else if (r.typ === 'quote') {
      liste.push({
        key: 'quote',
        stufe: 'silber',
        Icon: IconZiel,
        kicker: 'Rekord · Beste Quote all time',
        halter: r.halter,
        detail: `nur ${r.wert.toLocaleString('de-DE', { maximumFractionDigits: 1 })} % Niederlagen · ab ${zahl(
          r.min_runden
        )} Runden`,
      });
    } else if (r.typ === 'marathon') {
      liste.push({
        key: 'marathon',
        stufe: 'bronze',
        Icon: IconWuerfel,
        kicker: 'Rekord · Marathon-Session',
        titel: sessionName(r.session),
        detail: `${plural(r.wert, 'Runde', 'Runden')} · ${
          r.session.laeuft ? 'läuft gerade' : datumText(r.session.datum)
        }`,
      });
    } else if (r.typ === 'runden') {
      liste.push({
        key: 'runden',
        stufe: 'bronze',
        Icon: IconSanduhr,
        kicker: 'Rekord · Dauerwürfler',
        halter: r.halter,
        detail: `${plural(r.wert, 'Runde', 'Runden')} gespielt`,
      });
    }
  }
  return liste;
}

function useReduzierteBewegung() {
  const [reduziert, setReduziert] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const update = () => setReduziert(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);
  return reduziert;
}

// ------------------------------------------------------------------ Komponente
export default function Ruhmeshalle() {
  const [daten, setDaten] = useState(null);
  const [index, setIndex] = useState(0);
  const [angehalten, setAngehalten] = useState(false); // per Knopf
  const [schwebt, setSchwebt] = useState(false); // Hover / Fokus
  const reduziert = useReduzierteBewegung();
  const wurzel = useRef(null);

  useEffect(() => {
    let aktiv = true;
    fetch('/api/ruhmeshalle')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => aktiv && d && setDaten(d))
      .catch(() => {});
    return () => {
      aktiv = false;
    };
  }, []);

  const eintraege = useMemo(() => (daten ? eintraegeAus(daten) : []), [daten]);
  const anzahl = eintraege.length;
  const laeuft = anzahl > 1 && !angehalten && !schwebt && !reduziert;

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setTimeout(() => setIndex((i) => (i + 1) % anzahl), INTERVALL_MS);
    return () => clearTimeout(id);
  }, [laeuft, index, anzahl]);

  const fokusRaus = useCallback((e) => {
    if (!wurzel.current?.contains(e.relatedTarget)) setSchwebt(false);
  }, []);

  if (!anzahl) return null;
  const e = eintraege[index % anzahl];
  const { Icon } = e;

  return (
    <div className="ruhm-anker">
      <aside
        ref={wurzel}
        className={`ruhm ruhm-${e.stufe}`}
        aria-label="Ruhmeshalle aus dem Mäxle Score-Board"
        aria-roledescription="Karussell"
        onMouseEnter={() => setSchwebt(true)}
        onMouseLeave={() => setSchwebt(false)}
        onFocus={() => setSchwebt(true)}
        onBlur={fokusRaus}
      >
        <a
          href={APP_URL}
          className="ruhm-link"
          aria-live={laeuft ? 'off' : 'polite'}
          title="Zum Mäxle Score-Board"
        >
          <span className="ruhm-medaille" aria-hidden="true">
            <Icon />
          </span>
          <span className="ruhm-text" key={e.key}>
            <span className="ruhm-kicker">{e.kicker}</span>
            <span className="ruhm-titel">
              {e.halter ? (
                e.halter.map((h, i) => (
                  <span key={h.name} className="ruhm-name">
                    <span className="ruhm-punkt" style={{ backgroundColor: h.color }} aria-hidden="true" />
                    {h.name}
                    {i < e.halter.length - 1 && <span className="ruhm-und"> &amp;</span>}
                  </span>
                ))
              ) : (
                <span className="ruhm-name">{e.titel}</span>
              )}
              {e.chip && <span className="ruhm-chip">{e.chip}</span>}
            </span>
            <span className="ruhm-detail">{e.detail}</span>
          </span>
        </a>

        {anzahl > 1 && (
          <div className="ruhm-steuerung">
            <button
              type="button"
              className="ruhm-pause"
              onClick={() => setAngehalten((a) => !a)}
              aria-label={angehalten ? 'Automatisches Weiterschalten fortsetzen' : 'Automatisches Weiterschalten anhalten'}
              title={angehalten ? 'Fortsetzen' : 'Anhalten'}
            >
              {angehalten ? <IconPlay /> : <IconPause />}
            </button>
            <div className="ruhm-punkte" role="group" aria-label="Eintrag wählen">
              {eintraege.map((x, i) => (
                <button
                  key={x.key}
                  type="button"
                  className="ruhm-dot"
                  aria-label={`Eintrag ${i + 1} von ${anzahl}: ${x.kicker}`}
                  aria-current={i === index ? 'true' : undefined}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
          </div>
        )}

        {anzahl > 1 && (
          <span
            key={`${index}-${laeuft}`}
            className={`ruhm-fortschritt${laeuft ? ' laeuft' : ''}`}
            style={{ animationDuration: `${INTERVALL_MS}ms` }}
            aria-hidden="true"
          />
        )}
      </aside>
    </div>
  );
}
