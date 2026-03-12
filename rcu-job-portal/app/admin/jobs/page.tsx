import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus, Edit, Eye, Users, Clock } from 'lucide-react'
import { formatDate, getDaysLeft, getJobStatusColor, formatStatus } from '@/lib/utils'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Manage Jobs' }

export default async function AdminJobsPage() {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.role === 'USER') redirect('/dashboard')

  const jobs = await prisma.job.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { applications: true } },
      postedBy: { select: { name: true } },
    },
  })

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Manage Jobs</h1>
            <p className="text-slate-400 mt-1">{jobs.length} total postings</p>
          </div>
          <Link href="/admin/jobs/create" className="btn-primary">
            <Plus className="w-4 h-4" /> Post New Job
          </Link>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider">Job Title</th>
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider hidden md:table-cell">Location</th>
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider hidden lg:table-cell">Applicants</th>
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider hidden lg:table-cell">Deadline</th>
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="text-right px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {jobs.map((job) => {
                  const daysLeft = getDaysLeft(job.deadline)
                  return (
                    <tr key={job.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="px-5 py-4">
                        <div>
                          <p className="font-medium text-slate-200 text-sm">{job.title}</p>
                          <p className="text-xs text-slate-600 mt-0.5">Posted by {job.postedBy.name}</p>
                        </div>
                      </td>
                      <td className="px-5 py-4 hidden md:table-cell text-sm text-slate-400">{job.location}</td>
                      <td className="px-5 py-4 hidden lg:table-cell">
                        <div className="flex items-center gap-1.5 text-sm text-slate-400">
                          <Users className="w-3.5 h-3.5" />
                          {job._count.applications}
                        </div>
                      </td>
                      <td className="px-5 py-4 hidden lg:table-cell">
                        <div className="text-sm">
                          <p className="text-slate-400">{formatDate(job.deadline)}</p>
                          <p className={`text-xs mt-0.5 ${daysLeft < 0 ? 'text-red-500' : daysLeft <= 7 ? 'text-orange-400' : 'text-green-500'}`}>
                            {daysLeft < 0 ? 'Expired' : `${daysLeft}d left`}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`badge ${getJobStatusColor(job.status as any)}`}>
                          {formatStatus(job.status as any)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/jobs/${job.id}`}
                            className="p-2 rounded-lg hover:bg-slate-700 text-slate-500 hover:text-slate-300 transition-colors"
                            title="View public"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link
                            href={`/admin/jobs/${job.id}`}
                            className="p-2 rounded-lg hover:bg-slate-700 text-slate-500 hover:text-brand-400 transition-colors"
                            title="Edit job"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                          <Link
                            href={`/admin/applications?jobId=${job.id}`}
                            className="p-2 rounded-lg hover:bg-slate-700 text-slate-500 hover:text-purple-400 transition-colors"
                            title="View applications"
                          >
                            <Users className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {jobs.length === 0 && (
              <div className="p-16 text-center">
                <p className="text-slate-500">No jobs posted yet</p>
                <Link href="/admin/jobs/create" className="btn-primary mt-4 inline-flex">Post First Job</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
