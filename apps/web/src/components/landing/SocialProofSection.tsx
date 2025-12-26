import { Star, Quote, TrendingUp, Users, Zap, Award } from 'lucide-react'

const testimonials = [
  {
    quote: "DevGrowth gave me the confidence to actually ship marketing. The GTM Canvas alone saved me weeks of research.",
    author: "Alex Chen",
    role: "Founder, CodeMetrics",
    avatar: "AC",
    result: "0 → $2K MRR in 60 days",
    color: '#bd93f9',
  },
  {
    quote: "As a developer, marketing felt like a foreign language. DevGrowth translated it into something I could actually execute.",
    author: "Sarah Miller",
    role: "Solo Founder, DevTools.io",
    avatar: "SM",
    result: "First 100 users in 2 weeks",
    color: '#ff79c6',
  },
  {
    quote: "The 30-day roadmap is genius. Instead of wondering what to do, I just check my daily task and do it. Simple.",
    author: "Marcus Johnson",
    role: "Indie Hacker",
    avatar: "MJ",
    result: "Launched on Product Hunt #3",
    color: '#8be9fd',
  },
]

const stats = [
  { value: '10,000+', label: 'Headlines Graded', icon: Zap, color: '#8be9fd' },
  { value: '1,500+', label: 'GTM Plans Created', icon: TrendingUp, color: '#50fa7b' },
  { value: '500+', label: 'Active Founders', icon: Users, color: '#ff79c6' },
  { value: '87%', label: 'Complete Their Roadmap', icon: Award, color: '#bd93f9' },
]

const logos = [
  { name: 'Indie Hackers', opacity: 0.7 },
  { name: 'Product Hunt', opacity: 0.7 },
  { name: 'Hacker News', opacity: 0.7 },
  { name: 'Twitter/X', opacity: 0.7 },
  { name: 'Dev.to', opacity: 0.7 },
]

export function SocialProofSection() {
  return (
    <section className="relative py-24 bg-[#0d0d14] overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#bd93f9]/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#ff79c6]/5 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        {/* Stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {stats.map((stat, i) => {
            const Icon = stat.icon
            return (
              <div 
                key={i}
                className="text-center p-6 bg-[#282a36]/30 border border-[#44475a] rounded-xl backdrop-blur-sm"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 mb-4 rounded-xl" style={{ backgroundColor: `${stat.color}15` }}>
                  <Icon className="w-6 h-6" style={{ color: stat.color }} />
                </div>
                <p className="text-3xl md:text-4xl font-bold text-[#f8f8f2] mb-1">{stat.value}</p>
                <p className="text-sm text-[#6272a4]">{stat.label}</p>
              </div>
            )
          })}
        </div>

        {/* Section header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1 mb-4 text-sm font-medium text-[#50fa7b] bg-[#50fa7b]/10 rounded-full border border-[#50fa7b]/20">
            Trusted by Builders
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-[#f8f8f2] mb-4">
            Join Hundreds of Technical Founders
          </h2>
          <p className="text-xl text-[#6272a4] max-w-2xl mx-auto">
            Real results from real builders who stopped guessing and started growing.
          </p>
        </div>

        {/* Testimonials */}
        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {testimonials.map((testimonial, i) => (
            <div
              key={i}
              className="relative group"
            >
              {/* Glow effect */}
              <div 
                className="absolute -inset-1 rounded-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-300 blur-xl"
                style={{ backgroundColor: testimonial.color }}
              />
              
              <div className="relative h-full p-6 bg-[#282a36]/50 border border-[#44475a] rounded-2xl backdrop-blur-sm transition-all duration-300 hover:border-[#6272a4]">
                {/* Quote icon */}
                <div className="mb-4">
                  <Quote className="w-8 h-8 text-[#44475a]" />
                </div>

                {/* Quote text */}
                <p className="text-[#f8f8f2] mb-6 leading-relaxed">
                  "{testimonial.quote}"
                </p>

                {/* Result badge */}
                <div 
                  className="inline-flex items-center gap-2 px-3 py-1.5 mb-6 rounded-full text-sm font-medium"
                  style={{ 
                    backgroundColor: `${testimonial.color}15`,
                    color: testimonial.color,
                  }}
                >
                  <TrendingUp className="w-4 h-4" />
                  {testimonial.result}
                </div>

                {/* Author */}
                <div className="flex items-center gap-3 pt-4 border-t border-[#44475a]">
                  <div 
                    className="w-10 h-10 flex items-center justify-center rounded-full font-bold text-sm"
                    style={{ 
                      backgroundColor: `${testimonial.color}20`,
                      color: testimonial.color,
                    }}
                  >
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="font-medium text-[#f8f8f2]">{testimonial.author}</p>
                    <p className="text-sm text-[#6272a4]">{testimonial.role}</p>
                  </div>
                </div>

                {/* Stars */}
                <div className="absolute top-6 right-6 flex gap-0.5">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-[#ffb86c] text-[#ffb86c]" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Featured in / Logos */}
        <div className="text-center">
          <p className="text-sm text-[#6272a4] mb-6 uppercase tracking-widest">
            Featured In
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
            {logos.map((logo, i) => (
              <div 
                key={i}
                className="text-lg md:text-xl font-bold text-[#6272a4] transition-colors duration-300 hover:text-[#f8f8f2]"
                style={{ opacity: logo.opacity }}
              >
                {logo.name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

