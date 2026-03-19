'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { User, Upload, FileText, Save, Loader2, CheckCircle2, Phone, Mail } from 'lucide-react'

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setUser(data.data)
          setName(data.data.name)
          setPhone(data.data.phone || '')
        } else {
          router.push('/login')
        }
      })
  }, [router])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone }),
      })
      const data = await res.json()
      if (data.success) {
        setMessage('Profile updated successfully')
        setUser(data.data)
      } else {
        setMessage(data.error || 'Failed to update profile')
      }
    } catch {
      setMessage('An error occurred')
    } finally {
      setSaving(false)
    }
  }

  async function handleResumeUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setMessage('')
    const formData = new FormData()
    formData.append('resume', file)

    try {
      const res = await fetch('/api/users/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (data.success) {
        setMessage('Resume uploaded successfully!')
        setUser((prev: any) => ({ ...prev, resumeUrl: data.data.resumeUrl }))
      } else {
        setMessage(data.error || 'Upload failed')
      }
    } catch {
      setMessage('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-white">Your Profile</h1>
          <p className="text-slate-400 mt-1">Manage your account details and resume</p>
        </div>

        {message && (
          <div className={`flex items-center gap-2 px-4 py-3 rounded-lg mb-6 text-sm ${
            message.includes('successfully') || message.includes('success')
              ? 'bg-green-900/30 border border-green-800 text-green-400'
              : 'bg-red-900/30 border border-red-800 text-red-400'
          }`}>
            {message.includes('success') && <CheckCircle2 className="w-4 h-4" />}
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6">
          {/* Avatar & Info */}
          <div className="card p-6 flex items-center gap-5">
            <div className="w-20 h-20 bg-brand-900 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-3xl font-display font-bold text-brand-400">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">{user.name}</h2>
              <p className="text-slate-400 text-sm flex items-center gap-1.5 mt-1">
                <Mail className="w-3.5 h-3.5" /> {user.email}
              </p>
              <span className="badge bg-brand-900/50 text-brand-400 mt-2">
                {user.role}
              </span>
            </div>
          </div>

          {/* Edit Profile Form */}
          <div className="card p-6">
            <h3 className="font-semibold text-white mb-5 flex items-center gap-2">
              <User className="w-4 h-4 text-brand-400" /> Personal Information
            </h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="label">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="label">Email Address</label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="input opacity-50 cursor-not-allowed"
                />
                <p className="text-xs text-slate-600 mt-1">Email cannot be changed</p>
              </div>
              <div>
                <label className="label">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+263 77 123 4567"
                    className="input pl-9"
                  />
                </div>
              </div>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                ) : (
                  <><Save className="w-4 h-4" /> Save Changes</>
                )}
              </button>
            </form>
          </div>

          {/* Resume Upload */}
          <div className="card p-6">
            <h3 className="font-semibold text-white mb-5 flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-400" /> Resume / CV
            </h3>

            {user.resumeUrl ? (
              <div className="flex items-center gap-4 p-4 bg-green-900/20 border border-green-800/50 rounded-xl mb-4">
                <FileText className="w-8 h-8 text-green-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-green-300">Resume uploaded</p>
                  <a
                    href={user.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-green-500 hover:underline truncate block"
                  >
                    View current resume →
                  </a>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-yellow-900/20 border border-yellow-800/50 rounded-xl mb-4 text-sm text-yellow-400">
                No resume uploaded. Upload your CV to attach it automatically to job applications.
              </div>
            )}

            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleResumeUpload}
              className="hidden"
            />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="btn-secondary"
            >
              {uploading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
              ) : (
                <><Upload className="w-4 h-4" /> {user.resumeUrl ? 'Replace Resume' : 'Upload Resume'}</>
              )}
            </button>
            <p className="text-xs text-slate-600 mt-2">PDF, DOC, or DOCX up to 5MB</p>
          </div>
        </div>
      </div>
    </div>
  )
}
