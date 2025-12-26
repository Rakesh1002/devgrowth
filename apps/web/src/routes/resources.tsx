import { createFileRoute } from '@tanstack/react-router'
import { DashboardLayout } from '../components/DashboardLayout'
import { ResourceLibrary } from '../components/resources/ResourceLibrary'

export const Route = createFileRoute('/resources')({
  component: ResourcesPage,
})

function ResourcesPage() {
  return (
    <DashboardLayout>
      <ResourceLibrary />
    </DashboardLayout>
  )
}

