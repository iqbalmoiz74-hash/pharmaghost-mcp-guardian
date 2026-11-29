/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { void: '#040811', neon: { cyan: '#38BDF8', emerald: '#10B981', crimson: '#F43F5E' } },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        cyan: '0 0 24px -4px rgba(56,189,248,.45)',
        emerald: '0 0 24px -4px rgba(16,185,129,.45)',
        crimson: '0 0 28px -4px rgba(244,63,94,.6)',
      },
    },
  },
  plugins: [],
};
