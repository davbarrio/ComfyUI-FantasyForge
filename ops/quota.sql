CREATE TABLE IF NOT EXISTS reservations (
 id TEXT PRIMARY KEY, visitor TEXT NOT NULL, day INTEGER NOT NULL,
 started INTEGER NOT NULL, until_ms INTEGER NOT NULL, cost INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS daily ON reservations(day,visitor);
CREATE INDEX IF NOT EXISTS active ON reservations(until_ms);
CREATE TRIGGER IF NOT EXISTS retention AFTER INSERT ON reservations
BEGIN DELETE FROM reservations WHERE day < NEW.day-1; END;