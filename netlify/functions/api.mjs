import { createHash, randomUUID } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { pruefeEintrag } from '../../src/gesetzbuch/gaestebuch-regeln.js';

// Mount under /api/*
export const config = { path: '/api/*' };

const sql = neon(process.env.DATABASE_URL);

const DECAY_INTERVAL_MS = 5 * 60 * 1000; // 5 min
const DECAY_AMOUNT = 10;
const TZ = 'Europe/Berlin';
const AUDIT_LIMIT = 500;
const SESSION_LIST_LIMIT = 200;
const SESSION_NAME_MAX = 80;
const UUID_RE = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

// Core players are protected: cannot be archived or hard-deleted.
const CORE_NAMES = new Set(['luki', 'simi', 'thoma', 'mauchi']);
const isCore = (name) =>
  !!name && CORE_NAMES.has(String(name).trim().toLowerCase());

// Admin password gates destructive actions (hard delete + reset all rounds).
// Override in Netlify env if you want to change it later.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Mundpropaganda';

// Gästebuch: höchstens 3 Einträge je IP in 10 Minuten; IP nur als gesalzener Hash.
const GUESTBOOK_LIMIT = 200;
const GUESTBOOK_WINDOW_MIN = 10;
const GUESTBOOK_MAX_PER_WINDOW = 3;
const GUESTBOOK_SALT = process.env.GUESTBOOK_SALT || 'meg-gaestebuch';

// ---------- helpers ----------
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });

const err = (message, status = 400) => json({ error: message }, status);

