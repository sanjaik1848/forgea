import { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import AdminSidebar from '@/components/admin/AdminSidebar'
import AdminTopbar from '@/components/admin/AdminTopbar'
import { requireAdmin } from '@/lib/auth'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const admin = requireAdmin()
  if (!admin) {
    redirect('/admin/login')
  }

  return (
    <div className="min-h-screen bg-dark-100 text-text-primary">
      <div className="flex">
        <AdminSidebar />
        <div className="flex-1 flex flex-col min-h-screen">
          <AdminTopbar adminName={admin.name} adminEmail={admin.email} />
          <main className="flex-1 p-6 lg:p-10 space-y-6">{children}</main>
        </div>
      </div>
    </div>
  )
}
