CREATE TABLE "participants" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"year" text NOT NULL,
	"lc" text NOT NULL,
	"score" integer NOT NULL,
	"time_sec" integer NOT NULL,
	"rank" text DEFAULT '' NOT NULL,
	"ts" bigint NOT NULL
);
