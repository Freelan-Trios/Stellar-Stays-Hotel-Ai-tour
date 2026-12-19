import type { Config } from 'tailwindcss';
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: { display: ['"Space Grotesk"', 'sans-serif'], sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        ink: 'var(--text)', muted: 'var(--muted)', violet: { DEFAULT: '#8b5cf6' }, cyan: { DEFAULT: '#22d3ee' },
        amber: { DEFAULT: '#f59e0b' }, emerald: { DEFAULT: '#10b981' },
      },
    },
  },
  plugins: [],
} satisfies Config;
