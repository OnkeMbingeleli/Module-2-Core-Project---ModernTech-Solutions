import axios from 'axios'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '')

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

function extractErrorMessage(error) {
  const payload = error?.response?.data

  if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
    return payload.errors.join(' ')
  }

  return (
    payload?.error ||
    payload?.message ||
    error?.message ||
    'Something went wrong while talking to the API.'
  )
}

async function unwrap(request) {
  try {
    const response = await request
    return response.data
  } catch (error) {
    throw new Error(extractErrorMessage(error))
  }
}

const api = {
  baseURL: API_BASE_URL,
  get(url, config) {
    return unwrap(client.get(url, config))
  },
  post(url, data, config) {
    return unwrap(client.post(url, data, config))
  },
  put(url, data, config) {
    return unwrap(client.put(url, data, config))
  },
  patch(url, data, config) {
    return unwrap(client.patch(url, data, config))
  },
  delete(url, config) {
    return unwrap(client.delete(url, config))
  }
}

export default api
