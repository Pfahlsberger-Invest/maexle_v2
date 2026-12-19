import { useState } from 'react';
import { Die, REIHENFOLGE, fmt, useWuerfelRoll, wurfArt, wurfAugen, wurfWert } from '../ui.jsx';

// Werte 1:1 aus der Original-Grafik übernommen.
const TABELLE = [
  { wurf: 21, mit: 11, ohne: 6 },
  { wurf: 66, mit: 11, ohne: 6 },
  { wurf: 55, mit: 16, ohne: 8 },
  { wurf: 44, mit: 21, ohne: 11 },
  { wurf: 33, mit: 26, ohne: 14 },
  { wurf: 22, mit: 31, ohne: 17 },
  { wurf: 11, mit: 35, ohne: 19 },
  { wurf: 65, mit: 40, ohne: 22 },
  { wurf: 64, mit: 48, ohne: 28 },
  { wurf: 63, mit: 56, ohne: 33 },
  { wurf: 62, mit: 63, ohne: 39 },
  { wurf: 61, mit: 69, ohne: 44 },
  { wurf: 54, mit: 75, ohne: 50 },
  { wurf: 53, mit: 80, ohne: 56 },
  { wurf: 52, mit: 85, ohne: 61 },
  { wurf: 51, mit: 88, ohne: 67 },
  { wurf: 43, mit: 92, ohne: 72 },
  { wurf: 42, mit: 95, ohne: 78 }, // Original-Grafik: 83 (Fehler, korrekt 28/36 ≈ 78 %)
  { wurf: 41, mit: 97, ohne: 83 },
  { wurf: 32, mit: 99, ohne: 89 },
  { wurf: 31, mit: 99.9, ohne: 94 },
];

function Meter({ label, value, tone }) {
  return (
    <div className="meter">
      <div className="meter-head">
        <span>{label}</span>
        <strong>{fmt(value)} %</strong>
      </div>
      <div className="meter-track">
        <div className={`meter-fill ${tone}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export default function Abb1Wahrscheinlichkeiten() {
  const [augen, setAugen] = useState([5, 3]);
  const wert = wurfWert(augen[0], augen[1]);
  const zeile = TABELLE.find((z) => z.wurf === wert);
  const rang = REIHENFOLGE.indexOf(wert) + 1;
  const { rolling, faces, roll } = useWuerfelRoll((a, b) => setAugen([a, b]));
  const anzeige = faces || augen;

  const setzeWurf = (w) => setAugen(wurfAugen(w));
  const dreheAuge = (i) => setAugen((alt) => alt.map((v, j) => (j === i ? (v % 6) + 1 : v)));

  return (
    <div className="abb1">
      <div className="abb1-panel">
        <div className="panel-label">Wurf prüfen</div>
        <div className="abb1-dice">
          <Die value={anzeige[0]} size={64} rolling={rolling} onClick={() => dreheAuge(0)} label="Ersten Würfel ändern" />
          <Die value={anzeige[1]} size={64} rolling={rolling} onClick={() => dreheAuge(1)} label="Zweiten Würfel ändern" />
        </div>
        <p className="panel-hint">Würfel anklicken zum Einstellen – oder:</p>
        <button type="button" className="btn btn-primary btn-block" onClick={roll} disabled={rolling}>
          {rolling ? 'Würfelt …' : 'Würfeln'}
        </button>

        <div className="abb1-result" aria-live="polite">
          <div className="abb1-wert">{rolling ? '··' : wert}</div>
          <div className="abb1-art">
            <span className={`tag ${wert === 21 ? 'tag-gold' : wert % 11 === 0 ? 'tag-navy' : ''}`}>{wurfArt(wert)}</span>
            <span className="abb1-rang">
              Rang {rang} von {REIHENFOLGE.length}
            </span>
          </div>
        </div>

        {zeile && (
          <div className="abb1-meters">
            <Meter label="Überbieten mit 2. Chance" value={zeile.mit} tone="fill-navy" />
            <Meter label="Überbieten ohne 2. Chance" value={zeile.ohne} tone="fill-gold" />
          </div>
        )}

        <div className="panel-label panel-label-sm">Reihenfolge nach § 2 Abs. 1</div>
        <div className="abb1-ladder" role="list">
          {REIHENFOLGE.map((w) => (
            <button
              key={w}
              type="button"
              role="listitem"
              className={`ladder-chip ${w === wert ? 'is-active' : ''} ${w === 21 ? 'is-maexle' : w % 11 === 0 ? 'is-pasch' : ''}`}
              onClick={() => setzeWurf(w)}
              title={`${w} – ${wurfArt(w)}`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      <div className="abb1-table-wrap">
        <table className="prob-table">
          <thead>
            <tr>
              <th scope="col">Zu überbietender Wurf</th>
              <th scope="col">
                Überbieten mit 2. Chance <span className="nowrap">(in %)</span>
              </th>
              <th scope="col">
                Überbieten ohne 2. Chance <span className="nowrap">(in %)</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {TABELLE.map((z) => {
              const [a, b] = wurfAugen(z.wurf);
              const aktiv = z.wurf === wert;
              return (
                <tr
                  key={z.wurf}
                  className={aktiv ? 'is-active' : ''}
                  tabIndex={0}
                  aria-selected={aktiv}
                  onClick={() => setzeWurf(z.wurf)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setzeWurf(z.wurf);
                    }
                  }}
                >
                  <td>
                    <span className="wurf-cell">
                      <span className="mini-dice" aria-hidden="true">
                        <Die value={a} size={18} />
                        <Die value={b} size={18} />
                      </span>
                      <span className="wurf-num">{z.wurf}</span>
                    </span>
                  </td>
                  <td>
                    <span className="bar-cell">
                      <span className="bar-track">
                        <span className="bar bar-navy" style={{ width: `${z.mit}%` }} />
                      </span>
                      <span className="bar-num">{fmt(z.mit)}</span>
                    </span>
                  </td>
                  <td>
                    <span className="bar-cell">
                      <span className="bar-track">
                        <span className="bar bar-gold" style={{ width: `${z.ohne}%` }} />
                      </span>
                      <span className="bar-num">{fmt(z.ohne)}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
