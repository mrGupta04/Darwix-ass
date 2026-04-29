import { memo } from 'react'
import type { ChatMessage } from '../types/chat'
import { formatFullTime, formatShortTime } from '../utils/date'
import { BotAvatar } from './BotAvatar'

interface MessageBubbleProps {
  message: ChatMessage
  onRetry: (messageId: string) => void
  shouldAnimate?: boolean
}

function MessageBubbleBase({
  message,
  onRetry,
  shouldAnimate = false,
}: MessageBubbleProps) {
  const isUserMessage = message.sender === 'user'
  const hasFailed = message.status === 'failed'
  const isSending = message.status === 'sending'
  const isSent = message.status === 'sent'
  const shortTimestamp = formatShortTime(message.createdAt)
  const fullTimestamp = formatFullTime(message.createdAt)

  return (
    <article
      className={`${shouldAnimate ? 'message-appear ' : ''}mb-4 flex w-full ${
        isUserMessage ? 'justify-end' : 'justify-start'
      }`}
    >
      {!isUserMessage && (
        <BotAvatar className="mr-2" />
      )}

      <div
        className={`relative max-w-[86%] space-y-1 sm:max-w-[75%] ${
          isUserMessage ? 'items-end text-right' : 'items-start text-left'
        }`}
      >
        <div className="group/message relative">
          <div
            className={[
              'rounded-2xl px-4 py-2 text-left text-sm leading-relaxed shadow-sm',
              isUserMessage
                ? 'rounded-br-md bg-sky-600 text-white dark:bg-sky-500'
                : 'rounded-bl-md bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100',
              hasFailed ? 'ring-2 ring-rose-400/70 dark:ring-rose-500/80' : '',
            ].join(' ')}
          >
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
          </div>

          <span
            className={`pointer-events-none absolute z-20 -translate-y-1 rounded-md px-2 py-1 text-[11px] font-medium shadow-md transition-opacity duration-150 ${
              isUserMessage ? 'right-0' : 'left-0'
            } bottom-full mb-1 whitespace-nowrap bg-slate-900 text-white opacity-0 group-hover/message:opacity-100 dark:bg-slate-100 dark:text-slate-900`}
          >
            {fullTimestamp}
          </span>
        </div>

        <div
          className={`flex flex-wrap items-center gap-2 text-xs ${
            isUserMessage ? 'justify-end' : 'justify-start'
          }`}
        >
          <time
            dateTime={message.createdAt}
            aria-label={`Sent at ${fullTimestamp}`}
            className="cursor-help rounded px-1 text-slate-500 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-slate-400"
          >
            {shortTimestamp}
          </time>

          {isUserMessage && isSending && (
            <span
              className="inline-flex items-center text-slate-500 dark:text-slate-400"
              title="Sending"
              aria-live="polite"
            >
              <svg
                viewBox="0 0 20 20"
                className="h-4 w-4 animate-spin"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <circle
                  cx="10"
                  cy="10"
                  r="7"
                  className="opacity-30"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M10 3a7 7 0 0 1 7 7"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <span className="sr-only">Sending</span>
            </span>
          )}

          {isUserMessage && isSent && (
            <span
              className="inline-flex items-center text-emerald-600 dark:text-emerald-400"
              title="Sent"
            >
              <svg
                viewBox="0 0 20 20"
                className="h-4 w-4"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M4 10.5L7.3 13.8L16 5.1"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="sr-only">Sent</span>
            </span>
          )}

          {isUserMessage && hasFailed && (
            <>
              <span
                className="inline-flex items-center text-rose-600 dark:text-rose-400"
                title="Failed"
                aria-live="polite"
              >
                <svg
                  viewBox="0 0 20 20"
                  className="h-4 w-4"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <circle
                    cx="10"
                    cy="10"
                    r="7"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M10 6.5V10.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle cx="10" cy="13.5" r="0.9" fill="currentColor" />
                </svg>
                <span className="sr-only">Failed</span>
              </span>
              <button
                type="button"
                onClick={() => onRetry(message.id)}
                className="rounded-full border border-rose-300 px-2 py-0.5 font-semibold text-rose-700 transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-rose-500/70 dark:text-rose-300 dark:hover:bg-rose-900/40"
                aria-label="Retry sending failed message"
              >
                Retry
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

export const MessageBubble = memo(MessageBubbleBase)
