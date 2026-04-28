import axios from 'axios'
import toast from 'react-hot-toast'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('nutq_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  error => Promise.reject(error)
)

// Response interceptor — handle errors globally
api.interceptors.response.use(
  response => response,
  error => {
    const status = error.response?.status
    const msg    = error.response?.data?.message

    if (status === 401) {
      localStorage.removeItem('nutq_token')
      window.location.href = '/login'
    } else if (status === 429) {
      toast.error('الطلبات كثيرة — حاول لاحقاً')
    } else if (status >= 500) {
      toast.error('خطأ في الخادم — حاول لاحقاً')
    } else if (msg) {
      toast.error(msg)
    }

    return Promise.reject(error)
  }
)

export default api

/* ── Service helpers ── */

export const authService = {
  login:    data => api.post('/auth/login', data),
  register: data => api.post('/auth/register', data),
  me:       ()   => api.get('/auth/me'),
}

export const recordingService = {
  upload:  formData => api.post('/recordings/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getAll:  ()       => api.get('/recordings'),
  getById: id       => api.get(`/recordings/${id}`),
}

export const analysisService = {
  transcribe: recordingId => api.post(`/analysis/transcribe/${recordingId}`),
  pronounce:  data        => api.post('/analysis/pronunciation', data),
}

export const chatService = {
  send:       data => api.post('/chat/message', data),
  getHistory: ()   => api.get('/chat/history'),
}

export const progressService = {
  get:    ()   => api.get('/progress'),
  update: data => api.post('/progress/session', data),
}
