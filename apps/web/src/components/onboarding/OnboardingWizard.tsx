import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Globe,
  Users,
  Target,
  Route,
  Rocket,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  Sparkles,
} from 'lucide-react'
import { Button } from '../ui/button'
import { StepIndicator } from './StepIndicator'
import { WelcomeStep } from './steps/WelcomeStep'
import { ProjectStep } from './steps/ProjectStep'
import { AnalyzeStep } from './steps/AnalyzeStep'
import { IcpStep } from './steps/IcpStep'
import { ChannelQuizStep } from './steps/ChannelQuizStep'
import { CanvasStep } from './steps/CanvasStep'
import { RoadmapStep } from './steps/RoadmapStep'
import type { OnboardingProgress, ChannelQuizAnswers } from '@devgrowth/shared/schemas'

interface OnboardingWizardProps {
  progress: OnboardingProgress & {
    completedSteps: number[]
    channelQuizAnswers: ChannelQuizAnswers | null
  }
  onComplete: () => void
  onUpdateProgress: (updates: Partial<OnboardingProgress>) => Promise<void>
  onCompleteStep: (step: number) => Promise<void>
  onLinkProject: (projectId: string) => Promise<void>
}

const STEPS = [
  { id: 1, title: 'Welcome', description: 'Get started', icon: Sparkles },
  { id: 2, title: 'Project', description: 'Create or select', icon: Globe },
  { id: 3, title: 'Analyze', description: 'URL analysis', icon: Target },
  { id: 4, title: 'ICP', description: 'Define persona', icon: Users },
  { id: 5, title: 'Channel', description: 'Quiz & pick', icon: Route },
  { id: 6, title: 'Canvas', description: 'GTM strategy', icon: Target },
  { id: 7, title: 'Roadmap', description: 'Launch plan', icon: Rocket },
]

export function OnboardingWizard({
  progress,
  onComplete,
  onUpdateProgress,
  onCompleteStep,
  onLinkProject,
}: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(progress.currentStep || 1)
  const [projectId, setProjectId] = useState<string | null>(progress.projectId)

  const handleNext = async () => {
    await onCompleteStep(currentStep)
    
    if (currentStep < STEPS.length) {
      const nextStep = currentStep + 1
      setCurrentStep(nextStep)
      await onUpdateProgress({ currentStep: nextStep })
    } else {
      onComplete()
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleProjectSelect = async (id: string) => {
    setProjectId(id)
    await onLinkProject(id)
  }

  const canProceed = (): boolean => {
    switch (currentStep) {
      case 1:
        return true // Welcome is always ready
      case 2:
        return !!projectId
      case 3:
        return progress.productAnalysisComplete
      case 4:
        return progress.icpComplete
      case 5:
        return progress.channelSelectionComplete
      case 6:
        return progress.canvasComplete
      case 7:
        return progress.roadmapGenerated
      default:
        return false
    }
  }

  const renderStep = () => {
    const stepProps = {
      projectId,
      progress,
      onUpdateProgress,
      onCompleteStep,
    }

    switch (currentStep) {
      case 1:
        return <WelcomeStep />
      case 2:
        return (
          <ProjectStep
            selectedProjectId={projectId}
            onProjectSelect={handleProjectSelect}
          />
        )
      case 3:
        return <AnalyzeStep {...stepProps} />
      case 4:
        return <IcpStep {...stepProps} />
      case 5:
        return (
          <ChannelQuizStep
            {...stepProps}
            existingAnswers={progress.channelQuizAnswers}
          />
        )
      case 6:
        return <CanvasStep {...stepProps} />
      case 7:
        return <RoadmapStep {...stepProps} />
      default:
        return null
    }
  }

  const isLastStep = currentStep === STEPS.length

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950">
      {/* Progress Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/80 backdrop-blur-sm border-b border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <StepIndicator
            steps={STEPS}
            currentStep={currentStep}
            completedSteps={progress.completedSteps || []}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-32 pb-24 px-4">
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-zinc-950/90 backdrop-blur-sm border-t border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <Button
            variant="ghost"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="text-zinc-400 hover:text-zinc-200"
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <div className="text-sm text-zinc-500">
            Step {currentStep} of {STEPS.length}
          </div>

          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className={
              isLastStep
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500'
                : 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500'
            }
          >
            {isLastStep ? (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Finish Setup
              </>
            ) : (
              <>
                Continue
                <ChevronRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

