import { Link } from '@tanstack/react-router'
import { ArrowRight, Sparkles, Zap } from 'lucide-react'

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-[#0d0d14]">
        {/* Gradient mesh */}
        <div className="absolute inset-0 opacity-40">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#bd93f9] rounded-full blur-[150px] animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#ff79c6] rounded-full blur-[150px] animate-pulse delay-1000" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#8be9fd] rounded-full blur-[150px] animate-pulse delay-500" />
        </div>
        
        {/* Grid pattern overlay */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(#6272a4 1px, transparent 1px), linear-gradient(90deg, #6272a4 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
        
        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-[#8be9fd] rounded-full animate-float opacity-60"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${5 + Math.random() * 10}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-full bg-[#282a36]/80 border border-[#44475a] backdrop-blur-sm">
          <Sparkles className="w-4 h-4 text-[#ffb86c]" />
          <span className="text-sm text-[#f8f8f2]">AI-Powered Marketing for Technical Founders</span>
        </div>

        {/* Main headline */}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-[1.1] tracking-tight">
          <span className="text-[#f8f8f2]">You Built the Product.</span>
          <br />
          <span className="bg-gradient-to-r from-[#bd93f9] via-[#ff79c6] to-[#8be9fd] bg-clip-text text-transparent">
            Now Let AI Build Your GTM.
          </span>
        </h1>

        {/* Subheadline */}
        <p className="text-xl md:text-2xl text-[#6272a4] max-w-3xl mx-auto mb-10 leading-relaxed">
          The <span className="text-[#f8f8f2] font-medium">Marketing OS for Solopreneurs</span>. 
          Get a complete go-to-market strategy, 30-day launch roadmap, and AI-powered tools — 
          all in one place.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          {/* Primary CTA */}
          <Link
            to="/onboarding"
            className="group relative inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-[#0d0d14] bg-gradient-to-r from-[#8be9fd] to-[#50fa7b] rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(139,233,253,0.4)]"
          >
            <Zap className="w-5 h-5" />
            Start Your GTM Plan (Free)
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </Link>

          {/* Secondary CTA */}
          <Link
            to="/tools"
            className="inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-[#f8f8f2] bg-[#282a36]/80 border border-[#44475a] rounded-xl backdrop-blur-sm transition-all duration-300 hover:border-[#bd93f9] hover:bg-[#44475a]/50"
          >
            Try Free Tools
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        {/* Social proof ticker */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-[#6272a4]">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-[#bd93f9] to-[#ff79c6] border-2 border-[#0d0d14] flex items-center justify-center text-xs font-bold text-white"
                >
                  {String.fromCharCode(65 + i)}
                </div>
              ))}
            </div>
            <span className="text-sm">
              <span className="text-[#50fa7b] font-semibold">500+</span> technical founders
            </span>
          </div>
          
          <div className="hidden sm:block w-px h-6 bg-[#44475a]" />
          
          <div className="flex items-center gap-4 text-sm">
            <span>
              <span className="text-[#8be9fd] font-semibold">10K+</span> headlines graded
            </span>
            <span className="text-[#44475a]">•</span>
            <span>
              <span className="text-[#ff79c6] font-semibold">1K+</span> GTM plans created
            </span>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[#6272a4] animate-bounce">
        <span className="text-xs uppercase tracking-widest">Scroll</span>
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>
  )
}

