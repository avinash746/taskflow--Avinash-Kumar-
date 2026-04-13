import { useState, useEffect, useCallback } from 'react'
import { Plus, Search } from 'lucide-react'
import type { Project } from '@/types'
import { projectsApi } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { getErrorMessage } from '@/lib/utils'
import { Navbar } from '@/components/layout/Navbar'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { ProjectModal } from '@/components/projects/ProjectModal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Button } from '@/components/ui/Button'
import { PageLoader, EmptyState } from '@/components/ui/Spinner'

export function ProjectsPage() {
  const { user } = useAuth()
  const { toast } = useToast()

  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editProject, setEditProject] = useState<Project | undefined>()
  const [deleteProject, setDeleteProject] = useState<Project | undefined>()
  const [deleting, setDeleting] = useState(false)

  const fetchProjects = useCallback(async () => {
    try {
      setError(null)
      const res = await projectsApi.list()
      setProjects(res.data.projects ?? [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchProjects() }, [fetchProjects])

  const handleProjectCreated = (project: Project) => {
    if (editProject) {
      setProjects((prev) => prev.map((p) => (p.id === project.id ? project : p)))
      setEditProject(undefined)
    } else {
      setProjects((prev) => [project, ...prev])
    }
  }

  const handleEdit = (project: Project) => {
    setEditProject(project)
    setModalOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteProject) return
    setDeleting(true)
    try {
      await projectsApi.delete(deleteProject.id)
      setProjects((prev) => prev.filter((p) => p.id !== deleteProject.id))
      toast('Project deleted.', 'success')
      setDeleteProject(undefined)
    } catch (err) {
      toast(getErrorMessage(err), 'error')
    } finally {
      setDeleting(false)
    }
  }

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.description || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="app-layout">
      <Navbar />
      <main className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Projects</h1>
            <p className="page-subtitle">
              {projects.length > 0
                ? `${projects.length} ${projects.length === 1 ? 'project' : 'projects'}`
                : 'Get started by creating your first project.'}
            </p>
          </div>
          <Button onClick={() => { setEditProject(undefined); setModalOpen(true) }}>
            <Plus size={16} />
            New project
          </Button>
        </div>

        {projects.length > 0 && (
          <div className="search-bar">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search projects…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>
        )}

        {loading ? (
          <PageLoader />
        ) : error ? (
          <div className="error-state">
            <p>{error}</p>
            <Button variant="secondary" onClick={fetchProjects}>Retry</Button>
          </div>
        ) : filtered.length === 0 ? (
          projects.length === 0 ? (
            <EmptyState
              title="No projects yet"
              description="Create a project to start tracking tasks and collaborating with your team."
              action={
                <Button onClick={() => setModalOpen(true)}>
                  <Plus size={16} /> Create your first project
                </Button>
              }
            />
          ) : (
            <EmptyState title="No projects match your search" description="Try a different keyword." />
          )
        ) : (
          <div className="projects-grid">
            {filtered.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={handleEdit}
                onDelete={setDeleteProject}
                isOwner={project.owner_id === user?.id}
              />
            ))}
          </div>
        )}
      </main>

      <ProjectModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditProject(undefined) }}
        onSuccess={handleProjectCreated}
        project={editProject}
      />

      <ConfirmDialog
        open={!!deleteProject}
        onClose={() => setDeleteProject(undefined)}
        onConfirm={handleDeleteConfirm}
        title="Delete project"
        description={`Are you sure you want to delete "${deleteProject?.name}"? This will also delete all tasks in the project. This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  )
}
