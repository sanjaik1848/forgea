'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, Package, ShoppingCart, Settings, Newspaper, Calendar, FileText, Bell, GraduationCap, Layers, Image } from 'lucide-react'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/services', label: 'Services', icon: Settings },
  { href: '/admin/courses', label: 'Courses', icon: GraduationCap },
  { href: '/admin/internships', label: 'Internships', icon: Layers },
  { href: '/admin/orders', label: 'Sales & Orders', icon: ShoppingCart },
  { href: '/admin/content', label: 'Content', icon: FileText },
  { href: '/admin/blog', label: 'Blog', icon: Newspaper },
  { href: '/admin/events', label: 'Events', icon: Calendar },
  { href: '/admin/questions', label: 'Practice Questions', icon: FileText },
  { href: '/admin/assessments', label: 'Assessments', icon: FileText },
  { href: '/admin/certificates', label: 'Certificates', icon: GraduationCap },
  { href: '/admin/media', label: 'Media Library', icon: Image },
  { href: '/admin/notifications', label: 'Notifications', icon: Bell },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:flex w-72 flex-col border-r border-primary/20 bg-dark-200 text-text-muted">
      <div className="px-6 py-6 text-primary text-2xl font-semibold tracking-tight">Tech Forge Admin</div>
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon
          const active = pathname?.startsWith(item.href)
          return (
            <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${active ? 'bg-primary/15 text-primary' : 'hover:bg-dark-100 hover:text-text-primary'}`}>
              <Icon size={18} />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
