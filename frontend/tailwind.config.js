/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
      },
      colors: {
        primary: {
          DEFAULT: '#32373F',
          light: '#4A5568',
          dark: '#1A202C',
        },
        surface: 'var(--admin-surface)',
        border: 'var(--admin-border)',
        dim: 'var(--admin-dim)',
        muted: 'var(--admin-muted)',
        'accent-blue': 'var(--accent-blue)',
        'accent-amber': 'var(--accent-amber)',
        'accent-green': 'var(--accent-green)',
        'accent-purple': 'var(--accent-purple)',
        'accent-orange': 'var(--accent-orange)',
        sidebar: 'var(--sidebar)',
        'sidebar-hover': 'var(--sidebar-hover)',
        'lux-gold': 'var(--lux-gold)',
      },
      backgroundColor: {
        app: 'var(--admin-bg)',
      },
      textColor: {
        base: 'var(--admin-text)',
        dim: 'var(--admin-dim)',
        muted: 'var(--admin-muted)',
      },
      borderColor: {
        DEFAULT: 'var(--admin-border)',
      },
    },
  },
  important: true,
  plugins: [],
};
