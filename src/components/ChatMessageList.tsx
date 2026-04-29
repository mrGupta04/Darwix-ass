import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useAutoScroll } from '../hooks/useAutoScroll'
import type { ChatMessage } from '../types/chat'
import { formatDateDividerLabel, getDateBucketKey } from '../utils/date'
import { MessageBubble } from './MessageBubble'
import { TypingIndicator } from './TypingIndicator'

interface ChatMessageListProps {
  messages: ChatMessage[]
  isBotTyping: boolean
  onRetry: (messageId: string) => void
}

type RenderRow =
  | {
      id: string
      kind: 'message'
      message: ChatMessage
    }
  | {
      id: 'typing-indicator'
      kind: 'typing'
    }
  | {
      id: string
      kind: 'date-divider'
      label: string
    }
  | {
      id: string
      kind: 'unread-divider'
      count: number
    }

export function ChatMessageList({
  messages,
  isBotTyping,
  onRetry,
}: ChatMessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLUListElement>(null)
  const previousLatestMessageIdRef = useRef<string | null>(null)
  const [firstUnreadMessageId, setFirstUnreadMessageId] = useState<string | null>(
    null,
  )
  const chatLogHelpId = 'chat-log-help'

  const latestMessageId = messages[messages.length - 1]?.id
  const latestMessageStatus = messages[messages.length - 1]?.status

  const scrollDependency = useMemo(
    () => `${messages.length}:${latestMessageId ?? 'empty'}:${latestMessageStatus ?? 'none'}:${isBotTyping}`,
    [isBotTyping, latestMessageId, latestMessageStatus, messages.length],
  )

  const { isAtBottom, scrollToBottom } = useAutoScroll({
    containerRef: scrollRef,
    contentRef,
    dependencyKey: scrollDependency,
  })

  useEffect(() => {
    if (isAtBottom && firstUnreadMessageId !== null) {
      setFirstUnreadMessageId(null)
    }
  }, [firstUnreadMessageId, isAtBottom])

  useEffect(() => {
    if (firstUnreadMessageId === null) {
      return
    }

    const unreadMessageExists = messages.some(
      (message) => message.id === firstUnreadMessageId,
    )

    if (!unreadMessageExists) {
      setFirstUnreadMessageId(null)
    }
  }, [firstUnreadMessageId, messages])

  useEffect(() => {
    if (!latestMessageId) {
      previousLatestMessageIdRef.current = null
      return
    }

    const previousLatestMessageId = previousLatestMessageIdRef.current
    const hasNewMessage = previousLatestMessageId !== latestMessageId

    if (hasNewMessage && previousLatestMessageId && !isAtBottom) {
      setFirstUnreadMessageId((currentId) => currentId ?? latestMessageId)
    }

    previousLatestMessageIdRef.current = latestMessageId
  }, [isAtBottom, latestMessageId])

  const rows = useMemo<RenderRow[]>(() => {
    const messageRows: RenderRow[] = []
    const unreadStartIndex = firstUnreadMessageId
      ? messages.findIndex((message) => message.id === firstUnreadMessageId)
      : -1
    const unreadCount =
      unreadStartIndex >= 0 ? messages.length - unreadStartIndex : 0
    let previousDateBucketKey = ''

    messages.forEach((message) => {
      const dateBucketKey = getDateBucketKey(message.createdAt)
      if (dateBucketKey !== previousDateBucketKey) {
        previousDateBucketKey = dateBucketKey
        messageRows.push({
          id: `date-divider-${dateBucketKey}`,
          kind: 'date-divider',
          label: formatDateDividerLabel(message.createdAt),
        })
      }

      if (firstUnreadMessageId && message.id === firstUnreadMessageId) {
        messageRows.push({
          id: `unread-divider-${firstUnreadMessageId}`,
          kind: 'unread-divider',
          count: unreadCount,
        })
      }

      messageRows.push({
        id: message.id,
        kind: 'message',
        message,
      })
    })

    if (isBotTyping) {
      messageRows.push({
        id: 'typing-indicator',
        kind: 'typing',
      })
    }

    return messageRows
  }, [firstUnreadMessageId, isBotTyping, messages])

  const getItemKey = useCallback(
    (index: number) => rows[index]?.id ?? index,
    [rows],
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 88,
    overscan: 8,
    getItemKey,
  })

  return (
    <section className="relative flex-1 min-h-0">
      <div
        id="chat-log"
        ref={scrollRef}
        className="chat-scroll h-full overflow-y-auto overscroll-contain px-1 py-3 pb-16 sm:px-4 sm:py-5 sm:pb-5"
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-atomic="false"
        aria-label="Conversation messages"
        aria-describedby={chatLogHelpId}
        aria-busy={isBotTyping}
        tabIndex={0}
      >
        <p id={chatLogHelpId} className="sr-only">
          Conversation history. New messages are announced automatically. Use Tab
          to reach message actions such as retry.
        </p>
        <ul
          ref={contentRef}
          role="list"
          className="relative w-full"
          style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const row = rows[virtualRow.index]
            if (!row) {
              return null
            }

            return (
              <li
                key={virtualRow.key}
                data-index={virtualRow.index}
                ref={rowVirtualizer.measureElement}
                className="absolute left-0 top-0 w-full"
                style={{
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                {row.kind === 'message' && (
                  <MessageBubble
                    message={row.message}
                    onRetry={onRetry}
                    shouldAnimate={row.message.id === latestMessageId}
                  />
                )}
                {row.kind === 'typing' && <TypingIndicator />}
                {row.kind === 'date-divider' && (
                  <div className="mb-4 flex justify-center">
                    <span className="rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-[11px] font-semibold text-slate-600 shadow-sm dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-200">
                      {row.label}
                    </span>
                  </div>
                )}
                {row.kind === 'unread-divider' && (
                  <div className="mb-4 flex items-center gap-3">
                    <span className="h-px flex-1 bg-rose-300/80 dark:bg-rose-500/70" />
                    <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-semibold text-rose-700 dark:bg-rose-900/70 dark:text-rose-200">
                      {row.count} new {row.count === 1 ? 'message' : 'messages'}
                    </span>
                    <span className="h-px flex-1 bg-rose-300/80 dark:bg-rose-500/70" />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      {!isAtBottom && (
        <button
          type="button"
          onClick={() => scrollToBottom('smooth')}
          className="absolute right-3 bottom-[max(0.75rem,_env(safe-area-inset-bottom))] rounded-full bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white shadow-lg transition hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 sm:right-4 sm:bottom-4"
          aria-label="Jump to latest messages"
        >
          Jump to latest
        </button>
      )}
    </section>
  )
}
