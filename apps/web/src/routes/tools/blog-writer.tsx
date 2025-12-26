import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import {
  FileText,
  Loader2,
  Copy,
  Check,
  Download,
  Lightbulb,
  Target,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react'

export const Route = createFileRoute('/tools/blog-writer')({
  component: BlogWriterPage,
})

const POST_TYPES = [
  { value: 'how_to', label: 'How-To Guide', description: 'Step-by-step tutorial' },
  { value: 'listicle', label: 'Listicle', description: '10 Ways to...' },
  { value: 'comparison', label: 'Comparison', description: 'X vs Y analysis' },
  { value: 'tutorial', label: 'Tutorial', description: 'Technical deep-dive' },
  { value: 'thought_leadership', label: 'Thought Leadership', description: 'Opinion/insight piece' },
] as const

const WORD_COUNTS = [
  { value: '500', label: '500 words', time: '~3 min read' },
  { value: '1000', label: '1,000 words', time: '~5 min read' },
  { value: '1500', label: '1,500 words', time: '~7 min read' },
  { value: '2000', label: '2,000 words', time: '~10 min read' },
] as const

const TONES = [
  { value: 'technical', label: 'Technical' },
  { value: 'casual', label: 'Casual' },
  { value: 'professional', label: 'Professional' },
  { value: 'storytelling', label: 'Storytelling' },
] as const

interface BlogWriterResult {
  title: string
  alternativeTitles: string[]
  metaDescription: string
  outline: Array<{
    heading: string
    subheadings?: string[]
    keyPoints: string[]
  }>
  content: string
  wordCount: number
  seoScore: number
  seoTips: string[]
  imagePrompt: string
}

function BlogWriterPage() {
  const [topic, setTopic] = useState('')
  const [targetKeyword, setTargetKeyword] = useState('')
  const [audience, setAudience] = useState('')
  const [postType, setPostType] = useState<'how_to' | 'listicle' | 'comparison' | 'tutorial' | 'thought_leadership'>('how_to')
  const [wordCount, setWordCount] = useState<'500' | '1000' | '1500' | '2000'>('1000')
  const [tone, setTone] = useState<'technical' | 'casual' | 'professional' | 'storytelling'>('professional')
  const [includeCode, setIncludeCode] = useState(false)
  const [productContext, setProductContext] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showOutline, setShowOutline] = useState(true)

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/tools/blog-writer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          targetKeyword: targetKeyword || undefined,
          audience,
          postType,
          wordCount,
          tone,
          includeCode,
          productContext: productContext || undefined,
        }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      return data.data as BlogWriterResult
    },
  })

  const handleCopyContent = async () => {
    if (generateMutation.data) {
      await navigator.clipboard.writeText(generateMutation.data.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleDownload = () => {
    if (generateMutation.data) {
      const blob = new Blob([generateMutation.data.content], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${generateMutation.data.title.toLowerCase().replace(/\s+/g, '-')}.md`
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  const result = generateMutation.data

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400'
    if (score >= 60) return 'text-yellow-400'
    if (score >= 40) return 'text-orange-400'
    return 'text-red-400'
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950">
      {/* Hero */}
      <section className="relative py-16 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-violet-500/10" />
        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm mb-6">
            <FileText className="h-4 w-4" />
            Free Tool
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            AI Blog Post Writer
          </h1>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
            Generate SEO-optimized blog posts with structured outlines, meta descriptions,
            and actionable SEO tips. Perfect for indie hackers and content creators.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Input Form - 2 cols */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <h2 className="text-lg font-semibold text-zinc-200 mb-6">
                Blog Details
              </h2>

              <div className="space-y-5">
                {/* Topic */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Topic / Title *
                  </label>
                  <textarea
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., How to launch your SaaS on Product Hunt and get to #1"
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 resize-none"
                  />
                </div>

                {/* Target Keyword */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Target Keyword <span className="text-zinc-500">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={targetKeyword}
                    onChange={(e) => setTargetKeyword(e.target.value)}
                    placeholder="e.g., product hunt launch"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50"
                  />
                </div>

                {/* Audience */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Target Audience *
                  </label>
                  <input
                    type="text"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    placeholder="e.g., indie hackers launching their first product"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50"
                  />
                </div>

                {/* Post Type */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Post Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {POST_TYPES.map((type) => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => setPostType(type.value)}
                        className={`p-3 rounded-lg border text-left transition-all ${
                          postType === type.value
                            ? 'border-violet-500 bg-violet-500/10'
                            : 'border-zinc-700 bg-zinc-800/50 hover:border-zinc-600'
                        }`}
                      >
                        <span className={`text-sm font-medium ${postType === type.value ? 'text-violet-300' : 'text-zinc-300'}`}>
                          {type.label}
                        </span>
                        <span className="block text-xs text-zinc-500">{type.description}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Word Count + Tone */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-2">
                      Word Count
                    </label>
                    <select
                      value={wordCount}
                      onChange={(e) => setWordCount(e.target.value as typeof wordCount)}
                      className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                    >
                      {WORD_COUNTS.map((wc) => (
                        <option key={wc.value} value={wc.value}>
                          {wc.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-2">
                      Tone
                    </label>
                    <select
                      value={tone}
                      onChange={(e) => setTone(e.target.value as typeof tone)}
                      className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                    >
                      {TONES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Advanced Options */}
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-300 transition-colors"
                >
                  {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  Advanced Options
                </button>

                {showAdvanced && (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="includeCode"
                        checked={includeCode}
                        onChange={(e) => setIncludeCode(e.target.checked)}
                        className="w-4 h-4 rounded bg-zinc-800 border-zinc-600 text-violet-500 focus:ring-violet-500"
                      />
                      <label htmlFor="includeCode" className="text-sm text-zinc-300">
                        Include code examples
                      </label>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-zinc-300 mb-2">
                        Product Context <span className="text-zinc-500">(optional)</span>
                      </label>
                      <textarea
                        value={productContext}
                        onChange={(e) => setProductContext(e.target.value)}
                        placeholder="Mention your product naturally in the content..."
                        rows={2}
                        className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 resize-none"
                      />
                    </div>
                  </div>
                )}

                {/* Generate Button */}
                <button
                  onClick={() => generateMutation.mutate()}
                  disabled={!topic || !audience || generateMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-semibold hover:from-violet-600 hover:to-fuchsia-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Generating... (30-60s)
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" />
                      Generate Blog Post
                    </>
                  )}
                </button>

                {generateMutation.isError && (
                  <p className="text-sm text-red-400 text-center">
                    {generateMutation.error.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Result Section - 3 cols */}
          <div className="lg:col-span-3 space-y-6">
            {result ? (
              <>
                {/* Title & Meta */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-zinc-200">Generated Title</h3>
                    <div className={`text-sm font-medium ${getScoreColor(result.seoScore)}`}>
                      SEO Score: {result.seoScore}/100
                    </div>
                  </div>
                  
                  <h2 className="text-xl font-bold text-white mb-4">{result.title}</h2>
                  
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-zinc-400 mb-2">Alternative Titles</h4>
                    <ul className="space-y-1">
                      {result.alternativeTitles.map((alt, i) => (
                        <li key={i} className="text-sm text-zinc-300">{alt}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-zinc-400 mb-2">Meta Description</h4>
                    <p className="text-sm text-zinc-300 bg-zinc-800/50 p-3 rounded-lg">
                      {result.metaDescription}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">{result.metaDescription.length}/160 chars</p>
                  </div>
                </div>

                {/* Outline */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                  <button
                    onClick={() => setShowOutline(!showOutline)}
                    className="flex items-center justify-between w-full"
                  >
                    <h3 className="font-semibold text-zinc-200">Outline</h3>
                    {showOutline ? <ChevronUp className="h-5 w-5 text-zinc-400" /> : <ChevronDown className="h-5 w-5 text-zinc-400" />}
                  </button>
                  
                  {showOutline && (
                    <div className="mt-4 space-y-3">
                      {result.outline.map((section, i) => (
                        <div key={i} className="pl-4 border-l-2 border-violet-500/30">
                          <h4 className="font-medium text-zinc-200">{section.heading}</h4>
                          {section.subheadings?.map((sub, j) => (
                            <p key={j} className="text-sm text-zinc-400 pl-3">• {sub}</p>
                          ))}
                          <ul className="mt-1 space-y-0.5">
                            {section.keyPoints.map((point, k) => (
                              <li key={k} className="text-xs text-zinc-500">— {point}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-zinc-200">Full Content</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-zinc-500">{result.wordCount} words</span>
                      <button
                        onClick={handleCopyContent}
                        className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
                      >
                        {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={handleDownload}
                        className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="prose prose-invert prose-zinc prose-sm max-w-none max-h-[500px] overflow-y-auto">
                    <pre className="whitespace-pre-wrap text-zinc-300 text-sm font-sans bg-transparent p-0">
                      {result.content}
                    </pre>
                  </div>
                </div>

                {/* SEO Tips */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                  <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-400" />
                    SEO Improvement Tips
                  </h3>
                  <ul className="space-y-2">
                    {result.seoTips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-zinc-400">
                        <Target className="h-4 w-4 text-violet-400 mt-0.5 flex-shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Image Prompt */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                  <h3 className="font-semibold text-zinc-200 mb-2">Featured Image Prompt</h3>
                  <p className="text-sm text-zinc-400 bg-zinc-800/50 p-3 rounded-lg">
                    {result.imagePrompt}
                  </p>
                  <p className="text-xs text-zinc-500 mt-2">
                    Use this prompt with DALL-E, Midjourney, or Flux to generate a featured image.
                  </p>
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
                <FileText className="h-16 w-16 text-zinc-700 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-zinc-400 mb-2">
                  Your blog post will appear here
                </h3>
                <p className="text-sm text-zinc-500 max-w-md mx-auto">
                  Enter your topic, target audience, and preferences to generate a full
                  SEO-optimized blog post with outline, meta description, and content.
                </p>
              </div>
            )}

            {/* CTA */}
            <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-violet-500/10 p-6">
              <h3 className="font-semibold text-zinc-200 mb-2">
                Need a full content strategy?
              </h3>
              <p className="text-sm text-zinc-400 mb-4">
                Get a personalized 30-day marketing roadmap, track your progress,
                and generate content for Reddit, Twitter, and more.
              </p>
              <a
                href="/onboarding"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-sm font-medium hover:bg-cyan-500/30 transition-all"
              >
                Get Your GTM Plan
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

