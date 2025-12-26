import { motion } from 'framer-motion'
import { Rocket, Target, Users, Route, CheckCircle } from 'lucide-react'

export function WelcomeStep() {
  const features = [
    {
      icon: Target,
      title: 'Smart Product Analysis',
      description: 'AI analyzes your website to understand your product and market.',
    },
    {
      icon: Users,
      title: 'ICP Generation',
      description: 'Define your ideal customer persona with AI assistance.',
    },
    {
      icon: Route,
      title: 'Channel Selection',
      description: 'Discover your best acquisition channel through our smart quiz.',
    },
    {
      icon: Rocket,
      title: 'Custom Roadmap',
      description: 'Get a personalized 30-day launch plan tailored to your product.',
    },
  ]

  return (
    <div className="text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 mb-6">
          <span className="text-violet-400 text-sm font-medium">
            GTM Setup Wizard
          </span>
        </div>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-4xl md:text-5xl font-bold text-zinc-100 mb-4"
      >
        Build Your{' '}
        <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
          Launch Strategy
        </span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-xl text-zinc-400 mb-12 max-w-2xl mx-auto"
      >
        In the next few minutes, we'll help you create a complete Go-To-Market
        strategy tailored to your product and skills.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid md:grid-cols-2 gap-4 max-w-3xl mx-auto"
      >
        {features.map((feature, index) => {
          const Icon = feature.icon
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="flex items-start gap-4 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 text-left"
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center">
                <Icon className="h-5 w-5 text-violet-400" />
              </div>
              <div>
                <h3 className="font-semibold text-zinc-100 mb-1">
                  {feature.title}
                </h3>
                <p className="text-sm text-zinc-400">{feature.description}</p>
              </div>
            </motion.div>
          )
        })}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="mt-12 flex items-center justify-center gap-8 text-sm text-zinc-500"
      >
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-emerald-500" />
          <span>~5 minutes</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-emerald-500" />
          <span>No credit card</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-emerald-500" />
          <span>100% personalized</span>
        </div>
      </motion.div>
    </div>
  )
}

