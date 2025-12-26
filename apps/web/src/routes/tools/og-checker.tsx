import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import {
  Globe,
  Loader2,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Image as ImageIcon,
  ExternalLink,
  Copy,
  Check,
  Twitter,
  Facebook,
  Linkedin,
  ArrowRight,
  Lightbulb,
} from 'lucide-react'

export const Route = createFileRoute('/tools/og-checker')({
  component: OGCheckerPage,
})

interface OGResult {
  url: string
  tags: {
    title: string | null
    description: string | null
    image: string | null
    siteName: string | null
    type: string | null
  }
  twitter: {
    card: string | null
    title: string | null
    description: string | null
    image: string | null
  }
  score: number
  recommendations: string[]
}

function OGCheckerPage() {
  const [url, setUrl] = useState('')
  const [copied, setCopied] = useState(false)

  const checkMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/tools/og-checker?url=${encodeURIComponent(url)}`)
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      return data.data as OGResult
    },
  })

  const handleCheck = () => {
    if (!url) return
    checkMutation.mutate()
  }

  const handleCopyTags = async () => {
    if (!checkMutation.data) return
    
    const result = checkMutation.data
    const text = `<!-- Open Graph Tags for ${result.url} -->
<meta property="og:title" content="${result.tags.title || ''}" />
<meta property="og:description" content="${result.tags.description || ''}" />
<meta property="og:image" content="${result.tags.image || ''}" />
<meta property="og:url" content="${result.url}" />
<meta property="og:type" content="${result.tags.type || 'website'}" />

<!-- Twitter Card Tags -->
<meta name="twitter:card" content="${result.twitter.card || 'summary_large_image'}" />
<meta name="twitter:title" content="${result.twitter.title || result.tags.title || ''}" />
<meta name="twitter:description" content="${result.twitter.description || result.tags.description || ''}" />
<meta name="twitter:image" content="${result.twitter.image || result.tags.image || ''}" />`
    
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const result = checkMutation.data

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400'
    if (score >= 60) return 'text-yellow-400'
    if (score >= 40) return 'text-orange-400'
    return 'text-red-400'
  }

  const getScoreGradient = (score: number) => {
    if (score >= 80) return 'from-emerald-500 to-cyan-500'
    if (score >= 60) return 'from-yellow-500 to-orange-500'
    return 'from-red-500 to-orange-500'
  }

  const getTagStatus = (value: string | null) => {
    if (!value) return 'missing'
    if (value.length < 10) return 'short'
    return 'ok'
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950">
      {/* Hero */}
      <section className="relative py-16 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-blue-500/10" />
        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm mb-6">
            <Globe className="h-4 w-4" />
            Free Tool
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            OG Tag Checker
          </h1>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
            Preview how your website appears when shared on Facebook, Twitter, LinkedIn, 
            and other social platforms. Fix issues before you post.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        {/* URL Input */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
                  placeholder="Enter your website URL..."
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 text-lg"
                />
              </div>
            </div>
            <button
              onClick={handleCheck}
              disabled={!url || checkMutation.isPending}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-semibold hover:from-blue-600 hover:to-indigo-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {checkMutation.isPending ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <Globe className="h-5 w-5" />
                  Check OG Tags
                </>
              )}
            </button>
          </div>
          
          {checkMutation.isError && (
            <p className="mt-4 text-sm text-red-400">
              {checkMutation.error.message}
            </p>
          )}
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Score Card */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-zinc-200">OG Tag Score</h3>
                <button
                  onClick={handleCopyTags}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors text-sm"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied!' : 'Copy Tags'}
                </button>
              </div>
              
              <div className="flex items-center gap-6">
                <div className={`text-5xl font-bold ${getScoreColor(result.score)}`}>
                  {result.score}
                </div>
                <div className="flex-1">
                  <div className="h-3 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${getScoreGradient(result.score)} transition-all duration-500`}
                      style={{ width: `${result.score}%` }}
                    />
                  </div>
                  <p className="text-xs text-zinc-500 mt-2">out of 100</p>
                </div>
              </div>
            </div>

            {/* Social Previews */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Facebook Preview */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                  <Facebook className="h-5 w-5 text-blue-500" />
                  Facebook Preview
                </h3>
                <div className="bg-white rounded-lg overflow-hidden shadow-lg">
                  {result.tags.image ? (
                    <img
                      src={result.tags.image}
                      alt="OG Preview"
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none'
                      }}
                    />
                  ) : (
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                      <ImageIcon className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                  <div className="p-3">
                    <div className="text-xs text-gray-500 uppercase mb-1">
                      {new URL(result.url).hostname}
                    </div>
                    <div className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">
                      {result.tags.title || 'No title found'}
                    </div>
                    <div className="text-xs text-gray-500 line-clamp-2">
                      {result.tags.description || 'No description found'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Twitter Preview */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                  <Twitter className="h-5 w-5 text-sky-400" />
                  Twitter/X Preview
                </h3>
                <div className="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-200">
                  {(result.twitter.image || result.tags.image) ? (
                    <img
                      src={result.twitter.image || result.tags.image || ''}
                      alt="Twitter Preview"
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none'
                      }}
                    />
                  ) : (
                    <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                      <ImageIcon className="h-12 w-12 text-gray-300" />
                    </div>
                  )}
                  <div className="p-3">
                    <div className="font-semibold text-gray-900 text-sm mb-1 line-clamp-1">
                      {result.twitter.title || result.tags.title || 'No title'}
                    </div>
                    <div className="text-xs text-gray-500 line-clamp-2 mb-1">
                      {result.twitter.description || result.tags.description || 'No description'}
                    </div>
                    <div className="text-xs text-gray-400 flex items-center gap-1">
                      <Globe className="h-3 w-3" />
                      {new URL(result.url).hostname}
                    </div>
                  </div>
                </div>
              </div>

              {/* LinkedIn Preview */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                  <Linkedin className="h-5 w-5 text-blue-600" />
                  LinkedIn Preview
                </h3>
                <div className="bg-white rounded-lg overflow-hidden shadow-lg border border-gray-200">
                  {result.tags.image ? (
                    <img
                      src={result.tags.image}
                      alt="LinkedIn Preview"
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none'
                      }}
                    />
                  ) : (
                    <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                      <ImageIcon className="h-12 w-12 text-gray-300" />
                    </div>
                  )}
                  <div className="p-3 border-t border-gray-100">
                    <div className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">
                      {result.tags.title || 'No title found'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new URL(result.url).hostname}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tag Details */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                <h3 className="font-semibold text-zinc-200 mb-4">Tag Details</h3>
                <div className="space-y-3">
                  {[
                    { label: 'og:title', value: result.tags.title },
                    { label: 'og:description', value: result.tags.description },
                    { label: 'og:image', value: result.tags.image },
                    { label: 'og:type', value: result.tags.type },
                    { label: 'twitter:card', value: result.twitter.card },
                  ].map((tag) => {
                    const status = getTagStatus(tag.value)
                    return (
                      <div key={tag.label} className="flex items-start gap-3">
                        {status === 'ok' ? (
                          <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                        ) : status === 'short' ? (
                          <AlertTriangle className="h-5 w-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-medium text-zinc-300">{tag.label}</span>
                          <p className="text-sm text-zinc-500 truncate">
                            {tag.value || 'Not set'}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Recommendations */}
            {result.recommendations.length > 0 && (
              <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/5 p-6">
                <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-yellow-400" />
                  Recommendations
                </h3>
                <ul className="space-y-2">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-zinc-400">
                      <AlertTriangle className="h-4 w-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* CTA */}
            <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 p-6">
              <h3 className="font-semibold text-zinc-200 mb-2">
                Want to track OG tags across your site?
              </h3>
              <p className="text-sm text-zinc-400 mb-4">
                Get automated weekly SEO audits, track meta tag changes, and receive
                alerts when issues are detected.
              </p>
              <a
                href="/onboarding"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500/20 text-violet-300 border border-violet-500/30 text-sm font-medium hover:bg-violet-500/30 transition-all"
              >
                Start Free
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!result && !checkMutation.isPending && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
            <Globe className="h-16 w-16 text-zinc-700 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-zinc-400 mb-2">
              Enter a URL to check
            </h3>
            <p className="text-sm text-zinc-500 max-w-md mx-auto">
              We'll fetch your page and show you exactly how it will appear when
              shared on Facebook, Twitter, LinkedIn, and other platforms.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

