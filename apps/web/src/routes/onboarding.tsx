import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { OnboardingWizard } from '../components/onboarding/OnboardingWizard'
import {
  useOnboardingProgress,
  useUpdateOnboarding,
  useLinkOnboardingProject,
  useCompleteOnboardingStep,
} from '../lib/api-client'

export const Route = createFileRoute('/onboarding')({
  component: OnboardingPage,
})

function OnboardingPage() {
  const navigate = useNavigate()
  const { data: progressData, isLoading } = useOnboardingProgress()
  const updateProgressMutation = useUpdateOnboarding()
  const linkProjectMutation = useLinkOnboardingProject()
  const completeStepMutation = useCompleteOnboardingStep()

  const handleComplete = () => {
    navigate({ to: '/dashboard' })
  }

  const handleUpdateProgress = async (updates: any) => {
    await updateProgressMutation.mutateAsync(updates)
  }

  const handleCompleteStep = async (step: number) => {
    await completeStepMutation.mutateAsync(step)
  }

  const handleLinkProject = async (projectId: string) => {
    await linkProjectMutation.mutateAsync(projectId)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </div>
    )
  }

  const progress = progressData?.data || {
    id: '',
    userId: '',
    projectId: null,
    currentStep: 1,
    completedSteps: [],
    productAnalysisComplete: false,
    icpComplete: false,
    channelSelectionComplete: false,
    canvasComplete: false,
    roadmapGenerated: false,
    channelQuizAnswers: null,
    recommendedChannel: null,
    createdAt: null,
    updatedAt: null,
  }

  return (
    <OnboardingWizard
      progress={progress}
      onComplete={handleComplete}
      onUpdateProgress={handleUpdateProgress}
      onCompleteStep={handleCompleteStep}
      onLinkProject={handleLinkProject}
    />
  )
}

