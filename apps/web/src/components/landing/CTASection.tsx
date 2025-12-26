import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Zap, Shield, Clock, Check } from 'lucide-react'

const benefits = [
  { icon: Shield, text: 'No credit card required' },
  { icon: Clock, text: 'Get your GTM in 5 minutes' },
  { icon: Check, text: 'Free tools included forever' },
]

export function CTASection() {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return

    setIsSubmitting(true)
    
    try {
      // Submit to leads API
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email, 
          source: 'landing_page_cta',
          toolType: 'signup_intent',
        }),
      })
      setIsSubmitted(true)
    } catch (error) {
      console.error('Failed to submit email:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="relative py-24 bg-[#1a1b26] overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d0d14] via-transparent to-[#0d0d14] opacity-50" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px]">
          <div className="absolute inset-0 bg-[#bd93f9]/10 rounded-full blur-[150px] animate-pulse" />
          <div className="absolute inset-20 bg-[#ff79c6]/10 rounded-full blur-[100px] animate-pulse delay-500" />
          <div className="absolute inset-40 bg-[#8be9fd]/10 rounded-full blur-[80px] animate-pulse delay-1000" />
        </div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        {/* Stakes reminder */}
        <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-full bg-[#ff5555]/10 border border-[#ff5555]/20">
          <span className="text-sm text-[#ff5555]">
            Every day without a GTM strategy is a day your competitors gain ground
          </span>
        </div>

        {/* Main headline */}
        <h2 className="text-4xl md:text-6xl font-bold text-[#f8f8f2] mb-6 leading-tight">
          Ready to Stop Guessing?
          <br />
          <span className="bg-gradient-to-r from-[#bd93f9] via-[#ff79c6] to-[#8be9fd] bg-clip-text text-transparent">
            Start Growing.
          </span>
        </h2>

        <p className="text-xl text-[#6272a4] mb-10 max-w-2xl mx-auto">
          Join hundreds of technical founders who've replaced marketing overwhelm with a 
          clear, actionable system. Your first GTM Canvas is ready in 5 minutes.
        </p>

        {/* Primary CTA */}
        <div className="flex flex-col items-center gap-6 mb-12">
          <Link
            to="/onboarding"
            className="group inline-flex items-center gap-3 px-10 py-5 text-xl font-bold text-[#0d0d14] bg-gradient-to-r from-[#8be9fd] to-[#50fa7b] rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-[0_0_60px_rgba(139,233,253,0.5)]"
          >
            <Zap className="w-6 h-6" />
            Start Your GTM Plan — It's Free
            <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1" />
          </Link>

          {/* Benefits */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-[#6272a4]">
            {benefits.map((benefit, i) => {
              const Icon = benefit.icon
              return (
                <div key={i} className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-[#50fa7b]" />
                  <span>{benefit.text}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-12">
          <div className="flex-1 h-px bg-[#44475a]" />
          <span className="text-[#6272a4] text-sm">or get updates</span>
          <div className="flex-1 h-px bg-[#44475a]" />
        </div>

        {/* Email capture */}
        {!isSubmitted ? (
          <form onSubmit={handleSubmit} className="max-w-md mx-auto">
            <div className="flex gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@startup.com"
                className="flex-1 px-5 py-4 bg-[#282a36] border border-[#44475a] rounded-xl text-[#f8f8f2] placeholder-[#6272a4] focus:outline-none focus:border-[#bd93f9] transition-colors"
                required
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-4 bg-[#bd93f9] text-[#0d0d14] font-semibold rounded-xl transition-all duration-300 hover:bg-[#ff79c6] disabled:opacity-50"
              >
                {isSubmitting ? 'Joining...' : 'Join Waitlist'}
              </button>
            </div>
            <p className="mt-3 text-xs text-[#6272a4]">
              Get early access to new features and marketing tips. No spam, unsubscribe anytime.
            </p>
          </form>
        ) : (
          <div className="max-w-md mx-auto p-6 bg-[#50fa7b]/10 border border-[#50fa7b]/30 rounded-xl">
            <div className="flex items-center justify-center gap-2 text-[#50fa7b]">
              <Check className="w-5 h-5" />
              <span className="font-medium">You're on the list!</span>
            </div>
            <p className="mt-2 text-sm text-[#6272a4]">
              Check your inbox for a welcome email with some quick wins you can use today.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

