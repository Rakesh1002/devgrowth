import { createFileRoute, Link } from '@tanstack/react-router'
import {
  Type,
  FileText,
  Search,
  Globe,
  Flame,
  MessageSquare,
  Mail,
  BookOpen,
  Target,
  ArrowRight,
  Sparkles,
  Rocket,
  CheckCircle,
} from 'lucide-react'

export const Route = createFileRoute('/tools/')({
  component: ToolsIndexPage,
})

interface Tool {
  slug: string
  name: string
  description: string
  icon: React.ReactNode
  status: 'live' | 'coming-soon'
  category: 'content' | 'seo' | 'social' | 'strategy'
  keywords: string[]
}

const TOOLS: Tool[] = [
  // Live Tools
  {
    slug: 'headline-grader',
    name: 'Headline Grader',
    description: 'Score your landing page headline and get AI-powered rewrites that convert better.',
    icon: <Type className="h-6 w-6" />,
    status: 'live',
    category: 'content',
    keywords: ['headline analyzer', 'copy grader', 'landing page'],
  },
  {
    slug: 'og-checker',
    name: 'OG Tag Checker',
    description: 'Validate your Open Graph meta tags and preview how your links appear on social media.',
    icon: <Globe className="h-6 w-6" />,
    status: 'live',
    category: 'seo',
    keywords: ['open graph', 'meta tags', 'social preview'],
  },
  {
    slug: 'reddit-post',
    name: 'Reddit Post Generator',
    description: 'Generate authentic Reddit posts for r/SideProject, r/IndieHackers, and more.',
    icon: <MessageSquare className="h-6 w-6" />,
    status: 'live',
    category: 'social',
    keywords: ['reddit marketing', 'side project', 'launch post'],
  },
  // Coming Soon Tools
  {
    slug: 'blog-writer',
    name: 'Blog Post Writer',
    description: 'Generate SEO-optimized blog posts with AI. Get full drafts with outlines and meta tags.',
    icon: <FileText className="h-6 w-6" />,
    status: 'live',
    category: 'content',
    keywords: ['blog generator', 'content writer', 'seo blog'],
  },
  {
    slug: 'seo-checker',
    name: 'SEO Audit Tool',
    description: 'Full technical SEO audit for any URL. Get actionable recommendations to improve rankings.',
    icon: <Search className="h-6 w-6" />,
    status: 'live',
    category: 'seo',
    keywords: ['seo checker', 'website audit', 'on-page seo'],
  },
  {
    slug: 'gtm-generator',
    name: 'GTM Plan Generator',
    description: 'Get a personalized 30-day go-to-market plan based on your product and audience.',
    icon: <Target className="h-6 w-6" />,
    status: 'live',
    category: 'strategy',
    keywords: ['go to market', 'launch plan', 'startup strategy'],
  },
  {
    slug: 'landing-roast',
    name: 'Landing Page Roaster 🌶️',
    description: 'Get brutally honest AI feedback on your landing page. Share your roast score!',
    icon: <Flame className="h-6 w-6" />,
    status: 'coming-soon',
    category: 'content',
    keywords: ['landing page review', 'website roast', 'conversion'],
  },
  {
    slug: 'twitter-thread',
    name: 'Twitter Thread Generator',
    description: 'Turn your blog posts or ideas into engaging Twitter threads that go viral.',
    icon: <Sparkles className="h-6 w-6" />,
    status: 'coming-soon',
    category: 'social',
    keywords: ['twitter thread', 'x thread', 'viral content'],
  },
  {
    slug: 'email-subject',
    name: 'Email Subject Line Tester',
    description: 'Score your email subject lines and get variations that boost open rates.',
    icon: <Mail className="h-6 w-6" />,
    status: 'coming-soon',
    category: 'content',
    keywords: ['email marketing', 'subject line', 'open rate'],
  },
  {
    slug: 'readme-generator',
    name: 'README Generator',
    description: 'Generate professional README files for your GitHub projects with badges and sections.',
    icon: <BookOpen className="h-6 w-6" />,
    status: 'coming-soon',
    category: 'content',
    keywords: ['github readme', 'documentation', 'open source'],
  },
]

