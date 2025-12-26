import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useGradeHeadline } from '../../lib/api-client'
import {
  Type,
  Loader2,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle,
  Sparkles,
  ArrowRight,
  Target,
} from 'lucide-react'

export const Route = createFileRoute('/tools/headline-grader')({
  component: HeadlineGraderPage,
})

const PRODUCT_TYPES = [
  { value: 'saas', label: 'SaaS' },
  { value: 'mobile_app', label: 'Mobile App' },
  { value: 'devtool', label: 'Developer Tool' },
  { value: 'marketplace', label: 'Marketplace' },
  { value: 'other', label: 'Other' },
] as const

function HeadlineGraderPage() {
  const [headline, setHeadline] = useState('')
  const [productType, setProductType] = useState<
    'saas' | 'mobile_app' | 'devtool' | 'marketplace' | 'other' | undefined
  >(undefined)
  const [targetAudience, setTargetAudience] = useState('')
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const gradeMutation = useGradeHeadline()

  const handleGrade = async () => {
    if (!headline) return

    gradeMutation.mutate({
      headline,
      productType,
      targetAudience: targetAudience || undefined,
    })
  }

  const handleCopy = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const result = gradeMutation.data?.data

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400'
    if (score >= 60) return 'text-yellow-400'
    if (score >= 40) return 'text-orange-400'
    return 'text-red-400'
  }

  const getScoreGradient = (score: number) => {
    if (score >= 80) return 'from-emerald-500 to-emerald-600'
    if (score >= 60) return 'from-yellow-500 to-yellow-600'
    if (score >= 40) return 'from-orange-500 to-orange-600'
    return 'from-red-500 to-red-600'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent'
    if (score >= 60) return 'Good'
    if (score >= 40) return 'Needs Work'
    return 'Weak'
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950">
      {/* Hero Section */}
      <section className="relative py-16 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-cyan-500/10" />
        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm mb-6">
            <Type className="h-4 w-4" />
            Free Tool
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Headline Grader
          </h1>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
            Score your landing page headline and get AI-powered rewrites that
            convert better. Based on proven copywriting principles.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <h2 className="text-lg font-semibold text-zinc-200 mb-6">
                Enter your headline
              </h2>

              <div className="space-y-5">
                {/* Headline */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Your Headline *
                  </label>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g., Ship your SaaS in days, not weeks"
                    className="w-full px-4 py-4 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 text-lg"
                  />
                  <p className="mt-2 text-xs text-zinc-500">
                    {headline.length}/200 characters
                  </p>
                </div>

                {/* Product Type */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Product Type{' '}
                    <span className="text-zinc-500">(optional)</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PRODUCT_TYPES.map((type) => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() =>
                          setProductType(
                            productType === type.value ? undefined : type.value
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg border text-sm transition-all ${
                          productType === type.value
                            ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300'
                            : 'border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:border-zinc-600'
                        }`}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Target Audience */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Target Audience{' '}
                    <span className="text-zinc-500">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    placeholder="e.g., indie hackers building their first SaaS"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50"
                  />
                </div>

                {/* Grade Button */}
                <button
                  onClick={handleGrade}
                  disabled={!headline || gradeMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold hover:from-cyan-600 hover:to-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {gradeMutation.isPending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Target className="h-5 w-5" />
                      Grade My Headline
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Result Section */}
          <div className="space-y-6">
            {result ? (
              <>
                {/* Score Card */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-semibold text-zinc-200">Your Score</h3>
                    <span
                      className={`text-sm font-medium ${getScoreColor(result.score)}`}
                    >
                      {getScoreLabel(result.score)}
                    </span>
                  </div>

                  {/* Score Display */}
                  <div className="flex items-center gap-6 mb-6">
                    <div
                      className={`text-6xl font-bold ${getScoreColor(result.score)}`}
                    >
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

                  {/* Strengths */}
                  {result.strengths.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-zinc-300 mb-2 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-emerald-400" />
                        Strengths
                      </h4>
                      <ul className="space-y-1">
                        {result.strengths.map((strength, i) => (
                          <li
                            key={i}
                            className="text-sm text-zinc-400 flex items-start gap-2"
                          >
                            <span className="text-emerald-400 mt-0.5">+</span>
                            {strength}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Issues */}
                  {result.issues.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-zinc-300 mb-2 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-400" />
                        Areas to Improve
                      </h4>
                      <ul className="space-y-1">
                        {result.issues.map((issue, i) => (
                          <li
                            key={i}
                            className="text-sm text-zinc-400 flex items-start gap-2"
                          >
                            <span className="text-yellow-400 mt-0.5">-</span>
                            {issue}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Alternative Headlines */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                  <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-cyan-400" />
                    Better Alternatives
                  </h3>
                  <div className="space-y-4">
                    {result.alternatives.map((alt, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-xl bg-zinc-800/50 border border-zinc-700"
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <p className="text-zinc-200 font-medium">
                            {alt.headline}
                          </p>
                          <button
                            onClick={() => handleCopy(alt.headline, i)}
                            className="flex-shrink-0 p-2 rounded-lg bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
                          >
                            {copiedIndex === i ? (
                              <Check className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                        <p className="text-sm text-zinc-500">{alt.reasoning}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              /* Placeholder */
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
                <Type className="h-12 w-12 text-zinc-700 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-zinc-400 mb-2">
                  Your score will appear here
                </h3>
                <p className="text-sm text-zinc-500">
                  Enter your headline and click grade to get a detailed analysis
                  and better alternatives.
                </p>
              </div>
            )}

            {/* CTA Card */}
            <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 p-6">
              <h3 className="font-semibold text-zinc-200 mb-2">
                Need more than just a headline?
              </h3>
              <p className="text-sm text-zinc-400 mb-4">
                Get AI-generated landing page copy, Reddit posts, email
                sequences, and a full marketing roadmap.
              </p>
              <a
                href="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500/20 text-violet-300 border border-violet-500/30 text-sm font-medium hover:bg-violet-500/30 transition-all"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

