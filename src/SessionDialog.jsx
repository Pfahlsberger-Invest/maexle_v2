import { useState, useRef, useEffect } from 'react';
import { X, Plus, Dices, Check, Loader2, AlertCircle } from 'lucide-react';

const NAME_MAX = 80;
const SPIELER_NAME_MAX = 50;

// Dialog "Neue Mäxle Session": Session-ID (Vorschau), optionaler Name,
// Auswahl bekannter Spieler + neue Spieler anlegen, dann "Anlegen".
export default function SessionDialog({ nextNr, laufende, spieler, onClose, onAnlegen }) {
  const [name, setName] = useState('');
  const [auswahl, setAuswahl] = useState(() => new Set());
  const [neue, setNeue] = useState([]); // [{ key, name }]
  const [neuerName, setNeuerName] = useState('');
  const [fehler, setFehler] = useState(null);
  const [hinweis, setHinweis] = useState(null);
  const [busy, setBusy] = useState(false);
  const nameRef = useRef(null);

  useEffect(() => {
    nameRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, busy]);

  const anzahl = auswahl.size + neue.length;
  const kannAnlegen = anzahl >= 2 && !busy;

  const umschalten = (id) => {
    setFehler(null);
    setAuswahl((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const neuenHinzufuegen = () => {
    const n = neuerName.replace(/\s+/g, ' ').trim().slice(0, SPIELER_NAME_MAX);
    if (!n) return;
    const klein = n.toLowerCase();
    const bekannt = spieler.find((p) => p.name.toLowerCase() === klein);
    if (bekannt) {
      // Name existiert schon → einfach auswählen statt doppelt anlegen
      setAuswahl((prev) => new Set(prev).add(bekannt.id));
      setNeuerName('');
      setFehler(null);
      setHinweis(`„${bekannt.name}“ gibt es schon und wurde ausgewählt.`);
      return;
    }
    if (neue.some((x) => x.name.toLowerCase() === klein)) {
      setFehler(`„${n}“ steht schon auf der Liste.`);
      return;
    }
    setNeue((prev) => [...prev, { key: `${Date.now()}-${prev.length}`, name: n }]);
    setNeuerName('');
    setFehler(null);
  };

  const anlegen = async () => {
    if (!kannAnlegen) {
      setFehler('Bitte mindestens zwei Spieler auswählen.');
      return;
    }
    setBusy(true);
    setFehler(null);
    try {
      await onAnlegen({
        name: name.replace(/\s+/g, ' ').trim(),
        playerIds: [...auswahl],
        neueNamen: neue.map((x) => x.name),
      });
    } catch (e) {
      setFehler(e.message || 'Session konnte nicht angelegt werden');
      setBusy(false);
    }
  };

  return (
    <div
      className="fadeIn fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-dialog-titel"
        className="scaleIn bg-white rounded-3xl border-2 border-stone-900 shadow-[0_8px_0_0_rgba(0,0,0,0.9)] w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Kopf */}
        <div className="flex items-start justify-between gap-4 p-6 pb-4 border-b border-stone-200">
          <div>
            <div className="mono text-[10px] uppercase tracking-widest text-stone-500 mb-1 flex items-center gap-1.5">
              <Dices size={11} /> Neue Mäxle Session
            </div>
            <div id="session-dialog-titel" className="text-3xl font-black text-stone-900 flex items-baseline gap-3">
              Session
              <span className="text-rose-500 tabular-nums" title="Session-ID">#{nextNr}</span>
            </div>
            <div className="mono text-[11px] text-stone-400 mt-1">
              die session-id wird automatisch vergeben
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={busy}
            className="text-stone-400 hover:text-stone-900 transition-colors p-1 disabled:opacity-30"
            aria-label="Schließen"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-6 space-y-6">
          {/* Name */}
          <label className="block">
            <span className="mono text-[10px] uppercase tracking-widest text-stone-500">
              Name <span className="normal-case tracking-normal text-stone-400">(optional)</span>
            </span>
            <input
              ref={nameRef}
              type="text"
              value={name}
              maxLength={NAME_MAX}
              onChange={(e) => setName(e.target.value)}
              placeholder="z. B. Weihnachtsturnier"
              className="mt-1.5 w-full px-4 py-3 rounded-xl border-2 border-stone-900 bg-white text-lg font-bold text-stone-900 placeholder:text-stone-300 outline-none focus:shadow-[0_3px_0_0_rgba(0,0,0,0.9)] transition-shadow"
            />
          </label>

          {/* Spieler */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="mono text-[10px] uppercase tracking-widest text-stone-500">
                Spieler auswählen
              </span>
              <span className="mono text-[11px] text-stone-400 flex items-center gap-3">
                <button
                  type="button"
                  className="hover:text-stone-900 underline-offset-2 hover:underline"
                  onClick={() => setAuswahl(new Set(spieler.map((p) => p.id)))}
                >
                  alle
                </button>
                <button
                  type="button"
                  className="hover:text-stone-900 underline-offset-2 hover:underline"
                  onClick={() => setAuswahl(new Set())}
                >
                  keiner
                </button>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" role="group" aria-label="Bekannte Spieler">
              {spieler.map((p) => {
                const an = auswahl.has(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={an}
                    onClick={() => umschalten(p.id)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-left font-bold transition-all ${
                      an
                        ? 'border-stone-900 bg-stone-900 text-white shadow-[0_2px_0_0_rgba(0,0,0,0.9)]'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-900'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border-2 border-stone-900 flex-shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="truncate flex-1">{p.name}</span>
                    {an && <Check size={14} className="flex-shrink-0" />}
                  </button>
                );
              })}
              {neue.map((x) => (
                <div
                  key={x.key}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 border-stone-900 bg-amber-100 text-stone-900 font-bold shadow-[0_2px_0_0_rgba(0,0,0,0.9)]"
                >
                  <span className="mono text-[9px] uppercase tracking-wider text-amber-700">neu</span>
                  <span className="truncate flex-1">{x.name}</span>
                  <button
                    type="button"
                    onClick={() => setNeue((prev) => prev.filter((y) => y.key !== x.key))}
                    className="text-stone-500 hover:text-rose-500"
                    aria-label={`${x.name} entfernen`}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>

            {/* Neuer Spieler */}
            <div className="mt-3 flex gap-2 items-center bg-stone-50 rounded-xl p-2 border-2 border-dashed border-stone-300 focus-within:border-stone-900 transition-colors">
              <input
                type="text"
                value={neuerName}
                maxLength={SPIELER_NAME_MAX}
                onChange={(e) => {
                  setNeuerName(e.target.value);
                  setFehler(null);
                  setHinweis(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    neuenHinzufuegen();
                  }
                }}
                placeholder="Neuen Spieler anlegen …"
                aria-label="Name des neuen Spielers"
                className="flex-1 min-w-0 px-2 py-1.5 outline-none bg-transparent font-bold text-stone-900 placeholder:text-stone-400"
              />
              <button
                type="button"
                onClick={neuenHinzufuegen}
                disabled={!neuerName.trim()}
                className="px-3 py-1.5 bg-stone-900 text-white rounded-lg font-bold text-sm flex items-center gap-1 hover:bg-rose-500 transition-colors disabled:opacity-30 disabled:hover:bg-stone-900"
              >
                <Plus size={14} /> Hinzufügen
              </button>
            </div>
          </div>

          {laufende && (
            <div className="mono text-[11px] text-stone-500 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              Die laufende Session #{laufende.nr}
              {laufende.name ? ` „${laufende.name}“` : ''} wird dabei beendet. Ihre Statistik bleibt
              erhalten.
            </div>
          )}

          {hinweis && !fehler && (
            <div className="mono text-[11px] text-stone-500" role="status">
              {hinweis}
            </div>
          )}

          {fehler && (
            <div className="flex items-center gap-2 text-sm font-bold text-rose-600" role="alert">
              <AlertCircle size={15} className="flex-shrink-0" /> {fehler}
            </div>
          )}
        </div>

        {/* Fuß */}
        <div className="px-6 py-4 border-t border-stone-200 flex items-center justify-between gap-3">
          <span className="mono text-[11px] text-stone-500 tabular-nums">
            {anzahl} {anzahl === 1 ? 'spieler' : 'spieler'} ausgewählt
            {anzahl < 2 && <span className="text-stone-400"> · mind. 2</span>}
          </span>
          <button
            type="button"
            onClick={anlegen}
            aria-disabled={!kannAnlegen}
            className={`px-6 py-3 rounded-xl font-black text-base flex items-center gap-2 transition-all border-2 border-stone-900 ${
              kannAnlegen
                ? 'bg-rose-500 text-white shadow-[0_3px_0_0_rgba(0,0,0,0.9)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_0_rgba(0,0,0,0.9)] active:translate-y-0 active:shadow-[0_1px_0_0_rgba(0,0,0,0.9)]'
                : 'bg-stone-100 text-stone-400 cursor-not-allowed'
            }`}
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Dices size={16} />}
            Anlegen
          </button>
        </div>
      </div>
    </div>
  );
}
