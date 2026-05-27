import { z } from 'zod'

export const CreateQuizSchema = z.object({
  title: z.string().min(1).default('Untitled quiz'),
  description: z.string().optional(),
})

export const UpdateQuizSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  visibility: z.enum(['private', 'unlisted', 'public']).optional(),
  settings: z.record(z.string(), z.unknown()).optional(),
})

export const OptionSchema = z.object({
  id: z.string(),
  text: z.string(),
  correct: z.boolean(),
})

export const QuestionSchema = z.object({
  title: z.string().min(1),
  payload: z.object({
    options: z.array(OptionSchema),
  }),
})

export const SaveQuestionsSchema = z.object({
  questions: z.array(QuestionSchema),
})

export type CreateQuizDTO = z.infer<typeof CreateQuizSchema>
export type UpdateQuizDTO = z.infer<typeof UpdateQuizSchema>
export type QuestionDTO = z.infer<typeof QuestionSchema>
export type SaveQuestionsDTO = z.infer<typeof SaveQuestionsSchema>
