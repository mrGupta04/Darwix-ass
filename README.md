# Darwix Chat Interface

A responsive chat UI built with React, TypeScript, Vite, and Tailwind CSS.

This project is created to satisfy a chat interface assessment with requirements around layout, dynamic messaging, retry/error handling, accessibility, persistence, and performance.

## Features

- Header, scrollable message area, and fixed input section.
- Distinct user and bot message styles.
- Bot avatar indicator for bot replies and typing state.
- Message timestamps with detailed time tooltip on message hover.
- Multi-line input (`Shift + Enter`) and send on `Enter` or Send button.
- Simulated message delivery states: `sending`, `sent`, `failed`.
- Retry action for failed user messages.
- Auto-scroll to latest message only when user is near bottom.
- Unread divider and "Jump to latest" shortcut when user scrolls up.
- Typing indicator for bot responses.
- Date dividers (`Today`, `Yesterday`, date label) in message history.
- Local storage chat persistence across reloads.
- Virtualized message list for large conversations using `@tanstack/react-virtual`.
- Keyboard-focusable controls and screen-reader friendly live announcements.
- Theme toggle with persisted light/dark mode preference.

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- `@tanstack/react-virtual`

## Getting Started

### Prerequisites

- Node.js 18+ (recommended)
- npm

### Installation

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

## Scripts

- `npm run dev`: Start Vite dev server.
- `npm run build`: Type-check and build production assets.
- `npm run preview`: Preview built app locally.
- `npm run lint`: Run ESLint checks.

## Project Structure

```text
src/
  components/       # Chat UI components
  hooks/            # Chat state, auto-scroll, theme hooks
  types/            # Shared TypeScript types
  utils/            # Date formatting, storage, IDs, bot responses
  App.tsx           # App composition and live announcements
```

## Accessibility Notes

- Uses ARIA live regions for announcing new events/messages.
- Message log uses `role="log"` with polite announcements.
- Retry, clear, send, and jump actions are keyboard accessible.
- Input includes assistive hint text for `Enter` and `Shift + Enter`.
- Focus is returned to input after send/clear for smooth keyboard flow.

## Persistence

- Chat history is saved to `localStorage` under key: `darwix-chat-history-v1`.
- Theme mode is saved to `localStorage` under key: `darwix-theme-mode-v1`.

## Performance Notes

- Message list virtualization prevents heavy DOM growth with large history.
- Debounced persistence reduces frequent `localStorage` writes.
- Auto-scroll logic avoids unnecessary forced scrolling when user is reading older messages.


