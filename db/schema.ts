import { pgTable, serial, text, integer, bigint } from 'drizzle-orm/pg-core'

export const participants = pgTable('participants', {
  id: serial().primaryKey(),
  name: text().notNull(),
  email: text().notNull(),
  year: text().notNull(),
  lc: text().notNull(),
  score: integer().notNull(),
  timeSec: integer('time_sec').notNull(),
  rank: text().notNull().default(''),
  ts: bigint('ts', { mode: 'number' }).notNull(),
})
