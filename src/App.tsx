import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChatHeader } from './components/ChatHeader'
import { ChatInput } from './components/ChatInput'
import { ChatMessageList } from './components/ChatMessageList'
import { useChat } from './hooks/useChat'
import { useThemeMode } from './hooks/useThemeMode'
import { formatShortTime } from './utils/date'

function App() {
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const [draft, setDraft] = useState('')
  const [manualAnnouncement, setManualAnnouncement] = useState('')
  const { theme, toggleTheme } = useThemeMode()
  const {
    messages,
    isBotTyping,
    sendMessage,
    retryMessage,
    clearConversation,
  } = useChat()

  const isSendDisabled = useMemo(() => draft.trim().length === 0, [draft])

  const derivedAnnouncement = useMemo(() => {
    if (isBotTyping) {
      return 'Bot is typing.'
    }

    const latestMessage = messages[messages.length - 1]
    if (!latestMessage) {
      return ''
    }

    const shortTime = formatShortTime(latestMessage.createdAt)

    if (latestMessage.status === 'failed') {
      return `Message failed to send at ${shortTime}. Activate retry to try again.`
    }

    if (latestMessage.status === 'sending') {
      return `Sending message at ${shortTime}.`
    }

    if (latestMessage.sender === 'bot') {
      return `New bot message received at ${shortTime}.`
    }

    if (latestMessage.sender === 'user') {
      return `Message sent at ${shortTime}.`
    }

    return ''
  }, [isBotTyping, messages])

  const liveAnnouncement = manualAnnouncement || derivedAnnouncement

  const handleSend = useCallback(() => {
    if (draft.trim().length === 0) {
      return
    }

    sendMessage(draft)
    setManualAnnouncement('')
    setDraft('')
    window.requestAnimationFrame(() => inputRef.current?.focus())
  }, [draft, sendMessage])

  const handleClearConversation = useCallback(() => {
    clearConversation()
    setDraft('')
    window.requestAnimationFrame(() => inputRef.current?.focus())
    setManualAnnouncement(
      `Conversation cleared at ${new Intl.DateTimeFormat(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date())}.`,
    )
  }, [clearConversation])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  return (
    <div className="h-dvh w-full p-0 sm:p-4">
      <a
        href="#chat-input-field"
        className="sr-only absolute left-4 top-2 z-50 rounded-md bg-sky-600 px-3 py-2 text-sm font-semibold text-white focus:not-sr-only focus:outline-none focus:ring-2 focus:ring-sky-400"
      >
        Skip to message input
      </a>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <main
        className="mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-none border-y-0 border-x-0 border-slate-200/80 bg-white/90 shadow-none backdrop-blur-xl dark:border-slate-700/80 dark:bg-slate-900/90 sm:rounded-3xl sm:border sm:shadow-panel"
        aria-label="Darwix Chat application"
      >
        <ChatHeader
          onToggleTheme={toggleTheme}
          onClearConversation={handleClearConversation}
          theme={theme}
        />

        <ChatMessageList
          messages={messages}
          isBotTyping={isBotTyping}
          onRetry={retryMessage}
        />

        <ChatInput
          inputRef={inputRef}
          value={draft}
          disabled={isSendDisabled}
          onChange={setDraft}
          onSend={handleSend}
        />
      </main>
    </div>
  )
}

export default App
