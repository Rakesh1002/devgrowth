import { Clock, Brain, Frown } from 'lucide-react'

const problems = [
  {
    icon: Clock,
    type: 'External',
    title: "No Time to Learn Marketing",
    description: "You're drowning in tutorials, courses, and conflicting advice. Every hour spent on marketing is an hour not spent building.",
    color: '#ff79c6',
  },
  {
    icon: Brain,
    type: 'Internal',
    title: "Imposter Syndrome is Real",
    description: "You feel like a fraud when writing copy or posting on social. Marketing feels unnatural — like wearing someone else's clothes.",
    color: '#bd93f9',
  },
  {
    icon: Frown,
    type: 'Philosophical',
    title: "Great Products Die in Obscurity",
    description: "You've seen amazing tools fail while mediocre ones succeed. It's not fair — but it's the reality without proper GTM.",
    color: '#8be9fd',
  },
]

export function ProblemSection() {
  return (
    <section className="relative py-24 bg-[#1a1b26]">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0d0d14] via-transparent to-[#0d0d14] opacity-50" />
      
      <div className="relative z-10 max-w-6xl mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1 mb-4 text-sm font-medium text-[#ff5555] bg-[#ff5555]/10 rounded-full border border-[#ff5555]/20">
            The Problem
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-[#f8f8f2] mb-4">
            Sound Familiar?
          </h2>
          <p className="text-xl text-[#6272a4] max-w-2xl mx-auto">
            You're a builder, not a marketer. But without marketing, even the best products stay invisible.
          </p>
        </div>

        {/* Problem cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {problems.map((problem, index) => {
            const Icon = problem.icon
            return (
              <div
                key={index}
                className="group relative p-8 bg-[#282a36]/50 border border-[#44475a] rounded-2xl backdrop-blur-sm transition-all duration-300 hover:border-[#6272a4] hover:bg-[#282a36]/80"
              >
                {/* Glow effect on hover */}
                <div 
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300 blur-xl"
                  style={{ backgroundColor: problem.color }}
                />
                
                <div className="relative">
                  {/* Icon */}
                  <div 
                    className="inline-flex items-center justify-center w-14 h-14 mb-6 rounded-xl"
                    style={{ backgroundColor: `${problem.color}20` }}
                  >
                    <Icon className="w-7 h-7" style={{ color: problem.color }} />
                  </div>

                  {/* Type badge */}
                  <span 
                    className="inline-block px-3 py-1 mb-3 text-xs font-medium rounded-full"
                    style={{ 
                      color: problem.color,
                      backgroundColor: `${problem.color}15`,
                    }}
                  >
                    {problem.type}
                  </span>

                  {/* Title */}
                  <h3 className="text-xl font-bold text-[#f8f8f2] mb-3">
                    {problem.title}
                  </h3>

                  {/* Description */}
                  <p className="text-[#6272a4] leading-relaxed">
                    {problem.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Bottom statement */}
        <div className="mt-16 text-center">
          <p className="text-2xl md:text-3xl font-medium text-[#f8f8f2]">
            You don't need to become a marketer.
            <br />
            <span className="text-[#8be9fd]">You need a system that works for you.</span>
          </p>
        </div>
      </div>
    </section>
  )
}

