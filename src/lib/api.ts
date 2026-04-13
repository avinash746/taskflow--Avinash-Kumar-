import axios from 'axios'
import type { AuthResponse, Project, Task, TaskStatus, TaskPriority, User } from '@/types'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('taskflow_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('taskflow_token')
      localStorage.removeItem('taskflow_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<AuthResponse>('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', data),
}

// Projects
export const projectsApi = {
  list: () => api.get<{ projects: Project[] }>('/projects'),
  get: (id: string) => api.get<Project>(`/projects/${id}`),
  create: (data: { name: string; description?: string }) =>
    api.post<Project>('/projects', data),
  update: (id: string, data: { name?: string; description?: string }) =>
    api.patch<Project>(`/projects/${id}`, data),
  delete: (id: string) => api.delete(`/projects/${id}`),
  getStats: (id: string) => api.get(`/projects/${id}/stats`),
}

// Tasks
export const tasksApi = {
  list: (projectId: string, filters?: { status?: TaskStatus; assignee?: string }) =>
    api.get<{ tasks: Task[] }>(`/projects/${projectId}/tasks`, { params: filters }),
  create: (
    projectId: string,
    data: {
      title: string
      description?: string
      priority?: TaskPriority
      assignee_id?: string
      due_date?: string
    }
  ) => api.post<Task>(`/projects/${projectId}/tasks`, data),
  update: (
    id: string,
    data: {
      title?: string
      description?: string
      status?: TaskStatus
      priority?: TaskPriority
      assignee_id?: string
      due_date?: string
    }
  ) => api.patch<Task>(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
}

// Users
export const usersApi = {
  getMe: () => api.get<User>('/users/me'),
}
