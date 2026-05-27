export const ROUTES = {
  home: () => '/',
  quiz: (id: string) => `/quiz/${id}`,
  takeQuiz: (id: string) => `/quiz/${id}/take`,
} as const
