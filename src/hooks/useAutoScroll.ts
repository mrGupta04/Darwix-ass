import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'

interface UseAutoScrollOptions {
  containerRef: RefObject<HTMLElement | null>
  contentRef?: RefObject<HTMLElement | null>
  dependencyKey: string
}

const BOTTOM_THRESHOLD = 4

const isNearBottom = (element: HTMLElement): boolean =>
  element.scrollHeight - element.scrollTop - element.clientHeight <=
  BOTTOM_THRESHOLD

export const useAutoScroll = ({
  containerRef,
  contentRef,
  dependencyKey,
}: UseAutoScrollOptions) => {
  const [isAtBottom, setIsAtBottom] = useState(true)
  const hasAutoScrolledInitiallyRef = useRef(false)

  const resolveScrollBehavior = useCallback(
    (behavior: ScrollBehavior): ScrollBehavior => {
      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return 'auto'
      }

      return behavior
    },
    [],
  )

  const scrollToBottom = useCallback(
    (behavior: ScrollBehavior = 'smooth') => {
      const element = containerRef.current
      if (!element) {
        return
      }

      element.scrollTo({
        top: element.scrollHeight,
        behavior: resolveScrollBehavior(behavior),
      })
    },
    [containerRef, resolveScrollBehavior],
  )

  useEffect(() => {
    const element = containerRef.current
    if (!element) {
      return
    }

    const handleScroll = () => {
      setIsAtBottom(isNearBottom(element))
    }

    handleScroll()
    element.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      element.removeEventListener('scroll', handleScroll)
    }
  }, [containerRef])

  useEffect(() => {
    if (!isAtBottom) {
      return
    }

    const behavior = hasAutoScrolledInitiallyRef.current ? 'smooth' : 'auto'
    hasAutoScrolledInitiallyRef.current = true
    const frameId = window.requestAnimationFrame(() => scrollToBottom(behavior))
    return () => window.cancelAnimationFrame(frameId)
  }, [dependencyKey, isAtBottom, scrollToBottom])

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') {
      return
    }

    const containerElement = containerRef.current
    if (!containerElement) {
      return
    }

    const observer = new ResizeObserver(() => {
      if (!isNearBottom(containerElement)) {
        return
      }

      setIsAtBottom(true)
      scrollToBottom('auto')
    })

    observer.observe(containerElement)

    const contentElement = contentRef?.current
    if (contentElement) {
      observer.observe(contentElement)
    }

    return () => {
      observer.disconnect()
    }
  }, [containerRef, contentRef, scrollToBottom])

  return { isAtBottom, scrollToBottom }
}
