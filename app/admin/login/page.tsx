'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ShieldCheck, Mail, Lock, Sparkles } from 'lucide-react'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('admin@techforge.com')
  const [password, setPassword] = useState('Admin@123')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      const response = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to login.')
      }
      router.replace('/admin')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-dark-200 via-dark-100 to-dark-200 flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md bg-dark-200/80 backdrop-blur border border-primary/20 rounded-3xl p-10 space-y-8 text-text-primary">
        <div className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center">
            <ShieldCheck className="text-primary" size={28} />
          </div>
          <div className="space-y-1">
            <h1 className="text-3xl font-semibold">Admin Control Center</h1>
            <p className="text-text-muted text-sm">Secure access to manage users, content, and operations.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium flex items-center gap-2 text-text-muted">
              <Mail size={16} />
              Email
            </span>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-primary/20 bg-dark-100">
              <input value={email} onChange={event => setEmail(event.target.value)} type="email" placeholder="admin@techforge.com" className="bg-transparent flex-1 outline-none" required />
            </div>
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium flex items-center gap-2 text-text-muted">
              <Lock size={16} />
              Password
            </span>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-primary/20 bg-dark-100">
              <input value={password} onChange={event => setPassword(event.target.value)} type="password" placeholder="••••••••" className="bg-transparent flex-1 outline-none" required />
            </div>
          </label>
          {error && <div className="text-sm text-red-400 bg-red-400/10 border border-red-500/40 px-4 py-3 rounded-xl">{error}</div>}
          <motion.button whileTap={{ scale: 0.98 }} whileHover={{ scale: 1.01 }} type="submit" disabled={isLoading} className="w-full py-3 rounded-full bg-gradient-to-r from-primary to-secondary text-dark-100 font-semibold flex items-center justify-center gap-2 disabled:opacity-70">
            {isLoading ? (
              <>
                <span className="w-5 h-5 border-2 border-dark-100 border-t-transparent rounded-full animate-spin" />
                Authenticating...
              </>
            ) : (
              <>
                Enter Dashboard
                <Sparkles size={18} />
              </>
            )}
          </motion.button>
        </form>
        <p className="text-xs text-center text-text-muted">Only authorized Tech Forge administrators may access this portal.</p>
      </motion.div>
    </main>
  )
}
