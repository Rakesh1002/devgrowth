import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Route,
  CheckCircle,
  ChevronRight,
  Sparkles,
  MessageSquare,
  Search,
  Mail,
  Users,
  Share2,
  Megaphone,
  Loader2,
} from 'lucide-react'
import { Button } from '../../ui/button'
import type { OnboardingProgress, ChannelQuizAnswers, ProductType } from '@devgrowth/shared/schemas'
import { cn } from '../../../lib/utils'

interface ChannelQuizStepProps {
  projectId: string | null
  progress: OnboardingProgress
  onUpdateProgress: (updates: Partial<OnboardingProgress>) => Promise<void>
  onCompleteStep: (step: number) => Promise<void>
  existingAnswers: ChannelQuizAnswers | null
}

const QUESTIONS = [
  {
    id: 'productType',
    title: 'What type of product are you building?',
    options: [
      { value: 'b2b_saas', label: 'B2B SaaS', description: 'Software for businesses' },
      { value: 'b2c_app', label: 'B2C App', description: 'Consumer-facing app' },
      { value: 'devtool', label: 'Developer Tool', description: 'Tools for developers' },
      { value: 'mobile', label: 'Mobile App', description: 'iOS or Android app' },
      { value: 'oss', label: 'Open Source', description: 'OSS project' },
      { value: 'marketplace', label: 'Marketplace', description: 'Two-sided marketplace' },
    ],
  },
  {
    id: 'timeAvailability',
    title: 'How much time can you dedicate to marketing weekly?',
    options: [
      { value: 'minimal', label: '1-3 hours', description: 'Just the essentials' },
      { value: 'moderate', label: '4-10 hours', description: 'Balanced approach' },
      { value: 'significant', label: '10+ hours', description: 'Marketing-focused' },
    ],
  },
  {
    id: 'budgetAvailability',
    title: "What's your marketing budget?",
    options: [
      { value: 'none', label: '$0', description: 'Bootstrap/organic only' },
      { value: 'small', label: '$100-500/mo', description: 'Small experiments' },
      { value: 'medium', label: '$500-2000/mo', description: 'Moderate investment' },
      { value: 'large', label: '$2000+/mo', description: 'Significant spend' },
    ],
  },
  {
    id: 'contentComfort',
    title: 'How comfortable are you creating content?',
    options: [
      { value: 'low', label: 'Not my thing', description: 'Writing/video feels hard' },
      { value: 'medium', label: 'Getting there', description: 'Can do it with effort' },
      { value: 'high', label: 'Love it!', description: 'Content is my strength' },
    ],
  },
  {
    id: 'technicalComfort',
    title: 'How technical is your background?',
    options: [
      { value: 'low', label: 'Non-technical', description: 'Business/design focused' },
      { value: 'medium', label: 'Somewhat technical', description: 'Can code basics' },
      { value: 'high', label: 'Very technical', description: 'Engineering background' },
    ],
  },
  {
    id: 'existingSkills',
    title: 'Do you have experience with any of these? (Select all)',
    isMultiSelect: true,
    options: [
      { value: 'reddit', label: 'Reddit', icon: MessageSquare },
      { value: 'seo', label: 'SEO', icon: Search },
      { value: 'email', label: 'Email Marketing', icon: Mail },
      { value: 'community', label: 'Community', icon: Users },
      { value: 'social', label: 'Social Media', icon: Share2 },
      { value: 'producthunt', label: 'Product Hunt', icon: Megaphone },
    ],
  },
]

const CHANNEL_INFO: Record<string, { name: string; icon: any; color: string }> = {
  reddit: { name: 'Reddit Marketing', icon: MessageSquare, color: 'text-orange-400' },
  producthunt: { name: 'Product Hunt', icon: Megaphone, color: 'text-amber-400' },
  seo: { name: 'SEO & Content', icon: Search, color: 'text-emerald-400' },
  content: { name: 'Content Marketing', icon: MessageSquare, color: 'text-blue-400' },
  social: { name: 'Social Media', icon: Share2, color: 'text-pink-400' },
  email: { name: 'Email Marketing', icon: Mail, color: 'text-purple-400' },
  community: { name: 'Community Building', icon: Users, color: 'text-teal-400' },
}

