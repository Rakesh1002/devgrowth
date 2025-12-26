import { motion } from 'framer-motion'
import { CheckCircle, type LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'

interface Step {
  id: number
  title: string
  description: string
  icon: LucideIcon
}

interface StepIndicatorProps {
  steps: Step[]
  currentStep: number
  completedSteps: number[]
}

export function StepIndicator({
  steps,
  currentStep,
  completedSteps,
}: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      {steps.map((step, index) => {
        const isCompleted = completedSteps.includes(step.id)
        const isCurrent = currentStep === step.id
        const isPast = step.id < currentStep
        const Icon = step.icon

        return (
          <div
            key={step.id}
            className={cn(
              'flex items-center',
              index < steps.length - 1 && 'flex-1'
            )}
          >
            {/* Step Circle */}
            <div className="flex items-center gap-2">
              <motion.div
                initial={false}
                animate={{
                  scale: isCurrent ? 1.1 : 1,
                  backgroundColor: isCompleted
                    ? 'rgb(34, 197, 94)'
                    : isCurrent
                    ? 'rgb(139, 92, 246)'
                    : 'rgb(39, 39, 42)',
                }}
                className={cn(
                  'relative flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors',
                  isCompleted && 'border-emerald-500',
                  isCurrent && 'border-violet-500',
                  !isCompleted && !isCurrent && 'border-zinc-700'
                )}
              >
                {isCompleted ? (
                  <CheckCircle className="h-5 w-5 text-white" />
                ) : (
                  <Icon
                    className={cn(
                      'h-5 w-5',
                      isCurrent ? 'text-white' : 'text-zinc-400'
                    )}
                  />
                )}
                {isCurrent && (
                  <motion.div
                    layoutId="activeStep"
                    className="absolute inset-0 rounded-full bg-violet-500/20"
                    initial={false}
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                )}
              </motion.div>

              {/* Step Text - Only show on larger screens */}
              <div className="hidden md:block">
                <p
                  className={cn(
                    'text-sm font-medium',
                    isCurrent ? 'text-zinc-100' : 'text-zinc-400'
                  )}
                >
                  {step.title}
                </p>
                <p className="text-xs text-zinc-500">{step.description}</p>
              </div>
            </div>

            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div className="flex-1 mx-3 hidden sm:block">
                <div className="h-0.5 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: isCompleted || isPast ? '100%' : '0%',
                    }}
                    transition={{ duration: 0.3 }}
                    className="h-full bg-gradient-to-r from-violet-500 to-emerald-500"
                  />
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

