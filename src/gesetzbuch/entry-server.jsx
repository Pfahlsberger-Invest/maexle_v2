// Einstieg für das Vorrendern beim Build (scripts/prerender.mjs):
// erzeugt das statische HTML, damit Suchmaschinen und KI-Crawler den Gesetzestext ohne JavaScript lesen können.
import { renderToString } from 'react-dom/server';
import GesetzbuchApp from './GesetzbuchApp.jsx';

export { PARAGRAPHEN, PRAEAMBEL, ABBILDUNGEN, GESETZ_TITEL, TITELBLATT, FUSSZEILE, gendern } from './content.js';

export function render() {
  return renderToString(<GesetzbuchApp />);
}
