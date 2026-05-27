import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { attempts, questions, quizzes } from '../../db/schema/index.js'
import type { QuestionPayload } from '../../db/schema/question.js'
import { NotFoundError } from '../../lib/errors.js'
import type { SubmitAttemptDTO } from './attempt.schema.js'

export async function submitAttempt(
  quizId: string,
  userId: string | null,
  dto: SubmitAttemptDTO,
) {
  const [quiz] = await db
    .select({ id: quizzes.id })
    .from(quizzes)
    .where(eq(quizzes.id, quizId))
    .limit(1)

  if (!quiz) throw new NotFoundError('Quiz not found')

  const questionList = await db
    .select()
    .from(questions)
    .where(eq(questions.quizId, quizId))
    .orderBy(questions.id)

  let correct = 0
  for (const q of questionList) {
    const payload = q.payload as QuestionPayload
    const correctIds = new Set(payload.options.filter((o) => o.correct).map((o) => o.id))
    const pickedIds = new Set(dto.picks[q.id] ?? [])
    const isCorrect =
      correctIds.size === pickedIds.size && [...correctIds].every((id) => pickedIds.has(id))
    if (isCorrect) correct++
  }

  const total = questionList.length
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0

  await db.insert(attempts).values({ quizId, userId, score: correct, total, picks: dto.picks })

  return { correct, total, pct }
}