const CATEGORIES = [
  { id: 'all', label: 'All Tools' },
  { id: 'content', label: 'Content' },
  { id: 'seo', label: 'SEO' },
  { id: 'social', label: 'Social' },
  { id: 'strategy', label: 'Strategy' },
] as const

function ToolsIndexPage() {
  const liveTools = TOOLS.filter(t => t.status === 'live')
  const comingSoonTools = TOOLS.filter(t => t.status === 'coming-soon')

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950">
      {/* Hero Section */}
      <section className="relative py-20 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-violet-500/10 to-fuchsia-500/5" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-transparent to-transparent" />
        
        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500/10 to-violet-500/10 border border-cyan-500/20 text-cyan-400 text-sm mb-6">
            <Rocket className="h-4 w-4" />
            Free Marketing Tools for Founders
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              Free Tools
            </span>{' '}
            to Launch Your Product
          </h1>
          
          <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-8">
            AI-powered marketing tools built for indie hackers and solopreneurs.
            No signup required. Generate content, audit your SEO, and plan your launch.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-zinc-500">
            <span className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              100% Free
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              No Signup Required
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              AI-Powered
            </span>
          </div>
        </div>
      </section>

      {/* Tools Grid */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        {/* Live Tools */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-white mb-2">Available Now</h2>
          <p className="text-zinc-500 mb-8">Start using these tools right away — no account needed.</p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveTools.map((tool) => (
              <Link
                key={tool.slug}
                to={`/tools/${tool.slug}`}
                className="group relative p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-cyan-500/50 transition-all hover:shadow-lg hover:shadow-cyan-500/5"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-cyan-400 group-hover:scale-110 transition-transform">
                    {tool.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-zinc-100 group-hover:text-white transition-colors">
                      {tool.name}
                    </h3>
                    <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      Live
                    </span>
                  </div>
                </div>
                
                <p className="text-sm text-zinc-400 mb-4">
                  {tool.description}
                </p>
                
                <div className="flex items-center text-sm text-cyan-400 group-hover:text-cyan-300 transition-colors">
                  Try it free
                  <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Coming Soon Tools */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Coming Soon</h2>
          <p className="text-zinc-500 mb-8">More tools in development. Sign up to get notified when they launch.</p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {comingSoonTools.map((tool) => (
              <div
                key={tool.slug}
                className="relative p-6 rounded-2xl bg-zinc-900/30 border border-zinc-800/50"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-800/20 to-transparent rounded-2xl" />
                <div className="relative">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="p-3 rounded-xl bg-zinc-800/50 text-zinc-500">
                      {tool.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-zinc-400">
                        {tool.name}
                      </h3>
                      <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded-full">
                        Coming Soon
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-zinc-500">
                    {tool.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 via-fuchsia-500/5 to-cyan-500/10 p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            Ready to launch your product?
          </h2>
          <p className="text-zinc-400 mb-8 max-w-xl mx-auto">
            Get a personalized 30-day go-to-market roadmap, AI content generation,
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
            <a
              href="https://github.com/devgrowth/mcp-server"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 font-medium hover:bg-zinc-700 transition-all"
            >
              View MCP Server
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* SEO Content */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="prose prose-invert prose-zinc max-w-none">
          <h2 className="text-xl font-bold text-zinc-200 mb-4">
            Free Marketing Tools for Technical Founders
          </h2>
          <p className="text-zinc-400 text-sm leading-relaxed">
            DevGrowth provides free, AI-powered marketing tools designed specifically for developers,
            indie hackers, and technical founders launching their products. Our tools help you analyze
            headlines, audit SEO, generate content for Reddit and Twitter, and create go-to-market plans.
            No marketing experience required — just enter your product details and let AI do the heavy lifting.
          </p>
        </div>
      </section>
    </div>
  )
}

