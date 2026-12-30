import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText } from 'lucide-react'
import { clsx } from 'clsx'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { documentsApi } from '@/api/documents'
import { Spinner } from '@/components/ui/Spinner'

export function UploadDropzone() {
  const qc = useQueryClient()
  const [progress, setProgress] = useState(null)

  const mutation = useMutation({
    mutationFn: (file) => {
      const fd = new FormData()
      fd.append('file', file)
      return documentsApi.upload(fd)
    },
    onSuccess: () => {
      toast.success('Upload complete — processing started')
      qc.invalidateQueries({ queryKey: ['documents'] })
      setProgress(null)
    },
    onError: (err) => {
      toast.error(err.response?.data?.error ?? 'Upload failed')
      setProgress(null)
    },
  })

  const onDrop = useCallback((accepted) => {
    if (!accepted[0]) return
    setProgress('uploading')
    mutation.mutate(accepted[0])
  }, [mutation])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024,
    disabled: mutation.isPending,
    onDropRejected: (rejections) => {
      const msg = rejections[0]?.errors[0]?.message ?? 'File rejected'
      toast.error(msg)
    },
  })

  return (
    <div
      {...getRootProps()}
      className={clsx(
        'relative border-2 border-dashed rounded-2xl px-8 py-10 text-center cursor-pointer transition-all duration-200',
        isDragActive
          ? 'border-brand bg-brand/10 scale-[1.01]'
          : 'border-surface-4 hover:border-brand/50 hover:bg-surface-2/50',
        mutation.isPending && 'cursor-not-allowed opacity-60'
      )}
    >
      <input {...getInputProps()} />

      <div className="flex flex-col items-center gap-3">
        {mutation.isPending ? (
          <>
            <Spinner size="lg" />
            <p className="text-sm text-ink-muted">Uploading…</p>
          </>
        ) : (
          <>
            <div className={clsx(
              'w-12 h-12 rounded-xl flex items-center justify-center transition-colors',
              isDragActive ? 'bg-brand/20' : 'bg-surface-3'
            )}>
              {isDragActive ? (
                <FileText size={22} className="text-brand" />
              ) : (
                <Upload size={22} className="text-ink-muted" />
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-ink">
                {isDragActive ? 'Drop your PDF here' : 'Upload a PDF'}
              </p>
              <p className="text-xs text-ink-faint mt-1">Drag & drop or click — up to 50 MB</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
