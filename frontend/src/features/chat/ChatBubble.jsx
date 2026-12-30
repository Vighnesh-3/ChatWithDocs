import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { clsx } from 'clsx'
import { BookOpen } from 'lucide-react'

export function ChatBubble({ message }) {
  const isUser = message.role === 'user'

  return (
    <div className={clsx('flex gap-3 animate-slide-up', isUser && 'flex-row-reverse')}>
      {/* Avatar */}
      <div className={clsx(
        'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 text-xs font-semibold',
        isUser ? 'bg-brand/20 text-brand' : 'bg-surface-3 text-ink-muted'
      )}>
        {isUser ? 'U' : <BookOpen size={13} />}
      </div>

      {/* Bubble */}
      <div className={clsx(
        'max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
        isUser
          ? 'bg-brand/15 text-ink rounded-tr-sm'
          : 'bg-surface-2 text-ink rounded-tl-sm border border-surface-3'
      )}>
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="prose prose-sm prose-invert max-w-none
            prose-p:my-1 prose-ul:my-1 prose-li:my-0.5
            prose-code:bg-surface-4 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
            prose-pre:bg-surface-4 prose-pre:border prose-pre:border-surface-3">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
          </div>
        )}

        {/* Source citations */}
{message.sourceChunks?.length > 0 && (
  <div className="mt-3 pt-3 border-t border-surface-4">
    <p className="text-[11px] font-medium text-ink-faint mb-2 uppercase tracking-wide">
      Sources
    </p>
    <div className="flex flex-col gap-1.5">
      {[...message.sourceChunks].sort((a, b) => a.chunkIndex - b.chunkIndex).map((chunk) => (
        <details key={chunk.chunkId} className="group">
          <summary className="text-[11px] text-ink-muted cursor-pointer list-none flex items-center gap-1.5 hover:text-ink transition-colors">
            <span className="w-4 h-4 rounded bg-brand/20 text-brand text-[10px] flex items-center justify-center shrink-0 font-semibold">
              {chunk.chunkIndex + 1}
            </span>
            Source {chunk.chunkIndex + 1}
            <span className="ml-auto">▸</span>
          </summary>
          <p className="mt-1.5 text-[11px] text-ink bg-surface-3 border border-surface-4 rounded-lg px-3 py-2 leading-relaxed">
            {chunk.content}
          </p>
        </details>
      ))}
    </div>
  </div>
)}
      </div>
    </div>
  )
}

export function TypingIndicator() {
  return (
    <div className="flex gap-3 animate-fade-in">
      <div className="w-7 h-7 rounded-lg bg-surface-3 flex items-center justify-center shrink-0">
        <BookOpen size={13} className="text-ink-muted" />
      </div>
      <div className="bg-surface-2 border border-surface-3 rounded-2xl rounded-tl-sm px-4 py-3.5 flex items-center gap-1.5">
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-ink-muted animate-pulse-soft"
            style={{ animationDelay: `${i * 200}ms` }}
          />
        ))}
      </div>
    </div>
  )
}
