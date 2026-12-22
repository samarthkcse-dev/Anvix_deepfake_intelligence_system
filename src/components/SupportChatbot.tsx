import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  AlertCircle,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react'
import {
  askAnvixSupport,
  isGeminiConfigured,
  type ChatMessage,
} from '../lib/geminiSupport'

const ROUTE_LABELS: Record<string, string> = {
  '/': 'Overview',
  '/how-it-works': 'How it works',
  '/about': 'About ANVIX',
  '/login': 'Log in',
  '/signup': 'Sign up',
  '/dashboard': 'Dashboard',
  '/new-check': 'New Check',
  '/cases': 'My Cases',
  '/settings': 'Settings',
}

const SUGGESTED_QUESTIONS = [
  'How do I run a New Check?',
  'What file formats and sizes are supported?',
  'What do Authentic, Suspicious, and Manipulated mean?',
  'How does SHA-256 fingerprinting work?',
]

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function RoboFaceIcon({
  size = 22,
  interactive = false,
}: {
  size?: number
  interactive?: boolean
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={interactive ? 'transition-transform duration-200 group-hover:scale-110' : ''}
    >
      {/* Antenna */}
      <line x1="16" y1="3.5" x2="16" y2="7.5" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
      <circle
        cx="16"
        cy="3"
        r="2"
        fill="#22D3EE"
        className={interactive ? 'animate-pulse' : ''}
      />
      {/* Ears */}
      <rect x="2.5" y="13.5" width="3" height="7" rx="1.5" fill="#38BDF8" />
      <rect x="26.5" y="13.5" width="3" height="7" rx="1.5" fill="#38BDF8" />
      {/* Head */}
      <rect
        x="5.5"
        y="7.5"
        width="21"
        height="19"
        rx="6"
        fill="#0F172A"
        stroke="#E2E8F0"
        strokeWidth="1.75"
      />
      {/* Visor */}
      <rect x="8.5" y="11" width="15" height="9" rx="3.5" fill="#1E293B" />
      {/* Eyes */}
      <circle
        cx="12.5"
        cy="15.5"
        r="1.9"
        fill="#22D3EE"
        className={
          interactive
            ? 'origin-center transition-transform duration-150 group-hover:scale-y-50'
            : ''
        }
      />
      <circle
        cx="19.5"
        cy="15.5"
        r="1.9"
        fill="#22D3EE"
        className={
          interactive
            ? 'origin-center transition-transform duration-150 group-hover:scale-y-50'
            : ''
        }
      />
      {/* Friendly Smile */}
      <path
        d="M12.5 22.5C13.6 23.8 18.4 23.8 19.5 22.5"
        stroke="#38BDF8"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  )
}

function renderFormattedInline(text: string) {
  const cleaned = text.replace(/^\s*#{1,6}\s+/, '')
  const parts = cleaned.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-on-surface">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1 py-0.5 rounded bg-surface border border-border font-mono text-[12px] text-accent"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return <span key={idx}>{part.replace(/\*/g, '')}</span>
  })
}

function FormattedBotMessage({ text }: { text: string }) {
  const lines = text.split('\n')

  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim()
        if (!line) {
          return <div key={index} className="h-1" />
        }

        const bulletMatch = line.match(/^[-*•]\s+(.+)$/)
        if (bulletMatch) {
          return (
            <div key={index} className="flex items-start gap-2 pl-0.5">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
              <span className="flex-1">{renderFormattedInline(bulletMatch[1])}</span>
            </div>
          )
        }

        const numberedMatch = line.match(/^(\d+\.)\s+(.+)$/)
        if (numberedMatch) {
          return (
            <div key={index} className="flex items-start gap-2 pl-0.5">
              <span className="font-mono text-xs text-accent shrink-0 mt-0.5">
                {numberedMatch[1]}
              </span>
              <span className="flex-1">{renderFormattedInline(numberedMatch[2])}</span>
            </div>
          )
        }

        return <p key={index}>{renderFormattedInline(line)}</p>
      })}
    </div>
  )
}

