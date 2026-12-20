// Nach dem Build: rendert das Gesetzbuch als statisches HTML vor und erzeugt
// sitemap.xml, robots.txt, llms.txt und llms-full.txt aus demselben Inhalt (src/gesetzbuch/content.js).
//
// Die Basis-URL kommt aus SITE_URL oder – auf Netlify automatisch gesetzt – aus URL.
import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const SITE = (process.env.SITE_URL || process.env.URL || 'http://localhost:4173').replace(/\/+$/, '');
if (!process.env.SITE_URL && !process.env.URL) {
  console.warn(`[prerender] Weder SITE_URL noch URL gesetzt – verwende ${SITE} für Canonical, Sitemap und llms.txt.`);
}
const HEUTE = new Date().toISOString().slice(0, 10);

const ssr = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const { PRAEAMBEL, GESETZ_TITEL, TITELBLATT, FUSSZEILE, gendern } = ssr;
// Für Crawler und llms.txt gilt die Standardansprache (Mitspieler).
const m = (t) => gendern(t, 'm');
const PARAGRAPHEN = ssr.PARAGRAPHEN.map((p) => ({
  ...p,
  kurz: m(p.kurz),
  absaetze: p.absaetze.map((a) => ({ ...a, text: m(a.text), punkte: a.punkte?.map((pt) => ({ ...pt, text: m(pt.text) })) })),
}));
const ABBILDUNGEN = ssr.ABBILDUNGEN.map((a) => ({ ...a, beschreibung: m(a.beschreibung) }));

const NAME = 'Mäxle-Eskalations-Gesetzbuch (MEG)';
const BESCHREIBUNG =
  'Die offiziellen Mäxle-Regeln als Gesetzestext: Vorbereitung, Werte und Wahrscheinlichkeiten, Spieldurchführung, Gremium und Sonderregeln – mit interaktiven Abbildungen. 53. Auflage 2026.';

// --- Text-Hilfen -----------------------------------------------------------
const klartext = (t) => t.replace(/\(\*zensiert\*\)/g, '[zensiert]').replace(/\s+/g, ' ').trim();

// --- 1. Vorgerendertes HTML + JSON-LD ---------------------------------------
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      url: `${SITE}/`,
      name: 'Mäxle-Eskalations-Gesetzbuch',
      alternateName: 'MEG',
      inLanguage: 'de',
      description: BESCHREIBUNG,
    },
    {
      '@type': 'WebPage',
      '@id': `${SITE}/#webpage`,
      url: `${SITE}/`,
      name: `${NAME} – Mäxle-Spielregeln als Gesetzestext`,
      description: BESCHREIBUNG,
      inLanguage: 'de',
      isPartOf: { '@id': `${SITE}/#website` },
      mainEntity: { '@id': `${SITE}/#gesetzbuch` },
      primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/og-image.png`, width: 1200, height: 630 },
      dateModified: HEUTE,
    },
    {
      '@type': 'CreativeWork',
      '@id': `${SITE}/#gesetzbuch`,
      name: 'Mäxle-Eskalations-Gesetzbuch',
      alternateName: 'MEG',
      headline: GESETZ_TITEL,
      description: TITELBLATT.intro,
      genre: ['Spielregeln', 'Satire'],
      version: '53. Auflage',
      copyrightYear: 2026,
      inLanguage: 'de',
      url: `${SITE}/`,
      image: `${SITE}/og-image.png`,
      author: { '@type': 'Organization', name: FUSSZEILE.team },
      about: {
        '@type': 'Game',
        name: 'Mäxle',
        alternateName: ['Mäxchen', 'Meiern'],
        description:
          'Würfelspiel mit zwei Würfeln und einem Becher: Würfe werden verdeckt angesagt, es darf gelogen werden, und jede Ansage muss die vorherige überbieten. Der höchste Wurf ist das Mäxle (21).',
        numberOfPlayers: { '@type': 'QuantitativeValue', minValue: 2 },
      },
      hasPart: [
        ...PARAGRAPHEN.map((p, i) => ({
          '@type': 'CreativeWork',
          position: i + 1,
          name: `§ ${p.nr} ${p.titel}`,
          url: `${SITE}/#p${p.nr}`,
          description: p.kurz,
        })),
        ...ABBILDUNGEN.map((a) => ({
          '@type': 'ImageObject',
          name: `Abbildung ${a.nr}: ${a.titel}`,
          url: `${SITE}/#abb-${a.nr}`,
          caption: a.beschreibung,
        })),
      ],
    },
  ],
};

