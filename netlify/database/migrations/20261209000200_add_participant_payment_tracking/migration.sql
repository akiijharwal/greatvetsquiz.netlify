ALTER TABLE "participants" ADD COLUMN IF NOT EXISTS "payment_reference" text NOT NULL DEFAULT '';
ALTER TABLE "participants" ADD COLUMN IF NOT EXISTS "payment_status" text NOT NULL DEFAULT 'not_required';
ALTER TABLE "participants" ADD COLUMN IF NOT EXISTS "registration_fee" integer NOT NULL DEFAULT 0;
