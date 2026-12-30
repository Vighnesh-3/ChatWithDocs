import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { FileText, MessageSquare, Trash2, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { documentsApi } from '@/api/documents'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Spinner } from '@/components/ui/Spinner'

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 ** 2) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 ** 2).toFixed(1) + ' MB'
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export function DocumentList() {
  const navigate = useNavigate()
  const qc = useQueryClient()

  const { data: docs = [], isLoading, isError } = useQuery({
    queryKey: ['documents'],
    queryFn: documentsApi.getAll,
    // poll every 4s while any document is still processing
    refetchInterval: (query) => {
      const data = query.state.data ?? []
      return data.some(d => d.status === 'Processing' || d.status === 'Pending') ? 4000 : false
    },
  })

  const deleteMutation = useMutation({
    mutationFn: documentsApi.delete,
    onSuccess: () => {
      toast.success('Document deleted')
      qc.invalidateQueries({ queryKey: ['documents'] })
    },
    onError: () => toast.error('Delete failed'),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center py-16">
      <Spinner size="lg" />
    </div>
  )

  if (isError) return (
    <div className="flex flex-col items-center gap-2 py-16 text-danger">
      <AlertCircle size={24} />
      <p className="text-sm">Failed to load documents</p>
    </div>
  )

  if (docs.length === 0) return (
    <div className="flex flex-col items-center gap-3 py-16 text-ink-faint">
      <FileText size={32} strokeWidth={1.2} />
      <p className="text-sm">No documents yet — upload your first PDF above</p>
    </div>
  )

  return (
    <div className="flex flex-col gap-2">
      {docs.map(doc => (
        <div
          key={doc.id}
          className="card flex items-center gap-4 px-5 py-4 group hover:border-surface-4 transition-all duration-150 animate-fade-in"
        >
          {/* Icon */}
          <div className="w-9 h-9 rounded-lg bg-surface-3 flex items-center justify-center shrink-0">
            <FileText size={16} className="text-ink-muted" />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-ink truncate">{doc.originalFileName}</p>
            <p className="text-xs text-ink-faint mt-0.5">
              {formatBytes(doc.fileSizeBytes)}
              {doc.totalChunks > 0 && ` · ${doc.totalChunks} chunks`}
              {' · '}{formatDate(doc.createdAt)}
            </p>
          </div>

          {/* Status */}
          <StatusBadge status={doc.status} />

          {/* Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {doc.status === 'Ready' && (
              <button
                onClick={() => navigate(`/chat?doc=${doc.id}`)}
                title="Chat with this document"
                className="p-2 rounded-lg text-ink-muted hover:text-brand hover:bg-brand/10 transition-all"
              >
                <MessageSquare size={15} />
              </button>
            )}
            <button
              onClick={() => {
                if (confirm(`Delete "${doc.originalFileName}"?`))
                  deleteMutation.mutate(doc.id)
              }}
              title="Delete"
              className="p-2 rounded-lg text-ink-muted hover:text-danger hover:bg-danger/10 transition-all"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
