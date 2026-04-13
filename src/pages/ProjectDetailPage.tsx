import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Plus, ArrowLeft, Pencil, Trash2, MoreHorizontal } from 'lucide-react'
import type { Project, Task, TaskStatus } from '@/types'
import { projectsApi, tasksApi } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { getErrorMessage } from '@/lib/utils'
import { Navbar } from '@/components/layout/Navbar'
import { TaskCard } from '@/components/tasks/TaskCard'
import { TaskModal } from '@/components/tasks/TaskModal'
import { TaskFilters } from '@/components/tasks/TaskFilters'
import { ProjectModal } from '@/components/projects/ProjectModal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Button } from '@/components/ui/Button'
import { PageLoader, EmptyState } from '@/components/ui/Spinner'
import { StatusBadge } from '@/components/ui/Badge'
import { useState as useMenuState, useRef, useEffect as useMenuEffect } from 'react'

function ProjectActionsMenu({
  onEdit,
  onDelete,
}: {
  onEdit: () => void
  onDelete: () => void
}) {
  const [open, setOpen] = useMenuState(false)
  const ref = useRef<HTMLDivElement>(null)
  useMenuEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  return (
    <div className="project-actions-menu" ref={ref}>
      <button className="icon-btn" onClick={() => setOpen(!open)}>
        <MoreHorizontal size={18} />
      </button>
      {open && (
        <div className="dropdown">
          <button className="dropdown-item" onClick={() => { setOpen(false); onEdit() }}>
            <Pencil size={14} /> Edit project
          </button>
          <button className="dropdown-item danger" onClick={() => { setOpen(false); onDelete() }}>
            <Trash2 size={14} /> Delete project
          </button>
        </div>
      )}
    </div>
  )
}

