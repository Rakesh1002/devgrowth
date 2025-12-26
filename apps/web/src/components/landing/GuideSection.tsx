import { Bot, Target, TrendingUp, Zap, Shield, Cpu } from 'lucide-react'

const authorityBadges = [
  { icon: Cpu, label: 'AI-Powered', description: 'Built on cutting-edge LLMs' },
  { icon: Target, label: 'Battle-Tested', description: 'Proven frameworks from 1000+ launches' },
  { icon: TrendingUp, label: 'Data-Driven', description: 'Real metrics, not guesswork' },
]

export function GuideSection() {
  return (
    <section className="relative py-24 bg-[#0d0d14] overflow-hidden">
      {/* Background accent */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#bd93f9]/10 rounded-full blur-[100px] -translate-y-1/2" />
        <div className="absolute top-1/2 right-0 w-96 h-96 bg-[#8be9fd]/10 rounded-full blur-[100px] -translate-y-1/2" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: Empathy & Story */}
          <div>
            <span className="inline-block px-4 py-1 mb-6 text-sm font-medium text-[#50fa7b] bg-[#50fa7b]/10 rounded-full border border-[#50fa7b]/20">
              Meet Your Guide
            </span>
            
            <h2 className="text-4xl md:text-5xl font-bold text-[#f8f8f2] mb-6 leading-tight">
              We're Developers Too.
              <br />
              <span className="text-[#bd93f9]">We've Been There.</span>
            </h2>

            <div className="space-y-6 text-lg text-[#6272a4]">
              <p>
                We built <span className="text-[#f8f8f2]">3 startups that failed</span> — not because the products were bad, 
                but because we had no idea how to get them in front of the right people.
              </p>
              <p>
                We spent <span className="text-[#f8f8f2]">$50K on marketing courses</span>, hired agencies that didn't understand 
                technical products, and wasted months on tactics that didn't work.
              </p>
              <p>
                So we built the system we wished existed. One that speaks <span className="text-[#8be9fd]">developer</span>, 
                thinks in <span className="text-[#ff79c6]">frameworks</span>, and actually <span className="text-[#50fa7b]">gets results</span>.
              </p>
            </div>

            {/* Quote */}
            <div className="mt-8 p-6 bg-[#282a36]/50 border-l-4 border-[#bd93f9] rounded-r-xl">
              <p className="text-[#f8f8f2] italic">
                "DevGrowth isn't about making you a marketer. It's about giving you a repeatable system 
                so you can focus on what you do best — building."
              </p>
            </div>
          </div>

          {/* Right: Authority & Platform Preview */}
          <div className="space-y-8">
            {/* Authority badges */}
            <div className="space-y-4">
              {authorityBadges.map((badge, index) => {
                const Icon = badge.icon
                return (
                  <div
                    key={index}
                    className="flex items-center gap-4 p-4 bg-[#282a36]/50 border border-[#44475a] rounded-xl backdrop-blur-sm transition-all duration-300 hover:border-[#6272a4]"
                  >
                    <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-[#bd93f9]/10 rounded-lg">
                      <Icon className="w-6 h-6 text-[#bd93f9]" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-[#f8f8f2]">{badge.label}</h4>
                      <p className="text-sm text-[#6272a4]">{badge.description}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Platform preview card */}
            <div className="relative p-1 bg-gradient-to-br from-[#bd93f9] via-[#ff79c6] to-[#8be9fd] rounded-2xl">
              <div className="bg-[#1a1b26] rounded-xl p-6">
                {/* Mock browser bar */}
                <div className="flex items-center gap-2 mb-4 pb-4 border-b border-[#44475a]">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-[#ff5555]" />
                    <div className="w-3 h-3 rounded-full bg-[#ffb86c]" />
                    <div className="w-3 h-3 rounded-full bg-[#50fa7b]" />
                  </div>
                  <div className="flex-1 mx-4">
                    <div className="bg-[#282a36] rounded-lg px-3 py-1.5 text-xs text-[#6272a4] font-mono">
                      devgrowth.app/dashboard
                    </div>
                  </div>
                </div>

                {/* Mock dashboard content */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[#bd93f9] to-[#ff79c6] rounded-lg flex items-center justify-center">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#f8f8f2]">Your GTM Health</p>
                        <p className="text-xs text-[#6272a4]">Updated 2 min ago</p>
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-[#50fa7b]">87%</div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {['Traffic', 'Conversions', 'Revenue'].map((metric, i) => (
                      <div key={i} className="p-3 bg-[#282a36] rounded-lg text-center">
                        <p className="text-xs text-[#6272a4] mb-1">{metric}</p>
                        <p className="text-lg font-bold text-[#8be9fd]">
                          {i === 0 ? '2.4K' : i === 1 ? '12%' : '$4.2K'}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 p-3 bg-[#50fa7b]/10 border border-[#50fa7b]/20 rounded-lg">
                    <Zap className="w-4 h-4 text-[#50fa7b]" />
                    <p className="text-sm text-[#50fa7b]">AI Insight: Your LinkedIn posts are converting 3x better than Twitter</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

