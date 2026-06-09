export type Visibility = 'private' | 'unlisted' | 'public'

export interface Quiz {
  id: string
  title: string
  questionCount: number
  attemptCount: number
  visibility: Visibility
  createdAt: string
  updatedAt: string
}

export interface Option {
  id: string
  text: string
  correct: boolean
}

export interface QuestionPayload {
  options: Option[]
}

export interface Question {
  id: number
  title: string
  payload: QuestionPayload
}

export interface AttemptBar {
  correct: number
  total: number
}

export interface QuizDetail {
  id: string
  ownerId: string
  title: string
  description: string
  visibility: Visibility
  settings: Record<string, unknown>
  attemptCount: number
  averageScorePct: number
  recentAttempts: AttemptBar[]
  questionList: Question[]
  createdAt: string
  updatedAt: string
}

export interface QuizMetaPatch {
  title: string
  description: string
  visibility: Visibility
}
