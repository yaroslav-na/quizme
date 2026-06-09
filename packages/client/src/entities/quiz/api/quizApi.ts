import { apiFetch } from '@/shared/lib/api'
import { QUIZ_ENDPOINTS } from '../config/quizConfig'
import type { Quiz, QuizDetail, Question, QuizMetaPatch } from '../types/quizTypes'

export async function fetchQuizzes(): Promise<Quiz[]> {
  return apiFetch<Quiz[]>(QUIZ_ENDPOINTS.list)
}

export async function createQuiz(): Promise<Pick<Quiz, 'id'>> {
  return apiFetch<Quiz>(QUIZ_ENDPOINTS.list, {
    method: 'POST',
    body: { title: 'Untitled quiz' },
  })
}

export async function deleteQuiz(id: string): Promise<void> {
  return apiFetch(QUIZ_ENDPOINTS.byId(id), { method: 'DELETE' })
}

export async function fetchQuizDetail(id: string): Promise<QuizDetail> {
  return apiFetch<QuizDetail>(QUIZ_ENDPOINTS.byId(id))
}

export async function updateQuizMeta(id: string, patch: QuizMetaPatch): Promise<void> {
  return apiFetch(QUIZ_ENDPOINTS.byId(id), { method: 'PUT', body: patch })
}

export async function updateQuizQuestions(id: string, questions: Question[]): Promise<void> {
  return apiFetch(QUIZ_ENDPOINTS.questions(id), { method: 'PUT', body: { questions } })
}

export async function submitAttempt(
  id: string,
  picks: Record<string, string[]>,
): Promise<void> {
  return apiFetch(QUIZ_ENDPOINTS.attempts(id), { method: 'POST', body: { picks } })
}
