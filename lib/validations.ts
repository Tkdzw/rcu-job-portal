import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  phone: z.string().optional(),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const jobSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().min(50, 'Description must be at least 50 characters'),
  requirements: z.string().min(20, 'Requirements must be at least 20 characters'),
  location: z.string().min(2, 'Location is required'),
  salaryRange: z.string().optional(),
  deadline: z.string().refine((val) => {
    const date = new Date(val)
    return date > new Date()
  }, 'Deadline must be in the future'),
  status: z.enum(['OPEN', 'CLOSED', 'DRAFT']).default('OPEN'),
})

export const applicationSchema = z.object({
  jobId: z.string().min(1, 'Job ID is required'),
  coverLetter: z.string().min(100, 'Cover letter must be at least 100 characters').max(5000),
})

export const statusUpdateSchema = z.object({
  status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'REJECTED', 'ACCEPTED']),
})

export const reviewSchema = z.object({
  notes: z.string().min(10, 'Notes must be at least 10 characters'),
})

export const profileSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().optional(),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type JobInput = z.infer<typeof jobSchema>
export type ApplicationInput = z.infer<typeof applicationSchema>
export type StatusUpdateInput = z.infer<typeof statusUpdateSchema>
export type ReviewInput = z.infer<typeof reviewSchema>
export type ProfileInput = z.infer<typeof profileSchema>
