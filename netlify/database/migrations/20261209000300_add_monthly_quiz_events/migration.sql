CREATE TABLE IF NOT EXISTS "quiz_events" (
  "id" serial PRIMARY KEY,
  "name" text NOT NULL,
  "status" text NOT NULL DEFAULT 'draft',
  "is_active" boolean NOT NULL DEFAULT false,
  "settings" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE "participants" ADD COLUMN IF NOT EXISTS "event_id" integer;
ALTER TABLE "quiz_questions" ADD COLUMN IF NOT EXISTS "event_id" integer;

-- Preserve the existing competition and its exact settings as a legacy event.
INSERT INTO "quiz_events" ("name", "status", "is_active", "settings")
SELECT COALESCE(NULLIF("event_name", ''), 'Legacy GreatVets Quiz'), 'archived', true, to_jsonb(s)
FROM "event_settings" s
WHERE NOT EXISTS (SELECT 1 FROM "quiz_events");

-- If no settings row existed, create a safe legacy container for existing records.
INSERT INTO "quiz_events" ("name", "status", "is_active", "settings")
SELECT 'Legacy GreatVets Quiz', 'archived', true, '{}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM "quiz_events");

UPDATE "participants"
SET "event_id" = (SELECT id FROM "quiz_events" ORDER BY id ASC LIMIT 1)
WHERE "event_id" IS NULL;

UPDATE "quiz_questions"
SET "event_id" = (SELECT id FROM "quiz_events" ORDER BY id ASC LIMIT 1)
WHERE "event_id" IS NULL;

ALTER TABLE "participants" ALTER COLUMN "event_id" SET NOT NULL;
ALTER TABLE "quiz_questions" ALTER COLUMN "event_id" SET NOT NULL;
DO $$ BEGIN
  ALTER TABLE "participants" ADD CONSTRAINT "participants_event_id_quiz_events_id_fk"
    FOREIGN KEY ("event_id") REFERENCES "quiz_events"("id") ON DELETE RESTRICT;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_event_id_quiz_events_id_fk"
    FOREIGN KEY ("event_id") REFERENCES "quiz_events"("id") ON DELETE RESTRICT;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE INDEX IF NOT EXISTS "participants_event_id_idx" ON "participants" ("event_id");
CREATE INDEX IF NOT EXISTS "quiz_questions_event_id_idx" ON "quiz_questions" ("event_id");
