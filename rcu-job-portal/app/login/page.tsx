'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, LogIn, Briefcase, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/dashboard'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!data.success) {
        setError(data.error || 'Login failed')
        return
      }

      const role = data.data.role
      if (role === 'HR' || role === 'ADMIN') {
        router.push('/admin')
      } else {
        router.push(redirect)
      }
      router.refresh()
    } catch {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-brand-900 to-slate-900 items-center justify-center p-12">
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        <div className="relative text-center">
          <div className="w-20 h-20 bg-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-brand-900">
            <Briefcase className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl font-display font-bold text-white mb-4">
            Welcome Back
          </h2>
          <p className="text-brand-200 text-lg max-w-sm">
            Sign in to access your job portal account and track your applications.
          </p>

          <div className="mt-12 grid grid-cols-2 gap-4 max-w-xs mx-auto">
            {[
              { label: 'Active Jobs', value: '200+' },
              { label: 'Hired', value: '1.2K' },
              { label: 'Companies', value: '50+' },
              { label: 'Success Rate', value: '89%' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white/10 rounded-xl p-4 text-center backdrop-blur-sm">
                <div className="text-2xl font-display font-bold text-white">{value}</div>
                <div className="text-xs text-brand-300">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-2.5 mb-10 lg:hidden">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-white">RCU Portal</span>
          </Link>

          <div>
            <h1 className="text-3xl font-display font-bold text-white mb-2">Sign in</h1>
            <p className="text-slate-400 mb-8">
              Don't have an account?{' '}
              <Link href="/register" className="text-brand-400 hover:text-brand-300 font-medium">
                Register
              </Link>
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="input"
                />
              </div>

              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-900/30 border border-red-800 text-red-400 text-sm px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base mt-2">
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
                ) : (
                  <><LogIn className="w-4 h-4" /> Sign in</>
                )}
              </button>
            </form>

            {/* Demo accounts */}
            <div className="mt-8 p-4 bg-slate-900 rounded-xl border border-slate-800">
              <p className="text-xs text-slate-500 font-medium mb-3">Demo accounts</p>
              <div className="space-y-2 text-xs font-mono">
                {[
                  { role: 'User', email: 'user@demo.com', pass: 'Demo@123' },
                  { role: 'HR', email: 'hr@demo.com', pass: 'Demo@123' },
                  { role: 'Admin', email: 'admin@demo.com', pass: 'Demo@123' },
                ].map(({ role, email: e, pass }) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => { setEmail(e); setPassword(pass) }}
                    className="w-full text-left flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-400 transition-colors"
                  >
                    <span className="text-brand-400">{role}</span>
                    <span>{e}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