const clientIp = (req) =>
  req.headers.get('x-nf-client-connection-ip') ||
  (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
  null;

// ---------- lazy decay ----------
async function applyDecayIfDue() {
  const rows = await sql`SELECT value FROM app_state WHERE key = 'last_decay_at'`;
  if (rows.length === 0) return;
  const lastDecay = new Date(rows[0].value);
  if (isNaN(lastDecay.getTime())) return;

  const elapsed = Date.now() - lastDecay.getTime();
  const intervals = Math.floor(elapsed / DECAY_INTERVAL_MS);
  if (intervals <= 0) return;

  const totalDecay = intervals * DECAY_AMOUNT;
  const newTs = new Date(
    lastDecay.getTime() + intervals * DECAY_INTERVAL_MS
  ).toISOString();

  await sql.transaction([
    sql`UPDATE players
        SET schande_score = GREATEST(-100, schande_score - ${totalDecay})
        WHERE schande_score > -100 AND archived_at IS NULL`,
    sql`UPDATE app_state
        SET value = to_jsonb(${newTs}::timestamptz), updated_at = now()
        WHERE key = 'last_decay_at'`,
  ]);
}

// ---------- Sessionsieger ----------
// In jeder beendeten (nicht-Altbestand-)Session gewinnt, wer die wenigsten
// Niederlagen hat. Gleichstand → mehr gespielte Runden; sonst geteilter Sieg.
// Wer in der Session keine Runde gespielt hat, kann nicht gewinnen.
async function ladeSessionSieger() {
  return sql`
    WITH per AS (
      SELECT r.session_id, rp.player_id,
             COUNT(*)::int                                          AS runden,
             COUNT(*) FILTER (WHERE r.loser_id = rp.player_id)::int AS punkte
      FROM rounds r
      JOIN round_participants rp ON rp.round_id = r.id
      JOIN game_sessions gs ON gs.id = r.session_id
      WHERE gs.ended_at IS NOT NULL AND NOT gs.legacy
      GROUP BY r.session_id, rp.player_id
    ),
    ranked AS (
      SELECT per.*,
             RANK() OVER (PARTITION BY session_id ORDER BY punkte ASC, runden DESC) AS rk
      FROM per
    )
    SELECT k.session_id, k.player_id, k.punkte, k.runden, p.name, p.color,
           (p.archived_at IS NOT NULL) AS archiviert,
           gs.nr AS session_nr, gs.name AS session_name, gs.ended_at
    FROM ranked k
    JOIN players p ON p.id = k.player_id
    JOIN game_sessions gs ON gs.id = k.session_id
    WHERE k.rk = 1
    ORDER BY gs.nr, p.name`;
}

// ---------- Ruhmeshalle (öffentlich, für das Band auf der Gesetzbuch-Seite) ----------
// Liefert den letzten Sessionsieger und die All-Time-Rekorde aktiver Spieler.
const RUHM_MIN_RUNDEN = 20; // Mindestrunden für den Quoten-Rekord
const person = (p) => ({ name: p.name, color: p.color });

function bestenliste(eintraege, wert, hoeherIstBesser = true) {
  const gueltig = eintraege.filter((e) => wert(e) != null);
  if (!gueltig.length) return null;
  const vergleich = (a, b) => (hoeherIstBesser ? wert(b) - wert(a) : wert(a) - wert(b));
  gueltig.sort(vergleich);
  const spitze = wert(gueltig[0]);
  return { wert: spitze, halter: gueltig.filter((e) => wert(e) === spitze) };
}

async function getRuhmeshalle() {
  const [sieger, spieler, [marathon]] = await Promise.all([
    ladeSessionSieger(),
    sql`
      SELECT p.id, p.name, p.color,
             COALESCE(l.cnt, 0)::int AS punkte,
             COALESCE(t.cnt, 0)::int AS runden
      FROM players p
      LEFT JOIN (SELECT loser_id, COUNT(*) AS cnt FROM rounds GROUP BY loser_id) l ON l.loser_id = p.id
      LEFT JOIN (SELECT player_id, COUNT(*) AS cnt FROM round_participants GROUP BY player_id) t
             ON t.player_id = p.id
      WHERE p.archived_at IS NULL`,
    sql`
      SELECT gs.nr, gs.name, gs.started_at, (gs.ended_at IS NULL) AS laeuft, COUNT(r.id)::int AS runden
      FROM game_sessions gs
      JOIN rounds r ON r.session_id = gs.id
      WHERE NOT gs.legacy
      GROUP BY gs.id
      ORDER BY runden DESC, gs.nr ASC
      LIMIT 1`,
  ]);

  // Sieger je Session (chronologisch nach Session-Nummer)
  const sessions = [];
  for (const w of sieger) {
    let x = sessions[sessions.length - 1];
    if (!x || x.nr !== w.session_nr) {
      x = { nr: w.session_nr, name: w.session_name, ended_at: w.ended_at, sieger: [] };
      sessions.push(x);
    }
    x.sieger.push(w);
  }

  const letzteSession = sessions[sessions.length - 1];
  const letzte = letzteSession
    ? {
        nr: letzteSession.nr,
        name: letzteSession.name,
        datum: letzteSession.ended_at,
        sieger: letzteSession.sieger.map(person),
        punkte: letzteSession.sieger[0].punkte,
        runden: letzteSession.sieger[0].runden,
      }
    : null;

  // Siege und Serien je Spieler (nur aktive Spieler können Rekorde halten)
  const aktiv = new Map(spieler.map((p) => [p.id, { ...p, siege: 0, serie: 0, besteSerie: 0 }]));
  for (const x of sessions) {
    const ids = new Set(x.sieger.map((w) => w.player_id));
    for (const p of aktiv.values()) {
      if (ids.has(p.id)) {
        p.siege += 1;
        p.serie += 1;
        p.besteSerie = Math.max(p.besteSerie, p.serie);
      } else {
        p.serie = 0;
      }
    }
  }
  const liste = [...aktiv.values()];
  const rekorde = [];

  const siege = bestenliste(liste, (p) => (p.siege > 0 ? p.siege : null));
  if (siege) rekorde.push({ typ: 'siege', wert: siege.wert, halter: siege.halter.map(person) });

  const serie = bestenliste(liste, (p) => (p.besteSerie >= 2 ? p.besteSerie : null));
  if (serie) {
    rekorde.push({
      typ: 'serie',
      wert: serie.wert,
      halter: serie.halter.map(person),
      laeuft: serie.halter.some((p) => p.serie === serie.wert),
    });
  }

  const quote = bestenliste(
    liste,
    (p) => (p.runden >= RUHM_MIN_RUNDEN ? Math.round((p.punkte / p.runden) * 1000) / 10 : null),
    false
  );
  if (quote) {
    rekorde.push({
      typ: 'quote',
      wert: quote.wert,
      halter: quote.halter.map(person),
      min_runden: RUHM_MIN_RUNDEN,
    });
  }

  if (marathon) {
    rekorde.push({
      typ: 'marathon',
      wert: marathon.runden,
      session: { nr: marathon.nr, name: marathon.name, datum: marathon.started_at, laeuft: marathon.laeuft },
    });
  }

  const runden = bestenliste(liste, (p) => (p.runden > 0 ? p.runden : null));
  if (runden) rekorde.push({ typ: 'runden', wert: runden.wert, halter: runden.halter.map(person) });

  return { letzte, rekorde, sessions_gewertet: sessions.length };
}

// ---------- read full state ----------
// scope (Statistik-Auswahl): 'session' (laufende Session, Standard), 'today', 'all' oder eine Session-UUID
async function getFullState(req, url) {
  await applyDecayIfDue();

  const [active] = await sql`
    SELECT id, nr, name, started_at
    FROM game_sessions
    WHERE ended_at IS NULL
    ORDER BY started_at DESC
    LIMIT 1`;
  const activeId = active?.id ?? null;

  const wunsch = url.searchParams.get('scope') || 'session';
  let scopeKind;
  let scopeId = null;
  if (wunsch === 'all' || wunsch === 'today') scopeKind = wunsch;
  else if (UUID_RE.test(wunsch)) {
    scopeKind = 'session';
    scopeId = wunsch;
  } else if (activeId) {
    scopeKind = 'session';
    scopeId = activeId;
  } else scopeKind = 'all';

  // Aktive Spieler: Statistik der laufenden Session (Karten) + der gewählten Auswahl (Statistik)
  const players = await sql`
    WITH
    scoped AS (
      SELECT r.id, r.loser_id FROM rounds r
      WHERE ${scopeKind} = 'all'
         OR (${scopeKind} = 'today'
             AND r.played_at >= date_trunc('day', now() AT TIME ZONE ${TZ}) AT TIME ZONE ${TZ})
         OR (${scopeKind} = 'session' AND r.session_id = ${scopeId}::uuid)
    ),
    sc_losses AS (SELECT loser_id, COUNT(*)::int AS cnt FROM scoped GROUP BY loser_id),
    sc_parts AS (
      SELECT rp.player_id, COUNT(*)::int AS cnt
      FROM round_participants rp JOIN scoped s ON s.id = rp.round_id
      GROUP BY rp.player_id
    ),
    cur AS (SELECT r.id, r.loser_id FROM rounds r WHERE r.session_id = ${activeId}::uuid),
    cur_losses AS (SELECT loser_id, COUNT(*)::int AS cnt FROM cur GROUP BY loser_id),
    cur_parts AS (
      SELECT rp.player_id, COUNT(*)::int AS cnt
      FROM round_participants rp JOIN cur c ON c.id = rp.round_id
      GROUP BY rp.player_id
    )
    SELECT
      p.id, p.name, p.color, p.schande_score,
      COALESCE(scl.cnt, 0) AS sc_punkte,
      COALESCE(scp.cnt, 0) AS sc_runden,
      COALESCE(cl.cnt, 0)  AS cur_punkte,
      COALESCE(cp.cnt, 0)  AS cur_runden,
      (sp.player_id IS NOT NULL) AS in_session,
      COALESCE(sp.in_game, false) AS in_game,
      (${scopeKind} <> 'session' OR EXISTS (
        SELECT 1 FROM session_players x
        WHERE x.session_id = ${scopeId}::uuid AND x.player_id = p.id
      )) AS in_scope
    FROM players p
    LEFT JOIN sc_losses  scl ON scl.loser_id  = p.id
    LEFT JOIN sc_parts   scp ON scp.player_id = p.id
    LEFT JOIN cur_losses cl  ON cl.loser_id   = p.id
    LEFT JOIN cur_parts  cp  ON cp.player_id  = p.id
    LEFT JOIN session_players sp ON sp.session_id = ${activeId}::uuid AND sp.player_id = p.id
    WHERE p.archived_at IS NULL
    ORDER BY sp.joined_at NULLS LAST, p.created_at
  `;

  const sessions = await sql`
    SELECT s.id, s.nr, s.name, s.started_at, s.ended_at, s.legacy,
           (SELECT COUNT(*)::int FROM rounds r WHERE r.session_id = s.id)          AS runden,
           (SELECT COUNT(*)::int FROM session_players sp WHERE sp.session_id = s.id) AS spieler
    FROM game_sessions s
    ORDER BY s.started_at DESC
    LIMIT ${SESSION_LIST_LIMIT}`;
  const [{ next_nr }] = await sql`SELECT COALESCE(MAX(nr), 0) + 1 AS next_nr FROM game_sessions`;

  const sieger = await ladeSessionSieger();

  const siegerJeSession = new Map();
  const siegeJeSpieler = new Map();
  for (const w of sieger) {
    if (!siegerJeSession.has(w.session_id)) siegerJeSession.set(w.session_id, []);
    siegerJeSession.get(w.session_id).push({
      id: w.player_id,
      name: w.name,
      color: w.color,
      punkte: w.punkte,
      runden: w.runden,
    });
    siegeJeSpieler.set(w.player_id, (siegeJeSpieler.get(w.player_id) || 0) + 1);
  }
  const [{ total }] = await sql`
    SELECT COUNT(*)::int AS total FROM rounds r
    WHERE ${scopeKind} = 'all'
       OR (${scopeKind} = 'today'
           AND r.played_at >= date_trunc('day', now() AT TIME ZONE ${TZ}) AT TIME ZONE ${TZ})
       OR (${scopeKind} = 'session' AND r.session_id = ${scopeId}::uuid)`;

  // Archived players with their lifetime stats at archive time
  const archived = await sql`
    SELECT
      p.id, p.name, p.color, p.schande_score, p.archived_at,
      COALESCE(atl.cnt, 0) AS at_punkte,
      COALESCE(atp.cnt, 0) AS at_runden
    FROM players p
    LEFT JOIN (
      SELECT loser_id, COUNT(*)::int AS cnt FROM rounds GROUP BY loser_id
    ) atl ON atl.loser_id = p.id
    LEFT JOIN (
      SELECT player_id, COUNT(*)::int AS cnt FROM round_participants GROUP BY player_id
    ) atp ON atp.player_id = p.id
    WHERE p.archived_at IS NOT NULL
    ORDER BY p.archived_at DESC
  `;

  const audit = await sql`
    SELECT 'round'::text   AS kind,
           r.id            AS id,
           r.loser_id      AS player_id,
           p.name          AS player_name,
           p.color         AS player_color,
           NULL::int       AS delta,
           r.played_at     AS ts,
           r.ip_address::text AS ip,
           gs.nr           AS session_nr
    FROM rounds r
    JOIN players p ON p.id = r.loser_id
    LEFT JOIN game_sessions gs ON gs.id = r.session_id
    UNION ALL
    SELECT 'schande'::text AS kind,
           sa.id           AS id,
           sa.player_id,
           p.name,
           p.color,
           sa.delta,
           sa.applied_at AS ts,
           sa.ip_address::text AS ip,
           NULL::int     AS session_nr
    FROM schande_adjustments sa
    JOIN players p ON p.id = sa.player_id
    ORDER BY ts DESC
    LIMIT ${AUDIT_LIMIT}
  `;

  return {
    session: active || null,
    scope: { kind: scopeKind, id: scopeId, runden: total },
    sessions: sessions.map((x) => ({ ...x, sieger: siegerJeSession.get(x.id) || [] })),
    next_nr,
    players: players.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      schande_score: p.schande_score,
      is_core: isCore(p.name),
      in_session: p.in_session,
      in_game: p.in_game,
      in_scope: p.in_scope,
      session_siege: siegeJeSpieler.get(p.id) || 0,
      session: { punkte: p.cur_punkte, runden: p.cur_runden },
      scope: { punkte: p.sc_punkte, runden: p.sc_runden },
    })),
    archived: archived.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      schande_score: p.schande_score,
      archived_at: p.archived_at,
      is_core: isCore(p.name),
      session_siege: siegeJeSpieler.get(p.id) || 0,
      all_time: { punkte: p.at_punkte, runden: p.at_runden },
    })),
    audit,
    your_ip: clientIp(req),
  };
}

