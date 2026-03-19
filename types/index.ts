export type Role = 'USER' | 'HR' | 'ADMIN'

export type ApplicationStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'INTERVIEW'
  | 'REJECTED'
  | 'ACCEPTED'

export type JobStatus = 'OPEN' | 'CLOSED' | 'DRAFT'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  phone?: string | null
  resumeUrl?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Job {
  id: string
  title: string
  description: string
  requirements: string
  location: string
  salaryRange?: string | null
  postedDate: Date
  deadline: Date
  status: JobStatus
  postedById: string
  postedBy?: User
  applications?: Application[]
  _count?: { applications: number }
  createdAt: Date
  updatedAt: Date
}

export interface Application {
  id: string
  userId: string
  jobId: string
  coverLetter: string
  resumeUrl?: string | null
  status: ApplicationStatus
  appliedAt: Date
  updatedAt: Date
  user?: User
  job?: Job
  reviews?: Review[]
}

export interface Review {
  id: string
  applicationId: string
  hrId: string
  notes: string
  createdAt: Date
  updatedAt: Date
  hr?: User
  application?: Application
}

export interface JWTPayload {
  id: string
  email: string
  role: Role
  name: string
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface JobFilters {
  search?: string
  location?: string
  status?: JobStatus
  sortBy?: 'postedDate' | 'deadline' | 'title'
  sortOrder?: 'asc' | 'desc'
  page?: number
  limit?: number
}
