'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Send, CheckCircle2, Lock, X, Loader2 } from 'lucide-react'

interface ApplyButtonProps {
  jobId: string
  isOpen: boolean
  hasApplied: boolean
  isLoggedIn: boolean
  userRole?: string
}

export function ApplyButton({ jobId, isOpen, hasApplied, isLoggedIn, userRole }: ApplyButtonProps) {
  const [showModal, setShowModal] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  async function handleApply() {
    if (coverLetter.length < 100) {
      setError('Cover letter must be at least 100 characters')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, coverLetter }),
      })

      const data = await res.json()

      if (!data.success) {
        setError(data.error || 'Failed to submit application')
        return
      }

      setSuccess(true)
      setTimeout(() => {
        setShowModal(false)
        router.refresh()
      }, 2000)
    } catch {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) {
    return (
      <button disabled className="btn-secondary w-full opacity-50 cursor-not-allowed justify-center">
        Applications Closed
      </button>
    )
  }

  if (!isLoggedIn) {
    return (
      <Link href={`/login?redirect=/jobs/${jobId}`} className="btn-primary w-full justify-center">
        <Lock className="w-4 h-4" /> Sign in to Apply
      </Link>
    )
  }

  if (userRole !== 'USER') {
    return (
      <p className="text-center text-sm text-slate-500">HR/Admin accounts cannot apply for jobs</p>
    )
  }

  if (hasApplied) {
    return (
      <div className="flex items-center gap-2 justify-center text-green-400 py-2">
        <CheckCircle2 className="w-5 h-5" />
        <span className="text-sm font-medium">Already Applied</span>
      </div>
    )
  }

  return (
    <>
      <button onClick={() => setShowModal(true)} className="btn-primary w-full justify-center glow-brand">
        <Send className="w-4 h-4" /> Apply Now
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => !loading && setShowModal(false)} />
          <div className="relative card w-full max-w-lg p-6 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-display font-semibold text-white">Submit Application</h3>
              {!loading && (
                <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-500 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {success ? (
              <div className="text-center py-6">
                <CheckCircle2 className="w-14 h-14 text-green-400 mx-auto mb-3" />
                <p className="text-lg font-semibold text-white">Application Submitted!</p>
                <p className="text-sm text-slate-400 mt-1">We'll be in touch if you're shortlisted.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="label">
                    Cover Letter <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    rows={8}
                    placeholder="Tell us why you're the perfect candidate for this role..."
                    className="input resize-none"
                  />
                  <p className="text-xs text-slate-600 mt-1">
                    {coverLetter.length}/5000 characters (minimum 100)
                  </p>
                </div>

                {error && (
                  <div className="bg-red-900/30 border border-red-800 text-red-400 text-sm px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowModal(false)}
                    disabled={loading}
                    className="btn-secondary flex-1 justify-center"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleApply}
                    disabled={loading || coverLetter.length < 100}
                    className="btn-primary flex-1 justify-center"
                  >
                    {loading ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
                    ) : (
                      <><Send className="w-4 h-4" /> Submit</>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
