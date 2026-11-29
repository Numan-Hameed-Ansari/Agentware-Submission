function withOpacity(variableName) {
  return ({ opacityValue }) => {
    if (opacityValue !== undefined) {
      return `rgba(var(${variableName}), ${opacityValue})`
    }
    return `rgb(var(${variableName}))`
  }
}

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        canvas: withOpacity('--canvas-rgb'),
        side: withOpacity('--side-rgb'),
        card: withOpacity('--card-rgb'),
        pane: withOpacity('--pane-rgb'),
        mint: withOpacity('--mint-rgb'),
        lime: withOpacity('--lime-rgb'),
        olive: withOpacity('--olive-rgb'),
        ink: withOpacity('--ink-rgb'),
        steel: withOpacity('--steel-rgb'),
        slate: withOpacity('--slate-rgb'),
        alert: withOpacity('--alert-rgb'),
        plum: withOpacity('--plum-rgb'),
        'badge-ink': withOpacity('--badge-ink-rgb'),
        accent: withOpacity('--accent-rgb'),
        'accent-ink': withOpacity('--accent-ink-rgb'),
        surface: ({ opacityValue }) =>
          `rgba(var(--surface-rgb), ${opacityValue !== undefined ? opacityValue : 'var(--surface-alpha)'})`,
      },
    },
  },
  plugins: [],
}
