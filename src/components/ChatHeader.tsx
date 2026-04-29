import type { ThemeMode } from '../types/theme'

interface ChatHeaderProps {
  onToggleTheme: () => void
  onClearConversation: () => void
  theme: ThemeMode
}

export function ChatHeader({
  onToggleTheme,
  onClearConversation,
  theme,
}: ChatHeaderProps) {
  return (
    <header className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white/85 px-3 py-2.5 backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/80 sm:gap-3 sm:px-6 sm:py-3">
      <div className="min-w-0">
        <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Darwix Chat
        </h1>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Online now
        </p>
      </div>

      <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto sm:justify-normal">
        <button
          type="button"
          onClick={onToggleTheme}
          className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          aria-pressed={theme === 'dark'}
        >
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>

        <button
          type="button"
          onClick={onClearConversation}
          className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          aria-label="Clear chat conversation"
        >
          Clear Chat
        </button>
      </div>
    </header>
  )
}
