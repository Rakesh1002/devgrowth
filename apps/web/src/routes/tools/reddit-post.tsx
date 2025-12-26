import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useGenerateRedditPost } from '../../lib/api-client'
import {
  MessageSquare,
  Loader2,
  Copy,
  Check,
  Lightbulb,
  Clock,
  Tag,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import type { TargetSubreddit } from '@devgrowth/shared/schemas'

export const Route = createFileRoute('/tools/reddit-post')({
  component: RedditPostGeneratorPage,
})

const SUBREDDITS: { value: TargetSubreddit; label: string; members: string }[] =
  [
    { value: 'sideproject', label: 'r/SideProject', members: '280k members' },
    { value: 'indiehackers', label: 'r/indiehackers', members: '90k members' },
    { value: 'startups', label: 'r/startups', members: '1.2M members' },
    { value: 'entrepreneur', label: 'r/Entrepreneur', members: '2.5M members' },
    { value: 'SaaS', label: 'r/SaaS', members: '45k members' },
    { value: 'webdev', label: 'r/webdev', members: '2.1M members' },
  ]

function RedditPostGeneratorPage() {
  const [productName, setProductName] = useState('')
  const [productUrl, setProductUrl] = useState('')
  const [problem, setProblem] = useState('')
  const [solution, setSolution] = useState('')
  const [targetSubreddit, setTargetSubreddit] =
    useState<TargetSubreddit>('sideproject')
  const [copied, setCopied] = useState<'title' | 'body' | null>(null)

  const generateMutation = useGenerateRedditPost()

  const handleGenerate = async () => {
    if (!productName || !problem || !solution) return

    generateMutation.mutate({
      productName,
      productUrl: productUrl || undefined,
      problem,
      solution,
      targetSubreddit,
    })
  }

  const handleCopy = async (text: string, type: 'title' | 'body') => {
    await navigator.clipboard.writeText(text)
    setCopied(type)
    setTimeout(() => setCopied(null), 2000)
  }

  const result = generateMutation.data?.data

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950">
      {/* Hero Section */}
      <section className="relative py-16 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 via-red-500/10 to-orange-500/10" />
        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm mb-6">
            <MessageSquare className="h-4 w-4" />
            Free Tool
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Reddit Launch Post Generator
          </h1>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
            Generate an authentic, story-based Reddit post that gets upvotes.
            Tailored for startup and indie hacker communities.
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
                Tell us about your product
              </h2>

              <div className="space-y-5">
                {/* Product Name */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="e.g., LaunchFast"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50"
                  />
                </div>

                {/* Product URL */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Product URL{' '}
                    <span className="text-zinc-500">(optional)</span>
                  </label>
                  <input
                    type="url"
                    value={productUrl}
                    onChange={(e) => setProductUrl(e.target.value)}
                    placeholder="https://yourproduct.com"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50"
                  />
                </div>

                {/* Problem */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    What problem does it solve? *
                  </label>
                  <textarea
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    placeholder="e.g., Developers spend weeks setting up auth, payments, and email for every new project..."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 resize-none"
                  />
                </div>

                {/* Solution */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    How does your product solve it? *
                  </label>
                  <textarea
                    value={solution}
                    onChange={(e) => setSolution(e.target.value)}
                    placeholder="e.g., A Next.js boilerplate with everything pre-configured. Ship in days, not weeks."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 resize-none"
                  />
                </div>

                {/* Target Subreddit */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Target Subreddit *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {SUBREDDITS.map((sub) => (
                      <button
                        key={sub.value}
                        type="button"
                        onClick={() => setTargetSubreddit(sub.value)}
                        className={`px-3 py-2.5 rounded-xl border text-left transition-all ${
                          targetSubreddit === sub.value
                            ? 'border-orange-500 bg-orange-500/10 text-orange-300'
                            : 'border-zinc-700 bg-zinc-800/50 text-zinc-300 hover:border-zinc-600'
                        }`}
                      >
                        <div className="font-medium text-sm">{sub.label}</div>
                        <div className="text-xs text-zinc-500">
                          {sub.members}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <button
                  onClick={handleGenerate}
                  disabled={
                    !productName ||
                    !problem ||
                    !solution ||
                    generateMutation.isPending
                  }
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" />
                      Generate Reddit Post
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
                {/* Generated Post */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
                  <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
                    <h3 className="font-semibold text-zinc-200">
                      Generated Post
                    </h3>
                    <span className="text-xs text-zinc-500">
                      for r/{targetSubreddit}
                    </span>
                  </div>

                  {/* Title */}
                  <div className="p-6 border-b border-zinc-800">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xs text-zinc-500 mb-1">Title</div>
                        <p className="text-zinc-200 font-medium">
                          {result.title}
                        </p>
                      </div>
                      <button
                        onClick={() => handleCopy(result.title, 'title')}
                        className="flex-shrink-0 p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
                      >
                        {copied === 'title' ? (
                          <Check className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="text-xs text-zinc-500">Body</div>
                      <button
                        onClick={() => handleCopy(result.body, 'body')}
                        className="flex-shrink-0 p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
                      >
                        {copied === 'body' ? (
                          <Check className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    <div className="text-zinc-300 text-sm whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                      {result.body}
                    </div>
                  </div>
                </div>

                {/* Tips Card */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                  <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-400" />
                    Tips for r/{targetSubreddit}
                  </h3>
                  <ul className="space-y-3">
                    {result.subredditTips.map((tip, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-zinc-400"
                      >
                        <span className="text-orange-400 mt-0.5">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 pt-4 border-t border-zinc-800 grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-zinc-500" />
                      <span className="text-zinc-400">
                        {result.bestTimeToPost}
                      </span>
                    </div>
                    {result.flairSuggestion && (
                      <div className="flex items-center gap-2 text-sm">
                        <Tag className="h-4 w-4 text-zinc-500" />
                        <span className="text-zinc-400">
                          {result.flairSuggestion}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              /* Placeholder */
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
                <MessageSquare className="h-12 w-12 text-zinc-700 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-zinc-400 mb-2">
                  Your post will appear here
                </h3>
                <p className="text-sm text-zinc-500">
                  Fill in the form and click generate to create an authentic
                  Reddit launch post.
                </p>
              </div>
            )}

            {/* CTA Card */}
            <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 p-6">
              <h3 className="font-semibold text-zinc-200 mb-2">
                Want a full 30-day launch roadmap?
              </h3>
              <p className="text-sm text-zinc-400 mb-4">
                Get a personalized marketing plan with copy-paste templates for
                Reddit, Product Hunt, email, and more.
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

