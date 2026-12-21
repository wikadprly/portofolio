import type { SiteContent } from '@/types'

const API_URL = 'https://br-holy-frog-bi2ebi1b-wikaadmin.compute.c-5.ap-southeast-1.aws.neon.tech/'
const TOKEN_KEY = 'wikaprivat-token'

class ApiError extends Error {
  status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type ApiMessage = {
  message?: string
  token?: string
  username?: string
  content?: Partial<SiteContent>
  updatedAt?: string | null
}

async function request<T extends ApiMessage>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')

  const response = await fetch(`${API_URL}${path}`, { ...init, headers })
  const data = await response.json().catch(() => null) as T | null

  if (!response.ok) {
    throw new ApiError(data?.message ?? `Permintaan gagal (${response.status}).`, response.status)
  }
  if (!data) throw new ApiError('Respons server tidak dapat dibaca.', response.status)
  return data
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export async function getSiteContent() {
  const data = await request<ApiMessage>('content')
  return data.content ?? {}
}

export async function login(username: string, password: string) {
  const data = await request<ApiMessage>('login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
  if (!data.token) throw new ApiError('Server tidak mengembalikan token sesi.')
  return data.token
}

export async function getSession(token: string) {
  return request<ApiMessage>('admin/session', {}, token)
}

export async function getAdminContent(token: string) {
  const data = await request<ApiMessage>('admin/content', {}, token)
  if (!data.content) throw new ApiError('Konten admin tidak tersedia.')
  return data
}

export async function saveContent(content: SiteContent, token: string) {
  return request<ApiMessage>('admin/content', {
    method: 'PUT',
    body: JSON.stringify({ content }),
  }, token)
}

export async function changePassword(currentPassword: string, newPassword: string, token: string) {
  return request<ApiMessage>('admin/password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  }, token)
}
