import { Suspense } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { JobsClient } from '@/components/jobs/JobsClient'
import { prisma } from '@/lib/prisma'

export const metadata = { title: 'Browse Jobs' }

export const dynamic = 'force-dynamic'

interface PageProps {
  searchParams: {
    search?: string
    location?: string
    status?: string
    page?: string
    sortBy?: string
  }
}

async function getJobs(searchParams: PageProps['searchParams']) {
  const {
    search = '',
    location = '',
    status = 'OPEN',
    page = '1',
    sortBy = 'postedDate',
  } = searchParams

  const currentPage = parseInt(page)
  const limit = 9
  const skip = (currentPage - 1) * limit

  const where: Record<string, unknown> = {}
  if (status !== 'ALL') where.status = status
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { description: { contains: search } },
      { location: { contains: search } },
    ]
  }
  if (location) where.location = { contains: location }

  const validSortFields: Record<string, string> = {
    postedDate: 'postedDate',
    deadline: 'deadline',
    title: 'title',
  }
  const orderByField = validSortFields[sortBy] || 'postedDate'

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where,
      orderBy: { [orderByField]: 'desc' },
      skip,
      take: limit,
      include: {
        postedBy: { select: { name: true } },
        _count: { select: { applications: true } },
      },
    }),
    prisma.job.count({ where }),
  ])

  return {
    jobs,
    total,
    page: currentPage,
    totalPages: Math.ceil(total / limit),
  }
}

export default async function JobsPage({ searchParams }: PageProps) {
  const data = await getJobs(searchParams)

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-4xl font-display font-bold text-white">Browse Jobs</h1>
          <p className="text-slate-400 mt-2">
            {data.total} position{data.total !== 1 ? 's' : ''} available
          </p>
        </div>
        <Suspense fallback={<div className="text-slate-400">Loading jobs...</div>}>
          <JobsClient initialData={data} searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  )
}
