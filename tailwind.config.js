/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Be Vietnam Pro"',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
      },
      colors: {
        primary: '#16A34A',
        accent: '#F59E0B',
        background: '#F8FAFC',
        card: '#FFFFFF',
      },
      borderRadius: {
        xl: '0.75rem',
        lg: '0.5rem',
      },
    },
  },
  plugins: [],
}

