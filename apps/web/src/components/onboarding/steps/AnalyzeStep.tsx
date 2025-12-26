import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Globe,
  Loader2,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Code,
  Users,
  Zap,
} from 'lucide-react'
import { Button } from '../../ui/button'
import { Input } from '../../ui/input'
import {
  useProject,
  useProductAnalysis,
  useAnalyzeUrl,
} from '../../../lib/api-client'
import type { OnboardingProgress } from '@devgrowth/shared/schemas'

interface AnalyzeStepProps {
  projectId: string | null
  progress: OnboardingProgress
  onUpdateProgress: (updates: Partial<OnboardingProgress>) => Promise<void>
  onCompleteStep: (step: number) => Promise<void>
}

export function AnalyzeStep({
  projectId,
  progress,
  onUpdateProgress,
}: AnalyzeStepProps) {
  const { data: projectData } = useProject(projectId || '')
  const project = projectData?.data

  const { data: analysisData, isLoading: analysisLoading } = useProductAnalysis(
    projectId || '',
    {
      refetchInterval: progress.productAnalysisComplete ? undefined : 3000,
    }
  )
  const analysis = analysisData?.data

  const analyzeUrlMutation = useAnalyzeUrl()

  const [customUrl, setCustomUrl] = useState('')

  useEffect(() => {
    if (analysis && analysis.status === 'completed' && !progress.productAnalysisComplete) {
      onUpdateProgress({ productAnalysisComplete: true })
    }
  }, [analysis, progress.productAnalysisComplete, onUpdateProgress])

  const handleAnalyze = async () => {
    if (!projectId) return
    const urlToAnalyze = customUrl || project?.websiteUrl
    if (!urlToAnalyze) return

    try {
      await analyzeUrlMutation.mutateAsync({
        projectId,
        url: urlToAnalyze,
      })
    } catch (error) {
      console.error('Failed to analyze URL:', error)
    }
  }

  const isAnalyzing =
    analyzeUrlMutation.isPending ||
    (analysis && analysis.status === 'pending')

  const hasExistingUrl = project?.websiteUrl || customUrl

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h2 className="text-3xl font-bold text-zinc-100 mb-3">
          Analyze Your Product
        </h2>
        <p className="text-zinc-400">
          We'll analyze your website to understand your product type, target
          audience, and value proposition.
        </p>
      </motion.div>

      {/* URL Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-8"
      >
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
            <Input
              value={customUrl || project?.websiteUrl || ''}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="https://yourproduct.com"
              className="pl-10"
              disabled={isAnalyzing}
            />
          </div>
          <Button
            onClick={handleAnalyze}
            disabled={!hasExistingUrl || isAnalyzing}
            className="bg-gradient-to-r from-violet-600 to-purple-600"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : analysis?.status === 'completed' ? (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Re-analyze
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Analyze
              </>
            )}
          </Button>
        </div>
      </motion.div>

      {/* Analysis Status */}
      {isAnalyzing && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-xl border border-violet-500/30 bg-violet-500/5 text-center"
        >
          <Loader2 className="h-12 w-12 mx-auto mb-4 text-violet-400 animate-spin" />
          <h3 className="text-lg font-semibold text-zinc-100 mb-2">
            Analyzing your website...
          </h3>
          <p className="text-zinc-400 text-sm">
            Our AI is examining your landing page, tech stack, and positioning.
            This usually takes 30-60 seconds.
          </p>
        </motion.div>
      )}

      {/* Analysis Results */}
      {analysis?.status === 'completed' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Success Header */}
          <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
            <CheckCircle className="h-6 w-6 text-emerald-500" />
            <div>
              <h3 className="font-semibold text-zinc-100">
                Analysis Complete!
              </h3>
              <p className="text-sm text-zinc-400">
                We've gathered insights about your product.
              </p>
            </div>
          </div>

          {/* Results Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
              <div className="flex items-center gap-2 mb-3">
                <Code className="h-5 w-5 text-blue-400" />
                <h4 className="font-medium text-zinc-200">Product Type</h4>
              </div>
              <p className="text-zinc-300 capitalize">
                {analysis.productType?.replace('_', ' ') || 'Unknown'}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
              <div className="flex items-center gap-2 mb-3">
                <Users className="h-5 w-5 text-emerald-400" />
                <h4 className="font-medium text-zinc-200">Target Audience</h4>
              </div>
              <p className="text-zinc-300">
                {analysis.targetAudience || 'Not detected'}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 md:col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <Zap className="h-5 w-5 text-amber-400" />
                <h4 className="font-medium text-zinc-200">Value Proposition</h4>
              </div>
              <p className="text-zinc-300">
                {analysis.valueProposition || 'Not detected'}
              </p>
            </div>

            {analysis.techStack && analysis.techStack.length > 0 && (
              <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 md:col-span-2">
                <div className="flex items-center gap-2 mb-3">
                  <Code className="h-5 w-5 text-purple-400" />
                  <h4 className="font-medium text-zinc-200">Tech Stack</h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.techStack.map((tech: string) => (
                    <span
                      key={tech}
                      className="px-2 py-1 text-sm rounded bg-zinc-800 text-zinc-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Analysis Failed */}
      {analysis?.status === 'failed' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-xl border border-red-500/30 bg-red-500/5"
        >
          <div className="flex items-center gap-3 mb-3">
            <AlertCircle className="h-6 w-6 text-red-500" />
            <h3 className="font-semibold text-zinc-100">Analysis Failed</h3>
          </div>
          <p className="text-zinc-400 text-sm mb-4">
            We couldn't analyze the website. This might happen if the site is
            protected or unavailable. Try a different URL or continue manually.
          </p>
          <Button variant="outline" onClick={handleAnalyze}>
            Try Again
          </Button>
        </motion.div>
      )}

      {/* Skip Option */}
      {!analysis && !isAnalyzing && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center text-sm text-zinc-500 mt-6"
        >
          Don't have a website yet?{' '}
          <button
            onClick={() => onUpdateProgress({ productAnalysisComplete: true })}
            className="text-violet-400 hover:text-violet-300 underline"
          >
            Skip this step
          </button>
        </motion.p>
      )}
    </div>
  )
}

