// Gemeinsame Regeln für Gästebuch-Einträge – genutzt vom Formular (Browser),
// von der Netlify-Function (netlify/functions/api.mjs) und vom lokalen Dev-Mock (vite.config.js).

export const NAME_MAX = 60;
export const TEXT_MAX = 500;

// Expertenniveau (Slider im Eintragsfenster), von unten nach oben
export const STUFEN = [
  { wert: 1, name: 'Würfel-Legastheniker', info: 'Liest das Mäxle als Zwölf.' },
  { wert: 2, name: 'Pasch-Querdenker', info: 'Hält die 65 für stärker als den Einserpasch.' },
  { wert: 3, name: 'Becher-Bluffer', info: 'Lügt souverän bis zur 54.' },
  { wert: 4, name: 'Eskalations-Veteran', info: 'Schiebt den 6er-Pasch blind weiter.' },
  { wert: 5, name: 'Mäxle-Gott', info: 'Würfelt Mäxle mit verbundenen Augen.' },
];
export const STUFE_STANDARD = 3;
export const stufe = (wert) => STUFEN.find((s) => s.wert === Number(wert)) || null;

// Zeichen zählen wie Postgres char_length (Unicode-Codepoints, Emojis = 1)
export const zeichen = (s) => [...String(s ?? '')].length;

const STEUERZEICHEN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g;

export function bereinigeName(s) {
  return String(s ?? '')
    .normalize('NFC')
    .replace(STEUERZEICHEN, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function bereinigeText(s) {
  return String(s ?? '')
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(STEUERZEICHEN, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Liefert die bereinigten Werte und ggf. Fehlermeldungen je Feld.
export function pruefeEintrag(roh) {
  const name = bereinigeName(roh?.name);
  const message = bereinigeText(roh?.message);
  const level = Number(roh?.level);
  const fehler = {};
  if (!name) fehler.name = 'Bitte gib einen Namen an.';
  else if (zeichen(name) > NAME_MAX) fehler.name = `Der Name darf höchstens ${NAME_MAX} Zeichen lang sein.`;
  if (!message) fehler.message = 'Bitte schreib einen Kommentar.';
  else if (zeichen(message) > TEXT_MAX) fehler.message = `Der Kommentar darf höchstens ${TEXT_MAX} Zeichen lang sein.`;
  if (!Number.isInteger(level) || !stufe(level)) fehler.level = 'Bitte wähle dein Expertenniveau.';
  return { name, message, level, fehler, ok: Object.keys(fehler).length === 0 };
}