export function ChannelQuizStep({
  projectId,
  progress,
  onUpdateProgress,
  existingAnswers,
}: ChannelQuizStepProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<string, any>>(
    existingAnswers || { existingSkills: [] }
  )
  const [recommendation, setRecommendation] = useState<{
    channel: string
    explanation: { name: string; why: string; nextSteps: string[] }
  } | null>(
    progress.recommendedChannel
      ? {
          channel: progress.recommendedChannel,
          explanation: {
            name: CHANNEL_INFO[progress.recommendedChannel]?.name || 'Reddit Marketing',
            why: '',
            nextSteps: [],
          },
        }
      : null
  )
  const [isSubmitting, setIsSubmitting] = useState(false)

  const question = QUESTIONS[currentQuestion]
  const isLastQuestion = currentQuestion === QUESTIONS.length - 1
  const quizComplete = recommendation !== null

  const handleSelectOption = async (value: string) => {
    if (question.isMultiSelect) {
      // Toggle selection for multi-select
      const current = answers[question.id] || []
      const updated = current.includes(value)
        ? current.filter((v: string) => v !== value)
        : [...current, value]
      setAnswers({ ...answers, [question.id]: updated })
    } else {
      // Single select - move to next question
      const newAnswers = { ...answers, [question.id]: value }
      setAnswers(newAnswers)

      if (isLastQuestion) {
        // Submit quiz
        setIsSubmitting(true)
        try {
          const response = await fetch(
            `${import.meta.env.VITE_API_URL || 'http://localhost:8787'}/api/onboarding/submit-quiz`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
              },
              body: JSON.stringify({
                productType: newAnswers.productType as ProductType,
                targetAudience: '',
                existingSkills: newAnswers.existingSkills || [],
                timeAvailability: newAnswers.timeAvailability,
                budgetAvailability: newAnswers.budgetAvailability,
                contentComfort: newAnswers.contentComfort,
                technicalComfort: newAnswers.technicalComfort,
              }),
            }
          )
          const result = await response.json()
          if (result.success) {
            setRecommendation({
              channel: result.data.recommendedChannel,
              explanation: result.data.explanation,
            })
            await onUpdateProgress({
              channelSelectionComplete: true,
              channelQuizAnswers: newAnswers as any,
              recommendedChannel: result.data.recommendedChannel,
            })
          }
        } catch (error) {
          console.error('Failed to submit quiz:', error)
        } finally {
          setIsSubmitting(false)
        }
      } else {
        setCurrentQuestion(currentQuestion + 1)
      }
    }
  }

  const handleMultiSelectContinue = async () => {
    if (isLastQuestion) {
      // Submit quiz
      setIsSubmitting(true)
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL || 'http://localhost:8787'}/api/onboarding/submit-quiz`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
            },
            body: JSON.stringify({
              productType: answers.productType as ProductType,
              targetAudience: '',
              existingSkills: answers.existingSkills || [],
              timeAvailability: answers.timeAvailability,
              budgetAvailability: answers.budgetAvailability,
              contentComfort: answers.contentComfort,
              technicalComfort: answers.technicalComfort,
            }),
          }
        )
        const result = await response.json()
        if (result.success) {
          setRecommendation({
            channel: result.data.recommendedChannel,
            explanation: result.data.explanation,
          })
          await onUpdateProgress({
            channelSelectionComplete: true,
            channelQuizAnswers: answers as any,
            recommendedChannel: result.data.recommendedChannel,
          })
        }
      } catch (error) {
        console.error('Failed to submit quiz:', error)
      } finally {
        setIsSubmitting(false)
      }
    } else {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  // Show recommendation
  if (quizComplete && recommendation) {
    const channelInfo = CHANNEL_INFO[recommendation.channel]
    const Icon = channelInfo?.icon || Route

    return (
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <span className="text-emerald-400 text-sm font-medium">
              Your Recommended Channel
            </span>
          </div>
          <h2 className="text-3xl font-bold text-zinc-100 mb-3">
            {recommendation.explanation.name}
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="p-8 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-transparent mb-8"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <Icon className={cn('h-8 w-8', channelInfo?.color || 'text-emerald-400')} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-zinc-100">
                {recommendation.explanation.name}
              </h3>
              <p className="text-zinc-400">Your #1 acquisition channel</p>
            </div>
          </div>

          <p className="text-zinc-300 mb-6">{recommendation.explanation.why}</p>

          <div>
            <h4 className="text-sm font-semibold text-zinc-200 mb-3">
              Next Steps:
            </h4>
            <ul className="space-y-2">
              {recommendation.explanation.nextSteps.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-sm">
                    {i + 1}
                  </span>
                  <span className="text-zinc-300">{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex items-center justify-center gap-2 text-sm text-zinc-500"
        >
          <CheckCircle className="h-4 w-4 text-emerald-500" />
          <span>Your roadmap will focus on {recommendation.explanation.name}</span>
        </motion.div>
      </div>
    )
  }

  // Show quiz
  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h2 className="text-3xl font-bold text-zinc-100 mb-3">
          Find Your Best Channel
        </h2>
        <p className="text-zinc-400">
          Answer a few questions to discover which marketing channel fits you
          best.
        </p>
      </motion.div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-sm text-zinc-500 mb-2">
          <span>
            Question {currentQuestion + 1} of {QUESTIONS.length}
          </span>
          <span>{Math.round(((currentQuestion + 1) / QUESTIONS.length) * 100)}%</span>
        </div>
        <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-500 to-purple-500"
            initial={{ width: 0 }}
            animate={{
              width: `${((currentQuestion + 1) / QUESTIONS.length) * 100}%`,
            }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <h3 className="text-xl font-semibold text-zinc-100 mb-6">
            {question.title}
          </h3>

          <div
            className={cn(
              'grid gap-3',
              question.isMultiSelect ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-1'
            )}
          >
            {question.options.map((option) => {
              const isSelected = question.isMultiSelect
                ? (answers[question.id] || []).includes(option.value)
                : answers[question.id] === option.value
              const Icon = (option as any).icon

              return (
                <button
                  key={option.value}
                  onClick={() => handleSelectOption(option.value)}
                  className={cn(
                    'flex items-start gap-3 p-4 rounded-xl border text-left transition-all',
                    isSelected
                      ? 'border-violet-500/50 bg-violet-500/10'
                      : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                  )}
                >
                  {Icon ? (
                    <div
                      className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                        isSelected ? 'bg-violet-500/20' : 'bg-zinc-800'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-5 w-5',
                          isSelected ? 'text-violet-400' : 'text-zinc-400'
                        )}
                      />
                    </div>
                  ) : (
                    <div
                      className={cn(
                        'w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5',
                        isSelected
                          ? 'border-violet-500 bg-violet-500'
                          : 'border-zinc-600'
                      )}
                    >
                      {isSelected && (
                        <CheckCircle className="h-full w-full text-white" />
                      )}
                    </div>
                  )}
                  <div>
                    <span className="font-medium text-zinc-100">
                      {option.label}
                    </span>
                    {option.description && (
                      <p className="text-sm text-zinc-400 mt-0.5">
                        {option.description}
                      </p>
                    )}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Multi-select continue button */}
          {question.isMultiSelect && (
            <div className="mt-6 flex justify-end">
              <Button
                onClick={handleMultiSelectContinue}
                disabled={isSubmitting}
                className="bg-gradient-to-r from-violet-600 to-purple-600"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Continue
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

