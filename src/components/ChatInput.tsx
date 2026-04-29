import { useEffect, type KeyboardEvent, type RefObject } from 'react'

interface ChatInputProps {
  inputRef: RefObject<HTMLTextAreaElement | null>
  value: string
  disabled: boolean
  onChange: (value: string) => void
  onSend: () => void
}

export function ChatInput({
  inputRef,
  value,
  disabled,
  onChange,
  onSend,
}: ChatInputProps) {
  const inputHelpTextId = 'chat-input-help'

  useEffect(() => {
    const textarea = inputRef.current
    if (!textarea) {
      return
    }

    textarea.style.height = '0px'
    const updatedHeight = Math.min(textarea.scrollHeight, 170)
    textarea.style.height = `${updatedHeight}px`
  }, [inputRef, value])

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (!disabled) {
        onSend()
      }
    }
  }

  return (
    <form
      className="sticky bottom-0 shrink-0 border-t border-slate-200/80 bg-white/95 px-2 pt-2.5 pb-[max(0.625rem,_env(safe-area-inset-bottom))] backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/95 sm:px-5 sm:py-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (!disabled) {
          onSend()
        }
      }}
      aria-label="Message input form"
    >
      <div className="flex items-end gap-2 rounded-2xl border border-slate-300/90 bg-white p-1.5 shadow-sm transition focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/50 dark:border-slate-600 dark:bg-slate-800 sm:p-2">
        <textarea
          id="chat-input-field"
          ref={inputRef}
          rows={1}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="max-h-44 min-h-[2.5rem] flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-relaxed text-slate-900 outline-none placeholder:text-slate-500 dark:text-slate-100 dark:placeholder:text-slate-400"
          aria-label="Type your message"
          aria-describedby={inputHelpTextId}
          aria-keyshortcuts="Enter"
          autoComplete="off"
          spellCheck
        />

        <button
          type="submit"
          disabled={disabled}
          className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:cursor-not-allowed disabled:bg-slate-400 dark:disabled:bg-slate-600"
          aria-label="Send message"
        >
          Send
        </button>
      </div>

      <p
        id={inputHelpTextId}
        className="mt-2 px-1 text-xs text-slate-600 dark:text-slate-400"
      >
        Press Enter to send, Shift + Enter for a new line.
      </p>
    </form>
  )
}
