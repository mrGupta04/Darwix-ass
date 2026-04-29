/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        body: ['"DM Sans"', 'sans-serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
      },
      boxShadow: {
        panel:
          '0 24px 56px -30px rgba(15, 23, 42, 0.55), 0 12px 24px -16px rgba(15, 23, 42, 0.35)',
      },
      keyframes: {
        'fade-up': {
          '0%': {
            opacity: '0',
            transform: 'translateY(8px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        'typing-bounce': {
          '0%, 80%, 100%': {
            transform: 'translateY(0)',
            opacity: '0.45',
          },
          '40%': {
            transform: 'translateY(-5px)',
            opacity: '1',
          },
        },
      },
      animation: {
        'fade-up': 'fade-up 220ms ease-out',
        'typing-bounce': 'typing-bounce 900ms ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
