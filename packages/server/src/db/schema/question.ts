import { pgTable, serial, uuid, text, jsonb } from 'drizzle-orm/pg-core'
import { quizzes } from './quiz.js'

export interface QuestionPayload {
  options: Array<{ id: string; text: string; correct: boolean }>
}

export const questions = pgTable('questions', {
  id: serial('id').primaryKey(),
  quizId: uuid('quiz_id')
    .notNull()
    .references(() => quizzes.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  payload: jsonb('payload').$type<QuestionPayload>().notNull(),
})

export type Question = typeof questions.$inferSelect
export type NewQuestion = typeof questions.$inferInsert
