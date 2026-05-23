export type Visibility = 'private' | 'unlisted' | 'public'

export interface Quiz {
  id: number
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
  id: number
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
