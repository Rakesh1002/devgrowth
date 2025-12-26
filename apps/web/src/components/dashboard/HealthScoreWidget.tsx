import { useQuery } from '@tanstack/react-query'
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  HelpCircle,
  TrendingUp,
  ArrowRight,
  Loader2,
  RefreshCw,
  Lightbulb,
  BarChart3,
  Settings,
  DollarSign,
  FileText,
  Zap,
} from 'lucide-react'
import { Link } from '@tanstack/react-router'

interface HealthCheck {
  id: string
  name: string
  category: 'analytics' | 'marketing' | 'revenue' | 'content' | 'setup'
  status: 'pass' | 'warn' | 'fail' | 'unknown'
  value?: string | number
  message: string
  ctaLabel?: string
  ctaUrl?: string
  priority: 'high' | 'medium' | 'low'
}

interface HealthScoreData {
  overallScore: number
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
  checks: HealthCheck[]
  summary: {
    passed: number
    warnings: number
    failed: number
    unknown: number
    total: number
  }
  insights: string[]
  lastUpdated: string
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787'

const STATUS_ICONS = {
  pass: <CheckCircle className="h-5 w-5 text-emerald-400" />,
  warn: <AlertTriangle className="h-5 w-5 text-yellow-400" />,
  fail: <XCircle className="h-5 w-5 text-red-400" />,
  unknown: <HelpCircle className="h-5 w-5 text-zinc-500" />,
}

const CATEGORY_ICONS = {
  analytics: <BarChart3 className="h-4 w-4" />,
  marketing: <TrendingUp className="h-4 w-4" />,
  revenue: <DollarSign className="h-4 w-4" />,
  content: <FileText className="h-4 w-4" />,
  setup: <Settings className="h-4 w-4" />,
}

const GRADE_COLORS = {
  A: 'from-emerald-500 to-cyan-500 text-emerald-400',
  B: 'from-cyan-500 to-blue-500 text-cyan-400',
  C: 'from-yellow-500 to-orange-500 text-yellow-400',
  D: 'from-orange-500 to-red-500 text-orange-400',
  F: 'from-red-500 to-red-600 text-red-400',
}

interface HealthScoreWidgetProps {
  projectId: string
  compact?: boolean
}

export function HealthScoreWidget({ projectId, compact = false }: HealthScoreWidgetProps) {
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['health-score', projectId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/health-score/${projectId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      const json = await res.json()
      if (!json.success) throw new Error(json.error)
      return json.data as HealthScoreData
    },
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  })

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center justify-center gap-2 text-zinc-500">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading health score...</span>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6">
        <div className="text-red-400 text-sm">
          Failed to load health score. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      </div>
    )
  }

  if (compact) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`text-2xl font-bold bg-gradient-to-r ${GRADE_COLORS[data.grade]} bg-clip-text text-transparent`}>
              {data.grade}
            </div>
            <div>
              <div className="text-sm font-medium text-zinc-200">GTM Health</div>
              <div className="text-xs text-zinc-500">{data.overallScore}/100</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-emerald-400">{data.summary.passed}✓</span>
            <span className="text-yellow-400">{data.summary.warnings}!</span>
            <span className="text-red-400">{data.summary.failed}✗</span>
          </div>
        </div>
      </div>
    )
  }

  const failedChecks = data.checks.filter(c => c.status === 'fail')
  const warningChecks = data.checks.filter(c => c.status === 'warn')
  const topIssues = [...failedChecks, ...warningChecks].slice(0, 3)

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-zinc-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-zinc-200 flex items-center gap-2">
            <Zap className="h-5 w-5 text-violet-400" />
            GTM Health Score
          </h2>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Score Display */}
        <div className="flex items-center gap-6">
          {/* Grade Circle */}
          <div className="relative">
            <svg className="w-24 h-24 -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-zinc-800"
              />
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="url(#scoreGradient)"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 40}`}
                strokeDashoffset={`${2 * Math.PI * 40 * (1 - data.overallScore / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
              <defs>
                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  {data.grade === 'A' && <><stop offset="0%" stopColor="#10b981" /><stop offset="100%" stopColor="#06b6d4" /></>}
                  {data.grade === 'B' && <><stop offset="0%" stopColor="#06b6d4" /><stop offset="100%" stopColor="#3b82f6" /></>}
                  {data.grade === 'C' && <><stop offset="0%" stopColor="#eab308" /><stop offset="100%" stopColor="#f97316" /></>}
                  {data.grade === 'D' && <><stop offset="0%" stopColor="#f97316" /><stop offset="100%" stopColor="#ef4444" /></>}
                  {data.grade === 'F' && <><stop offset="0%" stopColor="#ef4444" /><stop offset="100%" stopColor="#dc2626" /></>}
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <span className={`text-3xl font-bold ${GRADE_COLORS[data.grade].split(' ').pop()}`}>
                  {data.grade}
                </span>
                <span className="block text-xs text-zinc-500">{data.overallScore}%</span>
              </div>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-sm text-emerald-400">
                <CheckCircle className="h-4 w-4" />
                {data.summary.passed} passed
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-sm text-yellow-400">
                <AlertTriangle className="h-4 w-4" />
                {data.summary.warnings} warnings
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-sm text-red-400">
                <XCircle className="h-4 w-4" />
                {data.summary.failed} failed
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Insights */}
      {data.insights.length > 0 && (
        <div className="px-6 py-4 bg-violet-500/5 border-b border-zinc-800">
          <div className="flex items-start gap-2">
            <Lightbulb className="h-4 w-4 text-violet-400 mt-0.5 flex-shrink-0" />
            <div className="space-y-1">
              {data.insights.map((insight, i) => (
                <p key={i} className="text-sm text-zinc-300">{insight}</p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Top Issues */}
      {topIssues.length > 0 && (
        <div className="p-6">
          <h3 className="text-sm font-medium text-zinc-400 mb-3">Top Issues to Fix</h3>
          <div className="space-y-3">
            {topIssues.map((check) => (
              <div
                key={check.id}
                className={`p-3 rounded-lg border ${
                  check.status === 'fail'
                    ? 'bg-red-500/5 border-red-500/20'
                    : 'bg-yellow-500/5 border-yellow-500/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{STATUS_ICONS[check.status]}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-zinc-200">{check.name}</span>
                      <span className="text-xs text-zinc-500 flex items-center gap-1">
                        {CATEGORY_ICONS[check.category]}
                        {check.category}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-400">{check.message}</p>
                    {check.ctaLabel && check.ctaUrl && (
                      <Link
                        to={check.ctaUrl}
                        className="inline-flex items-center gap-1 mt-2 text-sm text-violet-400 hover:text-violet-300 transition-colors"
                      >
                        {check.ctaLabel}
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Checks Link */}
      <div className="px-6 py-4 border-t border-zinc-800 bg-zinc-900/30">
        <Link
          to={`/project/${projectId}/health`}
          className="flex items-center justify-between text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <span>View all {data.summary.total} checks</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}

/**
 * Inline health badge for headers/nav
 */
export function HealthBadge({ projectId }: { projectId: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ['health-score', projectId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/health-score/${projectId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      const json = await res.json()
      if (!json.success) throw new Error(json.error)
      return json.data as HealthScoreData
    },
    staleTime: 5 * 60 * 1000,
  })

  if (isLoading || !data) {
    return (
      <div className="w-8 h-8 rounded-lg bg-zinc-800 animate-pulse" />
    )
  }

  return (
    <Link
      to={`/project/${projectId}/health`}
      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm bg-gradient-to-br ${
        GRADE_COLORS[data.grade].split(' ').slice(0, 2).join(' ')
      } hover:opacity-80 transition-opacity`}
      title={`Health Score: ${data.overallScore}/100`}
    >
      {data.grade}
    </Link>
  )
}

