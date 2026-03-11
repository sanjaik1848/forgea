'use client'

import { Bell, CheckCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

type Notification = {
  id: string
  type: 'user' | 'sale' | 'update'
  message: string
  createdAt: string
  read: boolean
}

const badgeColors: Record<Notification['type'], string> = {
  user: 'bg-blue-500/10 text-blue-400',
  sale: 'bg-green-500/10 text-green-400',
  update: 'bg-purple-500/10 text-purple-400',
}

interface NotificationsPanelProps {
  notifications: Notification[]
}

export default function NotificationsPanel({ notifications }: NotificationsPanelProps) {
  return (
    <div className="rounded-2xl border border-primary/20 bg-dark-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-text-primary">Notifications</h3>
          <p className="text-xs uppercase tracking-widest text-text-muted">Stay updated with key alerts</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center text-primary">
          <Bell size={18} />
        </div>
      </div>
      <div className="space-y-4">
        {notifications.map(notification => (
          <div key={notification.id} className="flex items-start gap-3 bg-dark-100/60 rounded-2xl p-4 border border-primary/10">
            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeColors[notification.type]}`}>
              {notification.type.toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="text-sm text-text-primary">{notification.message}</p>
              <p className="text-xs text-text-muted mt-1">
                {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
              </p>
            </div>
            {notification.read ? <CheckCircle className="text-primary" size={16} /> : null}
          </div>
        ))}
      </div>
    </div>
  )
}
