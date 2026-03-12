import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { prisma } from '@/lib/prisma'
import { Briefcase, MapPin, Clock, ArrowRight, TrendingUp, Users, CheckCircle2, ChevronRight } from 'lucide-react'
import { formatDate, getDaysLeft } from '@/lib/utils'

async function getStats() {
  const [totalJobs, totalUsers, totalApplications] = await Promise.all([
    prisma.job.count({ where: { status: 'OPEN' } }),
    prisma.user.count({ where: { role: 'USER' } }),
    prisma.application.count(),
  ])
  return { totalJobs, totalUsers, totalApplications }
}

async function getFeaturedJobs() {
  return prisma.job.findMany({
    where: { status: 'OPEN' },
    orderBy: { postedDate: 'desc' },
    take: 6,
    select: {
      id: true,
      title: true,
      location: true,
      salaryRange: true,
      deadline: true,
      postedDate: true,
      description: true,
    },
  })
}

export default async function HomePage() {
  const [stats, featuredJobs] = await Promise.all([getStats(), getFeaturedJobs()])

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-950/50 via-slate-950 to-slate-950" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-600/10 rounded-full blur-[120px]" />
        <div className="absolute top-20 right-10 w-64 h-64 bg-cyan-600/5 rounded-full blur-[80px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24">
          {/* Badge */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-2 bg-brand-900/50 border border-brand-700/50 text-brand-300 text-sm px-4 py-1.5 rounded-full">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{stats.totalJobs} open positions available right now</span>
            </div>
          </div>

          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold text-white leading-tight mb-6">
              Find Your Next{' '}
              <span className="text-gradient">
                Career Move
              </span>
            </h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              The RCU Job Portal connects talented professionals with leading organisations
              across Zimbabwe and beyond. Start your journey today.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/jobs"
                className="btn-primary text-base px-8 py-3.5 glow-brand"
              >
                Browse All Jobs
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/register"
                className="btn-secondary text-base px-8 py-3.5"
              >
                Create Account
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto mt-20">
            {[
              { value: stats.totalJobs, label: 'Open Jobs', icon: Briefcase },
              { value: stats.totalUsers, label: 'Job Seekers', icon: Users },
              { value: stats.totalApplications, label: 'Applications', icon: CheckCircle2 },
            ].map(({ value, label, icon: Icon }) => (
              <div key={label} className="text-center">
                <div className="flex justify-center mb-2">
                  <Icon className="w-5 h-5 text-brand-400" />
                </div>
                <div className="text-3xl font-display font-bold text-white">
                  {value.toLocaleString()}
                </div>
                <div className="text-sm text-slate-500">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold text-white">Latest Opportunities</h2>
            <p className="text-slate-400 mt-1">Recently posted positions waiting for you</p>
          </div>
          <Link
            href="/jobs"
            className="hidden sm:flex items-center gap-1.5 text-brand-400 hover:text-brand-300 text-sm font-medium transition-colors"
          >
            View all jobs <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredJobs.map((job) => {
            const daysLeft = getDaysLeft(job.deadline)
            const isUrgent = daysLeft <= 7 && daysLeft >= 0
            const isClosed = daysLeft < 0

            return (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="card card-hover p-6 group flex flex-col"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 bg-brand-900 rounded-lg flex items-center justify-center group-hover:bg-brand-800 transition-colors">
                    <Briefcase className="w-5 h-5 text-brand-400" />
                  </div>
                  <span
                    className={`badge ${
                      isClosed
                        ? 'bg-red-900/50 text-red-400'
                        : isUrgent
                        ? 'bg-orange-900/50 text-orange-400'
                        : 'bg-green-900/50 text-green-400'
                    }`}
                  >
                    {isClosed ? 'Closed' : isUrgent ? `${daysLeft}d left` : `${daysLeft} days left`}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-white group-hover:text-brand-300 transition-colors mb-2 line-clamp-2">
                  {job.title}
                </h3>

                <p className="text-sm text-slate-500 line-clamp-2 mb-4 flex-1">
                  {job.description}
                </p>

                <div className="space-y-2 pt-4 border-t border-slate-800">
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Posted {formatDate(job.postedDate)}</span>
                    </div>
                    {job.salaryRange && (
                      <span className="text-xs text-brand-400 font-medium">{job.salaryRange}</span>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        <div className="text-center mt-10">
          <Link href="/jobs" className="btn-secondary px-8 py-3">
            View All {stats.totalJobs} Jobs
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="relative card overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-brand-900/40 to-cyan-900/20" />
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-brand-600/10 rounded-full blur-3xl" />
          <div className="relative px-8 py-12 text-center">
            <h2 className="text-3xl font-display font-bold text-white mb-4">
              Ready to take the next step?
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto mb-8">
              Create your account, upload your CV, and start applying to positions
              that match your skills and aspirations.
            </p>
            <Link href="/register" className="btn-primary text-base px-10 py-3.5 glow-brand">
              Get Started for Free
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-brand-600 rounded flex items-center justify-center">
                <Briefcase className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-display font-bold text-slate-400">RCU Job Portal</span>
            </div>
            <p className="text-sm text-slate-600">
              © {new Date().getFullYear()} RCU Job Portal. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
