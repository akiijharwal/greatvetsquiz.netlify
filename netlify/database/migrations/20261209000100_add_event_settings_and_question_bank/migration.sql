CREATE TABLE IF NOT EXISTS "event_settings" (
 "id" integer PRIMARY KEY DEFAULT 1, "title" text NOT NULL DEFAULT 'GreatVets Quiz Championship',
 "subtitle" text NOT NULL DEFAULT 'Veterinary Science Challenge', "description" text NOT NULL DEFAULT '',
 "event_name" text NOT NULL DEFAULT 'GreatVets Quiz Championship', "event_date" text NOT NULL DEFAULT '',
 "greatvets_logo_url" text NOT NULL DEFAULT '', "partner_enabled" boolean NOT NULL DEFAULT false,
 "partner_name" text NOT NULL DEFAULT '', "partner_logo_url" text NOT NULL DEFAULT '',
 "registration_mode" text NOT NULL DEFAULT 'free', "registration_fee" integer NOT NULL DEFAULT 0,
 "upi_id" text NOT NULL DEFAULT '', "upi_qr_url" text NOT NULL DEFAULT '', "payment_instructions" text NOT NULL DEFAULT '',
 "total_time_seconds" integer NOT NULL DEFAULT 1350, "question_time_seconds" integer NOT NULL DEFAULT 45,
 "question_count" integer NOT NULL DEFAULT 30, "marks_per_question" integer NOT NULL DEFAULT 1,
 "negative_marks" integer NOT NULL DEFAULT 0, "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS "quiz_questions" (
 "id" serial PRIMARY KEY, "category" text NOT NULL DEFAULT 'General Veterinary Science',
 "question" text NOT NULL, "options" jsonb NOT NULL, "correct_option" integer NOT NULL,
 "explanation" text NOT NULL DEFAULT '', "difficulty" text NOT NULL DEFAULT 'medium',
 "status" text NOT NULL DEFAULT 'draft', "created_at" timestamptz NOT NULL DEFAULT now(),
 "updated_at" timestamptz NOT NULL DEFAULT now()
);
