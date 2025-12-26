import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronRight,
  Loader2,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { Link } from '@tanstack/react-router'

interface HealthCheck {
  id: string
  label: string
  status: 'pass' | 'warn' | 'fail'
  message: string
  points: number
  action?: {
    label: string
    href: string
  }
}

interface GTMHealthScoreProps {
  projectId?: string
  checks?: HealthCheck[]
  isLoading?: boolean
}

export function GTMHealthScore({
  projectId,
  checks,
  isLoading = false,
}: GTMHealthScoreProps) {
  const [animatedScore, setAnimatedScore] = useState(0)

  // Calculate score from checks
  const maxPoints = checks?.reduce((sum, c) => sum + Math.abs(c.points), 0) || 100
  const earnedPoints = checks?.reduce(
    (sum, c) => (c.status === 'pass' ? sum + c.points : sum),
    0
  ) || 0
  const deductions = checks?.reduce(
    (sum, c) => (c.status !== 'pass' ? sum + Math.abs(c.points) : sum),
    0
  ) || 0
  const score = Math.max(0, Math.min(100, Math.round(((maxPoints - deductions) / maxPoints) * 100)))

  // Animate score on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score)
    }, 100)
    return () => clearTimeout(timer)
  }, [score])

  const getScoreColor = () => {
    if (score >= 80) return { ring: 'stroke-emerald-500', text: 'text-emerald-400', bg: 'bg-emerald-500/20' }
    if (score >= 60) return { ring: 'stroke-amber-500', text: 'text-amber-400', bg: 'bg-amber-500/20' }
    return { ring: 'stroke-red-500', text: 'text-red-400', bg: 'bg-red-500/20' }
  }

  const getScoreLabel = () => {
    if (score >= 80) return 'Excellent'
    if (score >= 60) return 'Good'
    if (score >= 40) return 'Needs Work'
    return 'Critical'
  }

  const colors = getScoreColor()
  const circumference = 2 * Math.PI * 45
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference

  const statusCounts = {
    pass: checks?.filter((c) => c.status === 'pass').length || 0,
    warn: checks?.filter((c) => c.status === 'warn').length || 0,
    fail: checks?.filter((c) => c.status === 'fail').length || 0,
  }

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center justify-center h-48">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-100">GTM Health Score</h2>
        <p className="text-sm text-zinc-500">Your marketing readiness at a glance</p>
      </div>

      <div className="p-6">
        <div className="flex items-center gap-8">
          {/* Circular Score */}
          <div className="relative flex-shrink-0">
            <svg className="w-32 h-32 -rotate-90">
              {/* Background circle */}
              <circle
                cx="64"
                cy="64"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-zinc-800"
              />
              {/* Progress circle */}
              <circle
                cx="64"
                cy="64"
                r="45"
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                className={cn(colors.ring, 'transition-all duration-1000 ease-out')}
                style={{
                  strokeDasharray: circumference,
                  strokeDashoffset,
                }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={cn('text-3xl font-bold', colors.text)}>
                {animatedScore}
              </span>
              <span className="text-xs text-zinc-500">/100</span>
            </div>
          </div>

          {/* Status breakdown */}
          <div className="flex-1 space-y-3">
            <div className={cn('inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium', colors.bg, colors.text)}>
              {getScoreLabel()}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span className="text-sm text-zinc-400">
                  <span className="font-medium text-zinc-200">{statusCounts.pass}</span> passed
                </span>
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <span className="text-sm text-zinc-400">
                  <span className="font-medium text-zinc-200">{statusCounts.warn}</span> warnings
                </span>
              </div>
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm text-zinc-400">
                  <span className="font-medium text-zinc-200">{statusCounts.fail}</span> issues
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Checks list */}
        {checks && checks.length > 0 && (
          <div className="mt-6 space-y-2">
            {checks.map((check) => (
              <div
                key={check.id}
                className={cn(
                  'flex items-center justify-between p-3 rounded-lg border',
                  check.status === 'pass' && 'border-zinc-800 bg-zinc-800/30',
                  check.status === 'warn' && 'border-amber-500/30 bg-amber-500/10',
                  check.status === 'fail' && 'border-red-500/30 bg-red-500/10'
                )}
              >
                <div className="flex items-center gap-3">
                  {check.status === 'pass' && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  )}
                  {check.status === 'warn' && (
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                  )}
                  {check.status === 'fail' && (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-zinc-200">{check.label}</p>
                    <p className="text-xs text-zinc-500">{check.message}</p>
                  </div>
                </div>

                {check.action && check.status !== 'pass' && (
                  <Link
                    to={check.action.href}
                    className="flex items-center gap-1 text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    {check.action.label}
                    <ChevronRight className="h-3 w-3" />
                  </Link>
                )}

                {check.status !== 'pass' && (
                  <span className="text-xs text-zinc-500">
                    {check.points > 0 ? '+' : ''}{check.points} pts
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Default health checks for demo
export const defaultHealthChecks: HealthCheck[] = [
  {
    id: 'analytics',
    label: 'Analytics Installed',
    status: 'pass',
    message: 'Tracking pixel is active',
    points: 15,
  },
  {
    id: 'og-tags',
    label: 'OG Tags Valid',
    status: 'pass',
    message: 'Social previews look great',
    points: 10,
  },
  {
    id: 'roadmap',
    label: 'Launch Roadmap',
    status: 'pass',
    message: 'Day 12 of 30',
    points: 20,
  },
  {
    id: 'content',
    label: 'Content Activity',
    status: 'warn',
    message: 'No post in 5 days',
    points: -10,
    action: { label: 'Create Post', href: '/editor' },
  },
  {
    id: 'email-list',
    label: 'Email List',
    status: 'fail',
    message: 'Less than 100 subscribers',
    points: -15,
    action: { label: 'View Guide', href: '/resources?category=email' },
  },
  {
    id: 'icp',
    label: 'ICP Defined',
    status: 'pass',
    message: 'Technical Solopreneur Sarah',
    points: 15,
  },
]

