import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import {
  ArrowLeft,
  Loader2,
  Plus,
  Map,
  Layout,
  Users,
} from 'lucide-react'
import { DashboardLayout } from '../components/DashboardLayout'
import { PersonaCard } from '../components/icp/PersonaCard'
import { ICPWizard } from '../components/icp/ICPWizard'
import { Button } from '../components/ui/button'
import {
  useProject,
  useProductAnalysis,
  useIcpProfiles,
  useCreateIcpProfile,
  useUpdateIcpProfile,
  useDeleteIcpProfile,
  useGenerateIcp,
  useSetPrimaryIcp,
} from '../lib/api-client'
import { cn } from '../lib/utils'
import type { CreateIcpProfile, UpdateIcpProfile } from '@devgrowth/shared/schemas'

export const Route = createFileRoute('/icp/$projectId')({
  component: IcpPage,
})

function IcpPage() {
  const { projectId } = Route.useParams()
  const [showWizard, setShowWizard] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  const { data: projectData, isLoading: projectLoading } = useProject(projectId)
  const { data: analysisData } = useProductAnalysis(projectId)
  const {
    data: icpData,
    isLoading: icpLoading,
    refetch: refetchIcps,
  } = useIcpProfiles(projectId, {
    refetchInterval: isGenerating ? 2000 : undefined,
  })

  const createIcpMutation = useCreateIcpProfile()
  const updateIcpMutation = useUpdateIcpProfile()
  const deleteIcpMutation = useDeleteIcpProfile()
  const generateIcpMutation = useGenerateIcp()
  const setPrimaryMutation = useSetPrimaryIcp()

  const project = projectData?.data
  const analysis = analysisData?.data
  const profiles = icpData?.data || []

  const handleCreateIcp = async (data: CreateIcpProfile) => {
    await createIcpMutation.mutateAsync(data)
    setShowWizard(false)
  }

  const handleUpdateIcp = (profileId: string, updates: Partial<UpdateIcpProfile>) => {
    updateIcpMutation.mutate({ profileId, projectId, updates: updates as UpdateIcpProfile })
  }

  const handleDeleteIcp = (profileId: string) => {
    if (confirm('Are you sure you want to delete this persona?')) {
      deleteIcpMutation.mutate({ profileId, projectId })
    }
  }

  const handleGenerateWithAI = async () => {
    setIsGenerating(true)
    try {
      await generateIcpMutation.mutateAsync({
        projectId,
        productDescription: analysis?.targetAudience || project?.brandVoiceSummary,
      })
      // Poll for completion
      setTimeout(() => {
        refetchIcps()
        setIsGenerating(false)
        setShowWizard(false)
      }, 5000)
    } catch {
      setIsGenerating(false)
    }
  }

  const handleSetPrimary = (profileId: string) => {
    setPrimaryMutation.mutate({ profileId, projectId })
  }

  if (projectLoading || icpLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-violet-500 mx-auto" />
            <p className="mt-4 text-zinc-400">Loading ICP profiles...</p>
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
      <div className="max-w-5xl mx-auto">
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
                Ideal Customer Profiles
              </h1>
              <p className="text-sm text-zinc-500">{project.name}</p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex items-center gap-3">
            <Link
              to={`/canvas/${projectId}`}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors',
                'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50'
              )}
            >
              <Layout className="h-4 w-4 text-violet-400" />
              <span className="text-sm text-zinc-300">GTM Canvas</span>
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

        {/* Empty State or Profiles */}
        {profiles.length === 0 && !showWizard ? (
          <div className="text-center py-16 rounded-xl border-2 border-dashed border-zinc-800">
            <Users className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-zinc-300 mb-2">
              No Customer Profiles Yet
            </h3>
            <p className="text-zinc-500 mb-6 max-w-md mx-auto">
              Define your ideal customer profile to create targeted marketing
              that resonates.
            </p>
            <Button
              onClick={() => setShowWizard(true)}
              className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700"
            >
              <Plus className="h-4 w-4" />
              Create Your First ICP
            </Button>
          </div>
        ) : showWizard ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-zinc-200">
                Create New ICP
              </h2>
              <Button
                variant="outline"
                onClick={() => setShowWizard(false)}
                className="border-zinc-700"
              >
                Cancel
              </Button>
            </div>
            <ICPWizard
              projectId={projectId}
              productDescription={analysis?.targetAudience}
              onComplete={handleCreateIcp}
              onGenerateWithAI={handleGenerateWithAI}
              isGenerating={isGenerating}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Add New Button */}
            <div className="flex justify-between items-center">
              <p className="text-sm text-zinc-500">
                {profiles.length} persona{profiles.length !== 1 ? 's' : ''} defined
              </p>
              <Button
                onClick={() => setShowWizard(true)}
                variant="outline"
                className="border-violet-500/30 text-violet-300 hover:bg-violet-500/10"
              >
                <Plus className="h-4 w-4" />
                Add Persona
              </Button>
            </div>

            {/* Profile Cards */}
            <div className="grid gap-6 md:grid-cols-2">
              {profiles.map((profile) => (
                <PersonaCard
                  key={profile.id}
                  persona={profile}
                  onUpdate={(updates) => handleUpdateIcp(profile.id, updates)}
                  onDelete={() => handleDeleteIcp(profile.id)}
                  onSetPrimary={() => handleSetPrimary(profile.id)}
                />
              ))}
            </div>

            {/* Primary ICP Info */}
            {profiles.some((p) => p.isPrimary) && (
              <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/30">
                <p className="text-sm text-violet-300">
                  <strong>Tip:</strong> Your primary ICP is used for AI-generated content
                  and roadmap recommendations. You can change it anytime by clicking
                  the star icon on another persona.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