export function SupportChatbot() {
  const location = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const pageLabel = ROUTE_LABELS[location.pathname] ?? 'ANVIX'

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      window.setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen, messages, isLoading])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim()
    if (!trimmed || isLoading) return

    setErrorMsg(null)
    const userMsg: ChatMessage = {
      id: createId(),
      role: 'user',
      text: trimmed,
      timestamp: Date.now(),
    }

    const previousHistory = messages
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsLoading(true)

    try {
      const reply = await askAnvixSupport(previousHistory, trimmed, pageLabel)
      const botMsg: ChatMessage = {
        id: createId(),
        role: 'model',
        text: reply,
        timestamp: Date.now(),
      }
      setMessages((prev) => [...prev, botMsg])
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Could not reach ANVIX AI Support. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void sendMessage(input)
  }

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void sendMessage(input)
    }
  }

  const handleClear = () => {
    setMessages([])
    setErrorMsg(null)
    inputRef.current?.focus()
  }

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open ANVIX AI Support Assistant"
          className="group fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 pl-3 pr-4 py-2.5 rounded-full btn-gradient-primary text-on-primary shadow-card-elevated hover:scale-[1.03] active:scale-[0.98] transition-all duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="relative flex items-center justify-center w-8 h-8 rounded-full bg-surface/40 border border-white/20">
            <RoboFaceIcon size={22} interactive />
          </span>
          <span className="font-label text-label-lg">ANVIX Support</span>
          <span
            className={`w-2 h-2 rounded-full ${
              isGeminiConfigured ? 'bg-success shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-warning'
            }`}
            aria-hidden="true"
          />
        </button>
      )}

      {isOpen && (
        <section
          aria-label="ANVIX AI Support Assistant"
          className="fixed inset-x-3 bottom-3 sm:inset-auto sm:bottom-5 sm:right-5 sm:w-[400px] z-50 flex flex-col max-h-[80vh] h-[560px] rounded-xl bg-surface-card border border-border shadow-card-elevated overflow-hidden animate-fade-in"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-surface-sidebar border-b border-border flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0 shadow-card-subtle">
                <RoboFaceIcon size={24} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-title text-title-md text-on-surface truncate">
                    ANVIX AI Support
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isGeminiConfigured ? 'bg-success' : 'bg-warning'
                    }`}
                    title={isGeminiConfigured ? 'Online' : 'Offline'}
                  />
                </div>
                <div className="font-label text-[11px] text-on-surface-muted truncate">
                  Guide for {pageLabel}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  className="p-1.5 rounded-md text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated transition-colors"
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close assistant"
                aria-label="Close ANVIX AI Support Assistant"
                className="p-1.5 rounded-md text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-surface/60">
            {messages.length === 0 ? (
              <div className="space-y-4 py-2">
                <div className="p-4 rounded-lg bg-surface-card border border-border space-y-2">
                  <div className="inline-flex items-center gap-1.5 font-label text-label-sm text-accent">
                    <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Platform Guide</span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface leading-relaxed">
                    Hi! I&apos;m the ANVIX Support Assistant. Ask me how to upload media, run
                    forensic checks, interpret verdicts, or navigate your workspace.
                  </p>
                </div>

                {!isGeminiConfigured ? (
                  <div className="p-3.5 rounded-lg bg-warning-container/30 border border-warning/40 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-warning shrink-0 mt-0.5" strokeWidth={1.75} />
                    <p className="font-body text-body-sm text-on-warning-container">
                      AI Support is currently unavailable. Please configure the assistant service to
                      enable live replies.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="font-label text-[11px] uppercase tracking-wider text-on-surface-muted px-0.5">
                      Suggested questions
                    </div>
                    <div className="flex flex-col gap-2">
                      {SUGGESTED_QUESTIONS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void sendMessage(q)}
                          className="text-left px-3 py-2 rounded-md bg-surface-card border border-border hover:border-primary/60 hover:bg-surface-elevated font-body text-body-sm text-on-surface transition-colors duration-state-change"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user'
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}
                  >
                    <div
                      className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 border ${
                        isUser
                          ? 'bg-primary-container/70 border-primary/50 text-on-primary-container'
                          : 'bg-surface-elevated border-border text-accent'
                      }`}
                    >
                      {isUser ? (
                        <User className="w-3.5 h-3.5" strokeWidth={1.75} />
                      ) : (
                        <RoboFaceIcon size={18} />
                      )}
                    </div>
                    <div
                      className={`max-w-[84%] px-3.5 py-2.5 rounded-lg font-body text-body-sm leading-relaxed break-words ${
                        isUser
                          ? 'bg-primary text-on-primary rounded-tr-sm whitespace-pre-wrap'
                          : 'bg-surface-card border border-border text-on-surface rounded-tl-sm'
                      }`}
                    >
                      {isUser ? msg.text : <FormattedBotMessage text={msg.text} />}
                    </div>
                  </div>
                )
              })
            )}

            {isLoading && (
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-md bg-surface-elevated border border-border flex items-center justify-center shrink-0">
                  <RoboFaceIcon size={18} interactive />
                </div>
                <div className="px-3.5 py-2.5 rounded-lg rounded-tl-sm bg-surface-card border border-border inline-flex items-center gap-2 font-body text-body-sm text-on-surface-muted">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-accent" strokeWidth={2} />
                  <span>Thinking...</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-md bg-error-container/50 border border-error/40 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-error shrink-0 mt-0.5" strokeWidth={1.75} />
                <span className="font-body text-body-sm text-on-error-container">{errorMsg}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3 bg-surface-sidebar border-t border-border shrink-0"
          >
            <div className="flex items-end gap-2 p-2 rounded-lg bg-surface border border-border focus-within:border-primary transition-colors">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleTextareaKeyDown}
                disabled={!isGeminiConfigured || isLoading}
                placeholder={
                  isGeminiConfigured
                    ? 'Ask about ANVIX features or steps...'
                    : 'AI Support unavailable'
                }
                aria-label="Ask ANVIX AI Support"
                className="flex-1 max-h-24 resize-none bg-transparent border-0 p-1 font-body text-body-sm text-on-surface placeholder-on-surface-muted focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!isGeminiConfigured || isLoading || !input.trim()}
                aria-label="Send message"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md btn-gradient-primary text-on-primary disabled:opacity-40 disabled:cursor-not-allowed shrink-0 transition-all"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>
            <div className="mt-1.5 px-1 flex items-center justify-between font-label text-[10px] text-on-surface-muted">
              <span>Answers ANVIX platform questions only</span>
              <span>Enter to send</span>
            </div>
          </form>
        </section>
      )}
    </>
  )
}
