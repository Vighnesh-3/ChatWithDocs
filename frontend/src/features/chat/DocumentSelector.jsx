import { useQuery } from '@tanstack/react-query'
import { ChevronDown, FileText } from 'lucide-react'
import { documentsApi } from '@/api/documents'
import { Spinner } from '@/components/ui/Spinner'

export function DocumentSelector({ selectedId, onSelect }) {
  const { data: docs = [], isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: documentsApi.getAll,
    select: (d) => d.filter(doc => doc.status === 'Ready'),
  })

  if (isLoading) return <Spinner size="sm" />

  if (docs.length === 0) return (
    <p className="text-sm text-ink-faint">
      No ready documents — <a href="/documents" className="text-brand hover:underline">upload one first</a>
    </p>
  )

  const selected = docs.find(d => d.id === selectedId)

  return (
    <div className="relative">
      <div className="flex items-center gap-2 bg-surface-2 border border-surface-4 rounded-xl px-3 py-2 cursor-pointer hover:border-brand/50 transition-colors group">
        <FileText size={14} className="text-ink-muted shrink-0" />
        <select
  value={selectedId ?? ''}
  onChange={(e) => onSelect(e.target.value || null)}
  className="appearance-none bg-surface-2 text-sm text-ink pr-5 cursor-pointer focus:outline-none w-full max-w-[300px] truncate"
>
  <option value="" className="bg-surface-2 text-ink">Select a document…</option>
  {docs.map(doc => (
    <option key={doc.id} value={doc.id} className="bg-surface-2 text-ink">
      {doc.originalFileName}
    </option>
  ))}
</select>
        <ChevronDown size={13} className="text-ink-muted shrink-0 -ml-4 pointer-events-none" />
      </div>
    </div>
  )
}
