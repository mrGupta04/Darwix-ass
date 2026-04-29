import type { ChatMessage, MessageSender, MessageStatus } from '../types/chat'

const CHAT_STORAGE_KEY = 'darwix-chat-history-v1'

const isValidSender = (value: unknown): value is MessageSender =>
  value === 'user' || value === 'bot'

const isValidStatus = (value: unknown): value is MessageStatus =>
  value === 'sending' || value === 'sent' || value === 'failed'

const isChatMessage = (value: unknown): value is ChatMessage => {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as Partial<ChatMessage>
  return (
    typeof candidate.id === 'string' &&
    isValidSender(candidate.sender) &&
    typeof candidate.text === 'string' &&
    typeof candidate.createdAt === 'string' &&
    isValidStatus(candidate.status)
  )
}

export const loadMessages = (): ChatMessage[] | null => {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const raw = window.localStorage.getItem(CHAT_STORAGE_KEY)
    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return null
    }

    return parsed.filter(isChatMessage).map((message) =>
      message.status === 'sending'
        ? { ...message, status: 'failed' }
        : message,
    )
  } catch {
    return null
  }
}

export const saveMessages = (messages: ChatMessage[]): void => {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages))
  } catch {
    // Best effort persistence; ignore quota or browser storage restrictions.
  }
}
