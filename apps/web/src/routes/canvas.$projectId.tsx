import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  Loader2,
  User,
  Map,
  CheckCircle2,
} from 'lucide-react'
import { DashboardLayout } from '../components/DashboardLayout'
import { GTMCanvas } from '../components/canvas/GTMCanvas'
import { Button } from '../components/ui/button'
import {
  useProject,
  useCanvas,
  useCreateCanvas,
  useUpdateCanvas,
  useGenerateCanvas,
  useGenerateCanvasField,
} from '../lib/api-client'
import { cn } from '../lib/utils'

export const Route = createFileRoute('/canvas/$projectId')({
  component: CanvasPage,
})

function CanvasPage() {
  const { projectId } = Route.useParams()
  const [generatingField, setGeneratingField] = useState<string | null>(null)
  const [isGeneratingAll, setIsGeneratingAll] = useState(false)

  const { data: projectData, isLoading: projectLoading } = useProject(projectId)
  const {
    data: canvasData,
    isLoading: canvasLoading,
    refetch: refetchCanvas,
  } = useCanvas(projectId, {
    refetchInterval: isGeneratingAll || generatingField ? 2000 : undefined,
  })

  const createCanvasMutation = useCreateCanvas()
  const updateCanvasMutation = useUpdateCanvas()
  const generateCanvasMutation = useGenerateCanvas()
  const generateFieldMutation = useGenerateCanvasField()

  const project = projectData?.data
  const canvas = canvasData?.data

  // Auto-create canvas if it doesn't exist
  useEffect(() => {
    if (!canvasLoading && !canvas && project) {
      createCanvasMutation.mutate(projectId)
    }
  }, [canvasLoading, canvas, project, projectId])

  // Handle generation completion
  useEffect(() => {
    if (canvas?.status === 'complete' && isGeneratingAll) {
      setIsGeneratingAll(false)
    }
  }, [canvas?.status, isGeneratingAll])

  const handleUpdateField = (field: string, value: string) => {
    updateCanvasMutation.mutate({
      projectId,
      updates: { [field]: value },
    })
  }

  const handleGenerateAll = async () => {
    setIsGeneratingAll(true)
    await generateCanvasMutation.mutateAsync(projectId)
  }

  const handleGenerateField = async (field: string) => {
    setGeneratingField(field)
    await generateFieldMutation.mutateAsync({ projectId, field })
    // Poll for updates
    setTimeout(() => {
      refetchCanvas()
      setGeneratingField(null)
    }, 3000)
  }

  if (projectLoading || canvasLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-violet-500 mx-auto" />
            <p className="mt-4 text-zinc-400">Loading canvas...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!project) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-zinc-400">Project not found</p>
            <Link to="/dashboard" className="text-violet-400 hover:underline mt-2 block">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="flex items-center justify-center h-10 w-10 rounded-lg border border-zinc-800 hover:bg-zinc-800/50 transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-zinc-400" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-zinc-100">
                GTM Canvas
              </h1>
              <p className="text-sm text-zinc-500">{project.name}</p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex items-center gap-3">
            <Link
              to={`/icp/${projectId}`}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors',
                'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50'
              )}
            >
              <User className="h-4 w-4 text-violet-400" />
              <span className="text-sm text-zinc-300">ICP Profiles</span>
            </Link>
            <Link
              to={`/roadmap/${projectId}`}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors',
                'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50'
              )}
            >
              <Map className="h-4 w-4 text-emerald-400" />
              <span className="text-sm text-zinc-300">Roadmap</span>
            </Link>
          </div>
        </div>

        {/* Canvas Complete Status */}
        {canvas?.status === 'complete' && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <div>
              <p className="text-emerald-300 font-medium">
                Your GTM Canvas is complete!
              </p>
              <p className="text-sm text-zinc-400">
                You can now generate a launch roadmap or refine your ICP.
              </p>
            </div>
            <div className="ml-auto flex gap-2">
              <Link to={`/icp/${projectId}`}>
                <Button variant="outline" className="border-emerald-500/30">
                  Define ICP
                </Button>
              </Link>
              <Link to={`/roadmap/${projectId}`}>
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  Generate Roadmap
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* GTM Canvas */}
        <GTMCanvas
          canvas={canvas || null}
          onUpdate={handleUpdateField}
          onGenerateAll={handleGenerateAll}
          onGenerateField={handleGenerateField}
          isGenerating={isGeneratingAll || generateCanvasMutation.isPending}
          generatingField={generatingField}
        />
      </div>
    </DashboardLayout>
  )
}

