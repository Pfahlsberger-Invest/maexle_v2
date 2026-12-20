import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { pruefeEintrag } from './src/gesetzbuch/gaestebuch-regeln.js';

// Nur für `npm run dev` ohne Netlify: simuliert /api/guestbook im Speicher,
// damit das Gästebuch lokal ausprobiert werden kann. Mit `netlify dev` und im
// Deployment antwortet die echte Function (netlify/functions/api.mjs) mit Neon.
function gaestebuchDevMock() {
  const eintraege = [
    {
      id: 'dev-1',
      name: 'Testeintrag (lokal)',
      message: 'Lokale Vorschau ohne Datenbank – dieser Eintrag existiert nur im Dev-Server.',
      level: 4,
      created_at: new Date().toISOString(),
    },
  ];
  return {
    name: 'gaestebuch-dev-mock',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/guestbook', (req, res) => {
        const antwort = (status, data) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(data));
        };
        if (req.method === 'GET') {
          const verteilung = [0, 0, 0, 0, 0];
          eintraege.forEach((e) => e.level && verteilung[e.level - 1]++);
          return antwort(200, { entries: eintraege, verteilung });
        }
        if (req.method !== 'POST') return antwort(404, { error: 'Not found' });
        let body = '';
        req.on('data', (c) => (body += c));
        req.on('end', () => {
          let daten = null;
          try {
            daten = JSON.parse(body);
          } catch {}
          if (!daten || daten.website) return antwort(400, { error: 'Eintrag abgelehnt' });
          const e = pruefeEintrag(daten);
          if (!e.ok) return antwort(400, { error: 'Eingaben prüfen', fehler: e.fehler });
          const neu = { id: `dev-${Date.now()}`, name: e.name, message: e.message, level: e.level, created_at: new Date().toISOString() };
          eintraege.unshift(neu);
          antwort(201, neu);
        });
      });

      // Beispieldaten für das Ruhmeshallen-Band (nur lokal, keine echten Ergebnisse)
      server.middlewares.use('/api/ruhmeshalle', (req, res) => {
        const gestern = new Date(Date.now() - 86400000).toISOString();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(
          JSON.stringify({
            letzte: {
              nr: 12,
              name: 'Dev-Vorschau',
              datum: gestern,
              sieger: [{ name: 'Testspieler', color: '#4ECDC4' }],
              punkte: 2,
              runden: 24,
            },
            rekorde: [
              { typ: 'siege', wert: 5, halter: [{ name: 'Testspieler', color: '#4ECDC4' }] },
              { typ: 'serie', wert: 3, laeuft: true, halter: [{ name: 'Testspieler', color: '#4ECDC4' }] },
              { typ: 'quote', wert: 18.4, min_runden: 20, halter: [{ name: 'Beispiel', color: '#FFD93D' }] },
              { typ: 'marathon', wert: 61, session: { nr: 7, name: 'Lange Nacht', datum: gestern, laeuft: false } },
              { typ: 'runden', wert: 412, halter: [{ name: 'Beispiel', color: '#FFD93D' }] },
            ],
            sessions_gewertet: 11,
          })
        );
      });
    },
  };
}

// Zwei Einstiegsseiten:
//   /             -> Mäxle-Eskalations-Gesetzbuch (index.html)
//   /scoreboard/  -> Mäxle Score-Board App (scoreboard/index.html)
export default defineConfig({
  plugins: [react(), gaestebuchDevMock()],
  base: '/',
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        scoreboard: fileURLToPath(new URL('./scoreboard/index.html', import.meta.url)),
      },
    },
  },
});
