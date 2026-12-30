import { UploadDropzone } from '@/features/documents/UploadDropzone'
import { DocumentList } from '@/features/documents/DocumentList'

export default function DocumentsPage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-ink">Documents</h1>
        <p className="text-sm text-ink-muted mt-1">Upload PDFs and ask AI questions about them</p>
      </div>

      <UploadDropzone />

      <div className="mt-8">
        <h2 className="text-sm font-medium text-ink-muted uppercase tracking-wider mb-3">
          Your documents
        </h2>
        <DocumentList />
      </div>
    </div>
  )
}