// ---------- main handler ----------
export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api/, '') || '/';
  const method = req.method;
  const ip = clientIp(req);

  try {
    // GET /state
    if (method === 'GET' && path === '/state') {
      return json(await getFullState(req, url));
    }

    // GET /guestbook — sichtbare Gästebuch-Einträge, neueste zuerst
    // GET /ruhmeshalle — öffentliche Rekorde für die Gesetzbuch-Seite (1 Min. Browser-Cache)
    if (method === 'GET' && path === '/ruhmeshalle') {
      const daten = await getRuhmeshalle();
      return new Response(JSON.stringify(daten), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=60',
        },
      });
    }

    if (method === 'GET' && path === '/guestbook') {
      const rows = await sql`
        SELECT id, name, message, level, created_at
        FROM guestbook_entries
        WHERE hidden_at IS NULL
        ORDER BY created_at DESC
        LIMIT ${GUESTBOOK_LIMIT}`;
      // Statistik über alle sichtbaren Einträge (nicht nur die geladenen)
      const stats = await sql`
        SELECT level, COUNT(*)::int AS cnt
        FROM guestbook_entries
        WHERE hidden_at IS NULL AND level IS NOT NULL
        GROUP BY level`;
      const verteilung = [0, 0, 0, 0, 0];
      for (const r of stats) verteilung[r.level - 1] = r.cnt;
      return json({ entries: rows, verteilung });
    }

    // POST /guestbook  { name, message, website }  (website = Honeypot, bleibt leer)
    if (method === 'POST' && path === '/guestbook') {
      const body = await req.json().catch(() => null);
      if (!body || typeof body !== 'object') return err('Ungültige Anfrage');
      if (body.website) return err('Eintrag abgelehnt');

      const eintrag = pruefeEintrag(body);
      if (!eintrag.ok) return json({ error: 'Eingaben prüfen', fehler: eintrag.fehler }, 400);

      const ipHash = ip
        ? createHash('sha256').update(`${GUESTBOOK_SALT}:${ip}`).digest('hex')
        : null;
      if (ipHash) {
        const [{ cnt }] = await sql`
          SELECT COUNT(*)::int AS cnt FROM guestbook_entries
          WHERE ip_hash = ${ipHash}
            AND created_at > now() - make_interval(mins => ${GUESTBOOK_WINDOW_MIN})`;
        if (cnt >= GUESTBOOK_MAX_PER_WINDOW) {
          return err('Zu viele Einträge in kurzer Zeit – bitte versuch es in ein paar Minuten noch einmal.', 429);
        }
      }

      const [row] = await sql`
        INSERT INTO guestbook_entries (name, message, level, ip_hash)
        VALUES (${eintrag.name}, ${eintrag.message}, ${eintrag.level}, ${ipHash})
        RETURNING id, name, message, level, created_at`;
      return json(row, 201);
    }

    // POST /players  { name, color }
    if (method === 'POST' && path === '/players') {
      const { name, color } = await req.json().catch(() => ({}));
      if (!name || !color) return err('name und color erforderlich');
      const cleanName = String(name).trim().slice(0, 50);
      if (!cleanName) return err('name darf nicht leer sein');
      const [p] = await sql`
        INSERT INTO players (name, color, in_game)
        VALUES (${cleanName}, ${color}, true)
        RETURNING id, name, color, in_game, schande_score
      `;
      return json({ ...p, is_core: isCore(p.name) }, 201);
    }

    // POST /players/:id/revive — un-archive
    const reviveMatch = path.match(/^\/players\/([0-9a-fA-F-]{36})\/revive$/);
    if (reviveMatch && method === 'POST') {
      const id = reviveMatch[1];
      const rows = await sql`
        UPDATE players
        SET archived_at = NULL, in_game = true
        WHERE id = ${id} AND archived_at IS NOT NULL
        RETURNING id, name, color, in_game, schande_score
      `;
      if (rows.length === 0) return err('Spieler nicht gefunden oder bereits aktiv', 404);
      return json({ ...rows[0], is_core: isCore(rows[0].name) });
    }

    // DELETE /players/:id/hard  { password } — true delete with cascade
    const hardMatch = path.match(/^\/players\/([0-9a-fA-F-]{36})\/hard$/);
    if (hardMatch && method === 'DELETE') {
      const id = hardMatch[1];
      const { password } = await req.json().catch(() => ({}));
      if (password !== ADMIN_PASSWORD) return err('Falsches Passwort', 403);

      const [player] = await sql`SELECT name FROM players WHERE id = ${id}`;
      if (!player) return err('Spieler nicht gefunden', 404);
      if (isCore(player.name)) {
        return err('Core-Spieler können nicht gelöscht werden', 403);
      }

      await sql.transaction([
        sql`DELETE FROM schande_adjustments WHERE player_id = ${id}`,
        sql`DELETE FROM round_participants WHERE player_id = ${id}`,
        sql`DELETE FROM rounds WHERE loser_id = ${id}`,
        sql`DELETE FROM players WHERE id = ${id}`,
      ]);
      return json({ ok: true });
    }

    // /players/:id (PATCH = in_game toggle, DELETE = archive)
    const playerMatch = path.match(/^\/players\/([0-9a-fA-F-]{36})$/);
    if (playerMatch) {
      const id = playerMatch[1];

      if (method === 'PATCH') {
        const body = await req.json().catch(() => ({}));
        if (typeof body.in_game !== 'boolean') {
          return err('in_game (boolean) erforderlich');
        }
        const rows = await sql`
          UPDATE players SET in_game = ${body.in_game}
          WHERE id = ${id} AND archived_at IS NULL
          RETURNING id, name, color, in_game, schande_score
        `;
        if (rows.length === 0) return err('Spieler nicht gefunden', 404);
        return json({ ...rows[0], is_core: isCore(rows[0].name) });
      }

      if (method === 'DELETE') {
        // Soft-archive only; refuse core players
        const [player] = await sql`
          SELECT name FROM players WHERE id = ${id} AND archived_at IS NULL
        `;
        if (!player) return err('Spieler nicht gefunden', 404);
        if (isCore(player.name)) {
          return err('Core-Spieler können nicht archiviert werden', 403);
        }
        await sql`UPDATE players SET archived_at = now() WHERE id = ${id}`;
        return json({ ok: true });
      }
    }

    // DELETE /api/audit/:kind/:id  { password }
    // Löscht einen Audit-Eintrag und macht die zugehörige DB-Änderung rückgängig.
    const auditMatch = path.match(/^\/audit\/(round|schande)\/([0-9a-fA-F-]{36})$/);
    if (auditMatch && method === 'DELETE') {
      const kind = auditMatch[1];
      const id = auditMatch[2];
      const { password } = await req.json().catch(() => ({}));
      if (password !== ADMIN_PASSWORD) return err('Falsches Passwort', 403);

      if (kind === 'round') {
        // Cascade entfernt round_participants automatisch
        const result = await sql`
          DELETE FROM rounds WHERE id = ${id} RETURNING id
        `;
        if (result.length === 0) return err('Eintrag nicht gefunden', 404);
        return json({ ok: true });
      }

      // schande: Delta vom Spieler rückgängig machen + Eintrag löschen,
      // atomar in einer CTE-Query.
      // Hinweis: bei ursprünglich geclippten Werten ist die Umkehrung approximativ.
      const result = await sql`
        WITH deleted AS (
          DELETE FROM schande_adjustments WHERE id = ${id}
          RETURNING player_id, delta
        )
        UPDATE players p
        SET schande_score = GREATEST(-100, LEAST(100, schande_score - d.delta))
        FROM deleted d
        WHERE p.id = d.player_id
        RETURNING p.id
      `;
      if (result.length === 0) return err('Eintrag nicht gefunden', 404);
      return json({ ok: true });
    }

    // POST /rounds  { loser_id, session_id }
    // Teilnehmer = alle Spieler der Session, die gerade "im Spiel" sind.
    if (method === 'POST' && path === '/rounds') {
      const { loser_id, session_id } = await req.json().catch(() => ({}));
      if (!UUID_RE.test(String(loser_id || '')) || !UUID_RE.test(String(session_id || ''))) {
        return err('loser_id und session_id erforderlich');
      }
      const [sess] = await sql`
        SELECT id FROM game_sessions WHERE id = ${session_id} AND ended_at IS NULL`;
      if (!sess) return err('Diese Session ist beendet – bitte die laufende Session neu laden.', 409);

      const teilnehmer = await sql`
        SELECT sp.player_id FROM session_players sp
        JOIN players p ON p.id = sp.player_id AND p.archived_at IS NULL
        WHERE sp.session_id = ${session_id} AND sp.in_game`;
      const ids = teilnehmer.map((t) => t.player_id);
      if (!ids.includes(loser_id)) return err('Spieler ist in dieser Session nicht im Spiel', 400);

      const roundId = randomUUID();
      await sql.transaction([
        ip
          ? sql`INSERT INTO rounds (id, loser_id, session_id, ip_address)
                VALUES (${roundId}, ${loser_id}, ${session_id}, ${ip}::inet)`
          : sql`INSERT INTO rounds (id, loser_id, session_id)
                VALUES (${roundId}, ${loser_id}, ${session_id})`,
        sql`INSERT INTO round_participants (round_id, player_id)
            SELECT ${roundId}::uuid, x::uuid
            FROM jsonb_array_elements_text(${JSON.stringify(ids)}::jsonb) AS x`,
      ]);
      const [round] = await sql`SELECT id, played_at FROM rounds WHERE id = ${roundId}`;
      return json({ id: round.id, played_at: round.played_at }, 201);
    }

    // POST /sessions  { name?, player_ids: [uuid] } — neue Session; eine laufende wird beendet
    if (method === 'POST' && path === '/sessions') {
      const body = await req.json().catch(() => ({}));
      const name = String(body.name ?? '').replace(/\s+/g, ' ').trim().slice(0, SESSION_NAME_MAX) || null;
      const ids = [...new Set(Array.isArray(body.player_ids) ? body.player_ids : [])].filter((x) =>
        UUID_RE.test(String(x))
      );
      if (ids.length < 2) return err('Bitte mindestens zwei Spieler auswählen');

      const sessionId = randomUUID();
      await sql.transaction([
        sql`UPDATE game_sessions SET ended_at = now() WHERE ended_at IS NULL`,
        sql`INSERT INTO game_sessions (id, nr, name)
            SELECT ${sessionId}::uuid, COALESCE(MAX(nr), 0) + 1, ${name} FROM game_sessions`,
        sql`INSERT INTO session_players (session_id, player_id)
            SELECT ${sessionId}::uuid, p.id FROM players p
            WHERE p.archived_at IS NULL
              AND p.id IN (SELECT x::uuid FROM jsonb_array_elements_text(${JSON.stringify(ids)}::jsonb) AS x)`,
      ]);
      const [sess] = await sql`
        SELECT id, nr, name, started_at FROM game_sessions WHERE id = ${sessionId}`;
      return json(sess, 201);
    }

    // /sessions/:id …
    const sessionMatch = path.match(/^\/sessions\/([0-9a-fA-F-]{36})(\/end|\/players(?:\/([0-9a-fA-F-]{36}))?)?$/);
    if (sessionMatch) {
      const [, sid, sub, pid] = sessionMatch;
      const [sess] = await sql`SELECT id, ended_at FROM game_sessions WHERE id = ${sid}`;
      if (!sess) return err('Session nicht gefunden', 404);

      // PATCH /sessions/:id  { name } — umbenennen
      if (!sub && method === 'PATCH') {
        const body = await req.json().catch(() => ({}));
        const name = String(body.name ?? '').replace(/\s+/g, ' ').trim().slice(0, SESSION_NAME_MAX) || null;
        await sql`UPDATE game_sessions SET name = ${name} WHERE id = ${sid}`;
        return json({ ok: true });
      }

      // POST /sessions/:id/end — Session beenden
      if (sub === '/end' && method === 'POST') {
        await sql`UPDATE game_sessions SET ended_at = now() WHERE id = ${sid} AND ended_at IS NULL`;
        return json({ ok: true });
      }

      if (sess.ended_at) return err('Diese Session ist bereits beendet', 409);

      // POST /sessions/:id/players  { player_id } — Spieler zur laufenden Session hinzufügen
      if (sub === '/players' && !pid && method === 'POST') {
        const { player_id } = await req.json().catch(() => ({}));
        if (!UUID_RE.test(String(player_id || ''))) return err('player_id erforderlich');
        const rows = await sql`
          INSERT INTO session_players (session_id, player_id)
          SELECT ${sid}::uuid, p.id FROM players p WHERE p.id = ${player_id} AND p.archived_at IS NULL
          ON CONFLICT (session_id, player_id) DO UPDATE SET in_game = true
          RETURNING player_id`;
        if (rows.length === 0) return err('Spieler nicht gefunden', 404);
        return json({ ok: true }, 201);
      }

      // PATCH /sessions/:id/players/:pid  { in_game } — Spieler pausieren / zurückholen
      if (pid && method === 'PATCH') {
        const body = await req.json().catch(() => ({}));
        if (typeof body.in_game !== 'boolean') return err('in_game (boolean) erforderlich');
        const rows = await sql`
          UPDATE session_players SET in_game = ${body.in_game}
          WHERE session_id = ${sid} AND player_id = ${pid}
          RETURNING player_id`;
        if (rows.length === 0) return err('Spieler ist nicht in dieser Session', 404);
        return json({ ok: true });
      }
    }

    // DELETE /rounds — wipe all rounds (password protected)
    if (method === 'DELETE' && path === '/rounds') {
      const { password } = await req.json().catch(() => ({}));
      if (password !== ADMIN_PASSWORD) return err('Falsches Passwort', 403);

      await sql.transaction([
        sql`DELETE FROM round_participants`,
        sql`DELETE FROM rounds`,
      ]);
      return json({ ok: true });
    }

    // POST /schande  { player_id, delta }
    if (method === 'POST' && path === '/schande') {
      const { player_id, delta } = await req.json().catch(() => ({}));
      const d = Number(delta);
      if (!player_id || !Number.isFinite(d) || d === 0) {
        return err('player_id und non-zero delta erforderlich');
      }
      if (d < -200 || d > 200) return err('delta außerhalb des Bereichs');

      const inserts = ip
        ? [
            sql`INSERT INTO schande_adjustments (player_id, delta, ip_address)
                VALUES (${player_id}, ${d}, ${ip}::inet)`,
            sql`UPDATE players
                SET schande_score = GREATEST(-100, LEAST(100, schande_score + ${d}))
                WHERE id = ${player_id}`,
          ]
        : [
            sql`INSERT INTO schande_adjustments (player_id, delta)
                VALUES (${player_id}, ${d})`,
            sql`UPDATE players
                SET schande_score = GREATEST(-100, LEAST(100, schande_score + ${d}))
                WHERE id = ${player_id}`,
          ];
      await sql.transaction(inserts);

      const [p] = await sql`
        SELECT id, name, color, in_game, schande_score
        FROM players WHERE id = ${player_id}
      `;
      if (!p) return err('Spieler nicht gefunden', 404);
      return json({ ...p, is_core: isCore(p.name) });
    }

    return err('Not found', 404);
  } catch (e) {
    console.error('API error:', e?.message || e);
    // Tabelle fehlt noch → gaestebuch-schema.sql in Neon ausführen
    if (e?.code === '42P01' && path.startsWith('/guestbook')) {
      return err('Das Gästebuch ist noch nicht eingerichtet.', 503);
    }
    // Sessions-Tabellen/-Spalte fehlen → sessions-schema.sql in Neon ausführen
    if (e?.code === '42P01' || e?.code === '42703') {
      return err('Sessions sind noch nicht eingerichtet: bitte sessions-schema.sql in Neon ausführen.', 503);
    }
    return err(e.message || 'Internal server error', 500);
  }
};
