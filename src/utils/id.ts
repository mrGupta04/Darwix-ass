export const createId = (): string => {
  const randomChunk = Math.random().toString(36).slice(2, 9)
  return `${Date.now()}-${randomChunk}`
}
