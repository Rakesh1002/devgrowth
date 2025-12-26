import { useState } from 'react'
import { motion } from 'framer-motion'
import { Folder, Plus, Check, Loader2 } from 'lucide-react'
import { Button } from '../../ui/button'
import { Input } from '../../ui/input'
import { Label } from '../../ui/label'
import { useProjects, useCreateProject } from '../../../lib/api-client'
import { cn } from '../../../lib/utils'

interface ProjectStepProps {
  selectedProjectId: string | null
  onProjectSelect: (projectId: string) => void
}

export function ProjectStep({
  selectedProjectId,
  onProjectSelect,
}: ProjectStepProps) {
  const { data: projectsData, isLoading } = useProjects()
  const createProjectMutation = useCreateProject()
  
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [newProjectUrl, setNewProjectUrl] = useState('')

  const projects = projectsData?.data || []

  const handleCreateProject = async () => {
    if (!newProjectName.trim()) return

    try {
      const result = await createProjectMutation.mutateAsync({
        name: newProjectName.trim(),
        websiteUrl: newProjectUrl.trim() || undefined,
      })
      onProjectSelect(result.data.id)
      setShowCreateForm(false)
      setNewProjectName('')
      setNewProjectUrl('')
    } catch (error) {
      console.error('Failed to create project:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h2 className="text-3xl font-bold text-zinc-100 mb-3">
          Select Your Project
        </h2>
        <p className="text-zinc-400">
          Choose an existing project or create a new one to build your GTM strategy.
        </p>
      </motion.div>

      {/* Existing Projects */}
      {projects.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3 mb-6"
        >
          {projects.map((project: any) => (
            <button
              key={project.id}
              onClick={() => onProjectSelect(project.id)}
              className={cn(
                'w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left',
                selectedProjectId === project.id
                  ? 'bg-violet-500/10 border-violet-500/50'
                  : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
              )}
            >
              <div
                className={cn(
                  'w-10 h-10 rounded-lg flex items-center justify-center',
                  selectedProjectId === project.id
                    ? 'bg-violet-500/20'
                    : 'bg-zinc-800'
                )}
              >
                <Folder
                  className={cn(
                    'h-5 w-5',
                    selectedProjectId === project.id
                      ? 'text-violet-400'
                      : 'text-zinc-400'
                  )}
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-zinc-100 truncate">
                  {project.name}
                </h3>
                {project.websiteUrl && (
                  <p className="text-sm text-zinc-500 truncate">
                    {project.websiteUrl}
                  </p>
                )}
              </div>
              {selectedProjectId === project.id && (
                <Check className="h-5 w-5 text-violet-400 flex-shrink-0" />
              )}
            </button>
          ))}
        </motion.div>
      )}

      {/* Create New Project */}
      {showCreateForm ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/50"
        >
          <h3 className="text-lg font-semibold text-zinc-100 mb-4">
            Create New Project
          </h3>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-zinc-200">
                Project Name *
              </Label>
              <Input
                id="name"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="My Awesome SaaS"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="url" className="text-zinc-200">
                Website URL (optional)
              </Label>
              <Input
                id="url"
                value={newProjectUrl}
                onChange={(e) => setNewProjectUrl(e.target.value)}
                placeholder="https://myproduct.com"
                className="mt-1.5"
              />
              <p className="text-xs text-zinc-500 mt-1">
                We'll analyze your website to understand your product better.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setShowCreateForm(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateProject}
                disabled={!newProjectName.trim() || createProjectMutation.isPending}
                className="flex-1 bg-gradient-to-r from-violet-600 to-purple-600"
              >
                {createProjectMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Create Project'
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          onClick={() => setShowCreateForm(true)}
          className="w-full flex items-center justify-center gap-2 p-4 rounded-xl border border-dashed border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>Create New Project</span>
        </motion.button>
      )}
    </div>
  )
}

