/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { void: '#060A12', neon: { cyan: '#22d3ee', emerald: '#34d399', crimson: '#ff2e4d' } },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        cyan: '0 0 24px -4px rgba(34,211,238,.45)',
        emerald: '0 0 24px -4px rgba(52,211,153,.45)',
        crimson: '0 0 28px -4px rgba(255,46,77,.6)',
      },
    },
  },
  plugins: [],
};
