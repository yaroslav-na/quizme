export const QUIZ_ENDPOINTS = {
  list: '/api/quizzes',
  byId: (id: string) => `/api/quizzes/${id}`,
  questions: (id: string) => `/api/quizzes/${id}/questions`,
  attempts: (id: string) => `/api/quizzes/${id}/attempts`,
} as const
