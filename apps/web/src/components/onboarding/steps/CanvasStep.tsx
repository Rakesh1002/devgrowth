import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Loader2,
  CheckCircle,
  Sparkles,
  Target,
  Users,
  Zap,
  Route,
  BarChart3,
  RefreshCw,
} from 'lucide-react'
import { Button } from '../../ui/button'
import { Textarea } from '../../ui/textarea'
import { useCanvas, useGenerateCanvas, useUpdateCanvas } from '../../../lib/api-client'
import type { OnboardingProgress } from '@devgrowth/shared/schemas'
import { cn } from '../../../lib/utils'

interface CanvasStepProps {
  projectId: string | null
  progress: OnboardingProgress
  onUpdateProgress: (updates: Partial<OnboardingProgress>) => Promise<void>
  onCompleteStep: (step: number) => Promise<void>
}

const CANVAS_SECTIONS = [
  {
    id: 'targetBeachhead',
    title: 'Target Beachhead',
    description: 'Your single, focused market segment',
    icon: Target,
    color: 'text-red-400',
    placeholder: 'e.g., "Indie hackers building SaaS tools"',
  },
  {
    id: 'icpSummary',
    title: 'ICP Summary',
    description: 'Your ideal customer in one sentence',
    icon: Users,
    color: 'text-blue-400',
    placeholder: 'e.g., "Solo developer who struggles with marketing"',
  },
  {
    id: 'valueProposition',
    title: 'Value Proposition',
    description: 'The core problem you solve',
    icon: Zap,
    color: 'text-amber-400',
    placeholder: 'e.g., "Turn marketing from a chore into a superpower"',
  },
  {
    id: 'oneOffering',
    title: 'One Offering',
    description: 'Your primary product/feature to promote',
    icon: Target,
    color: 'text-emerald-400',
    placeholder: 'e.g., "30-day personalized launch roadmap"',
  },
  {
    id: 'oneTrafficSource',
    title: 'One Traffic Source',
    description: 'Your primary acquisition channel',
    icon: Route,
    color: 'text-violet-400',
    placeholder: 'e.g., "Reddit (r/SideProject, r/IndieHackers)"',
  },
  {
    id: 'oneConversionStrategy',
    title: 'One Conversion Strategy',
    description: 'How you turn visitors into users',
    icon: BarChart3,
    color: 'text-pink-400',
    placeholder: 'e.g., "Free tool → Email list → Paid subscription"',
  },
]

