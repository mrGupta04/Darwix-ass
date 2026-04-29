export type MessageSender = 'user' | 'bot'

export type MessageStatus = 'sending' | 'sent' | 'failed'

export interface ChatMessage {
  id: string
  sender: MessageSender
  text: string
  createdAt: string
  status: MessageStatus
}
