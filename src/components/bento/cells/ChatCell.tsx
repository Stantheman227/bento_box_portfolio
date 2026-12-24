import { useState, useRef, useEffect, type FormEvent } from 'react'
import { useChat } from '@ai-sdk/react'
import {
  DefaultChatTransport,
  getToolName,
  isToolUIPart,
  type UIMessage,
} from 'ai'
import { motion } from 'framer-motion'
import { fadeUp } from '../../../lib/animations'
import {
  CHAT_MAX_MESSAGE_CHARS,
  CHAT_TOOL_LABELS,
} from '../../../lib/chatConfig'
import { suggestedQuestions, personalInfo } from '../../../data/portfolio'

const transport = new DefaultChatTransport({ api: '/api/chat' })

type Part = UIMessage['parts'][number]

const roleTag =
  'mr-1.5 font-mono text-[9px] uppercase tracking-wider text-white'

/** One visible agent step, e.g. "✓ listProjects() · Projekte laden" */
function ToolStep({ part }: { part: Part }) {
  if (!isToolUIPart(part)) return null
  const name = getToolName(part)
  const done = part.state === 'output-available'
  const failed = part.state === 'output-error'

  return (
    <div className="flex items-center gap-1.5 font-mono text-[9px] text-white/60">
      <span
        aria-hidden="true"
        className={done || failed ? '' : 'animate-pulse dark:text-white'}
      >
        {done ? '✓' : failed ? '✕' : '→'}
      </span>
      <span className="text-white/80">{name}()</span>
      <span className="truncate text-white/45 dark:text-white/50">
        · {CHAT_TOOL_LABELS[name] ?? 'Werkzeug'}
      </span>
    </div>
  )
}

function MessageView({ message }: { message: UIMessage }) {
  if (message.role === 'user') {
    const text = message.parts
      .map((p) => (p.type === 'text' ? p.text : ''))
      .join('')
    return (
      <p className="text-xs leading-relaxed text-white">
        <span className={roleTag}>Du</span>
        {text}
      </p>
    )
  }

  // Agent: render parts in order, so tool steps appear before the answer they led to
  let labelled = false
  return (
    <div className="space-y-1">
      {message.parts.map((part, i) => {
        if (isToolUIPart(part)) return <ToolStep key={i} part={part} />
        if (part.type !== 'text' || !part.text.trim()) return null
        const showLabel = !labelled
        labelled = true
        return (
          <p key={i} className="text-xs leading-relaxed text-white/75">
            {showLabel && <span className={roleTag}>Agent</span>}
            {part.text}
          </p>
        )
      })}
    </div>
  )
}

/** Server errors arrive as German plain text; network/unknown errors get a generic message. */
function errorText(error: Error): string {
  const msg = error.message?.trim()
  if (!msg || msg.length > 160 || msg.startsWith('Failed')) {
    return 'Der Agent ist gerade nicht erreichbar.'
  }
  return msg
}

export default function ChatCell() {
  const { messages, sendMessage, regenerate, clearError, status, error } =
    useChat({ transport })
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  const isLoading = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, error])

  const send = (text: string) => {
    if (!text || isLoading) return
    if (error) clearError()
    setInput('')
    sendMessage({ text })
  }

  const handleSubmit = (e?: FormEvent) => {
    e?.preventDefault()
    send(input.trim())
  }

  const retry = () => {
    clearError()
    regenerate()
  }

  return (
    <div className="flex h-full min-h-[250px] flex-col lg:min-h-0">
      <span className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-tile-accent md:mb-2 lg:mb-1">
        Agent · Live-Demo
      </span>

      {/* Messages */}
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1 lg:space-y-2"
      >
        {messages.length === 0 ? (
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-2"
          >
            <p className="text-xs text-white/70">
              Ich bin ein KI-Agent, den {personalInfo.firstName} gebaut hat. Du
              siehst live, welche Werkzeuge ich benutze.
            </p>
            <div className="flex flex-wrap gap-2 md:gap-1.5">
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="min-h-[44px] border border-white/20 px-3 py-1.5 font-mono text-[10px] text-white/60 transition-colors duration-300 hover:border-white/40 hover:text-white md:min-h-0 md:px-2 md:py-1 md:text-[9px] lg:px-1.5 lg:py-0.5 lg:text-[8px] xl:px-2 xl:py-1 xl:text-[9px]"
                >
                  {q}
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          messages.map((msg) => <MessageView key={msg.id} message={msg} />)
        )}

        {status === 'submitted' && (
          <p className="text-xs text-white/70">
            <span className={roleTag}>Agent</span>
            <span className="animate-pulse dark:text-white">denkt nach …</span>
          </p>
        )}

        {error && (
          <div role="alert" className="space-y-1 text-xs text-white/80">
            <p>{errorText(error)}</p>
            <div className="flex gap-3 font-mono text-[10px] uppercase tracking-wider">
              <button
                onClick={retry}
                className="uppercase text-white underline underline-offset-2"
              >
                Nochmal
              </button>
              <a
                href={`mailto:${personalInfo.email}`}
                className="text-white/70 underline underline-offset-2"
              >
                Direkt mailen
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="mt-3 flex gap-2 md:mt-2 lg:mt-1">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Frag mich etwas..."
          aria-label="Nachricht an den Agenten"
          maxLength={CHAT_MAX_MESSAGE_CHARS}
          className="min-h-[44px] flex-1 border-b border-white/20 bg-transparent px-0 py-2 font-mono text-xs text-white placeholder:text-white/40 dark:placeholder:text-white/50 focus:border-white/50 focus:outline-none md:min-h-0 md:py-1.5 md:text-[11px]"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="min-h-[44px] min-w-[44px] font-mono text-xs uppercase tracking-wider text-white/60 transition-colors duration-300 hover:text-white disabled:opacity-30 md:min-h-0 md:min-w-0 md:text-[10px]"
          aria-label="Nachricht senden"
        >
          &rarr;
        </button>
      </form>
    </div>
  )
}