export function CanvasStep({
  projectId,
  progress,
  onUpdateProgress,
}: CanvasStepProps) {
  const { data: canvasData, isLoading: canvasLoading } = useCanvas(
    projectId || '',
    {
      refetchInterval:
        !progress.canvasComplete &&
        canvasData?.data &&
        canvasData.data.status === 'draft'
          ? 3000
          : undefined,
    }
  )
  const canvas = canvasData?.data

  const generateCanvasMutation = useGenerateCanvas()
  const updateCanvasMutation = useUpdateCanvas()

  const [editedValues, setEditedValues] = useState<Record<string, string>>({})
  const [editingField, setEditingField] = useState<string | null>(null)

  useEffect(() => {
    // Check if canvas is complete (all rule of one fields filled)
    if (canvas) {
      const isComplete =
        canvas.targetBeachhead &&
        canvas.icpSummary &&
        canvas.valueProposition &&
        canvas.oneOffering &&
        canvas.oneTrafficSource &&
        canvas.oneConversionStrategy

      if (isComplete && !progress.canvasComplete) {
        onUpdateProgress({ canvasComplete: true })
      }
    }
  }, [canvas, progress.canvasComplete, onUpdateProgress])

  const handleGenerateCanvas = async () => {
    if (!projectId) return
    try {
      await generateCanvasMutation.mutateAsync(projectId)
    } catch (error) {
      console.error('Failed to generate canvas:', error)
    }
  }

  const handleUpdateField = async (field: string, value: string) => {
    if (!projectId) return
    try {
      await updateCanvasMutation.mutateAsync({
        projectId,
        updates: { [field]: value },
      })
      setEditingField(null)
      setEditedValues((prev) => ({ ...prev, [field]: '' }))
    } catch (error) {
      console.error('Failed to update field:', error)
    }
  }

  const isGenerating =
    generateCanvasMutation.isPending ||
    (canvas && canvas.status === 'draft' && !canvas.targetBeachhead)

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h2 className="text-3xl font-bold text-zinc-100 mb-3">
          Your GTM Canvas
        </h2>
        <p className="text-zinc-400">
          The "Rule of One" - focus on one target, one offering, one channel,
          one conversion strategy.
        </p>
      </motion.div>

      {/* Generate Button */}
      {(!canvas || !canvas.targetBeachhead) && !isGenerating && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 p-6 rounded-xl border border-violet-500/30 bg-violet-500/5 text-center"
        >
          <Sparkles className="h-12 w-12 mx-auto mb-4 text-violet-400" />
          <h3 className="text-lg font-semibold text-zinc-100 mb-2">
            Generate Your GTM Strategy
          </h3>
          <p className="text-zinc-400 text-sm mb-4">
            AI will create a complete GTM canvas based on your product analysis,
            ICP, and recommended channel.
          </p>
          <Button
            onClick={handleGenerateCanvas}
            className="bg-gradient-to-r from-violet-600 to-purple-600"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Generate Canvas
          </Button>
        </motion.div>
      )}

      {/* Generating State */}
      {isGenerating && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-xl border border-violet-500/30 bg-violet-500/5 text-center mb-8"
        >
          <Loader2 className="h-12 w-12 mx-auto mb-4 text-violet-400 animate-spin" />
          <h3 className="text-lg font-semibold text-zinc-100 mb-2">
            Crafting your strategy...
          </h3>
          <p className="text-zinc-400 text-sm">
            AI is building a personalized GTM canvas for your product.
          </p>
        </motion.div>
      )}

      {/* Canvas Grid */}
      {canvas && canvas.targetBeachhead && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid md:grid-cols-2 gap-4"
        >
          {CANVAS_SECTIONS.map((section, index) => {
            const Icon = section.icon
            const value = (canvas as any)[section.id] || ''
            const isEditing = editingField === section.id
            const editedValue =
              editedValues[section.id] !== undefined
                ? editedValues[section.id]
                : value

            return (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={cn(
                  'p-4 rounded-xl border bg-zinc-900/50 transition-colors',
                  value
                    ? 'border-zinc-800'
                    : 'border-dashed border-zinc-700'
                )}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Icon className={cn('h-5 w-5', section.color)} />
                    <h3 className="font-medium text-zinc-100">
                      {section.title}
                    </h3>
                  </div>
                  {value && !isEditing && (
                    <button
                      onClick={() => {
                        setEditingField(section.id)
                        setEditedValues((prev) => ({
                          ...prev,
                          [section.id]: value,
                        }))
                      }}
                      className="text-xs text-zinc-500 hover:text-zinc-300"
                    >
                      Edit
                    </button>
                  )}
                </div>

                <p className="text-xs text-zinc-500 mb-2">
                  {section.description}
                </p>

                {isEditing ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editedValue}
                      onChange={(e) =>
                        setEditedValues((prev) => ({
                          ...prev,
                          [section.id]: e.target.value,
                        }))
                      }
                      placeholder={section.placeholder}
                      className="min-h-[80px] text-sm"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingField(null)
                          setEditedValues((prev) => ({
                            ...prev,
                            [section.id]: '',
                          }))
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={() =>
                          handleUpdateField(section.id, editedValue)
                        }
                        disabled={updateCanvasMutation.isPending}
                        className="bg-violet-600 hover:bg-violet-500"
                      >
                        {updateCanvasMutation.isPending ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          'Save'
                        )}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-zinc-300 text-sm">
                    {value || (
                      <span className="text-zinc-500 italic">
                        {section.placeholder}
                      </span>
                    )}
                  </p>
                )}
              </motion.div>
            )
          })}
        </motion.div>
      )}

      {/* Regenerate Option */}
      {canvas && canvas.targetBeachhead && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-6 flex justify-center"
        >
          <Button
            variant="ghost"
            onClick={handleGenerateCanvas}
            disabled={generateCanvasMutation.isPending}
            className="text-zinc-400 hover:text-zinc-200"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Regenerate Canvas
          </Button>
        </motion.div>
      )}

      {/* Completion Status */}
      {progress.canvasComplete && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 flex items-center justify-center gap-2 text-emerald-400"
        >
          <CheckCircle className="h-5 w-5" />
          <span>Canvas complete! Continue to generate your roadmap.</span>
        </motion.div>
      )}
    </div>
  )
}