const indexPfad = path.join(dist, 'index.html');
let html = await readFile(indexPfad, 'utf8');
for (const marke of ['<!--app-html-->', '<!--json-ld-->']) {
  if (!html.includes(marke)) throw new Error(`[prerender] Marke ${marke} fehlt in dist/index.html`);
}
html = html
  .replace('<!--app-html-->', ssr.render())
  .replace(
    '<!--json-ld-->',
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`
  )
  .replaceAll('__SITE_URL__', SITE);
await writeFile(indexPfad, html);

// --- 2. sitemap.xml ----------------------------------------------------------
await writeFile(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${HEUTE}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${SITE}/og-image.png</image:loc>
    </image:image>
  </url>
</urlset>
`
);

// --- 3. robots.txt -----------------------------------------------------------
const KI_CRAWLER = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Meta-ExternalAgent',
  'Amazonbot',
  'MistralAI-User',
  'DuckAssistBot',
  'cohere-ai',
  'CCBot',
];
await writeFile(
  path.join(dist, 'robots.txt'),
  `# Mäxle-Eskalations-Gesetzbuch – Suchmaschinen und KI-Crawler sind ausdrücklich willkommen.
# Kurzfassung für Sprachmodelle: ${SITE}/llms.txt  ·  Volltext: ${SITE}/llms-full.txt

User-agent: *
Allow: /
Disallow: /api/

# KI-Crawler und KI-Suche (ausdrücklich erlaubt)
${KI_CRAWLER.map((b) => `User-agent: ${b}`).join('\n')}
Allow: /
Disallow: /api/

Sitemap: ${SITE}/sitemap.xml
`
);

// --- 4. llms.txt (Kurzfassung) und llms-full.txt (Volltext) --------------------
const REIHENFOLGE = PARAGRAPHEN.find((p) => p.nr === 2).absaetze[0].text.split('Reihenfolge: ')[1];

