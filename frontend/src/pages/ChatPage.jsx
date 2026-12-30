import { useState, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Send, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'
import { clsx } from 'clsx'
import { chatApi } from '@/api/chat'
import { DocumentSelector } from '@/features/chat/DocumentSelector'
import { ChatBubble, TypingIndicator } from '@/features/chat/ChatBubble'

const SUGGESTED = [
  'Summarise this document',
  'What are the key findings?',
  'List the main conclusions',
  'What topics does this cover?',
]

export default function ChatPage() {
  const [searchParams] = useSearchParams()
  const [selectedDocId, setSelectedDocId] = useState(searchParams.get('doc') ?? null)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])   // local state — hydrated from history
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  // ── Load existing history when doc changes ────────────────────
  const { data: history = [] } = useQuery({
    queryKey: ['chat-history', selectedDocId],
    queryFn: () => chatApi.getHistory(selectedDocId),
    enabled: !!selectedDocId,
  })

  useEffect(() => {
    if (history.length) setMessages(history)
    else setMessages([])
  }, [history, selectedDocId])

  // ── Auto-scroll ────────────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // ── Ask mutation ───────────────────────────────────────────────
  const askMutation = useMutation({
    mutationFn: (q) => chatApi.ask({ documentId: selectedDocId, question: q }),
    onMutate: (q) => {
      // Optimistically append user message
      setMessages(prev => [...prev, { id: Date.now(), role: 'user', content: q, createdAt: new Date().toISOString() }])
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: data.answer,
        sourceChunks: data.sourceChunks,
        createdAt: new Date().toISOString(),
      }])
    },
    onError: (err) => {
      // Remove the optimistic user message on error
      setMessages(prev => prev.slice(0, -1))
      toast.error(err.response?.data?.error ?? 'Something went wrong')
    },
  })

  const handleSend = () => {
    const q = question.trim()
    if (!q || !selectedDocId || askMutation.isPending) return
    setQuestion('')
    askMutation.mutate(q)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleDocChange = (id) => {
    setSelectedDocId(id)
    setMessages([])
  }

  return (
    <div className="flex flex-col h-full">
      {/* ── Header ────────────────────────────────────────────────── */}
      <div className="shrink-0 flex items-center gap-4 px-6 py-4 border-b border-surface-3 bg-surface-1">
        <MessageSquare size={16} className="text-ink-muted shrink-0" />
        <DocumentSelector selectedId={selectedDocId} onSelect={handleDocChange} />
      </div>

      {/* ── Messages ─────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {!selectedDocId ? (
          // Empty state
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-surface-2 flex items-center justify-center">
              <MessageSquare size={24} className="text-ink-faint" strokeWidth={1.2} />
            </div>
            <div>
              <p className="text-ink font-medium">Select a document to start</p>
              <p className="text-sm text-ink-muted mt-1">Choose a processed PDF from the dropdown above</p>
            </div>
          </div>
        ) : messages.length === 0 && !askMutation.isPending ? (
          // Suggested prompts
          <div className="flex flex-col items-center justify-center h-full gap-5">
            <p className="text-sm text-ink-muted">Ask anything about the selected document</p>
            <div className="grid grid-cols-2 gap-2 max-w-md">
              {SUGGESTED.map(s => (
                <button
                  key={s}
                  onClick={() => { setQuestion(s); inputRef.current?.focus() }}
                  className="text-left text-sm text-ink-muted bg-surface-2 hover:bg-surface-3 hover:text-ink border border-surface-3 rounded-xl px-4 py-3 transition-all duration-150"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          // Message list
          <div className="max-w-2xl mx-auto flex flex-col gap-5">
            {messages.map((msg) => (
              <ChatBubble key={msg.id} message={msg} />
            ))}
            {askMutation.isPending && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* ── Input ────────────────────────────────────────────────── */}
      <div className="shrink-0 border-t border-surface-3 bg-surface-1 px-6 py-4">
        <div className="max-w-2xl mx-auto">
          <div className={clsx(
            'flex items-end gap-3 bg-surface-2 border rounded-2xl px-4 py-3 transition-all duration-150',
            selectedDocId ? 'border-surface-4 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15' : 'border-surface-3 opacity-50'
          )}>
            <textarea
              ref={inputRef}
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={selectedDocId ? 'Ask a question… (Enter to send)' : 'Select a document first'}
              disabled={!selectedDocId || askMutation.isPending}
              rows={1}
              className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-faint resize-none focus:outline-none leading-relaxed max-h-36 overflow-y-auto disabled:cursor-not-allowed"
              style={{ fieldSizing: 'content' }}
            />
            <button
              onClick={handleSend}
              disabled={!question.trim() || !selectedDocId || askMutation.isPending}
              className={clsx(
                'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all duration-150',
                question.trim() && selectedDocId && !askMutation.isPending
                  ? 'bg-brand text-white hover:bg-brand-dim'
                  : 'bg-surface-4 text-ink-faint cursor-not-allowed'
              )}
            >
              <Send size={14} />
            </button>
          </div>
          <p className="text-[11px] text-ink-faint text-center mt-2">
            Answers are based only on the selected document
          </p>
        </div>
      </div>
    </div>
  )
}
