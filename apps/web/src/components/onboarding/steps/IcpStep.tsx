import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Users,
  Loader2,
  CheckCircle,
  Sparkles,
  Plus,
  Target,
  MessageSquare,
  MapPin,
} from 'lucide-react'
import { Button } from '../../ui/button'
import { Input } from '../../ui/input'
import {
  useIcpProfiles,
  useGenerateIcp,
  useProductAnalysis,
} from '../../../lib/api-client'
import type { OnboardingProgress } from '@devgrowth/shared/schemas'

interface IcpStepProps {
  projectId: string | null
  progress: OnboardingProgress
  onUpdateProgress: (updates: Partial<OnboardingProgress>) => Promise<void>
  onCompleteStep: (step: number) => Promise<void>
}

export function IcpStep({
  projectId,
  progress,
  onUpdateProgress,
}: IcpStepProps) {
  const { data: icpData, isLoading: icpLoading } = useIcpProfiles(
    projectId || '',
    {
      refetchInterval:
        !progress.icpComplete &&
        icpData?.data?.some((p: any) => !p.role)
          ? 3000
          : undefined,
    }
  )
  const icpProfiles = icpData?.data || []

  const { data: analysisData } = useProductAnalysis(projectId || '')
  const analysis = analysisData?.data

  const generateIcpMutation = useGenerateIcp()

  const [icpName, setIcpName] = useState('')

  useEffect(() => {
    // Mark complete when we have at least one fully generated ICP
    const hasCompleteIcp = icpProfiles.some((p: any) => p.role && p.painPoints)
    if (hasCompleteIcp && !progress.icpComplete) {
      onUpdateProgress({ icpComplete: true })
    }
  }, [icpProfiles, progress.icpComplete, onUpdateProgress])

  const handleGenerateIcp = async () => {
    if (!projectId || !icpName.trim()) return

    try {
      await generateIcpMutation.mutateAsync({
        projectId,
        productDescription: analysis?.valueProposition || undefined,
      })
      setIcpName('')
    } catch (error) {
      console.error('Failed to generate ICP:', error)
    }
  }

  const isGenerating =
    generateIcpMutation.isPending ||
    icpProfiles.some((p: any) => !p.role)

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h2 className="text-3xl font-bold text-zinc-100 mb-3">
          Define Your Ideal Customer
        </h2>
        <p className="text-zinc-400">
          Let AI help you create a detailed persona of your ideal customer.
          This will inform all your marketing decisions.
        </p>
      </motion.div>

      {/* Generate ICP Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-8 p-6 rounded-xl border border-zinc-800 bg-zinc-900/50"
      >
        <h3 className="text-lg font-semibold text-zinc-100 mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-violet-400" />
          Generate ICP with AI
        </h3>
        <div className="flex gap-3">
          <Input
            value={icpName}
            onChange={(e) => setIcpName(e.target.value)}
            placeholder="Name your ICP (e.g., 'Solo Developer Sarah')"
            disabled={isGenerating}
            className="flex-1"
          />
          <Button
            onClick={handleGenerateIcp}
            disabled={!icpName.trim() || isGenerating}
            className="bg-gradient-to-r from-violet-600 to-purple-600"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Generate
              </>
            )}
          </Button>
        </div>
        <p className="text-xs text-zinc-500 mt-2">
          AI will use your product analysis to generate a detailed persona.
        </p>
      </motion.div>

      {/* Loading State */}
      {isGenerating && icpProfiles.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-xl border border-violet-500/30 bg-violet-500/5 text-center"
        >
          <Loader2 className="h-12 w-12 mx-auto mb-4 text-violet-400 animate-spin" />
          <h3 className="text-lg font-semibold text-zinc-100 mb-2">
            Creating your ICP...
          </h3>
          <p className="text-zinc-400 text-sm">
            AI is building a detailed customer persona based on your product.
          </p>
        </motion.div>
      )}

      {/* ICP Cards */}
      {icpProfiles.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {icpProfiles.map((icp: any) => (
            <div
              key={icp.id}
              className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/50"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                    <Users className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-100">
                      {icp.name}
                    </h3>
                    <p className="text-sm text-zinc-400">
                      {icp.role || 'Generating...'}
                    </p>
                  </div>
                </div>
                {icp.isPrimary && (
                  <span className="px-2 py-1 text-xs rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Primary ICP
                  </span>
                )}
              </div>

              {icp.role ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Pain Points */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="h-4 w-4 text-red-400" />
                      <span className="text-sm font-medium text-zinc-200">
                        Pain Points
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {(icp.painPoints
                        ? JSON.parse(icp.painPoints)
                        : []
                      ).slice(0, 3).map((point: string, i: number) => (
                        <li
                          key={i}
                          className="text-sm text-zinc-400 flex items-start gap-2"
                        >
                          <span className="text-zinc-600">•</span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Goals */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="h-4 w-4 text-emerald-400" />
                      <span className="text-sm font-medium text-zinc-200">
                        Goals
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {(icp.goals ? JSON.parse(icp.goals) : [])
                        .slice(0, 3)
                        .map((goal: string, i: number) => (
                          <li
                            key={i}
                            className="text-sm text-zinc-400 flex items-start gap-2"
                          >
                            <span className="text-zinc-600">•</span>
                            {goal}
                          </li>
                        ))}
                    </ul>
                  </div>

                  {/* Channels */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-blue-400" />
                      <span className="text-sm font-medium text-zinc-200">
                        Where They Hang Out
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(icp.channels ? JSON.parse(icp.channels) : [])
                        .slice(0, 4)
                        .map((channel: string, i: number) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 text-xs rounded bg-zinc-800 text-zinc-300"
                          >
                            {channel}
                          </span>
                        ))}
                    </div>
                  </div>

                  {/* Objections */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <MessageSquare className="h-4 w-4 text-amber-400" />
                      <span className="text-sm font-medium text-zinc-200">
                        Common Objections
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {(icp.objections ? JSON.parse(icp.objections) : [])
                        .slice(0, 2)
                        .map((objection: string, i: number) => (
                          <li
                            key={i}
                            className="text-sm text-zinc-400 flex items-start gap-2"
                          >
                            <span className="text-zinc-600">•</span>
                            {objection}
                          </li>
                        ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
                  <span className="ml-2 text-zinc-400">
                    Generating persona details...
                  </span>
                </div>
              )}
            </div>
          ))}
        </motion.div>
      )}

      {/* Skip Option */}
      {!icpLoading && icpProfiles.length === 0 && !isGenerating && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center text-sm text-zinc-500 mt-6"
        >
          Want to skip for now?{' '}
          <button
            onClick={() => onUpdateProgress({ icpComplete: true })}
            className="text-violet-400 hover:text-violet-300 underline"
          >
            Continue without ICP
          </button>
        </motion.p>
      )}
    </div>
  )
}

