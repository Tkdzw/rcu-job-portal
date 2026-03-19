import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Briefcase, MapPin, Calendar, ChevronRight } from 'lucide-react'
import { formatDate, getStatusColor, formatStatus } from '@/lib/utils'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'My Applications' }

export default async function ApplicationsPage() {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.role !== 'USER') redirect('/admin')

  const applications = await prisma.application.findMany({
    where: { userId: session.id },
    orderBy: { appliedAt: 'desc' },
    include: {
      job: {
        select: { id: true, title: true, location: true, deadline: true, status: true },
      },
      reviews: {
        select: { notes: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  })

  const statusOrder = ['ACCEPTED', 'INTERVIEW', 'SHORTLISTED', 'UNDER_REVIEW', 'SUBMITTED', 'REJECTED']

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">My Applications</h1>
            <p className="text-slate-400 mt-1">{applications.length} total application{applications.length !== 1 ? 's' : ''}</p>
          </div>
          <Link href="/jobs" className="btn-primary hidden sm:flex">
            Browse More Jobs
          </Link>
        </div>

        {applications.length === 0 ? (
          <div className="card p-16 text-center">
            <Briefcase className="w-14 h-14 text-slate-700 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-400">No applications yet</h2>
            <p className="text-slate-600 mt-2">Start applying to job listings to see them here</p>
            <Link href="/jobs" className="btn-primary mt-6 inline-flex">Browse Jobs</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <div key={app.id} className="card card-hover p-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-10 h-10 bg-brand-900 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-5 h-5 text-brand-400" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 mb-1">
                      <Link
                        href={`/jobs/${app.job.id}`}
                        className="font-semibold text-white hover:text-brand-300 transition-colors"
                      >
                        {app.job.title}
                      </Link>
                      <span className={`badge ${getStatusColor(app.status)}`}>
                        {formatStatus(app.status)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {app.job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Applied {formatDate(app.appliedAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Deadline {formatDate(app.job.deadline)}
                      </span>
                    </div>
                    {app.reviews[0] && (
                      <div className="mt-2 text-xs bg-slate-800/70 px-3 py-1.5 rounded-lg text-slate-400 line-clamp-1">
                        <span className="text-slate-500">HR note: </span>
                        {app.reviews[0].notes}
                      </div>
                    )}
                  </div>

                  <ChevronRight className="w-4 h-4 text-slate-600 hidden sm:block flex-shrink-0" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Status Legend */}
        <div className="mt-8 card p-4">
          <p className="text-xs text-slate-500 font-medium mb-3">Application Status Guide</p>
          <div className="flex flex-wrap gap-2">
            {statusOrder.map((s) => (
              <span key={s} className={`badge ${getStatusColor(s as any)}`}>
                {formatStatus(s as any)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
