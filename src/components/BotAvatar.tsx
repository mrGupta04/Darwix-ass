interface BotAvatarProps {
  className?: string
}

export function BotAvatar({ className = '' }: BotAvatarProps) {
  return (
    <div
      className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-800/60 dark:text-emerald-100 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 3V6M7 10H17C18.1046 10 19 10.8954 19 12V16C19 17.1046 18.1046 18 17 18H15L12.7 20.3C12.31 20.69 11.68 20.69 11.29 20.3L9 18H7C5.89543 18 5 17.1046 5 16V12C5 10.8954 5.89543 10 7 10Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9.5" cy="13.5" r="1" fill="currentColor" />
        <circle cx="14.5" cy="13.5" r="1" fill="currentColor" />
      </svg>
    </div>
  )
}
