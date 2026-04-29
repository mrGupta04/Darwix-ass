const shortTimeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

const fullTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'long',
})

const dayLabelFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

export const formatShortTime = (isoDate: string): string =>
  shortTimeFormatter.format(new Date(isoDate))

export const formatFullTime = (isoDate: string): string =>
  fullTimeFormatter.format(new Date(isoDate))

const toStartOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate())

export const getDateBucketKey = (isoDate: string): string => {
  const date = new Date(isoDate)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const formatDateDividerLabel = (isoDate: string): string => {
  const targetDate = new Date(isoDate)
  const today = toStartOfDay(new Date())
  const messageDay = toStartOfDay(targetDate)
  const dayDifference = Math.round(
    (today.getTime() - messageDay.getTime()) / 86_400_000,
  )

  if (dayDifference === 0) {
    return 'Today'
  }

  if (dayDifference === 1) {
    return 'Yesterday'
  }

  return dayLabelFormatter.format(targetDate)
}
