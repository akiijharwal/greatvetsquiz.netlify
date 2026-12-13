import { pgTable, serial, text, integer, bigint, boolean, jsonb, timestamp } from 'drizzle-orm/pg-core'

export const quizEvents = pgTable('quiz_events', {
  id: serial().primaryKey(),
  name: text().notNull(),
  status: text().notNull().default('draft'),
  isActive: boolean('is_active').notNull().default(false),
  settings: jsonb().$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const participants = pgTable('participants', {
  id: serial().primaryKey(),
  eventId: integer('event_id').notNull().references(() => quizEvents.id),
  name: text().notNull(),
  email: text().notNull(),
  year: text().notNull(),
  lc: text().notNull(),
  score: integer().notNull(),
  timeSec: integer('time_sec').notNull(),
  rank: text().notNull().default(''),
  ts: bigint('ts', { mode: 'number' }).notNull(),
  paymentReference: text('payment_reference').notNull().default(''),
  paymentStatus: text('payment_status').notNull().default('not_required'),
  registrationFee: integer('registration_fee').notNull().default(0),
})

export const eventSettings = pgTable('event_settings', {
  id: integer().primaryKey().default(1),
  title: text().notNull().default('GreatVets Quiz Championship'),
  subtitle: text().notNull().default('Veterinary Science Challenge'),
  description: text().notNull().default(''),
  eventName: text('event_name').notNull().default('GreatVets Quiz Championship'),
  eventDate: text('event_date').notNull().default(''),
  greatvetsLogoUrl: text('greatvets_logo_url').notNull().default(''),
  partnerEnabled: boolean('partner_enabled').notNull().default(false),
  partnerName: text('partner_name').notNull().default(''),
  partnerLogoUrl: text('partner_logo_url').notNull().default(''),
  registrationMode: text('registration_mode').notNull().default('free'),
  registrationFee: integer('registration_fee').notNull().default(0),
  upiId: text('upi_id').notNull().default(''),
  upiQrUrl: text('upi_qr_url').notNull().default(''),
  paymentInstructions: text('payment_instructions').notNull().default(''),
  totalTimeSeconds: integer('total_time_seconds').notNull().default(1350),
  questionTimeSeconds: integer('question_time_seconds').notNull().default(45),
  questionCount: integer('question_count').notNull().default(30),
  marksPerQuestion: integer('marks_per_question').notNull().default(1),
  negativeMarks: integer('negative_marks').notNull().default(0),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const quizQuestions = pgTable('quiz_questions', {
  id: serial().primaryKey(),
  eventId: integer('event_id').notNull().references(() => quizEvents.id),
  category: text().notNull().default('General Veterinary Science'),
  question: text().notNull(),
  options: jsonb().$type<string[]>().notNull(),
  correctOption: integer('correct_option').notNull(),
  explanation: text().notNull().default(''),
  difficulty: text().notNull().default('medium'),
  status: text().notNull().default('draft'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