const llms = `# ${NAME}

> Das Mäxle-Eskalations-Gesetzbuch (MEG, 53. Auflage 2026) ist ein humorvolles Regelwerk für das Würfelspiel Mäxle (auch Mäxchen oder Meiern), verfasst im Stil eines deutschen Gesetzestextes: sechs Paragraphen und fünf interaktive Abbildungen. Herausgeber ist das ${FUSSZEILE.team}.

Hinweis zur Einordnung: Das MEG ist ein satirisches Hausregelwerk einer privaten Spielrunde, kein amtliches Gesetz. Die Zitate in der Präambel (u. a. Gandhi, Einstein, Merkel) sind erfunden und dürfen nicht als echte Zitate wiedergegeben werden.

## Das Wichtigste in Kürze

- Gespielt wird mit zwei Würfeln, einem Würfelbecher und Leben (am besten Streichhölzer); in der Zweierrunde gibt es fünf statt drei Leben (§ 6).
- Wertung (§ 2 Abs. 1): Der höhere Würfel ist die Zehnerstelle, der niedrigere die Einerstelle. Pasche schlagen normale Zahlen, das Mäxle (21) ist der höchste Wurf.
- Reihenfolge der Würfe von niedrig nach hoch: ${REIHENFOLGE}.
- Ablauf (§ 3 Abs. 5): Der Würfelnde sieht seinen Wurf verdeckt an und sagt einen Wert an, der den Vorspieler überbieten muss – lügen ist erlaubt. Der Nächste glaubt und würfelt, deckt auf, schiebt blind weiter oder gibt direkt ein Leben ab.
- Aufdecken (§ 3 Abs. 7): Wer beim Lügen erwischt wird, verliert ein Leben, bei einem angesagten Mäxle zwei. Wer eine wahre Ansage aufdeckt, verliert ein Leben, bei einem echten Mäxle zwei.
- Die neue Runde beginnt der Verlierer der letzten Runde (§ 3 Abs. 8) – und er darf die Spielrichtung festlegen, also einen Richtungswechsel auslösen (§ 3 Abs. 9).
- Wer zuerst alle Leben verliert, muss die vorab vereinbarte Strafe innerhalb einer Minute absolvieren (§ 3 Abs. 8, § 1 Abs. 4).
- Gesetzesänderungen und die Berufung des temporären Gremiumsmitglieds brauchen eine Dreiviertelmehrheit des Mäxle-Gremiums (§ 4); strittige Spielsituationen entscheidet das Gremium mit Zweidrittelmehrheit (§ 3 Abs. 4 Nr. 9).

## Gesetzestext

${PARAGRAPHEN.map((p) => `- [§ ${p.nr} ${p.titel}](${SITE}/#p${p.nr}): ${p.kurz}`).join('\n')}

## Abbildungen

${ABBILDUNGEN.map((a) => `- [Abbildung ${a.nr}: ${a.titel}](${SITE}/#abb-${a.nr}) (${a.bezug}): ${a.beschreibung}`).join('\n')}

## Volltext

- [llms-full.txt](${SITE}/llms-full.txt): Der vollständige Gesetzestext mit allen Absätzen und Nummern als Klartext.

## Optional

- [Mäxle Score-Board](${SITE}/scoreboard/): Interne App der Spielrunde zum Zählen von Spielständen, für die Regeln nicht relevant.
`;
await writeFile(path.join(dist, 'llms.txt'), llms);

const absatzText = (p, a) => {
  let s = `(${a.nr}) ${klartext(a.text)}`;
  for (const pt of a.punkte || []) {
    s += `\n    ${pt.nr} ${klartext(pt.text)}`;
    if (pt.vermerk) s += ` ${pt.vermerk}`;
  }
  return s;
};

const llmsFull = `# ${GESETZ_TITEL}

> ${TITELBLATT.intro} Quelle: ${SITE}/ · Stand: ${HEUTE}

Hinweis zur Einordnung: Satirisches Hausregelwerk einer privaten Spielrunde für das Würfelspiel Mäxle (Mäxchen, Meiern), kein amtliches Gesetz. Rechtschreibung des Originals bewusst unverändert. Die Zitate der Präambel sind erfunden.

## Präambel

${PRAEAMBEL.einleitung}

${PRAEAMBEL.zitate.map((z) => `> „${z.zeilen.join(' ')}“ – ${z.autor}${z.anlass ? ` (${z.anlass})` : ''}`).join('\n>\n')}

${PARAGRAPHEN.map(
  (p) => `## § ${p.nr} ${p.titel}

${p.absaetze.map((a) => absatzText(p, a)).join('\n\n')}`
).join('\n\n')}

## Abbildungen

${ABBILDUNGEN.map((a) => `- Abbildung ${a.nr}: ${a.titel} (${a.bezug}) – ${a.beschreibung}`).join('\n')}

---
${FUSSZEILE.team} · ${FUSSZEILE.kontakt}
`;
await writeFile(path.join(dist, 'llms-full.txt'), llmsFull);

await rm(ssrDir, { recursive: true, force: true });
console.log(`[prerender] index.html vorgerendert; sitemap.xml, robots.txt, llms.txt, llms-full.txt für ${SITE} geschrieben.`);
