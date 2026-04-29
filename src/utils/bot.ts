const fallbackResponses = [
  'Thanks for that. What should we tackle next?',
  'Understood. I can break that down step by step if you want.',
  'Good idea. Want me to sketch an implementation plan?',
  'I can help with that. Share one more detail and I will refine the response.',
  'Sounds great. We can optimize this further after the first pass.',
]

const keywordResponses: Array<{ keyword: string; response: string }> = [
  {
    keyword: 'hello',
    response: 'Hey there. I am online and ready whenever you are.',
  },
  {
    keyword: 'help',
    response: 'Absolutely. Tell me your goal and constraints, and I will guide you.',
  },
  {
    keyword: 'design',
    response:
      'For design work, I recommend starting with content hierarchy, then spacing and interaction states.',
  },
  {
    keyword: 'performance',
    response:
      'Great call. We can optimize rendering paths, memoize hot components, and profile scroll behavior.',
  },
]

export const getBotReply = (input: string): string => {
  const normalized = input.toLowerCase()
  const directMatch = keywordResponses.find(({ keyword }) =>
    normalized.includes(keyword),
  )

  if (directMatch) {
    return directMatch.response
  }

  const randomIndex = Math.floor(Math.random() * fallbackResponses.length)
  return fallbackResponses[randomIndex]
}

export const shouldFailSend = (
  forceFailure: boolean,
  failureRate: number,
): boolean => forceFailure || Math.random() < failureRate
