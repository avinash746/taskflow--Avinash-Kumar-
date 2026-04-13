/**
 * Pure in-memory mock using axios-mock-adapter.
 * Zero dependencies on service workers, browser APIs, or ports.
 * Works 100% in JS memory — guaranteed no Network Error.
 */
import MockAdapter from 'axios-mock-adapter'
import type { AxiosRequestConfig } from 'axios'
import { api } from '../api'
import type { User, Project, Task } from '@/types'

// ─── Seed Data ────────────────────────────────────────────────────────────────

const seedUser: User = {
  id: 'user-seed-001',
  name: 'Jane Doe',
  email: 'test@example.com',
  created_at: '2026-01-01T00:00:00Z',
}

let users: User[] = [seedUser]

let projects: Project[] = [
  {
    id: 'proj-001',
    name: 'Website Redesign',
    description: 'Q2 redesign of the marketing site',
    owner_id: 'user-seed-001',
    created_at: '2026-03-01T10:00:00Z',
  },
  {
    id: 'proj-002',
    name: 'Mobile App v2',
    description: 'Next version of the mobile app',
    owner_id: 'user-seed-001',
    created_at: '2026-03-15T10:00:00Z',
  },
]

let tasks: Task[] = [
  {
    id: 'task-001',
    title: 'Design homepage hero',
    description: 'Create new hero section with animations',
    status: 'in_progress',
    priority: 'high',
    project_id: 'proj-001',
    assignee_id: 'user-seed-001',
    assignee: seedUser,
    due_date: '2026-04-20',
    created_at: '2026-03-05T00:00:00Z',
    updated_at: '2026-03-05T00:00:00Z',
  },
  {
    id: 'task-002',
    title: 'Set up CI/CD pipeline',
    description: 'Configure GitHub Actions for automated deploys',
    status: 'todo',
    priority: 'medium',
    project_id: 'proj-001',
    due_date: '2026-04-30',
    created_at: '2026-03-06T00:00:00Z',
    updated_at: '2026-03-06T00:00:00Z',
  },
  {
    id: 'task-003',
    title: 'Update copy for About page',
    description: 'Refresh the company story and team bios',
    status: 'done',
    priority: 'low',
    project_id: 'proj-001',
    created_at: '2026-03-07T00:00:00Z',
    updated_at: '2026-03-08T00:00:00Z',
  },
  {
    id: 'task-004',
    title: 'Implement push notifications',
    description: 'Add push notification support for iOS and Android',
    status: 'todo',
    priority: 'high',
    project_id: 'proj-002',
    created_at: '2026-03-20T00:00:00Z',
    updated_at: '2026-03-20T00:00:00Z',
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

function makeToken(user: User) {
  return `mock.${btoa(JSON.stringify({ user_id: user.id, email: user.email }))}.sig`
}

function getUser(config: AxiosRequestConfig): User | null {
  try {
    const auth = (config.headers as Record<string, string>)?.['Authorization'] ?? ''
    const token = auth.replace('Bearer ', '')
    if (!token.startsWith('mock.')) return null
    const { user_id } = JSON.parse(atob(token.split('.')[1]))
    return users.find((u) => u.id === user_id) ?? null
  } catch {
    return null
  }
}

// ─── Mock Setup ───────────────────────────────────────────────────────────────

export function setupMocks() {
  // passThrough = false means unmatched routes throw — helps catch bugs
  const mock = new MockAdapter(api, { delayResponse: 250 })

  // ── Auth ──────────────────────────────────────────────────────────────────

  mock.onPost('/auth/register').reply((cfg) => {
    const { name, email, password } = JSON.parse(cfg.data)
    if (!name || !email || !password)
      return [400, { error: 'validation failed', fields: { email: 'is required' } }]
    if (users.find((u) => u.email === email))
      return [400, { error: 'validation failed', fields: { email: 'already in use' } }]
    const user: User = { id: uuid(), name, email, created_at: new Date().toISOString() }
    users.push(user)
    return [201, { token: makeToken(user), user }]
  })

  mock.onPost('/auth/login').reply((cfg) => {
    const { email } = JSON.parse(cfg.data)
    const user = users.find((u) => u.email === email)
    if (!user) return [401, { error: 'unauthorized' }]
    return [200, { token: makeToken(user), user }]
  })

  // ── Projects ──────────────────────────────────────────────────────────────

  mock.onGet('/projects').reply((cfg) => {
    const user = getUser(cfg)
    if (!user) return [401, { error: 'unauthorized' }]
    const visible = projects.filter(
      (p) => p.owner_id === user.id ||
        tasks.some((t) => t.project_id === p.id && t.assignee_id === user.id)
    )
    return [200, { projects: visible }]
  })

  mock.onPost('/projects').reply((cfg) => {
    const user = getUser(cfg)
    if (!user) return [401, { error: 'unauthorized' }]
    const { name, description } = JSON.parse(cfg.data)
    if (!name) return [400, { error: 'validation failed', fields: { name: 'is required' } }]
    const project: Project = {
      id: uuid(), name, description,
      owner_id: user.id,
      created_at: new Date().toISOString(),
    }
    projects.unshift(project)
    return [201, project]
  })

  mock.onGet(/\/projects\/[^/]+$/).reply((cfg) => {
    const user = getUser(cfg)
    if (!user) return [401, { error: 'unauthorized' }]
    const id = cfg.url!.split('/').pop()!
    const project = projects.find((p) => p.id === id)
    if (!project) return [404, { error: 'not found' }]
    return [200, { ...project, tasks: tasks.filter((t) => t.project_id === id) }]
  })

  mock.onPatch(/\/projects\/[^/]+$/).reply((cfg) => {
    const user = getUser(cfg)
    if (!user) return [401, { error: 'unauthorized' }]
    const id = cfg.url!.split('/').pop()!
    const project = projects.find((p) => p.id === id)
    if (!project) return [404, { error: 'not found' }]
    if (project.owner_id !== user.id) return [403, { error: 'forbidden' }]
    Object.assign(project, JSON.parse(cfg.data))
    return [200, project]
  })

  mock.onDelete(/\/projects\/[^/]+$/).reply((cfg) => {
    const user = getUser(cfg)
    if (!user) return [401, { error: 'unauthorized' }]
    const id = cfg.url!.split('/').pop()!
    const idx = projects.findIndex((p) => p.id === id)
    if (idx === -1) return [404, { error: 'not found' }]
    if (projects[idx].owner_id !== user.id) return [403, { error: 'forbidden' }]
    projects.splice(idx, 1)
    tasks = tasks.filter((t) => t.project_id !== id)
    return [204, null]
  })

  // ── Tasks ─────────────────────────────────────────────────────────────────

  mock.onGet(/\/projects\/[^/]+\/tasks/).reply((cfg) => {
    const user = getUser(cfg)
    if (!user) return [401, { error: 'unauthorized' }]
    const projectId = cfg.url!.split('/')[2]
    let result = tasks.filter((t) => t.project_id === projectId)
    if (cfg.params?.status) result = result.filter((t) => t.status === cfg.params.status)
    if (cfg.params?.assignee) result = result.filter((t) => t.assignee_id === cfg.params.assignee)
    return [200, { tasks: result }]
  })

  mock.onPost(/\/projects\/[^/]+\/tasks/).reply((cfg) => {
    const user = getUser(cfg)
    if (!user) return [401, { error: 'unauthorized' }]
    const projectId = cfg.url!.split('/')[2]
    const { title, description, priority, assignee_id, due_date } = JSON.parse(cfg.data)
    if (!title) return [400, { error: 'validation failed', fields: { title: 'is required' } }]
    const task: Task = {
      id: uuid(), title, description,
      status: 'todo',
      priority: priority ?? 'medium',
      project_id: projectId,
      assignee_id,
      assignee: assignee_id ? users.find((u) => u.id === assignee_id) : undefined,
      due_date,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    tasks.unshift(task)
    return [201, task]
  })

  mock.onPatch(/\/tasks\/[^/]+$/).reply((cfg) => {
    const user = getUser(cfg)
    if (!user) return [401, { error: 'unauthorized' }]
    const id = cfg.url!.split('/').pop()!
    const task = tasks.find((t) => t.id === id)
    if (!task) return [404, { error: 'not found' }]
    const body = JSON.parse(cfg.data)
    Object.assign(task, body, { updated_at: new Date().toISOString() })
    if (body.assignee_id) task.assignee = users.find((u) => u.id === body.assignee_id)
    return [200, task]
  })

  mock.onDelete(/\/tasks\/[^/]+$/).reply((cfg) => {
    const user = getUser(cfg)
    if (!user) return [401, { error: 'unauthorized' }]
    const id = cfg.url!.split('/').pop()!
    const idx = tasks.findIndex((t) => t.id === id)
    if (idx === -1) return [404, { error: 'not found' }]
    tasks.splice(idx, 1)
    return [204, null]
  })

  console.log('%c[Mock API] Active ✓ — in-memory, no service worker', 'color: #5daf7a; font-weight: bold')
}
