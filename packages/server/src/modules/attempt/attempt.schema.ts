import { z } from 'zod'

export const SubmitAttemptSchema = z.object({
  picks: z.record(z.string(), z.array(z.string())),
})

export type SubmitAttemptDTO = z.infer<typeof SubmitAttemptSchema>
