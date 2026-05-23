export const QUIZ_ENDPOINTS = {
  list: '/api/quizzes',
  byId: (id: number) => `/api/quizzes/${id}`,
  questions: (id: number) => `/api/quizzes/${id}/questions`,
  attempts: (id: number) => `/api/quizzes/${id}/attempts`,
} as const
