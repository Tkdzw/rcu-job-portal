'use client'

import { useState, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Search, MapPin, Clock, Briefcase, Filter, ChevronLeft, ChevronRight, Users } from 'lucide-react'
import { formatDate, getDaysLeft, cn } from '@/lib/utils'

interface Job {
  id: string
  title: string
  description: string
  location: string
  salaryRange: string | null
  deadline: Date
  postedDate: Date
  status: string
  postedBy: { name: string }
  _count: { applications: number }
}

interface JobsClientProps {
  initialData: {
    jobs: Job[]
    total: number
    page: number
    totalPages: number
  }
  searchParams: Record<string, string | undefined>
}

export function JobsClient({ initialData, searchParams }: JobsClientProps) {
  const router = useRouter()
  const [search, setSearch] = useState(searchParams.search || '')
  const [location, setLocation] = useState(searchParams.location || '')
  const [status, setStatus] = useState(searchParams.status || 'OPEN')
  const [sortBy, setSortBy] = useState(searchParams.sortBy || 'postedDate')

  const updateSearch = useCallback(() => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (location) params.set('location', location)
    if (status) params.set('status', status)
    if (sortBy) params.set('sortBy', sortBy)
    params.set('page', '1')
    router.push(`/jobs?${params.toString()}`)
  }, [search, location, status, sortBy, router])

  const changePage = (page: number) => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (location) params.set('location', location)
    if (status) params.set('status', status)
    if (sortBy) params.set('sortBy', sortBy)
    params.set('page', String(page))
    router.push(`/jobs?${params.toString()}`)
  }

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && updateSearch()}
              placeholder="Job title or keyword..."
              className="input pl-9"
            />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && updateSearch()}
              placeholder="Location..."
              className="input pl-9"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="input"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="CLOSED">Closed</option>
          </select>
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input flex-1"
            >
              <option value="postedDate">Newest First</option>
              <option value="deadline">Deadline</option>
              <option value="title">Title A-Z</option>
            </select>
            <button onClick={updateSearch} className="btn-primary px-4 py-2.5">
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {initialData.jobs.length === 0 ? (
        <div className="card p-16 text-center">
          <Briefcase className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-400">No jobs found</h3>
          <p className="text-slate-600 mt-1">Try adjusting your search filters</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {initialData.jobs.map((job) => {
              const daysLeft = getDaysLeft(job.deadline)
              const isClosed = daysLeft < 0
              const isUrgent = daysLeft >= 0 && daysLeft <= 7

              return (
                <Link
                  key={job.id}
                  href={`/jobs/${job.id}`}
                  className="card card-hover p-6 flex flex-col group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 bg-brand-900 rounded-lg flex items-center justify-center">
                      <Briefcase className="w-5 h-5 text-brand-400" />
                    </div>
                    <span className={cn(
                      'badge',
                      isClosed ? 'bg-red-900/50 text-red-400' :
                      isUrgent ? 'bg-orange-900/50 text-orange-400' :
                      'bg-green-900/50 text-green-400'
                    )}>
                      {isClosed ? 'Closed' : `${daysLeft}d left`}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-white group-hover:text-brand-300 transition-colors mb-1.5 line-clamp-2">
                    {job.title}
                  </h3>

                  <p className="text-sm text-slate-500 line-clamp-2 mb-4 flex-1">
                    {job.description}
                  </p>

                  <div className="space-y-2 pt-4 border-t border-slate-800">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="w-3.5 h-3.5" /> {job.location}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock className="w-3.5 h-3.5" /> {formatDate(job.postedDate)}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-600">
                        <Users className="w-3 h-3" />
                        <span>{job._count.applications}</span>
                      </div>
                    </div>
                    {job.salaryRange && (
                      <div className="text-xs font-medium text-brand-400">{job.salaryRange}</div>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>

          {/* Pagination */}
          {initialData.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => changePage(initialData.page - 1)}
                disabled={initialData.page <= 1}
                className="btn-secondary px-3 py-2 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, initialData.totalPages) }, (_, i) => {
                  const pageNum = i + 1
                  return (
                    <button
                      key={pageNum}
                      onClick={() => changePage(pageNum)}
                      className={cn(
                        'w-9 h-9 rounded-lg text-sm font-medium transition-colors',
                        initialData.page === pageNum
                          ? 'bg-brand-600 text-white'
                          : 'text-slate-400 hover:bg-slate-800'
                      )}
                    >
                      {pageNum}
                    </button>
                  )
                })}
              </div>
              <button
                onClick={() => changePage(initialData.page + 1)}
                disabled={initialData.page >= initialData.totalPages}
                className="btn-secondary px-3 py-2 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
