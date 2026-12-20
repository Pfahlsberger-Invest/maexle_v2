-- ============================================================
-- Mäxle-Eskalations-Gesetzbuch · Gästebuch (Postgres / Neon)
-- ============================================================
-- Einmal in der Neon SQL-Console ausführen (gleiche Datenbank
-- wie das Score-Board). Idempotent: mehrfaches Ausführen ist
-- unschädlich.
-- ============================================================

-- Für gen_random_uuid() (ist durch neon-schema.sql meist schon aktiv)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================
-- TABLE: guestbook_entries
-- Ein Eintrag = Name + Kommentar (max. 500 Zeichen).
-- ip_hash: gesalzener SHA-256-Hash der IP, nur zur Begrenzung
--          von Spam (keine Klartext-IP gespeichert).
-- level:   Expertenniveau 1–5 (1 = Würfel-Legastheniker,
--          2 = Pasch-Querdenker, 3 = Becher-Bluffer,
--          4 = Eskalations-Veteran, 5 = Mäxle-Gott)
-- hidden_at: Moderation – ausgeblendete Einträge werden nicht
--            mehr angezeigt, bleiben aber erhalten.
-- ============================================================
CREATE TABLE IF NOT EXISTS guestbook_entries (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text        NOT NULL
                          CHECK (char_length(btrim(name)) BETWEEN 1 AND 60),
  message     text        NOT NULL
                          CHECK (char_length(btrim(message)) BETWEEN 1 AND 500),
  level       smallint    CHECK (level BETWEEN 1 AND 5),
  created_at  timestamptz NOT NULL DEFAULT now(),
  ip_hash     text,
  hidden_at   timestamptz
);

-- Nachrüsten, falls die Tabelle schon ohne Expertenniveau angelegt wurde
ALTER TABLE guestbook_entries
  ADD COLUMN IF NOT EXISTS level smallint CHECK (level BETWEEN 1 AND 5);

-- Sichtbare Einträge, neueste zuerst
CREATE INDEX IF NOT EXISTS idx_guestbook_visible
  ON guestbook_entries (created_at DESC)
  WHERE hidden_at IS NULL;

-- Spam-Bremse: Einträge je IP-Hash im Zeitfenster zählen
CREATE INDEX IF NOT EXISTS idx_guestbook_ip_recent
  ON guestbook_entries (ip_hash, created_at DESC);

-- ============================================================
-- Moderation (bei Bedarf manuell ausführen)
-- ============================================================
-- Letzte Einträge ansehen:
--   SELECT id, created_at, name, message, hidden_at
--   FROM guestbook_entries ORDER BY created_at DESC LIMIT 50;
--
-- Statistik Expertenniveau:
--   SELECT level, COUNT(*) FROM guestbook_entries
--   WHERE hidden_at IS NULL GROUP BY level ORDER BY level;
--
-- Eintrag ausblenden:
--   UPDATE guestbook_entries SET hidden_at = now() WHERE id = '<uuid>';
--
-- Wieder einblenden:
--   UPDATE guestbook_entries SET hidden_at = NULL WHERE id = '<uuid>';
--
-- Endgültig löschen:
--   DELETE FROM guestbook_entries WHERE id = '<uuid>';
