-- ============================================================
-- Mäxle Score-Board · Sessions (Postgres / Neon)
-- ============================================================
-- Einmal in der Neon SQL-Console ausführen, NACH neon-schema.sql.
-- Idempotent: mehrfaches Ausführen ist unschädlich.
--
-- Was passiert:
--   1. Tabelle game_sessions   – eine Mäxle-Session (ID-Nummer, optionaler Name)
--   2. Tabelle session_players – welche Spieler in welcher Session dabei sind
--                                (inkl. "Im Spiel"/pausiert je Session)
--   3. rounds.session_id       – jede Runde gehört zu einer Session
--   4. Bestehende Runden ohne Session werden einmalig in die Session
--      "Altbestand (vor Sessions)" übernommen, damit keine Statistik verloren geht.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================
-- TABLE: game_sessions
-- nr: fortlaufende, menschenlesbare Session-ID (#1, #2, …)
-- ended_at IS NULL = laufende Session (höchstens eine gleichzeitig)
-- legacy = true: Sammel-Session für Runden aus der Zeit vor Sessions
--                (zählt nicht für Session-Siege)
-- ============================================================
CREATE TABLE IF NOT EXISTS game_sessions (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  nr          integer     NOT NULL UNIQUE,
  name        text        CHECK (name IS NULL OR char_length(btrim(name)) BETWEEN 1 AND 80),
  started_at  timestamptz NOT NULL DEFAULT now(),
  ended_at    timestamptz,
  legacy      boolean     NOT NULL DEFAULT false
);

-- Für Datenbanken, in denen die Tabelle schon ohne diese Spalte angelegt wurde
ALTER TABLE game_sessions
  ADD COLUMN IF NOT EXISTS legacy boolean NOT NULL DEFAULT false;

-- Es kann immer nur eine laufende Session geben
CREATE UNIQUE INDEX IF NOT EXISTS uniq_game_sessions_open
  ON game_sessions ((ended_at IS NULL))
  WHERE ended_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_game_sessions_started
  ON game_sessions (started_at DESC);

-- ============================================================
-- TABLE: session_players
-- in_game: Spieler ist in dieser Session gerade aktiv (false = pausiert)
-- ============================================================
CREATE TABLE IF NOT EXISTS session_players (
  session_id  uuid        NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  player_id   uuid        NOT NULL REFERENCES players(id)       ON DELETE CASCADE,
  in_game     boolean     NOT NULL DEFAULT true,
  joined_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (session_id, player_id)
);

CREATE INDEX IF NOT EXISTS idx_session_players_player ON session_players (player_id);

-- ============================================================
-- rounds.session_id
-- ============================================================
ALTER TABLE rounds
  ADD COLUMN IF NOT EXISTS session_id uuid REFERENCES game_sessions(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_rounds_session ON rounds (session_id);

-- ============================================================
-- Altbestand: Runden ohne Session in eine abgeschlossene
-- Session "Altbestand (vor Sessions)" übernehmen (nur einmal)
-- ============================================================
DO $$
DECLARE
  alt_id uuid;
BEGIN
  IF EXISTS (SELECT 1 FROM rounds WHERE session_id IS NULL) THEN
    SELECT id INTO alt_id FROM game_sessions WHERE name = 'Altbestand (vor Sessions)' LIMIT 1;

    IF alt_id IS NULL THEN
      INSERT INTO game_sessions (nr, name, started_at, ended_at, legacy)
      SELECT (SELECT COALESCE(MAX(nr), 0) + 1 FROM game_sessions),
             'Altbestand (vor Sessions)', MIN(played_at), MAX(played_at), true
      FROM rounds WHERE session_id IS NULL
      RETURNING id INTO alt_id;
    END IF;

    UPDATE rounds SET session_id = alt_id WHERE session_id IS NULL;

    INSERT INTO session_players (session_id, player_id, in_game)
    SELECT DISTINCT alt_id, rp.player_id, true
    FROM round_participants rp
    JOIN rounds r ON r.id = rp.round_id
    WHERE r.session_id = alt_id
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- Falls das Skript schon einmal ohne die legacy-Spalte gelaufen ist
UPDATE game_sessions SET legacy = true
WHERE name = 'Altbestand (vor Sessions)' AND NOT legacy;

-- ============================================================
-- Kontrolle
-- ============================================================
SELECT s.nr, s.name, s.legacy, s.started_at, s.ended_at,
       (SELECT COUNT(*) FROM rounds r WHERE r.session_id = s.id)          AS runden,
       (SELECT COUNT(*) FROM session_players sp WHERE sp.session_id = s.id) AS spieler
FROM game_sessions s
ORDER BY s.nr;
