import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { attempts, questions, quizzes } from "../../db/schema/index.js";
import { NotFoundError } from "../../lib/errors.js";
import type { CreateQuizDTO, QuestionDTO, UpdateQuizDTO } from "./quiz.schema.js";

function toQuestionDTO({ id, title, payload }: typeof questions.$inferSelect) {
  return { id, title, payload }
}

export async function listQuizzes(ownerId: string) {
  return db
    .select({
      id: quizzes.id,
      title: quizzes.title,
      visibility: quizzes.visibility,
      createdAt: quizzes.createdAt,
      updatedAt: quizzes.updatedAt,
      questionCount: sql<number>`(select count(*) from questions where quiz_id = "quizzes"."id")::int`,
      attemptCount: sql<number>`(select count(*) from attempts where quiz_id = "quizzes"."id")::int`,
    })
    .from(quizzes)
    .where(eq(quizzes.ownerId, ownerId))
    .orderBy(desc(quizzes.updatedAt));
}

export async function createQuiz(ownerId: string, dto: CreateQuizDTO) {
  const [quiz] = await db
    .insert(quizzes)
    .values({ ownerId, title: dto.title, description: dto.description })
    .returning();
  return quiz;
}

export async function getQuizById(id: string, ownerId: string) {
  const [quiz] = await db
    .select()
    .from(quizzes)
    .where(and(eq(quizzes.id, id), eq(quizzes.ownerId, ownerId)))
    .limit(1);

  if (!quiz) throw new NotFoundError("Quiz not found");

  const questionList = await db
    .select()
    .from(questions)
    .where(eq(questions.quizId, id))
    .orderBy(questions.id);

  const [{ attemptCount }] = await db
    .select({ attemptCount: sql<number>`count(*)::int` })
    .from(attempts)
    .where(eq(attempts.quizId, id));

  const recentRows = await db
    .select({ score: attempts.score, total: attempts.total })
    .from(attempts)
    .where(eq(attempts.quizId, id))
    .orderBy(desc(attempts.takenAt))
    .limit(18);

  const recentAttempts = recentRows.map((a) => ({ correct: a.score, total: a.total }));

  const [{ avgScore }] = await db
    .select({
      avgScore: sql<number>`coalesce(round(avg(score::float / nullif(total, 0) * 100)), 0)::int`,
    })
    .from(attempts)
    .where(eq(attempts.quizId, id));

  return {
    ...quiz,
    questionList: questionList.map(toQuestionDTO),
    attemptCount,
    averageScorePct: avgScore ?? 0,
    recentAttempts,
  };
}

export async function updateQuiz(id: string, ownerId: string, dto: UpdateQuizDTO) {
  const [updated] = await db
    .update(quizzes)
    .set({ ...dto, updatedAt: new Date() })
    .where(and(eq(quizzes.id, id), eq(quizzes.ownerId, ownerId)))
    .returning();

  if (!updated) throw new NotFoundError("Quiz not found");
  return updated;
}

export async function saveQuestions(id: string, ownerId: string, questionList: QuestionDTO[]) {
  const [quiz] = await db
    .select({ id: quizzes.id })
    .from(quizzes)
    .where(and(eq(quizzes.id, id), eq(quizzes.ownerId, ownerId)))
    .limit(1);

  if (!quiz) throw new NotFoundError("Quiz not found");

  await db.transaction(async (tx) => {
    await tx.delete(questions).where(eq(questions.quizId, id));

    if (questionList.length > 0) {
      await tx
        .insert(questions)
        .values(questionList.map((q) => ({ quizId: id, title: q.title, payload: q.payload })));
    }

    await tx.update(quizzes).set({ updatedAt: new Date() }).where(eq(quizzes.id, id));
  });

  const saved = await db.select().from(questions).where(eq(questions.quizId, id)).orderBy(questions.id)
  return saved.map(toQuestionDTO)
}

export async function deleteQuiz(id: string, ownerId: string) {
  const [deleted] = await db
    .delete(quizzes)
    .where(and(eq(quizzes.id, id), eq(quizzes.ownerId, ownerId)))
    .returning({ id: quizzes.id });

  if (!deleted) throw new NotFoundError("Quiz not found");
}
