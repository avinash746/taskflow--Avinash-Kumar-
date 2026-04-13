import { useState, useEffect } from 'react'
import type { Project } from '@/types'
import { projectsApi } from '@/lib/api'
import { getErrorMessage } from '@/lib/utils'
import { Modal } from '@/components/ui/Modal'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/context/ToastContext'

interface ProjectModalProps {
  open: boolean
  onClose: () => void
  onSuccess: (project: Project) => void
  project?: Project // if provided, we're editing
}

export function ProjectModal({ open, onClose, onSuccess, project }: ProjectModalProps) {
  const { toast } = useToast()
  const [form, setForm] = useState({ name: '', description: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setForm({ name: project?.name || '', description: project?.description || '' })
      setErrors({})
    }
  }, [open, project])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Project name is required'
    if (form.name.length > 80) e.name = 'Name must be under 80 characters'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      const payload = { name: form.name.trim(), description: form.description.trim() || undefined }
      const res = project
        ? await projectsApi.update(project.id, payload)
        : await projectsApi.create(payload)
      toast(project ? 'Project updated.' : 'Project created!', 'success')
      onSuccess(res.data)
      onClose()
    } catch (err) {
      toast(getErrorMessage(err), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project ? 'Edit project' : 'New project'}
      description={project ? 'Update project details.' : 'Create a new project to organize your tasks.'}
      size="md"
    >
      <form onSubmit={handleSubmit} noValidate>
        <Input
          label="Project name"
          placeholder="e.g. Website Redesign"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          error={errors.name}
          autoFocus
        />
        <Textarea
          label="Description (optional)"
          placeholder="What's this project about?"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
        />
        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {project ? 'Save changes' : 'Create project'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
