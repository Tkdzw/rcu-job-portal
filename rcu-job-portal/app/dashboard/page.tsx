import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Briefcase, FileText, CheckCircle2, Clock, XCircle, ArrowRight, User } from 'lucide-react'
import { formatDate, getStatusColor, formatStatus } from '@/lib/utils'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.role !== 'USER') redirect('/admin')

  const [user, applications] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.id },
      select: { name: true, email: true, resumeUrl: true, createdAt: true },
    }),
    prisma.application.findMany({
      where: { userId: session.id },
      orderBy: { appliedAt: 'desc' },
      take: 5,
      include: {
        job: { select: { title: true, location: true, deadline: true } },
      },
    }),
  ])

  const stats = {
    total: await prisma.application.count({ where: { userId: session.id } }),
    submitted: await prisma.application.count({ where: { userId: session.id, status: 'SUBMITTED' } }),
    shortlisted: await prisma.application.count({ where: { userId: session.id, status: { in: ['SHORTLISTED', 'INTERVIEW'] } } }),
    accepted: await prisma.application.count({ where: { userId: session.id, status: 'ACCEPTED' } }),
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">
              Welcome back, {user?.name.split(' ')[0]}
            </h1>
            <p className="text-slate-400 mt-1">Here's what's happening with your applications</p>
          </div>
          <Link href="/jobs" className="btn-primary hidden sm:flex">
            Browse Jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Applied', value: stats.total, icon: Briefcase, color: 'text-brand-400 bg-brand-900/40' },
            { label: 'Pending', value: stats.submitted, icon: Clock, color: 'text-yellow-400 bg-yellow-900/30' },
            { label: 'Shortlisted', value: stats.shortlisted, icon: CheckCircle2, color: 'text-purple-400 bg-purple-900/30' },
            { label: 'Accepted', value: stats.accepted, icon: FileText, color: 'text-green-400 bg-green-900/30' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card p-5">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-2xl font-display font-bold text-white">{value}</div>
              <div className="text-sm text-slate-500">{label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Applications */}
          <div className="lg:col-span-2 card">
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <h2 className="font-semibold text-white">Recent Applications</h2>
              <Link href="/dashboard/applications" className="text-sm text-brand-400 hover:text-brand-300">
                View all
              </Link>
            </div>
            <div className="divide-y divide-slate-800">
              {applications.length === 0 ? (
                <div className="p-8 text-center">
                  <Briefcase className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">No applications yet</p>
                  <Link href="/jobs" className="text-brand-400 text-sm hover:underline mt-1 inline-block">
                    Find your first job →
                  </Link>
                </div>
              ) : (
                applications.map((app) => (
                  <div key={app.id} className="p-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-200 text-sm truncate">{app.job.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Applied {formatDate(app.appliedAt)} • {app.job.location}
                      </p>
                    </div>
                    <span className={`badge ml-3 flex-shrink-0 ${getStatusColor(app.status)}`}>
                      {formatStatus(app.status)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Profile Card */}
          <div className="card p-6">
            <h2 className="font-semibold text-white mb-4">Your Profile</h2>
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-brand-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-display font-bold text-brand-400">
                  {user?.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <p className="font-semibold text-white">{user?.name}</p>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Member since</span>
                <span className="text-slate-300">{formatDate(user?.createdAt || new Date())}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Resume</span>
                <span className={`badge ${user?.resumeUrl ? 'bg-green-900/50 text-green-400' : 'bg-yellow-900/50 text-yellow-400'}`}>
                  {user?.resumeUrl ? 'Uploaded' : 'Not uploaded'}
                </span>
              </div>
            </div>

            <Link href="/dashboard/profile" className="btn-secondary w-full justify-center mt-6 text-sm py-2">
              <User className="w-4 h-4" /> Edit Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
