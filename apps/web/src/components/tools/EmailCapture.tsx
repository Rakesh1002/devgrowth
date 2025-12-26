import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Mail, Loader2, Check, Sparkles, ArrowRight } from 'lucide-react'

interface EmailCaptureProps {
  toolName: string
  resultId?: string
  variant?: 'inline' | 'modal' | 'banner'
  onSuccess?: (email: string) => void
}

/**
 * Email capture component for free tools
 * Converts anonymous tool users into leads
 */
export function EmailCapture({ toolName, resultId, variant = 'inline', onSuccess }: EmailCaptureProps) {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const subscribeMutation = useMutation({
    mutationFn: async (email: string) => {
      const res = await fetch('/api/leads/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          source: `tool:${toolName}`,
          resultId,
        }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      return data
    },
    onSuccess: () => {
      setSubmitted(true)
      if (onSuccess) onSuccess(email)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email && email.includes('@')) {
      subscribeMutation.mutate(email)
    }
  }

  if (submitted) {
    return (
      <div className={`
        ${variant === 'banner' ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-zinc-900/50 border-zinc-800'}
        rounded-xl border p-6 text-center
      `}>
        <div className="flex items-center justify-center gap-2 text-emerald-400 mb-2">
          <Check className="h-5 w-5" />
          <span className="font-medium">You're in!</span>
        </div>
        <p className="text-sm text-zinc-400">
          Check your inbox for your saved results and weekly marketing tips.
        </p>
      </div>
    )
  }

  if (variant === 'banner') {
    return (
      <div className="rounded-xl border border-violet-500/30 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-violet-500/10 p-6">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="flex-1 text-center md:text-left">
            <h3 className="font-semibold text-zinc-200 mb-1 flex items-center justify-center md:justify-start gap-2">
              <Sparkles className="h-5 w-5 text-violet-400" />
              Save Your Results
            </h3>
            <p className="text-sm text-zinc-400">
              Get a shareable link, plus weekly marketing tips for founders.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={subscribeMutation.isPending || !email}
              className="px-4 py-2.5 rounded-lg bg-violet-500 text-white font-medium hover:bg-violet-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm whitespace-nowrap"
            >
              {subscribeMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Save
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
        {subscribeMutation.isError && (
          <p className="text-sm text-red-400 mt-2 text-center md:text-right">
            {subscribeMutation.error.message}
          </p>
        )}
      </div>
    )
  }

  // Inline variant (default)
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
      <div className="flex items-center gap-2 mb-3">
        <div className="p-2 rounded-lg bg-violet-500/20 text-violet-400">
          <Mail className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-medium text-zinc-200">Save Your Results</h3>
          <p className="text-xs text-zinc-500">Get a shareable link + weekly tips</p>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          required
          className="w-full px-4 py-3 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50"
        />
        <button
          type="submit"
          disabled={subscribeMutation.isPending || !email}
          className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-medium hover:from-violet-600 hover:to-fuchsia-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {subscribeMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Save & Get Link
            </>
          )}
        </button>
      </form>
      
      {subscribeMutation.isError && (
        <p className="text-sm text-red-400 mt-2">
          {subscribeMutation.error.message}
        </p>
      )}
      
      <p className="text-xs text-zinc-500 mt-3 text-center">
        No spam. Unsubscribe anytime.
      </p>
    </div>
  )
}

/**
 * Compact email capture for embedding in tool results
 */
export function EmailCaptureCompact({ toolName, resultId, onSuccess }: EmailCaptureProps) {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const subscribeMutation = useMutation({
    mutationFn: async (email: string) => {
      const res = await fetch('/api/leads/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          source: `tool:${toolName}`,
          resultId,
        }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      return data
    },
    onSuccess: () => {
      setSubmitted(true)
      if (onSuccess) onSuccess(email)
    },
  })

  if (submitted) {
    return (
      <div className="flex items-center gap-2 text-emerald-400 text-sm">
        <Check className="h-4 w-4" />
        <span>Saved! Check your email.</span>
      </div>
    )
  }

  return (
    <form 
      onSubmit={(e) => {
        e.preventDefault()
        if (email) subscribeMutation.mutate(email)
      }}
      className="flex items-center gap-2"
    >
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email to save results"
        className="px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500/50 w-48"
      />
      <button
        type="submit"
        disabled={subscribeMutation.isPending || !email}
        className="px-3 py-1.5 rounded-lg bg-violet-500 text-white text-sm font-medium hover:bg-violet-600 transition-colors disabled:opacity-50"
      >
        {subscribeMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          'Save'
        )}
      </button>
    </form>
  )
}

