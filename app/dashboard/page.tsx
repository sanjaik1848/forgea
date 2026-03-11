'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Trophy, CheckCircle2, Clock, Flame, Target, BarChart3, Medal } from 'lucide-react'

const difficulties = [
  { id: 'easy', label: 'Easy', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { id: 'medium', label: 'Medium', color: 'text-amber-400', bg: 'bg-amber-500/10' },
  { id: 'hard', label: 'Hard', color: 'text-rose-400', bg: 'bg-rose-500/10' },
]

export default function DashboardPage() {
  // Placeholder stats – you can later wire these to real data
  const stats = useMemo(
    () => ({
      totalSolved: 42,
      totalQuestions: 200,
      streak: 7,
      acceptanceRate: 68,
      easySolved: 20,
      mediumSolved: 15,
      hardSolved: 7,
      recentActivity: [
        { title: 'Two Sum', difficulty: 'Easy', status: 'Accepted', timeAgo: '2 hours ago' },
        { title: 'Binary Search', difficulty: 'Easy', status: 'Accepted', timeAgo: '1 day ago' },
        { title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', status: 'Accepted', timeAgo: '3 days ago' },
        { title: 'Word Ladder', difficulty: 'Hard', status: 'Attempted', timeAgo: '5 days ago' },
      ],
    }),
    []
  )

  const solvedPercent = Math.round((stats.totalSolved / stats.totalQuestions) * 100)

  return (
    <div className="min-h-screen bg-dark-100 pt-20">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <motion.div
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="text-3xl font-bold text-primary mb-1">Your Coding Dashboard</h1>
            <p className="text-text-muted text-sm">
              Track your problem-solving progress, streaks, and recent activity – similar to LeetCode.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary to-secondary text-dark-100">
              <Trophy size={18} />
              <span className="text-sm font-semibold">{stats.totalSolved} / {stats.totalQuestions} solved</span>
            </div>
            <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-dark-200 border border-primary/30">
              <Flame className="text-orange-400" size={18} />
              <span className="text-sm text-text-muted">Streak: <span className="font-semibold text-text-primary">{stats.streak} days</span></span>
            </div>
          </div>
        </motion.div>

        {/* Top Stats */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <div className="bg-dark-200 border border-primary/20 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-muted">Total Solved</span>
              <CheckCircle2 className="text-emerald-400" size={18} />
            </div>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold text-primary">{stats.totalSolved}</span>
              <span className="text-xs text-text-muted">{solvedPercent}% of {stats.totalQuestions}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-dark-300 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-primary"
                style={{ width: `${Math.min(100, solvedPercent)}%` }}
              />
            </div>
          </div>

          <div className="bg-dark-200 border border-primary/20 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-muted">Acceptance Rate</span>
              <Target className="text-cyan-400" size={18} />
            </div>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold text-cyan-400">{stats.acceptanceRate}%</span>
              <span className="text-xs text-text-muted">Based on last 30 submissions</span>
            </div>
            <p className="text-xs text-text-muted">
              Keep your acceptance rate high by reviewing failed submissions and learning from them.
            </p>
          </div>

          <div className="bg-dark-200 border border-primary/20 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-muted">Current Streak</span>
              <Clock className="text-amber-400" size={18} />
            </div>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold text-amber-400">{stats.streak} days</span>
              <span className="text-xs text-text-muted">Solve at least 1 problem / day</span>
            </div>
            <p className="text-xs text-text-muted">
              Don&apos;t break the chain – consistency beats intensity.
            </p>
          </div>
        </motion.div>

        {/* Difficulty Breakdown & Progress */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-4"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="bg-dark-200 border border-primary/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="text-primary" size={18} />
                <h2 className="text-lg font-semibold text-text-primary">Problems by Difficulty</h2>
              </div>
            </div>

            <div className="space-y-3">
              {difficulties.map((d) => {
                const solved =
                  d.id === 'easy'
                    ? stats.easySolved
                    : d.id === 'medium'
                    ? stats.mediumSolved
                    : stats.hardSolved
                const total =
                  d.id === 'easy'
                    ? 80
                    : d.id === 'medium'
                    ? 80
                    : 40
                const pct = Math.round((solved / total) * 100)

                return (
                  <div key={d.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-medium ${d.color}`}>{d.label}</span>
                      <span className="text-text-muted">
                        {solved} / {total} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-dark-300 overflow-hidden">
                      <div
                        className={`h-full ${d.bg}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Achievements / Badges */}
          <div className="bg-dark-200 border border-primary/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Medal className="text-secondary" size={18} />
                <h2 className="text-lg font-semibold text-text-primary">Milestones & Badges</h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-gradient-to-r from-emerald-500/10 to-emerald-500/5 border border-emerald-500/30">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🏅</span>
                  <span className="text-sm font-semibold text-text-primary">Getting Started</span>
                </div>
                <p className="text-xs text-text-muted">
                  Solved your first 10 problems. Keep going!
                </p>
              </div>

              <div className="p-3 rounded-lg bg-gradient-to-r from-amber-500/10 to-amber-500/5 border border-amber-500/30">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🔥</span>
                  <span className="text-sm font-semibold text-text-primary">Streak Keeper</span>
                </div>
                <p className="text-xs text-text-muted">
                  Maintain a 7-day solving streak.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-gradient-to-r from-cyan-500/10 to-cyan-500/5 border border-cyan-500/30">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🎯</span>
                  <span className="text-sm font-semibold text-text-primary">Sharp Shooter</span>
                </div>
                <p className="text-xs text-text-muted">
                  Keep your acceptance rate above 60%.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-gradient-to-r from-rose-500/10 to-rose-500/5 border border-rose-500/30">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">💪</span>
                  <span className="text-sm font-semibold text-text-primary">Hard Worker</span>
                </div>
                <p className="text-xs text-text-muted">
                  Take on more medium and hard problems to unlock this.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          className="bg-dark-200 border border-primary/20 rounded-xl p-5"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="text-primary" size={18} />
              <h2 className="text-lg font-semibold text-text-primary">Recent Activity</h2>
            </div>
          </div>

          <div className="space-y-2">
            {stats.recentActivity.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-dark-300/80 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-text-primary truncate">
                    {item.title}
                  </div>
                  <div className="text-xs text-text-muted">{item.timeAgo}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full border ${
                      item.difficulty === 'Easy'
                        ? 'border-emerald-400/40 text-emerald-300'
                        : item.difficulty === 'Medium'
                        ? 'border-amber-400/40 text-amber-300'
                        : 'border-rose-400/40 text-rose-300'
                    }`}
                  >
                    {item.difficulty}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      item.status === 'Accepted'
                        ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

