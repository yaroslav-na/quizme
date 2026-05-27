import { pgTable, uuid, text, integer, jsonb, timestamp } from 'drizzle-orm/pg-core'
import { quizzes } from './quiz.js'

export const attempts = pgTable('attempts', {
  id: uuid('id').primaryKey().defaultRandom(),
  quizId: uuid('quiz_id')
    .notNull()
    .references(() => quizzes.id, { onDelete: 'cascade' }),
  userId: text('user_id'), // nullable — anonymous takers allowed
  score: integer('score').notNull(),
  total: integer('total').notNull(),
  picks: jsonb('picks').$type<Record<string, string[]>>().notNull(),
  takenAt: timestamp('taken_at').notNull().defaultNow(),
})

export type Attempt = typeof attempts.$inferSelect
export type NewAttempt = typeof attempts.$inferInsert
