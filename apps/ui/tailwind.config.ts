import type { Config } from 'tailwindcss'

export default {
  content: ['./app/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#fef3ee',
          100: '#fde3d4',
          200: '#fbc5a8',
          300: '#f89f71',
          400: '#f47038',
          500: '#e8673a',
          600: '#d96b38',
          700: '#b8502a',
          800: '#933f21',
          900: '#77341e',
        },
        cream: '#faf7ee',
        ink:   '#1a1a1a',
        'nav-dark': '#1c1929',
      },
    },
  },
} satisfies Config
