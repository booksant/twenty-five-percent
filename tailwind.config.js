/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        base: 'var(--color-base)',
        surface: 'var(--color-surface)',
        elevated: 'var(--color-elevated)',
        glass: 'var(--color-glass)',
        hairline: 'var(--color-hairline)',
        'border-emphasis': 'var(--color-border-emphasis)',
        accent: {
          DEFAULT: 'var(--color-accent)',
          bright: 'var(--color-accent-bright)',
          deep: 'var(--color-accent-deep)',
        },
        'text-primary': 'var(--color-text-primary)',
        'text-muted': 'var(--color-text-muted)',
        'text-tertiary': 'var(--color-text-tertiary)',
        received: 'var(--color-received)',
        owed: 'var(--color-owed)',
        over: 'var(--color-over)',
        'on-accent': 'var(--color-on-accent)',
        'on-received': 'var(--color-on-received)',
        'on-owed': 'var(--color-on-owed)',
        'on-over': 'var(--color-on-over)',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        body: ['"Hanken Grotesk"', 'system-ui', 'sans-serif'],
        numeric: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        tile: 'var(--radius-tile)',
        pill: 'var(--radius-pill)',
        frame: 'var(--radius-frame)',
      },
      spacing: {
        'card-pad': 'var(--spacing-card-pad)',
        'tile-pad': 'var(--spacing-tile-pad)',
        'grid-gap': 'var(--spacing-grid-gap)',
      },
    },
  },
  plugins: [],
}
