/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        surface: {
          DEFAULT: '#0f0f11',
          1: '#17171a',
          2: '#1f1f23',
          3: '#27272c',
          4: '#303036',
        },
        brand: {
          DEFAULT: '#7c6aff',
          dim: '#5b4fd4',
          glow: 'rgba(124,106,255,0.18)',
        },
        ink: {
          DEFAULT: '#f0eff6',
          muted: '#9896a8',
          faint: '#4b4a55',
        },
        success: '#34d399',
        warning: '#fbbf24',
        danger: '#f87171',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
      },
      boxShadow: {
        brand: '0 0 0 1px rgba(124,106,255,0.35), 0 0 24px rgba(124,106,255,0.12)',
        card: '0 1px 3px rgba(0,0,0,0.4), 0 4px 16px rgba(0,0,0,0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'spin-slow': 'spin 1.5s linear infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        pulseSoft: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.5 } },
      },
    },
  },
  plugins: [],
}
