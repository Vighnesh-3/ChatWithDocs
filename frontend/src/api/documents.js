import api from '@/lib/axios'

export const documentsApi = {
  upload:  (formData) => api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data),

  getAll:  ()         => api.get('/documents').then(r => r.data),
  getById: (id)       => api.get(`/documents/${id}`).then(r => r.data),
  delete:  (id)       => api.delete(`/documents/${id}`),
}
