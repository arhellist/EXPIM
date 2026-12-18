import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        expim: {
          bg0: 'var(--color-bg-0)',
          bg1: 'var(--color-bg-1)',
          card: 'var(--color-card)',
          border: 'var(--color-border)',
          cyan: 'var(--color-accent-cyan)',
          magenta: 'var(--color-accent-magenta)',
          lime: 'var(--color-accent-lime)',
          purple: 'var(--color-accent-purple)',
          'text-primary': 'var(--color-text-primary)',
          'text-secondary': 'var(--color-text-secondary)',
        },
      },
      borderRadius: {
        expim: 'var(--radius-md)',
        'expim-sm': 'var(--radius-sm)',
      },
      fontFamily: {
        display: ['var(--font-display-family)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans-family)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono-family)', 'monospace'],
      },
      width: {
        sidebar: 'var(--sidebar-width)',
      },
    },
  },
  plugins: [],
};

export default config;