import { useState } from 'react'
import {
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Loader2,
  User,
  Target,
  MessageSquare,
  CheckCircle,
} from 'lucide-react'
import { Button } from '../ui/button'
import { cn } from '../../lib/utils'
import type { CreateIcpProfile } from '@devgrowth/shared/schemas'

interface ICPWizardProps {
  projectId: string
  productDescription?: string
  onComplete: (icp: CreateIcpProfile) => void
  onGenerateWithAI?: () => void
  isGenerating?: boolean
  className?: string
}

interface WizardStep {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  fields: {
    key: string
    label: string
    placeholder: string
    type: 'text' | 'textarea' | 'multiselect'
    options?: string[]
  }[]
}

const wizardSteps: WizardStep[] = [
  {
    id: 'basics',
    title: 'Who are they?',
    description: 'Define the basic profile of your ideal customer',
    icon: <User className="h-5 w-5" />,
    fields: [
      {
        key: 'name',
        label: 'Persona Name',
        placeholder: 'e.g., "Solo Developer Dave" or "Startup Sarah"',
        type: 'text',
      },
      {
        key: 'role',
        label: 'Role / Title',
        placeholder: 'e.g., "Indie Developer", "Technical Founder", "CTO"',
        type: 'text',
      },
      {
        key: 'companySize',
        label: 'Company Size',
        placeholder: 'Select company size',
        type: 'multiselect',
        options: ['Solo', '2-10', '11-50', '51-200', '200+'],
      },
    ],
  },
  {
    id: 'pain',
    title: 'What hurts them?',
    description: 'Identify their main pain points and challenges',
    icon: <Target className="h-5 w-5" />,
    fields: [
      {
        key: 'painPoints',
        label: 'Pain Points',
        placeholder: 'What problems keep them up at night?\ne.g., "Can\'t get users for my product", "Marketing feels like a dark art"',
        type: 'textarea',
      },
      {
        key: 'goals',
        label: 'Goals',
        placeholder: 'What are they trying to achieve?\ne.g., "Get first 100 users", "Launch on Product Hunt successfully"',
        type: 'textarea',
      },
    ],
  },
  {
    id: 'reach',
    title: 'Where to find them?',
    description: 'Discover where your ideal customer spends their time',
    icon: <MessageSquare className="h-5 w-5" />,
    fields: [
      {
        key: 'channels',
        label: 'Communities & Channels',
        placeholder: 'Where do they hang out online?\ne.g., "r/SideProject, Indie Hackers, Twitter/X, dev.to"',
        type: 'textarea',
      },
      {
        key: 'objections',
        label: 'Common Objections',
        placeholder: 'What would stop them from buying?\ne.g., "I don\'t have time for marketing", "I can figure it out myself"',
        type: 'textarea',
      },
    ],
  },
]

export function ICPWizard({
  projectId,
  productDescription,
  onComplete,
  onGenerateWithAI,
  isGenerating,
  className,
}: ICPWizardProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<Record<string, string>>({
    name: '',
    role: '',
    companySize: '',
    painPoints: '',
    goals: '',
    channels: '',
    objections: '',
  })

  const handleFieldChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
  }

  const handleNext = () => {
    if (currentStep < wizardSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleComplete = () => {
    const icp: CreateIcpProfile = {
      projectId,
      name: formData.name,
      role: formData.role || undefined,
      companySize: formData.companySize || undefined,
      painPoints: formData.painPoints
        ? formData.painPoints.split('\n').filter(Boolean)
        : undefined,
      goals: formData.goals
        ? formData.goals.split('\n').filter(Boolean)
        : undefined,
      channels: formData.channels
        ? formData.channels.split(',').map((s) => s.trim()).filter(Boolean)
        : undefined,
      objections: formData.objections
        ? formData.objections.split('\n').filter(Boolean)
        : undefined,
      isPrimary: true,
    }
    onComplete(icp)
  }

  const step = wizardSteps[currentStep]
  const isLastStep = currentStep === wizardSteps.length - 1
  const canProceed = formData.name.trim().length > 0

  return (
    <div className={cn('space-y-6', className)}>
      {/* AI Generation option */}
      {onGenerateWithAI && currentStep === 0 && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border border-violet-500/30">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-violet-300">
                Let AI Generate Your ICP
              </h3>
              <p className="text-sm text-zinc-400 mt-1">
                {productDescription
                  ? 'Based on your product analysis, we can generate a persona automatically.'
                  : 'Analyze your product first to enable AI generation.'}
              </p>
            </div>
            <Button
              onClick={onGenerateWithAI}
              disabled={isGenerating || !productDescription}
              className="bg-violet-600 hover:bg-violet-700"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate with AI
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Step Progress */}
      <div className="flex items-center justify-between">
        {wizardSteps.map((s, index) => (
          <div key={s.id} className="flex items-center">
            <button
              onClick={() => canProceed && setCurrentStep(index)}
              disabled={!canProceed && index > 0}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg transition-all',
                index === currentStep
                  ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                  : index < currentStep
                    ? 'text-emerald-400'
                    : 'text-zinc-500'
              )}
            >
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border-2',
                  index === currentStep
                    ? 'border-violet-500 bg-violet-500/20'
                    : index < currentStep
                      ? 'border-emerald-500 bg-emerald-500/20'
                      : 'border-zinc-700'
                )}
              >
                {index < currentStep ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  s.icon
                )}
              </div>
              <span className="hidden sm:block text-sm font-medium">
                {s.title}
              </span>
            </button>
            {index < wizardSteps.length - 1 && (
              <div
                className={cn(
                  'h-0.5 w-8 mx-2',
                  index < currentStep ? 'bg-emerald-500' : 'bg-zinc-700'
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-zinc-100">{step.title}</h2>
          <p className="text-sm text-zinc-400 mt-1">{step.description}</p>
        </div>

        <div className="space-y-4">
          {step.fields.map((field) => (
            <div key={field.key}>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                {field.label}
                {field.key === 'name' && (
                  <span className="text-red-400 ml-1">*</span>
                )}
              </label>

              {field.type === 'text' && (
                <input
                  type="text"
                  value={formData[field.key]}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-4 py-2.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                />
              )}

              {field.type === 'textarea' && (
                <textarea
                  value={formData[field.key]}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  rows={4}
                  className="w-full px-4 py-2.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-violet-500 resize-none"
                />
              )}

              {field.type === 'multiselect' && field.options && (
                <div className="flex flex-wrap gap-2">
                  {field.options.map((option) => (
                    <button
                      key={option}
                      onClick={() => handleFieldChange(field.key, option)}
                      className={cn(
                        'px-4 py-2 rounded-lg border text-sm font-medium transition-all',
                        formData[field.key] === option
                          ? 'border-violet-500 bg-violet-500/20 text-violet-300'
                          : 'border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-600'
                      )}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={currentStep === 0}
          className="border-zinc-700"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </Button>

        {isLastStep ? (
          <Button
            onClick={handleComplete}
            disabled={!canProceed}
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700"
          >
            Complete ICP
            <CheckCircle className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleNext}
            disabled={!canProceed}
            className="bg-violet-600 hover:bg-violet-700"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  )
}

