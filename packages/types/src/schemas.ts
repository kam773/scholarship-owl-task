import { z } from 'zod'

export const TestScoresSchema = z.object({
  sat:   z.number().int().min(400, 'SAT score must be between 400 and 1600').max(1600, 'SAT score must be between 400 and 1600').optional(),
  gre:   z.number().int().min(260, 'GRE score must be between 260 and 340').max(340, 'GRE score must be between 260 and 340').optional(),
  gmat:  z.number().int().min(200, 'GMAT score must be between 200 and 800').max(800, 'GMAT score must be between 200 and 800').optional(),
  toefl: z.number().int().min(0,   'TOEFL score must be between 0 and 120').max(120, 'TOEFL score must be between 0 and 120').optional(),
})

export const ProfileInputSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  educationLevel: z.enum(['high_school', 'bachelors', 'masters']),
  gpa: z.number().min(0, 'GPA cannot be negative').max(4.0, 'GPA cannot exceed 4.0'),
  testScores: TestScoresSchema.default({}),
  targetTerm: z.string().min(1, 'Target term is required'),
})


export const CreateChecklistSchema = z.object({
  profileId: z.string().min(1),
  programId: z.string().min(1),
})

export const ChecklistItemUpdateSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'complete']),
  notes: z.string().max(1000).nullish(),
})

export const ProgramFiltersSchema = z.object({
  search: z.string().optional(),
  degreeType: z.enum(['MSc', 'MBA', 'JD', 'MD']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
})

export type ProfileInput = z.infer<typeof ProfileInputSchema>
export type CreateChecklistInput = z.infer<typeof CreateChecklistSchema>
export type ChecklistItemUpdate = z.infer<typeof ChecklistItemUpdateSchema>
export type ProgramFilters = z.infer<typeof ProgramFiltersSchema>
