import { useState, useEffect } from 'react'
import type { Task, TaskStatus, TaskPriority } from '@/types'
import { tasksApi } from '@/lib/api'
import { getErrorMessage } from '@/lib/utils'
import { Modal } from '@/components/ui/Modal'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/context/ToastContext'

interface TaskModalProps {
  open: boolean
  onClose: () => void
  onSuccess: (task: Task, isNew: boolean) => void
  projectId: string
  task?: Task
}

export function TaskModal({ open, onClose, onSuccess, projectId, task }: TaskModalProps) {
  const { toast } = useToast()
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'todo' as TaskStatus,
    priority: 'medium' as TaskPriority,
    assignee_id: '',
    due_date: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setForm({
        title: task?.title || '',
        description: task?.description || '',
        status: task?.status || 'todo',
        priority: task?.priority || 'medium',
        assignee_id: task?.assignee_id || '',
        due_date: task?.due_date || '',
      })
      setErrors({})
    }
  }, [open, task])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.title.trim()) e.title = 'Task title is required'
    if (form.title.length > 200) e.title = 'Title must be under 200 characters'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        priority: form.priority,
        assignee_id: form.assignee_id || undefined,
        due_date: form.due_date || undefined,
        ...(task ? { status: form.status } : {}),
      }
      const res = task
        ? await tasksApi.update(task.id, payload)
        : await tasksApi.create(projectId, payload)
      toast(task ? 'Task updated.' : 'Task created!', 'success')
      onSuccess(res.data, !task)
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
      title={task ? 'Edit task' : 'New task'}
      description={task ? 'Update task details.' : 'Add a task to this project.'}
      size="md"
    >
      <form onSubmit={handleSubmit} noValidate>
        <Input
          label="Title"
          placeholder="What needs to be done?"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          error={errors.title}
          autoFocus
        />
        <Textarea
          label="Description (optional)"
          placeholder="Add more details…"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
        />
        <div className="form-row">
          {task && (
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </Select>
          )}
          <Select
            label="Priority"
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
        </div>
        <div className="form-row">
          <Input
            label="Assignee ID (optional)"
            placeholder="User UUID"
            value={form.assignee_id}
            onChange={(e) => setForm({ ...form, assignee_id: e.target.value })}
          />
          <Input
            label="Due date (optional)"
            type="date"
            value={form.due_date}
            onChange={(e) => setForm({ ...form, due_date: e.target.value })}
          />
        </div>

        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {task ? 'Save changes' : 'Create task'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
