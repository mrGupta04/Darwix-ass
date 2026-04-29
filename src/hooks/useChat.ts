import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChatMessage } from '../types/chat'
import { getBotReply, shouldFailSend } from '../utils/bot'
import { createId } from '../utils/id'
import { loadMessages, saveMessages } from '../utils/storage'

interface UseChatOptions {
  failureRate?: number
  sendDelayMs?: number
  botTypingRangeMs?: [number, number]
}

interface UseChatResult {
  messages: ChatMessage[]
  isBotTyping: boolean
  forceNextFailure: boolean
  setForceNextFailure: (enabled: boolean) => void
  sendMessage: (text: string, retryMessageId?: string) => void
  retryMessage: (messageId: string) => void
  clearConversation: () => void
}

const DEFAULT_FAILURE_RATE = 0.18
const DEFAULT_SEND_DELAY_MS = 420
const DEFAULT_BOT_TYPING_RANGE: [number, number] = [900, 1600]

const createWelcomeMessage = (): ChatMessage => ({
  id: createId(),
  sender: 'bot',
  text: 'Welcome to Darwix Chat. Send a message and I will respond after a short typing delay.',
  createdAt: new Date().toISOString(),
  status: 'sent',
})

const getRandomDelay = ([minDelay, maxDelay]: [number, number]): number =>
  Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay

export const useChat = ({
  failureRate = DEFAULT_FAILURE_RATE,
  sendDelayMs = DEFAULT_SEND_DELAY_MS,
  botTypingRangeMs = DEFAULT_BOT_TYPING_RANGE,
}: UseChatOptions = {}): UseChatResult => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const persistedMessages = loadMessages()
    return persistedMessages && persistedMessages.length > 0
      ? persistedMessages
      : [createWelcomeMessage()]
  })

  const [isBotTyping, setIsBotTyping] = useState(false)
  const [forceNextFailure, setForceNextFailureState] = useState(false)

  const forceFailureRef = useRef(false)
  const messagesRef = useRef<ChatMessage[]>(messages)
  const pendingBotRepliesRef = useRef(0)
  const timeoutIdsRef = useRef<number[]>([])
  const persistTimeoutRef = useRef<number | null>(null)

  const setForceNextFailure = useCallback((enabled: boolean) => {
    forceFailureRef.current = enabled
    setForceNextFailureState(enabled)
  }, [])

  const registerTimeout = useCallback((callback: () => void, delayMs: number) => {
    const timeoutId = window.setTimeout(() => {
      timeoutIdsRef.current = timeoutIdsRef.current.filter((id) => id !== timeoutId)
      callback()
    }, delayMs)

    timeoutIdsRef.current.push(timeoutId)
  }, [])

  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  useEffect(() => {
    if (persistTimeoutRef.current !== null) {
      window.clearTimeout(persistTimeoutRef.current)
    }

    persistTimeoutRef.current = window.setTimeout(() => {
      saveMessages(messages)
      persistTimeoutRef.current = null
    }, 180)

    return () => {
      if (persistTimeoutRef.current !== null) {
        window.clearTimeout(persistTimeoutRef.current)
      }
    }
  }, [messages])

  useEffect(() => {
    return () => {
      if (persistTimeoutRef.current !== null) {
        window.clearTimeout(persistTimeoutRef.current)
        persistTimeoutRef.current = null
      }

      saveMessages(messagesRef.current)
      timeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId))
      timeoutIdsRef.current = []
    }
  }, [])

  const sendMessage = useCallback(
    (rawText: string, retryMessageId?: string) => {
      const normalizedText = rawText.replace(/\r\n/g, '\n').trim()
      if (normalizedText.length === 0) {
        return
      }

      const messageId = retryMessageId ?? createId()

      if (retryMessageId) {
        setMessages((currentMessages) =>
          currentMessages.map((message) =>
            message.id === retryMessageId
              ? { ...message, status: 'sending' }
              : message,
          ),
        )
      } else {
        const outgoingMessage: ChatMessage = {
          id: messageId,
          sender: 'user',
          text: normalizedText,
          createdAt: new Date().toISOString(),
          status: 'sending',
        }
        setMessages((currentMessages) => [...currentMessages, outgoingMessage])
      }

      const forceFailure = forceFailureRef.current
      const hasFailed = shouldFailSend(forceFailure, failureRate)

      if (forceFailure) {
        forceFailureRef.current = false
        setForceNextFailureState(false)
      }

      registerTimeout(() => {
        setMessages((currentMessages) =>
          currentMessages.map((message) =>
            message.id === messageId
              ? { ...message, status: hasFailed ? 'failed' : 'sent' }
              : message,
          ),
        )

        if (hasFailed) {
          return
        }

        pendingBotRepliesRef.current += 1
        setIsBotTyping(true)

        registerTimeout(() => {
          const botReply: ChatMessage = {
            id: createId(),
            sender: 'bot',
            text: getBotReply(normalizedText),
            createdAt: new Date().toISOString(),
            status: 'sent',
          }

          setMessages((currentMessages) => [...currentMessages, botReply])

          pendingBotRepliesRef.current = Math.max(
            0,
            pendingBotRepliesRef.current - 1,
          )

          if (pendingBotRepliesRef.current === 0) {
            setIsBotTyping(false)
          }
        }, getRandomDelay(botTypingRangeMs))
      }, sendDelayMs)
    },
    [botTypingRangeMs, failureRate, registerTimeout, sendDelayMs],
  )

  const retryMessage = useCallback(
    (messageId: string) => {
      const failedMessage = messagesRef.current.find(
        (message) => message.id === messageId,
      )
      if (!failedMessage || failedMessage.status !== 'failed') {
        return
      }

      sendMessage(failedMessage.text, messageId)
    },
    [sendMessage],
  )

  const clearConversation = useCallback(() => {
    timeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId))
    timeoutIdsRef.current = []
    pendingBotRepliesRef.current = 0
    forceFailureRef.current = false
    setForceNextFailureState(false)
    setIsBotTyping(false)
    setMessages([createWelcomeMessage()])
  }, [])

  return {
    messages,
    isBotTyping,
    forceNextFailure,
    setForceNextFailure,
    sendMessage,
    retryMessage,
    clearConversation,
  }
}
