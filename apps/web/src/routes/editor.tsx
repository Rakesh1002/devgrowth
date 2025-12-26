import { createFileRoute } from '@tanstack/react-router'
import { DashboardLayout } from '../components/DashboardLayout'
import { useState, useCallback } from 'react'
import { useGenerateContent, useGeneration, useProjects } from '../lib/api-client'
import {
  Sparkles,
  FileText,
  Twitter,
  Lightbulb,
  Loader2,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'
import type { GenerationType } from '@devgrowth/shared/schemas'

export const Route = createFileRoute('/editor')({
  component: EditorPage,
})

type ContentType = 'blog_post' | 'tweet' | 'strategy'

const contentTypes: {
  id: ContentType
  label: string
  icon: React.ReactNode
  description: string
}[] = [
  {
    id: 'blog_post',
    label: 'Blog Post',
    icon: <FileText className="h-5 w-5" />,
    description: 'Generate SEO-optimized long-form content',
  },
  {
    id: 'tweet',
    label: 'Tweet',
    icon: <Twitter className="h-5 w-5" />,
    description: 'Craft engaging social media posts',
  },
  {
    id: 'strategy',
    label: 'Strategy',
    icon: <Lightbulb className="h-5 w-5" />,
    description: 'Get AI-powered marketing strategy',
  },
]

function EditorPage() {
  const { data: projectsData } = useProjects()
  const projects = projectsData?.data || []

  const [selectedProject, setSelectedProject] = useState<string>('')
  const [selectedType, setSelectedType] = useState<ContentType>('blog_post')
  const [prompt, setPrompt] = useState('')
  const [generationId, setGenerationId] = useState<string | null>(null)

  const generateMutation = useGenerateContent()

  // Poll for generation result
  const { data: generationData, isLoading: isPolling } = useGeneration(
    generationId || '',
    {
      refetchInterval:
        generationId &&
        generationData?.data?.status === 'pending'
          ? 2000
          : undefined,
    }
  )

  const generation = generationData?.data

  const handleGenerate = useCallback(async () => {
    if (!selectedProject || !prompt.trim()) return

    try {
      const result = await generateMutation.mutateAsync({
        projectId: selectedProject,
        type: selectedType as GenerationType,
        prompt: prompt.trim(),
      })
      setGenerationId(result.data.jobId)
    } catch (error) {
      console.error('Generation failed:', error)
    }
  }, [selectedProject, prompt, selectedType, generateMutation])

  const isGenerating = generateMutation.isPending || generation?.status === 'pending'

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-100">Content Editor</h1>
          <p className="mt-1 text-zinc-400">
            Generate AI-powered marketing content for your projects.
          </p>
        </div>

        {/* Project selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Select Project
          </label>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          >
            <option value="">Choose a project...</option>
            {projects.map((project: any) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        {/* Content type selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Content Type
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {contentTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selectedType === type.id
                    ? 'border-violet-500 bg-violet-500/10'
                    : 'border-zinc-700 bg-zinc-800/50 hover:border-zinc-600'
                }`}
              >
                <div
                  className={`mb-2 ${selectedType === type.id ? 'text-violet-400' : 'text-zinc-400'}`}
                >
                  {type.icon}
                </div>
                <h3
                  className={`font-medium mb-1 ${selectedType === type.id ? 'text-violet-300' : 'text-zinc-200'}`}
                >
                  {type.label}
                </h3>
                <p className="text-xs text-zinc-500">{type.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Prompt input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            What would you like to create?
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              selectedType === 'blog_post'
                ? 'Write a blog post about the benefits of serverless architecture for startups...'
                : selectedType === 'tweet'
                  ? 'Announce our new feature launch with excitement...'
                  : 'Create a go-to-market strategy for a developer tools SaaS...'
            }
            rows={4}
            className="w-full px-4 py-3 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Generate button */}
        <div className="mb-8">
          <button
            onClick={handleGenerate}
            disabled={!selectedProject || !prompt.trim() || isGenerating}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-medium hover:from-violet-600 hover:to-fuchsia-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                Generate Content
              </>
            )}
          </button>
          <p className="mt-2 text-xs text-zinc-500">
            This will use 1 credit from your account.
          </p>
        </div>

        {/* Generation result */}
        {generation && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {generation.status === 'completed' ? (
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                ) : generation.status === 'failed' ? (
                  <AlertCircle className="h-4 w-4 text-red-400" />
                ) : (
                  <Loader2 className="h-4 w-4 text-violet-400 animate-spin" />
                )}
                <span className="text-sm font-medium text-zinc-300">
                  {generation.status === 'completed'
                    ? 'Generation Complete'
                    : generation.status === 'failed'
                      ? 'Generation Failed'
                      : 'Generating...'}
                </span>
              </div>
              {generation.modelUsed && (
                <span className="text-xs text-zinc-500">
                  Model: {generation.modelUsed}
                </span>
              )}
            </div>
            <div className="p-4">
              {generation.status === 'pending' ? (
                <div className="flex items-center justify-center py-8">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 text-violet-400 animate-spin" />
                    <p className="text-sm text-zinc-400">
                      AI is crafting your content...
                    </p>
                  </div>
                </div>
              ) : generation.status === 'failed' ? (
                <div className="text-red-400 text-sm">{generation.content}</div>
              ) : (
                <div className="prose prose-invert prose-zinc max-w-none">
                  <div className="whitespace-pre-wrap text-zinc-300 text-sm leading-relaxed">
                    {generation.content}
                  </div>
                </div>
              )}
            </div>
            {generation.status === 'completed' && (
              <div className="px-4 py-3 border-t border-zinc-800 flex items-center gap-2">
                <button className="px-3 py-1.5 rounded-md bg-zinc-800 text-zinc-300 text-sm hover:bg-zinc-700 transition-colors">
                  Copy
                </button>
                <button className="px-3 py-1.5 rounded-md bg-zinc-800 text-zinc-300 text-sm hover:bg-zinc-700 transition-colors">
                  Edit
                </button>
                <button className="px-3 py-1.5 rounded-md bg-zinc-800 text-zinc-300 text-sm hover:bg-zinc-700 transition-colors">
                  Save
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