const STATUS_COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: 'todo', label: 'To Do' },
  { status: 'in_progress', label: 'In Progress' },
  { status: 'done', label: 'Done' },
]

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()

  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('')
  const [assigneeFilter, setAssigneeFilter] = useState('')

  // Modals
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [editTask, setEditTask] = useState<Task | undefined>()
  const [deleteTask, setDeleteTask] = useState<Task | undefined>()
  const [deletingTask, setDeletingTask] = useState(false)
  const [projectModalOpen, setProjectModalOpen] = useState(false)
  const [deleteProjectOpen, setDeleteProjectOpen] = useState(false)
  const [deletingProject, setDeletingProject] = useState(false)

  const fetchProject = useCallback(async () => {
    if (!id) return
    try {
      setError(null)
      const res = await projectsApi.get(id)
      setProject(res.data)
      setTasks(res.data.tasks ?? [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { fetchProject() }, [fetchProject])

  const handleTaskSuccess = (task: Task, isNew: boolean) => {
    if (isNew) {
      setTasks((prev) => [task, ...prev])
    } else {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)))
    }
    setEditTask(undefined)
  }

  const handleStatusChange = async (task: Task, newStatus: TaskStatus) => {
    // Optimistic update
    setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: newStatus } : t))
    try {
      const res = await tasksApi.update(task.id, { status: newStatus })
      setTasks((prev) => prev.map((t) => t.id === task.id ? res.data : t))
    } catch (err) {
      // Revert on error
      setTasks((prev) => prev.map((t) => t.id === task.id ? task : t))
      toast(getErrorMessage(err), 'error')
    }
  }

  const handleDeleteTask = async () => {
    if (!deleteTask) return
    setDeletingTask(true)
    try {
      await tasksApi.delete(deleteTask.id)
      setTasks((prev) => prev.filter((t) => t.id !== deleteTask.id))
      toast('Task deleted.', 'success')
      setDeleteTask(undefined)
    } catch (err) {
      toast(getErrorMessage(err), 'error')
    } finally {
      setDeletingTask(false)
    }
  }

  const handleDeleteProject = async () => {
    if (!project) return
    setDeletingProject(true)
    try {
      await projectsApi.delete(project.id)
      toast('Project deleted.', 'success')
      navigate('/projects')
    } catch (err) {
      toast(getErrorMessage(err), 'error')
      setDeletingProject(false)
    }
  }

  // Apply client-side filters
  const filteredTasks = tasks.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false
    if (assigneeFilter && !t.assignee_id?.includes(assigneeFilter)) return false
    return true
  })

  const isOwner = project?.owner_id === user?.id

  if (loading) return (
    <div className="app-layout">
      <Navbar />
      <main className="page-content"><PageLoader /></main>
    </div>
  )

  if (error || !project) return (
    <div className="app-layout">
      <Navbar />
      <main className="page-content">
        <div className="error-state">
          <p>{error || 'Project not found.'}</p>
          <Button variant="secondary" onClick={() => navigate('/projects')}>Back to projects</Button>
        </div>
      </main>
    </div>
  )

  return (
    <div className="app-layout">
      <Navbar />
      <main className="page-content">
        <div className="project-detail-header">
          <Link to="/projects" className="back-link">
            <ArrowLeft size={16} /> Projects
          </Link>
          <div className="project-detail-title-row">
            <div>
              <h1 className="page-title">{project.name}</h1>
              {project.description && <p className="page-subtitle">{project.description}</p>}
            </div>
            <div className="project-detail-actions">
              <Button
                onClick={() => { setEditTask(undefined); setTaskModalOpen(true) }}
                size="md"
              >
                <Plus size={16} /> New task
              </Button>
              {isOwner && (
                <ProjectActionsMenu
                  onEdit={() => setProjectModalOpen(true)}
                  onDelete={() => setDeleteProjectOpen(true)}
                />
              )}
            </div>
          </div>
        </div>

        <TaskFilters
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          assigneeFilter={assigneeFilter}
          onAssigneeChange={setAssigneeFilter}
          totalCount={tasks.length}
          filteredCount={filteredTasks.length}
        />

        {tasks.length === 0 ? (
          <EmptyState
            title="No tasks yet"
            description="Add tasks to start tracking work in this project."
            action={
              <Button onClick={() => setTaskModalOpen(true)}>
                <Plus size={16} /> Add first task
              </Button>
            }
          />
        ) : (
          <div className="board">
            {STATUS_COLUMNS.map(({ status }) => {
              const col = filteredTasks.filter((t) => t.status === status)
              return (
                <div key={status} className="board-column">
                  <div className="board-column-header">
                    <StatusBadge status={status} />
                    <span className="board-count">{col.length}</span>
                  </div>
                  <div className="board-column-body">
                    {col.length === 0 ? (
                      <p className="board-empty">No tasks</p>
                    ) : (
                      col.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onEdit={(t) => { setEditTask(t); setTaskModalOpen(true) }}
                          onDelete={setDeleteTask}
                          onStatusChange={handleStatusChange}
                        />
                      ))
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      <TaskModal
        open={taskModalOpen}
        onClose={() => { setTaskModalOpen(false); setEditTask(undefined) }}
        onSuccess={handleTaskSuccess}
        projectId={project.id}
        task={editTask}
      />

      <ConfirmDialog
        open={!!deleteTask}
        onClose={() => setDeleteTask(undefined)}
        onConfirm={handleDeleteTask}
        title="Delete task"
        description={`Are you sure you want to delete "${deleteTask?.title}"?`}
        loading={deletingTask}
      />

      <ProjectModal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onSuccess={(updated) => setProject(updated)}
        project={project}
      />

      <ConfirmDialog
        open={deleteProjectOpen}
        onClose={() => setDeleteProjectOpen(false)}
        onConfirm={handleDeleteProject}
        title="Delete project"
        description={`Delete "${project.name}" and all its tasks? This cannot be undone.`}
        loading={deletingProject}
      />
    </div>
  )
}
