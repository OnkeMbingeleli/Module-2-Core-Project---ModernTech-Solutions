import api from './api'

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

function saveSession(payload) {
  localStorage.setItem(TOKEN_KEY, payload.token)
  localStorage.setItem(USER_KEY, JSON.stringify(payload.user))
  return payload
}

function normalizeRole(role) {
  return String(role || 'employee').trim().toLowerCase()
}

export default {
  async login(credentials) {
    const payload = await api.post('/auth/login', {
      email: credentials.email?.trim().toLowerCase(),
      password: credentials.password
    })

    return saveSession(payload)
  },

  async register(data) {
    return api.post('/auth/register', {
      email: data.email?.trim().toLowerCase(),
      password: data.password,
      role: normalizeRole(data.role)
    })
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },

  getCurrentUser() {
    const user = localStorage.getItem(USER_KEY)

    if (!user) {
      return null
    }

    try {
      return JSON.parse(user)
    } catch {
      return null
    }
  },

  getToken() {
    return localStorage.getItem(TOKEN_KEY)
  },

  isAuthenticated() {
    return Boolean(localStorage.getItem(TOKEN_KEY))
  }
}
