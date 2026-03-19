import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { formatDate, getDaysLeft, getDeadlineStatus } from '@/lib/utils'
import { MapPin, Clock, DollarSign, Users, ArrowLeft, Calendar } from 'lucide-react'
import Link from 'next/link'
import { ApplyButton } from '@/components/jobs/ApplyButton'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: { id: string } }) {
  const job = await prisma.job.findUnique({ where: { id: params.id }, select: { title: true } })
  return { title: job?.title || 'Job Not Found' }
}

export default async function JobDetailPage({ params }: { params: { id: string } }) {
  const [job, session] = await Promise.all([
    prisma.job.findUnique({
      where: { id: params.id },
      include: {
        postedBy: { select: { name: true } },
        _count: { select: { applications: true } },
      },
    }),
    getSession(),
  ])

  if (!job) notFound()

  // Check if user has already applied
  let hasApplied = false
  if (session?.role === 'USER') {
    const existing = await prisma.application.findUnique({
      where: { userId_jobId: { userId: session.id, jobId: job.id } },
    })
    hasApplied = !!existing
  }

  const daysLeft = getDaysLeft(job.deadline)
  const deadlineStatus = getDeadlineStatus(job.deadline)
  const isOpen = job.status === 'OPEN' && daysLeft >= 0

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Back */}
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Jobs
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-8">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-14 h-14 bg-brand-900 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl font-display font-bold text-brand-400">
                    {job.title.charAt(0)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-2xl font-display font-bold text-white mb-1">{job.title}</h1>
                  <p className="text-slate-400 text-sm">Posted by {job.postedBy.name}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-slate-800/50 rounded-xl mb-8">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-brand-400 flex-shrink-0" />
                  <span className="text-slate-300">{job.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-brand-400 flex-shrink-0" />
                  <span className={deadlineStatus.color}>{deadlineStatus.label}</span>
                </div>
                {job.salaryRange && (
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="w-4 h-4 text-brand-400 flex-shrink-0" />
                    <span className="text-slate-300">{job.salaryRange}</span>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-white mb-3">Job Description</h2>
                  <div className="text-slate-400 leading-relaxed whitespace-pre-wrap text-sm">
                    {job.description}
                  </div>
                </div>
                <div className="border-t border-slate-800 pt-6">
                  <h2 className="text-lg font-semibold text-white mb-3">Requirements</h2>
                  <div className="text-slate-400 leading-relaxed whitespace-pre-wrap text-sm">
                    {job.requirements}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Apply Card */}
            <div className="card p-6">
              <div className="space-y-3 mb-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Status</span>
                  <span className={`badge ${isOpen ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                    {isOpen ? 'Open' : 'Closed'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Applicants</span>
                  <span className="text-slate-300 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {job._count.applications}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Posted</span>
                  <span className="text-slate-300">{formatDate(job.postedDate)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Deadline</span>
                  <span className={deadlineStatus.color}>{formatDate(job.deadline)}</span>
                </div>
              </div>

              <ApplyButton
                jobId={job.id}
                isOpen={isOpen}
                hasApplied={hasApplied}
                isLoggedIn={!!session}
                userRole={session?.role}
              />
            </div>

            {/* Deadline countdown */}
            {isOpen && (
              <div className="card p-6 border-orange-800/30">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-orange-400" />
                  <span className="text-sm font-medium text-orange-400">Application Deadline</span>
                </div>
                <p className="text-2xl font-display font-bold text-white">{daysLeft} days</p>
                <p className="text-xs text-slate-500 mt-1">remaining to apply</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
