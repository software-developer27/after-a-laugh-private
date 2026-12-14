/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)', card: 'var(--card)', ink: 'var(--ink)', muted: 'var(--muted)',
        line: 'var(--line)', edge: 'var(--edge)', accent: 'var(--accent)', 'accent-soft': 'var(--accent-soft)',
        'accent-ink': 'var(--accent-ink)', 'on-accent': 'var(--on-accent)',
      },
      maxWidth: { read: '40rem' },
    },
  },
  plugins: [],
};
