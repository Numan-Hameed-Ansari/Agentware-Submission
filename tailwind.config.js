// Palette driven by CSS variables for seamless light/dark mode support
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        canvas: 'var(--color-canvas)',
        side: 'var(--color-side)',
        card: 'var(--color-card)',
        mint: 'var(--color-mint)',
        lime: 'var(--color-lime)',
        olive: 'var(--color-olive)',
        ink: 'var(--color-ink)',
        steel: 'var(--color-steel)',
        slate: 'var(--color-slate)',
        alert: 'var(--color-alert)',
        plum: 'var(--color-plum)',
        surface: 'var(--color-surface)',
      },
    },
  },
  plugins: [],
}
