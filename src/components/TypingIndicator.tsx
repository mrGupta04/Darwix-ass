import { BotAvatar } from './BotAvatar'

export function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 pb-3">
      <BotAvatar />

      <div
        className="max-w-xs rounded-2xl rounded-bl-md bg-slate-100 px-4 py-3 dark:bg-slate-800"
        role="status"
        aria-live="polite"
      >
        <span className="sr-only">Bot is typing</span>
        <div className="flex items-center gap-1">
          <span
            className="h-2 w-2 rounded-full bg-slate-500 animate-typing-bounce dark:bg-slate-300"
            style={{ animationDelay: '0ms' }}
          />
          <span
            className="h-2 w-2 rounded-full bg-slate-500 animate-typing-bounce dark:bg-slate-300"
            style={{ animationDelay: '150ms' }}
          />
          <span
            className="h-2 w-2 rounded-full bg-slate-500 animate-typing-bounce dark:bg-slate-300"
            style={{ animationDelay: '300ms' }}
          />
        </div>
      </div>
    </div>
  )
}
