import { useState } from 'react'
import { 
  LayoutGrid, 
  CalendarDays, 
  Wrench, 
  Plug, 
  Activity,
  Sparkles,
  FileText,
  Target,
  Megaphone,
  LineChart
} from 'lucide-react'

const features = [
  {
    id: 'canvas',
    icon: LayoutGrid,
    title: 'GTM Canvas Generator',
    tagline: 'Your Strategy on a Single Page',
    description: 'Answer a few questions and get a complete Go-To-Market canvas. Define your ICP, value proposition, channels, and positioning — all powered by AI.',
    highlights: [
      'Rule of One framework',
      'ICP & persona generation',
      'Competitive positioning',
      'Channel recommendations',
    ],
    mockup: {
      title: 'GTM Canvas',
      items: [
        { label: 'Target Beachhead', value: 'Solo SaaS founders launching B2B tools', color: '#bd93f9' },
        { label: 'Value Proposition', value: 'Ship marketing in days, not months', color: '#ff79c6' },
        { label: 'One Channel', value: 'Twitter/X (Indie Hacker community)', color: '#8be9fd' },
        { label: 'Key Metric', value: 'Signups from organic social', color: '#50fa7b' },
      ],
    },
  },
  {
    id: 'roadmap',
    icon: CalendarDays,
    title: '30-Day Launch Roadmap',
    tagline: 'Daily Tasks, Zero Overwhelm',
    description: 'Get a personalized 30-day plan with specific daily tasks. Each task includes templates, examples, and AI writing assistance.',
    highlights: [
      'Daily actionable tasks',
      'Content templates included',
      'AI writing assistant',
      'Progress gamification',
    ],
    mockup: {
      title: 'Today\'s Tasks',
      items: [
        { label: 'Day 12', value: 'Write your "Why I built this" story', color: '#bd93f9', status: 'complete' },
        { label: 'Day 13', value: 'Post launch announcement on Twitter', color: '#ff79c6', status: 'current' },
        { label: 'Day 14', value: 'Submit to Product Hunt', color: '#8be9fd', status: 'upcoming' },
        { label: 'Day 15', value: 'Follow up with beta users', color: '#50fa7b', status: 'upcoming' },
      ],
    },
  },
  {
    id: 'tools',
    icon: Wrench,
    title: 'Free Marketing Tools',
    tagline: 'AI-Powered, No Signup Required',
    description: 'A suite of free tools for headlines, SEO, social posts, and more. Use them standalone or integrate with your GTM workflow.',
    highlights: [
      'Headline Grader',
      'SEO Audit Tool',
      'Blog Post Writer',
      'Reddit Post Generator',
    ],
    mockup: {
      title: 'Headline Grader',
      items: [
        { label: 'Your Headline', value: '"How I Grew to $10K MRR in 90 Days"', color: '#f8f8f2' },
        { label: 'Score', value: '87/100', color: '#50fa7b' },
        { label: 'Emotion', value: 'Curiosity + Aspiration', color: '#ff79c6' },
        { label: 'Suggestion', value: 'Add specificity: mention the product type', color: '#ffb86c' },
      ],
    },
  },
  {
    id: 'integrations',
    icon: Plug,
    title: 'Integration Hub',
    tagline: 'All Your Metrics in One Place',
    description: 'Connect Google Analytics, Stripe, PostHog, and more. See traffic, revenue, and engagement unified in a single dashboard.',
    highlights: [
      'Google Analytics 4',
      'Stripe revenue tracking',
      'PostHog engagement',
      'Email platform sync',
    ],
    mockup: {
      title: 'Connected Services',
      items: [
        { label: 'Google Analytics', value: 'Synced 5 min ago', color: '#50fa7b', icon: '📊' },
        { label: 'Stripe', value: '$4,280 MRR', color: '#8be9fd', icon: '💳' },
        { label: 'PostHog', value: '234 active users', color: '#ff79c6', icon: '🦔' },
        { label: 'ConvertKit', value: '1,420 subscribers', color: '#bd93f9', icon: '✉️' },
      ],
    },
  },
  {
    id: 'health',
    icon: Activity,
    title: 'GTM Health Score',
    tagline: 'Know Where You Stand',
    description: 'Get a real-time health score for your go-to-market. See what\'s working, what needs attention, and get AI recommendations.',
    highlights: [
      'Real-time scoring',
      'Actionable insights',
      'AI recommendations',
      'Trend tracking',
    ],
    mockup: {
      title: 'GTM Health',
      items: [
        { label: 'Overall Score', value: '76/100', color: '#50fa7b' },
        { label: 'Traffic', value: '↑ 24% this week', color: '#8be9fd' },
        { label: 'Conversion', value: '↓ Needs attention', color: '#ff5555' },
        { label: 'AI Tip', value: 'Add social proof to landing page', color: '#ffb86c' },
      ],
    },
  },
]

