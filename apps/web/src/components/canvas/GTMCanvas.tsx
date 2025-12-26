import { useState } from 'react'
import {
  Target,
  User,
  Lightbulb,
  Gift,
  Megaphone,
  TrendingUp,
  BarChart3,
  Award,
  DollarSign,
  Calendar,
  Sparkles,
  Loader2,
} from 'lucide-react'
import { CanvasCard } from './CanvasCard'
import { Button } from '../ui/button'
import { cn } from '../../lib/utils'
import type { GtmCanvas } from '@devgrowth/shared/schemas'

interface GTMCanvasProps {
  canvas: GtmCanvas | null
  onUpdate: (field: string, value: string) => void
  onGenerateAll?: () => void
  onGenerateField?: (field: string) => void
  isGenerating?: boolean
  generatingField?: string | null
  className?: string
}

// Canvas field definitions with "Rule of One" structure
const canvasFields = [
  {
    key: 'targetBeachhead',
    title: 'Target Beachhead',
    icon: <Target className="h-4 w-4" />,
    placeholder: 'Define your specific market segment (e.g., "Indie hackers building B2B SaaS")',
    color: '#f43f5e',
    gridArea: 'beachhead',
    tooltip: 'One specific market segment to dominate before expanding',
  },
  {
    key: 'icpSummary',
    title: 'Ideal Customer',
    icon: <User className="h-4 w-4" />,
    placeholder: 'Describe your ideal customer (e.g., "Technical founders, 1-5 years experience, frustrated with marketing")',
    color: '#f97316',
    gridArea: 'icp',
    tooltip: 'Your single ideal customer profile',
  },
  {
    key: 'valueProposition',
    title: 'Value Proposition',
    icon: <Lightbulb className="h-4 w-4" />,
    placeholder: 'What core problem do you solve? (e.g., "Marketing execution for developers who hate marketing")',
    color: '#eab308',
    gridArea: 'value',
    tooltip: 'The core problem you solve better than anyone',
  },
  {
    key: 'oneOffering',
    title: 'One Offering',
    icon: <Gift className="h-4 w-4" />,
    placeholder: 'Your primary product/feature to promote (e.g., "30-Day Launch Roadmap Generator")',
    color: '#22c55e',
    gridArea: 'offering',
    tooltip: 'Focus on one product/feature to get really good at',
  },
  {
    key: 'oneTrafficSource',
    title: 'One Traffic Source',
    icon: <Megaphone className="h-4 w-4" />,
    placeholder: 'Your primary acquisition channel (e.g., "Reddit r/SideProject and r/indiehackers")',
    color: '#06b6d4',
    gridArea: 'traffic',
    tooltip: "Pick one and get really GOOD at it",
  },
  {
    key: 'oneConversionStrategy',
    title: 'One Conversion Strategy',
    icon: <TrendingUp className="h-4 w-4" />,
    placeholder: 'How prospects become customers (e.g., "Free tool → Email capture → Trial")',
    color: '#8b5cf6',
    gridArea: 'conversion',
    tooltip: 'One way to consistently convert prospects',
  },
  {
    key: 'keyMetrics',
    title: 'Key Metrics',
    icon: <BarChart3 className="h-4 w-4" />,
    placeholder: 'Success indicators (e.g., "DAU, Trial→Paid %, MRR Growth")',
    color: '#ec4899',
    gridArea: 'metrics',
    tooltip: 'How you measure success',
  },
  {
    key: 'competitiveAdvantage',
    title: 'Competitive Moat',
    icon: <Award className="h-4 w-4" />,
    placeholder: 'What makes you unique? (e.g., "Interactive execution vs static content")',
    color: '#14b8a6',
    gridArea: 'moat',
    tooltip: 'Your unfair advantage',
  },
  {
    key: 'pricingStrategy',
    title: 'Pricing',
    icon: <DollarSign className="h-4 w-4" />,
    placeholder: 'Your pricing approach (e.g., "Free tier + $29/mo Pro")',
    color: '#a855f7',
    gridArea: 'pricing',
    tooltip: 'How you monetize',
  },
  {
    key: 'launchTimeline',
    title: 'Launch Timeline',
    icon: <Calendar className="h-4 w-4" />,
    placeholder: 'When are you launching? (e.g., "30-day sprint starting Jan 1")',
    color: '#6366f1',
    gridArea: 'timeline',
    tooltip: 'Your launch date and timeline',
  },
]

export function GTMCanvas({
  canvas,
  onUpdate,
  onGenerateAll,
  onGenerateField,
  isGenerating,
  generatingField,
  className,
}: GTMCanvasProps) {
  const completedCount = canvasFields.filter(
    (field) => canvas && canvas[field.key as keyof GtmCanvas]
  ).length
  const progressPercentage = (completedCount / canvasFields.length) * 100

  return (
    <div className={cn('space-y-6', className)}>
      {/* Progress header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-zinc-100">
              GTM Strategy Canvas
            </h2>
            <span className="text-sm text-zinc-500">
              {completedCount}/{canvasFields.length} completed
            </span>
          </div>
          <p className="text-sm text-zinc-400">
            Fill in each section following the "Rule of One" — focus on one thing and do it really well.
          </p>
        </div>

        {onGenerateAll && (
          <Button
            onClick={onGenerateAll}
            disabled={isGenerating}
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700"
          >
            {isGenerating && !generatingField ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                AI Generate All
              </>
            )}
          </Button>
        )}
      </div>

      {/* Progress bar */}
      <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-500"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Canvas Grid */}
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: 'repeat(3, 1fr)',
          gridTemplateRows: 'repeat(4, auto)',
          gridTemplateAreas: `
            "beachhead icp value"
            "offering traffic conversion"
            "metrics moat pricing"
            "timeline timeline timeline"
          `,
        }}
      >
        {canvasFields.map((field) => (
          <div
            key={field.key}
            style={{ gridArea: field.gridArea }}
            className={field.key === 'launchTimeline' ? 'col-span-3' : ''}
          >
            <CanvasCard
              title={field.title}
              icon={field.icon}
              content={
                canvas
                  ? typeof canvas[field.key as keyof GtmCanvas] === 'string'
                    ? (canvas[field.key as keyof GtmCanvas] as string)
                    : Array.isArray(canvas[field.key as keyof GtmCanvas])
                      ? (canvas[field.key as keyof GtmCanvas] as string[])?.join(', ')
                      : null
                  : null
              }
              placeholder={field.placeholder}
              color={field.color}
              onSave={(value) => onUpdate(field.key, value)}
              onGenerate={
                onGenerateField
                  ? () => onGenerateField(field.key)
                  : undefined
              }
              isGenerating={generatingField === field.key}
            />
          </div>
        ))}
      </div>

      {/* Canvas Status */}
      {canvas?.status === 'complete' && (
        <div className="flex items-center justify-center gap-2 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
          <Award className="h-5 w-5 text-emerald-400" />
          <span className="text-emerald-300 font-medium">
            Canvas Complete! You're ready to execute your GTM strategy.
          </span>
        </div>
      )}
    </div>
  )
}

