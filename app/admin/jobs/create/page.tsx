'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import Link from 'next/link'
import { ArrowLeft, Briefcase, Loader2, CheckCircle2 } from 'lucide-react'

export default function CreateJobPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    requirements: '',
    location: '',
    salaryRange: '',
    deadline: '',
    status: 'OPEN',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (!data.success) {
        setError(data.error || 'Failed to create job')
        return
      }

      setSuccess(true)
      setTimeout(() => router.push('/admin/jobs'), 1500)
    } catch {
      setError('An error occurred')
    } finally {
      setLoading(false)
    }
  }

  // Minimum date: tomorrow
  const minDate = new Date()
  minDate.setDate(minDate.getDate() + 1)
  const minDateStr = minDate.toISOString().split('T')[0]

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link href="/admin/jobs" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Jobs
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-white">Post a New Job</h1>
          <p className="text-slate-400 mt-1">Fill in the details below to create a job listing</p>
        </div>

        {success ? (
          <div className="card p-12 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white">Job Posted Successfully!</h2>
            <p className="text-slate-400 mt-2">Redirecting to job management...</p>
          </div>
        ) : (
          <div className="card p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label">Job Title <span className="text-red-400">*</span></label>
                <input
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Senior Software Engineer"
                  className="input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Location <span className="text-red-400">*</span></label>
                  <input
                    name="location"
                    type="text"
                    value={form.location}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Harare, Zimbabwe"
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Salary Range</label>
                  <input
                    name="salaryRange"
                    type="text"
                    value={form.salaryRange}
                    onChange={handleChange}
                    placeholder="e.g. USD 1,500 - 2,500/month"
                    className="input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Application Deadline <span className="text-red-400">*</span></label>
                  <input
                    name="deadline"
                    type="date"
                    value={form.deadline}
                    onChange={handleChange}
                    required
                    min={minDateStr}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Status</label>
                  <select name="status" value={form.status} onChange={handleChange} className="input">
                    <option value="OPEN">Open (Accepting Applications)</option>
                    <option value="DRAFT">Draft (Not Published)</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">
                  Job Description <span className="text-red-400">*</span>
                  <span className="text-slate-600 font-normal ml-2">(min. 50 characters)</span>
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={6}
                  placeholder="Describe the role, responsibilities, company culture..."
                  className="input resize-none"
                />
                <p className="text-xs text-slate-600 mt-1">{form.description.length} characters</p>
              </div>

              <div>
                <label className="label">
                  Requirements <span className="text-red-400">*</span>
                  <span className="text-slate-600 font-normal ml-2">(min. 20 characters)</span>
                </label>
                <textarea
                  name="requirements"
                  value={form.requirements}
                  onChange={handleChange}
                  required
                  rows={6}
                  placeholder="List qualifications, experience, skills required..."
                  className="input resize-none"
                />
              </div>

              {error && (
                <div className="bg-red-900/30 border border-red-800 text-red-400 text-sm px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Link href="/admin/jobs" className="btn-secondary flex-1 justify-center">
                  Cancel
                </Link>
                <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
                  {loading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Posting...</>
                  ) : (
                    <><Briefcase className="w-4 h-4" /> Post Job</>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
