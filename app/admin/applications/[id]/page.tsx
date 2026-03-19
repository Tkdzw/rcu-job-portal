'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import Link from 'next/link'
import { ArrowLeft, User, Briefcase, FileText, Download, Send, Loader2, CheckCircle2, Mail, Phone, Calendar } from 'lucide-react'
import { formatDate, getStatusColor, formatStatus } from '@/lib/utils'

const STATUS_OPTIONS = ['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'REJECTED', 'ACCEPTED']

export default function ApplicationDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [application, setApplication] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [newStatus, setNewStatus] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch(`/api/applications/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setApplication(data.data)
          setNewStatus(data.data.status)
        }
      })
      .finally(() => setLoading(false))
  }, [params.id])

  async function updateStatus() {
    setSaving(true)
    setMessage('')
    try {
      const res = await fetch(`/api/applications/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await res.json()
      if (data.success) {
        setApplication((prev: any) => ({ ...prev, status: newStatus }))
        setMessage('Status updated successfully')
      } else {
        setMessage(data.error || 'Failed to update status')
      }
    } catch {
      setMessage('An error occurred')
    } finally {
      setSaving(false)
    }
  }

  async function addNote() {
    if (!notes.trim()) return
    setSaving(true)
    setMessage('')
    try {
      const res = await fetch(`/api/applications/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      })
      const data = await res.json()
      if (data.success) {
        setApplication((prev: any) => ({
          ...prev,
          reviews: [{ ...data.data, hr: { name: 'You' } }, ...(prev.reviews || [])],
        }))
        setNotes('')
        setMessage('Note added')
      }
    } catch {
      setMessage('Failed to add note')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
      </div>
    )
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <p className="text-slate-500">Application not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link href="/admin/applications" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Applications
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Applicant Info */}
            <div className="card p-6">
              <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <User className="w-4 h-4 text-brand-400" /> Applicant Details
              </h2>
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 bg-brand-900 rounded-full flex items-center justify-center">
                  <span className="text-2xl font-bold text-brand-400">
                    {application.user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-lg font-semibold text-white">{application.user.name}</p>
                  <p className="text-sm text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <Mail className="w-3.5 h-3.5" /> {application.user.email}
                  </p>
                  {application.user.phone && (
                    <p className="text-sm text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <Phone className="w-3.5 h-3.5" /> {application.user.phone}
                    </p>
                  )}
                </div>
              </div>
              {application.user.resumeUrl && (
                <a
                  href={application.user.resumeUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-sm"
                >
                  <Download className="w-4 h-4" /> Download Resume / CV
                </a>
              )}
            </div>

            {/* Job Info */}
            <div className="card p-6">
              <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-brand-400" /> Applied For
              </h2>
              <Link href={`/jobs/${application.job.id}`} className="group">
                <p className="text-lg font-semibold text-white group-hover:text-brand-300 transition-colors">
                  {application.job.title}
                </p>
                <p className="text-sm text-slate-400 mt-1">{application.job.location}</p>
              </Link>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-2">
                <Calendar className="w-3 h-3" />
                Applied on {formatDate(application.appliedAt)}
              </div>
            </div>

            {/* Cover Letter */}
            <div className="card p-6">
              <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-400" /> Cover Letter
              </h2>
              <div className="text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">
                {application.coverLetter}
              </div>
            </div>

            {/* Notes History */}
            {application.reviews?.length > 0 && (
              <div className="card p-6">
                <h2 className="font-semibold text-white mb-4">Review Notes</h2>
                <div className="space-y-3">
                  {application.reviews.map((review: any, i: number) => (
                    <div key={i} className="bg-slate-800/60 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-brand-400">{review.hr?.name || 'HR'}</span>
                        <span className="text-xs text-slate-600">{formatDate(review.createdAt)}</span>
                      </div>
                      <p className="text-sm text-slate-400">{review.notes}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Controls */}
          <div className="space-y-5">
            {/* Status Update */}
            <div className="card p-5">
              <h3 className="font-semibold text-white mb-3">Application Status</h3>
              <span className={`badge mb-4 ${getStatusColor(application.status)}`}>
                Current: {formatStatus(application.status)}
              </span>

              <div className="space-y-3">
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="input"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{formatStatus(s as any)}</option>
                  ))}
                </select>

                <button
                  onClick={updateStatus}
                  disabled={saving || newStatus === application.status}
                  className="btn-primary w-full justify-center"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Update Status
                </button>
              </div>
            </div>

            {/* Add Note */}
            <div className="card p-5">
              <h3 className="font-semibold text-white mb-3">Add Review Note</h3>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                placeholder="Add internal notes about this candidate..."
                className="input resize-none mb-3"
              />
              <button
                onClick={addNote}
                disabled={saving || !notes.trim()}
                className="btn-secondary w-full justify-center"
              >
                <Send className="w-4 h-4" /> Add Note
              </button>
            </div>

            {message && (
              <div className={`px-4 py-3 rounded-lg text-sm text-center ${
                message.includes('success') || message.includes('added') || message.includes('updated')
                  ? 'bg-green-900/30 border border-green-800 text-green-400'
                  : 'bg-red-900/30 border border-red-800 text-red-400'
              }`}>
                {message}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
