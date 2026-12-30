import api from '@/lib/axios'

export const chatApi = {
  ask:        (data)       => api.post('/chat/ask', data).then(r => r.data),
  getHistory: (documentId) => api.get(`/chat/history/${documentId}`).then(r => r.data),
}
