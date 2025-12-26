import { X, Check, ArrowRight, Frown, Smile } from 'lucide-react'

const beforeItems = [
  { text: 'Scattered across 10 tabs and tools', icon: X },
  { text: 'Guessing what to do next', icon: X },
  { text: 'Imposter syndrome every time you post', icon: X },
  { text: 'No idea if marketing is working', icon: X },
  { text: '0 users, 0 revenue, 0 confidence', icon: X },
]

const afterItems = [
  { text: 'One unified dashboard, one system', icon: Check },
  { text: 'Clear daily tasks with templates', icon: Check },
  { text: 'AI writes, you approve and ship', icon: Check },
  { text: 'Real metrics and actionable insights', icon: Check },
  { text: 'Growing traffic, signups, and MRR', icon: Check },
]

export function TransformationSection() {
  return (
    <section className="relative py-24 bg-[#1a1b26]">
      {/* Background gradient */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-[#ff5555]/5 via-transparent to-[#50fa7b]/5" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1 mb-4 text-sm font-medium text-[#ffb86c] bg-[#ffb86c]/10 rounded-full border border-[#ffb86c]/20">
            The Transformation
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-[#f8f8f2] mb-4">
            From Overwhelmed to Organized
          </h2>
          <p className="text-xl text-[#6272a4] max-w-2xl mx-auto">
            See how DevGrowth transforms your marketing workflow from chaos to clarity.
          </p>
        </div>

        {/* Before/After comparison */}
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Before */}
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-br from-[#ff5555]/20 to-[#ff5555]/5 rounded-2xl blur-sm" />
            <div className="relative bg-[#282a36]/80 border border-[#ff5555]/30 rounded-2xl p-8 h-full">
              {/* Header */}
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 flex items-center justify-center bg-[#ff5555]/20 rounded-full">
                  <Frown className="w-6 h-6 text-[#ff5555]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#ff5555]">Before DevGrowth</h3>
                  <p className="text-sm text-[#6272a4]">The reality of DIY marketing</p>
                </div>
              </div>

              {/* Items */}
              <ul className="space-y-4">
                {beforeItems.map((item, i) => {
                  const Icon = item.icon
                  return (
                    <li key={i} className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-[#ff5555]/10 rounded-full mt-0.5">
                        <Icon className="w-4 h-4 text-[#ff5555]" />
                      </div>
                      <span className="text-[#6272a4]">{item.text}</span>
                    </li>
                  )
                })}
              </ul>

              {/* Visual representation */}
              <div className="mt-8 p-4 bg-[#1a1b26]/50 rounded-xl border border-[#44475a]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-[#6272a4]">Your typical day</span>
                  <span className="text-xs text-[#ff5555]">Stress level: High</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {['📊', '📝', '🐦', '📧', '💰'].map((emoji, i) => (
                    <div 
                      key={i}
                      className="aspect-square flex items-center justify-center bg-[#282a36] rounded-lg text-xl opacity-50 animate-pulse"
                      style={{ animationDelay: `${i * 0.2}s` }}
                    >
                      {emoji}
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-center text-[#6272a4]">
                  Jumping between tools with no clear direction
                </p>
              </div>
            </div>
          </div>

          {/* Arrow (mobile) */}
          <div className="flex md:hidden justify-center">
            <div className="w-12 h-12 flex items-center justify-center bg-[#282a36] rounded-full border border-[#44475a]">
              <ArrowRight className="w-5 h-5 text-[#8be9fd] rotate-90" />
            </div>
          </div>

          {/* After */}
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-br from-[#50fa7b]/20 to-[#50fa7b]/5 rounded-2xl blur-sm" />
            <div className="relative bg-[#282a36]/80 border border-[#50fa7b]/30 rounded-2xl p-8 h-full">
              {/* Header */}
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 flex items-center justify-center bg-[#50fa7b]/20 rounded-full">
                  <Smile className="w-6 h-6 text-[#50fa7b]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#50fa7b]">After DevGrowth</h3>
                  <p className="text-sm text-[#6272a4]">Marketing on autopilot</p>
                </div>
              </div>

              {/* Items */}
              <ul className="space-y-4">
                {afterItems.map((item, i) => {
                  const Icon = item.icon
                  return (
                    <li key={i} className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-[#50fa7b]/10 rounded-full mt-0.5">
                        <Icon className="w-4 h-4 text-[#50fa7b]" />
                      </div>
                      <span className="text-[#f8f8f2]">{item.text}</span>
                    </li>
                  )
                })}
              </ul>

              {/* Visual representation */}
              <div className="mt-8 p-4 bg-[#1a1b26]/50 rounded-xl border border-[#50fa7b]/20">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-[#6272a4]">Your day with DevGrowth</span>
                  <span className="text-xs text-[#50fa7b]">Focus level: High</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-2 bg-[#282a36] rounded-lg">
                    <div className="w-8 h-8 flex items-center justify-center bg-[#50fa7b]/10 rounded-lg">
                      <Check className="w-4 h-4 text-[#50fa7b]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-[#f8f8f2]">Today's task: Write launch tweet</p>
                      <p className="text-xs text-[#6272a4]">Template ready • AI assist available</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 bg-[#282a36] rounded-lg">
                      <p className="text-lg font-bold text-[#8be9fd]">87%</p>
                      <p className="text-xs text-[#6272a4]">Health</p>
                    </div>
                    <div className="p-2 bg-[#282a36] rounded-lg">
                      <p className="text-lg font-bold text-[#ff79c6]">12</p>
                      <p className="text-xs text-[#6272a4]">Day streak</p>
                    </div>
                    <div className="p-2 bg-[#282a36] rounded-lg">
                      <p className="text-lg font-bold text-[#50fa7b]">↑ 24%</p>
                      <p className="text-xs text-[#6272a4]">Traffic</p>
                    </div>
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

