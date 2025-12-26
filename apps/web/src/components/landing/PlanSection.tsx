import { MessageSquare, Map, BarChart3, ArrowRight, Check } from 'lucide-react'
import { Link } from '@tanstack/react-router'

const steps = [
  {
    number: '01',
    icon: MessageSquare,
    title: 'Answer 5 Questions',
    subtitle: 'AI Builds Your GTM Canvas',
    description: 'Tell us about your product, audience, and goals. Our AI analyzes your inputs and generates a complete Go-To-Market strategy using proven frameworks.',
    features: ['ICP Definition', 'Value Proposition', 'Channel Strategy', 'Competitive Positioning'],
    color: '#bd93f9',
    time: '5 minutes',
  },
  {
    number: '02',
    icon: Map,
    title: 'Follow Your Roadmap',
    subtitle: 'Daily Tasks, No Guesswork',
    description: 'Get a personalized 30-day launch roadmap with specific, actionable tasks. Each task includes templates, examples, and AI assistance.',
    features: ['Daily Focus Tasks', 'Content Templates', 'Launch Checklist', 'Progress Tracking'],
    color: '#ff79c6',
    time: '30 days',
  },
  {
    number: '03',
    icon: BarChart3,
    title: 'Track & Iterate',
    subtitle: 'Real Metrics, AI Insights',
    description: 'Connect your tools and see all your metrics in one place. AI identifies what\'s working and recommends optimizations.',
    features: ['Unified Dashboard', 'Health Score', 'AI Recommendations', 'Growth Tracking'],
    color: '#8be9fd',
    time: 'Ongoing',
  },
]

export function PlanSection() {
  return (
    <section className="relative py-24 bg-[#1a1b26]">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #6272a4 1px, transparent 0)`,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1 mb-4 text-sm font-medium text-[#8be9fd] bg-[#8be9fd]/10 rounded-full border border-[#8be9fd]/20">
            The Plan
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-[#f8f8f2] mb-4">
            Three Steps to Launch
          </h2>
          <p className="text-xl text-[#6272a4] max-w-2xl mx-auto">
            A simple, repeatable process that takes you from "I need to market this" to "we're growing."
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-8 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <div
                key={index}
                className="relative group"
              >
                {/* Connector line (desktop) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-16 left-full w-full h-0.5 bg-gradient-to-r from-[#44475a] to-transparent z-0">
                    <ArrowRight className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-[#44475a]" />
                  </div>
                )}

                {/* Card */}
                <div className="relative h-full p-8 bg-[#282a36]/50 border border-[#44475a] rounded-2xl backdrop-blur-sm transition-all duration-300 hover:border-[#6272a4] hover:bg-[#282a36]/80 group-hover:shadow-xl">
                  {/* Glow effect */}
                  <div 
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity duration-300 blur-xl"
                    style={{ backgroundColor: step.color }}
                  />

                  <div className="relative">
                    {/* Step number and icon */}
                    <div className="flex items-center justify-between mb-6">
                      <div 
                        className="flex items-center justify-center w-14 h-14 rounded-xl transition-transform duration-300 group-hover:scale-110"
                        style={{ backgroundColor: `${step.color}20` }}
                      >
                        <Icon className="w-7 h-7" style={{ color: step.color }} />
                      </div>
                      <span 
                        className="text-4xl font-bold opacity-20"
                        style={{ color: step.color }}
                      >
                        {step.number}
                      </span>
                    </div>

                    {/* Time badge */}
                    <span className="inline-block px-3 py-1 mb-3 text-xs font-medium text-[#ffb86c] bg-[#ffb86c]/10 rounded-full">
                      {step.time}
                    </span>

                    {/* Title */}
                    <h3 className="text-2xl font-bold text-[#f8f8f2] mb-2">
                      {step.title}
                    </h3>
                    <p className="text-lg mb-4" style={{ color: step.color }}>
                      {step.subtitle}
                    </p>

                    {/* Description */}
                    <p className="text-[#6272a4] mb-6 leading-relaxed">
                      {step.description}
                    </p>

                    {/* Features list */}
                    <ul className="space-y-2">
                      {step.features.map((feature, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-[#f8f8f2]">
                          <Check className="w-4 h-4 text-[#50fa7b]" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <Link
            to="/onboarding"
            className="inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-[#0d0d14] bg-gradient-to-r from-[#8be9fd] to-[#50fa7b] rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(139,233,253,0.4)]"
          >
            Start Step 1 — It's Free
            <ArrowRight className="w-5 h-5" />
          </Link>
          <p className="mt-4 text-sm text-[#6272a4]">
            No credit card required. Get your GTM Canvas in 5 minutes.
          </p>
        </div>
      </div>
    </section>
  )
}

