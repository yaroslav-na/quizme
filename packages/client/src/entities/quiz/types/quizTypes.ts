export type Visibility = 'private' | 'unlisted' | 'public'

export interface Quiz {
  id: string
  title: string
  questions: number
  attempts: number
  visibility: Visibility
  lastEdited: string
}

export interface Option {
  id: string
  text: string
  correct: boolean
}

export interface Question {
  id: string
  text: string
  options: Option[]
}

export interface AttemptBar {
  correct: number
  total: number
}

export interface QuizDetail {
  id: string
  title: string
  description: string
  visibility: Visibility
  showOthersAttempts: boolean
  questions: number
  attempts: number
  averageScorePct: number
  recentAttempts: AttemptBar[]
  questionList: Question[]
  createdAt: string
  lastEdited: string
}
