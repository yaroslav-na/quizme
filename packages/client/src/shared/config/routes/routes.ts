export const ROUTES = {
  home: () => '/',
  quiz: (id: number) => `/quiz/${id}`,
  takeQuiz: (id: number) => `/quiz/${id}/take`,
} as const
