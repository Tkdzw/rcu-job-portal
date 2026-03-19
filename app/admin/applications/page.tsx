import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Eye, Download } from 'lucide-react'
import { formatDate, getStatusColor, formatStatus } from '@/lib/utils'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Manage Applications' }

interface PageProps {
  searchParams: { jobId?: string; status?: string }
}

export default async function AdminApplicationsPage({ searchParams }: PageProps) {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.role === 'USER') redirect('/dashboard')

  const where: Record<string, unknown> = {}
  if (searchParams.jobId) where.jobId = searchParams.jobId
  if (searchParams.status) where.status = searchParams.status

  const [applications, jobs] = await Promise.all([
    prisma.application.findMany({
      where,
      orderBy: { appliedAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, resumeUrl: true } },
        job: { select: { id: true, title: true, location: true } },
      },
    }),
    prisma.job.findMany({
      select: { id: true, title: true },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  const statusOptions = ['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'REJECTED', 'ACCEPTED']

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Applications</h1>
            <p className="text-slate-400 mt-1">{applications.length} result{applications.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="card p-4 mb-6 flex flex-wrap gap-3">
          <Link
            href="/admin/applications"
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              !searchParams.jobId && !searchParams.status
                ? 'bg-brand-600 text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            All
          </Link>
          {statusOptions.map((s) => (
            <Link
              key={s}
              href={`/admin/applications?${searchParams.jobId ? `jobId=${searchParams.jobId}&` : ''}status=${s}`}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                searchParams.status === s
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {formatStatus(s as any)}
            </Link>
          ))}
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider">Applicant</th>
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider hidden md:table-cell">Job</th>
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider hidden lg:table-cell">Applied</th>
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="text-right px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-slate-300">
                            {app.user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-200">{app.user.name}</p>
                          <p className="text-xs text-slate-500">{app.user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <p className="text-sm text-slate-300">{app.job.title}</p>
                      <p className="text-xs text-slate-500">{app.job.location}</p>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell text-sm text-slate-400">
                      {formatDate(app.appliedAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`badge ${getStatusColor(app.status)}`}>
                        {formatStatus(app.status)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/applications/${app.id}`}
                          className="p-2 rounded-lg hover:bg-slate-700 text-slate-500 hover:text-brand-400 transition-colors"
                          title="Review application"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        {app.user.resumeUrl && (
                          <a
                            href={app.user.resumeUrl}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg hover:bg-slate-700 text-slate-500 hover:text-green-400 transition-colors"
                            title="Download CV"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {applications.length === 0 && (
              <div className="p-12 text-center text-slate-500">No applications found</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
