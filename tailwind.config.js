function withOpacity(variableName) {
  return ({ opacityValue }) => {
    if (opacityValue !== undefined) {
      return `rgba(var(${variableName}), ${opacityValue})`
    }
    return `rgb(var(${variableName}))`
  }
}

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        canvas: withOpacity('--canvas-rgb'),
        side: withOpacity('--side-rgb'),
        card: withOpacity('--card-rgb'),
        mint: withOpacity('--mint-rgb'),
        lime: withOpacity('--lime-rgb'),
        olive: withOpacity('--olive-rgb'),
        ink: withOpacity('--ink-rgb'),
        steel: withOpacity('--steel-rgb'),
        slate: withOpacity('--slate-rgb'),
        alert: withOpacity('--alert-rgb'),
        plum: withOpacity('--plum-rgb'),
        surface: ({ opacityValue }) =>
          `rgba(var(--surface-rgb), ${opacityValue !== undefined ? opacityValue : 'var(--surface-alpha)'})`,
      },
    },
  },
  plugins: [],
}
