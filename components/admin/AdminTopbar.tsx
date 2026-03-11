'use client'

import { Bell, LogOut, Search } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface AdminTopbarProps {
  adminName: string
  adminEmail: string
}

export default function AdminTopbar({ adminName, adminEmail }: AdminTopbarProps) {
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  return (
    <header className="sticky top-0 z-20 bg-dark-100/80 backdrop-blur border-b border-primary/20">
      <div className="flex items-center justify-between px-4 lg:px-10 py-4 gap-4">
        <div className="flex items-center gap-3 bg-dark-200 px-4 py-2 rounded-full border border-primary/20 text-text-muted">
          <Search size={18} />
          <input className="bg-transparent outline-none w-64" placeholder="Search everything..." />
        </div>
        <div className="flex items-center gap-6">
          <button className="relative p-2 rounded-full border border-primary/20 hover:bg-dark-200 transition-colors">
            <Bell size={18} />
            <span className="absolute -top-1 -right-1 bg-secondary text-dark-100 text-xs rounded-full w-4 h-4 flex items-center justify-center">3</span>
          </button>
          <div className="text-right">
            <div className="text-sm font-semibold text-text-primary">{adminName}</div>
            <div className="text-xs text-text-muted">{adminEmail}</div>
          </div>
          <button onClick={handleLogout} className="px-4 py-2 rounded-full border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-colors flex items-center gap-2">
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}
