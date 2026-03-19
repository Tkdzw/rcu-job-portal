import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Briefcase, Users, FileText, TrendingUp, Plus, Eye, Edit, ArrowRight } from 'lucide-react'
import { formatDate, getStatusColor, formatStatus, getDaysLeft } from '@/lib/utils'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Admin Dashboard' }

export default async function AdminPage() {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.role === 'USER') redirect('/dashboard')

  const [totalJobs, openJobs, totalApplications, pendingApplications, recentJobs, recentApplications] =
    await Promise.all([
      prisma.job.count(),
      prisma.job.count({ where: { status: 'OPEN' } }),
      prisma.application.count(),
      prisma.application.count({ where: { status: 'SUBMITTED' } }),
      prisma.job.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { _count: { select: { applications: true } } },
      }),
      prisma.application.findMany({
        orderBy: { appliedAt: 'desc' },
        take: 5,
        include: {
          user: { select: { name: true, email: true } },
          job: { select: { title: true } },
        },
      }),
    ])

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Admin Dashboard</h1>
            <p className="text-slate-400 mt-1">Manage jobs and applications</p>
          </div>
          <Link href="/admin/jobs/create" className="btn-primary">
            <Plus className="w-4 h-4" /> Post New Job
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Jobs', value: totalJobs, sub: `${openJobs} open`, icon: Briefcase, color: 'text-brand-400 bg-brand-900/40' },
            { label: 'Open Positions', value: openJobs, sub: 'accepting apps', icon: TrendingUp, color: 'text-green-400 bg-green-900/30' },
            { label: 'Applications', value: totalApplications, sub: 'all time', icon: FileText, color: 'text-purple-400 bg-purple-900/30' },
            { label: 'Pending Review', value: pendingApplications, sub: 'need attention', icon: Users, color: 'text-yellow-400 bg-yellow-900/30' },
          ].map(({ label, value, sub, icon: Icon, color }) => (
            <div key={label} className="card p-5">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-2xl font-display font-bold text-white">{value}</div>
              <div className="text-sm text-slate-400">{label}</div>
              <div className="text-xs text-slate-600 mt-0.5">{sub}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Jobs */}
          <div className="card">
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <h2 className="font-semibold text-white">Recent Jobs</h2>
              <Link href="/admin/jobs" className="text-sm text-brand-400 hover:text-brand-300">
                View all <ArrowRight className="w-3 h-3 inline" />
              </Link>
            </div>
            <div className="divide-y divide-slate-800">
              {recentJobs.map((job) => {
                const daysLeft = getDaysLeft(job.deadline)
                return (
                  <div key={job.id} className="p-4 flex items-center gap-3 hover:bg-slate-800/50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-200 truncate">{job.title}</p>
                      <p className="text-xs text-slate-500">
                        {job._count.applications} applicant{job._count.applications !== 1 ? 's' : ''} •{' '}
                        {daysLeft >= 0 ? `${daysLeft}d left` : 'Closed'}
                      </p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Link href={`/jobs/${job.id}`} className="p-1.5 rounded hover:bg-slate-700 text-slate-500 hover:text-slate-300 transition-colors">
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <Link href={`/admin/jobs/${job.id}`} className="p-1.5 rounded hover:bg-slate-700 text-slate-500 hover:text-slate-300 transition-colors">
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Recent Applications */}
          <div className="card">
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <h2 className="font-semibold text-white">Recent Applications</h2>
              <Link href="/admin/applications" className="text-sm text-brand-400 hover:text-brand-300">
                View all <ArrowRight className="w-3 h-3 inline" />
              </Link>
            </div>
            <div className="divide-y divide-slate-800">
              {recentApplications.map((app) => (
                <Link
                  key={app.id}
                  href={`/admin/applications/${app.id}`}
                  className="p-4 flex items-center gap-3 hover:bg-slate-800/50 transition-colors"
                >
                  <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-slate-300">
                      {app.user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{app.user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{app.job.title}</p>
                  </div>
                  <span className={`badge flex-shrink-0 ${getStatusColor(app.status)}`}>
                    {formatStatus(app.status)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          {[
            { href: '/admin/jobs/create', label: 'Post Job', icon: Plus },
            { href: '/admin/jobs', label: 'Manage Jobs', icon: Briefcase },
            { href: '/admin/applications', label: 'All Applications', icon: FileText },
            { href: '/jobs', label: 'Public View', icon: Eye },
          ].map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="card card-hover p-4 flex flex-col items-center gap-2 text-center"
            >
              <Icon className="w-6 h-6 text-brand-400" />
              <span className="text-sm text-slate-300">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