export function FeaturesSection() {
  const [activeFeature, setActiveFeature] = useState(features[0])

  return (
    <section className="relative py-24 bg-[#0d0d14] overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#bd93f9]/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#8be9fd]/5 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1 mb-4 text-sm font-medium text-[#bd93f9] bg-[#bd93f9]/10 rounded-full border border-[#bd93f9]/20">
            Features
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-[#f8f8f2] mb-4">
            Everything You Need to Launch
          </h2>
          <p className="text-xl text-[#6272a4] max-w-2xl mx-auto">
            A complete marketing toolkit designed for developers who'd rather be coding.
          </p>
        </div>

        {/* Feature tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {features.map((feature) => {
            const Icon = feature.icon
            const isActive = activeFeature.id === feature.id
            return (
              <button
                key={feature.id}
                onClick={() => setActiveFeature(feature)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  isActive
                    ? 'bg-[#bd93f9] text-[#0d0d14]'
                    : 'bg-[#282a36]/50 text-[#6272a4] hover:text-[#f8f8f2] hover:bg-[#282a36]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{feature.title.split(' ')[0]}</span>
              </button>
            )
          })}
        </div>

        {/* Feature content */}
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Description */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 flex items-center justify-center bg-[#bd93f9]/20 rounded-xl">
                <activeFeature.icon className="w-6 h-6 text-[#bd93f9]" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#f8f8f2]">{activeFeature.title}</h3>
                <p className="text-[#ff79c6]">{activeFeature.tagline}</p>
              </div>
            </div>

            <p className="text-lg text-[#6272a4] mb-8 leading-relaxed">
              {activeFeature.description}
            </p>

            <ul className="space-y-3">
              {activeFeature.highlights.map((highlight, i) => (
                <li key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 flex items-center justify-center bg-[#50fa7b]/10 rounded-full">
                    <Sparkles className="w-3 h-3 text-[#50fa7b]" />
                  </div>
                  <span className="text-[#f8f8f2]">{highlight}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Mockup */}
          <div className="relative">
            {/* Gradient border */}
            <div className="absolute -inset-1 bg-gradient-to-br from-[#bd93f9] via-[#ff79c6] to-[#8be9fd] rounded-2xl opacity-50 blur-sm" />
            
            <div className="relative bg-[#1a1b26] rounded-2xl p-6 border border-[#44475a]">
              {/* Mockup header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#44475a]">
                <h4 className="font-semibold text-[#f8f8f2]">{activeFeature.mockup.title}</h4>
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#ff5555]" />
                  <div className="w-3 h-3 rounded-full bg-[#ffb86c]" />
                  <div className="w-3 h-3 rounded-full bg-[#50fa7b]" />
                </div>
              </div>

              {/* Mockup content */}
              <div className="space-y-4">
                {activeFeature.mockup.items.map((item, i) => (
                  <div 
                    key={i} 
                    className="p-4 bg-[#282a36]/50 rounded-lg border border-[#44475a] transition-all duration-300 hover:border-[#6272a4]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#6272a4]">{item.label}</span>
                      {'icon' in item && <span className="text-xl">{item.icon}</span>}
                      {'status' in item && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          item.status === 'complete' 
                            ? 'bg-[#50fa7b]/20 text-[#50fa7b]' 
                            : item.status === 'current'
                            ? 'bg-[#ff79c6]/20 text-[#ff79c6]'
                            : 'bg-[#6272a4]/20 text-[#6272a4]'
                        }`}>
                          {item.status}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-medium" style={{ color: item.color }}>
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

