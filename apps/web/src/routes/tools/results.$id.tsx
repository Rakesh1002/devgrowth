import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import {
  Loader2,
  ArrowLeft,
  Eye,
  Calendar,
  Share2,
  Copy,
  Check,
  Type,
  Globe,
  Search,
  FileText,
  Target,
  MessageSquare,
  ArrowRight,
  Rocket,
} from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute('/tools/results/$id')({
  component: ToolResultPage,
})

const TOOL_CONFIGS: Record<string, { name: string; icon: React.ReactNode; color: string }> = {
  headline_grader: { name: 'Headline Grader', icon: <Type className="h-5 w-5" />, color: 'violet' },
  og_checker: { name: 'OG Tag Checker', icon: <Globe className="h-5 w-5" />, color: 'blue' },
  seo_checker: { name: 'SEO Audit', icon: <Search className="h-5 w-5" />, color: 'emerald' },
  blog_writer: { name: 'Blog Post Writer', icon: <FileText className="h-5 w-5" />, color: 'fuchsia' },
  gtm_generator: { name: 'GTM Plan Generator', icon: <Target className="h-5 w-5" />, color: 'orange' },
  reddit_post: { name: 'Reddit Post Generator', icon: <MessageSquare className="h-5 w-5" />, color: 'orange' },
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787'

function ToolResultPage() {
  const { id } = Route.useParams()
  const [copied, setCopied] = useState(false)

  const { data, isLoading, error } = useQuery({
    queryKey: ['tool-result', id],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/tool-results/${id}`)
      const json = await res.json()
      if (!json.success) throw new Error(json.error)
      return json.data
    },
  })

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 flex items-center justify-center">
        <div className="flex items-center gap-3 text-zinc-400">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading result...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <Globe className="h-8 w-8 text-red-400" />
          </div>
          <h1 className="text-xl font-bold text-zinc-200 mb-2">Result Not Found</h1>
          <p className="text-zinc-400 mb-6">
            This result may have expired or the link is invalid.
          </p>
          <Link
            to="/tools"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800 text-zinc-200 hover:bg-zinc-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Tools
          </Link>
        </div>
      </div>
    )
  }

  const toolConfig = TOOL_CONFIGS[data.toolType] || {
    name: data.toolType,
    icon: <Globe className="h-5 w-5" />,
    color: 'zinc',
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-zinc-950/50 sticky top-0 z-10 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link
              to="/tools"
              className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="text-sm">All Tools</span>
            </Link>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-zinc-500">
                <Eye className="h-4 w-4" />
                {data.viewCount} views
              </div>
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 hover:text-zinc-100 transition-colors text-sm"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    Share
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Tool Badge */}
        <div className="flex items-center gap-3 mb-6">
          <div className={`p-3 rounded-xl bg-${toolConfig.color}-500/20 text-${toolConfig.color}-400`}>
            {toolConfig.icon}
          </div>
          <div>
            <h1 className="text-xl font-bold text-zinc-200">{toolConfig.name} Result</h1>
            <div className="flex items-center gap-4 text-sm text-zinc-500">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(data.createdAt).toLocaleDateString()}
              </span>
              {data.expiresAt && (
                <span>
                  Expires: {new Date(data.expiresAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Input Summary */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 mb-6">
          <h2 className="text-sm font-medium text-zinc-400 mb-3">Input</h2>
          <div className="bg-zinc-800/50 rounded-lg p-4">
            <pre className="text-sm text-zinc-300 whitespace-pre-wrap overflow-x-auto">
              {JSON.stringify(data.input, null, 2)}
            </pre>
          </div>
        </div>

        {/* Result */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-zinc-400">Result</h2>
            <button
              onClick={() => navigator.clipboard.writeText(JSON.stringify(data.result, null, 2))}
              className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <Copy className="h-3 w-3" />
              Copy
            </button>
          </div>
          
          {/* Render based on tool type */}
          {data.toolType === 'headline_grader' && data.result && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className={`text-4xl font-bold ${
                  data.result.overallScore >= 80 ? 'text-emerald-400' :
                  data.result.overallScore >= 60 ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  {data.result.overallScore}
                </div>
                <div className="text-zinc-400">/ 100</div>
              </div>
              
              {data.result.improvedHeadlines && (
                <div>
                  <h3 className="text-sm font-medium text-zinc-300 mb-2">Improved Headlines</h3>
                  <ul className="space-y-2">
                    {data.result.improvedHeadlines.map((h: string, i: number) => (
                      <li key={i} className="p-3 bg-zinc-800/50 rounded-lg text-zinc-200">
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          
          {data.toolType === 'blog_writer' && data.result && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-zinc-200">{data.result.title}</h3>
              <p className="text-sm text-zinc-400 bg-zinc-800/50 p-3 rounded-lg">
                {data.result.metaDescription}
              </p>
              <div className="prose prose-invert prose-zinc prose-sm max-w-none max-h-96 overflow-y-auto">
                <pre className="whitespace-pre-wrap text-zinc-300 text-sm font-sans bg-transparent p-0">
                  {data.result.content}
                </pre>
              </div>
            </div>
          )}
          
          {data.toolType === 'seo_checker' && data.result && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className={`text-4xl font-bold ${
                  data.result.score >= 80 ? 'text-emerald-400' :
                  data.result.score >= 60 ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  {data.result.grade}
                </div>
                <div className="text-zinc-400">{data.result.score}/100</div>
              </div>
              
              <div className="space-y-2">
                {data.result.checks?.slice(0, 5).map((check: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 p-2 bg-zinc-800/50 rounded-lg">
                    <span className={`w-2 h-2 rounded-full ${
                      check.status === 'pass' ? 'bg-emerald-400' :
                      check.status === 'warn' ? 'bg-yellow-400' :
                      'bg-red-400'
                    }`} />
                    <span className="text-sm text-zinc-300">{check.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Fallback: show raw JSON for other tool types */}
          {!['headline_grader', 'blog_writer', 'seo_checker'].includes(data.toolType) && (
            <div className="bg-zinc-800/50 rounded-lg p-4">
              <pre className="text-sm text-zinc-300 whitespace-pre-wrap overflow-x-auto">
                {JSON.stringify(data.result, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 via-fuchsia-500/5 to-violet-500/10 p-8 text-center">
          <h2 className="text-xl font-bold text-zinc-200 mb-2">
            Want more marketing tools?
          </h2>
          <p className="text-zinc-400 mb-6 max-w-md mx-auto">
            Get a personalized 30-day go-to-market plan, AI content generation,
            and track your marketing progress — all from your IDE.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/onboarding"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-semibold hover:from-violet-600 hover:to-fuchsia-600 transition-all"
            >
              <Rocket className="h-5 w-5" />
              Start Free
            </Link>
            <Link
              to="/tools"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 font-medium hover:bg-zinc-700 transition-all"
            >
              Try More Tools
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

