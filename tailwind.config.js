/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0C0D0F',
        basalt: '#14161A',
        travertine: '#F5F2EC',
        limestone: '#FAF8F4',
        bronze: '#B8965A',
        brass: '#8C6F3E',
        stone: '#6B6860',
        ink: '#141517',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
