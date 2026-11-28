import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext({ dark: false, toggle: () => {} })

export const useTheme = () => useContext(ThemeContext)

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('mainalyzer_theme')
    if (saved) return saved === 'dark'
    return false
  })

  useEffect(() => {
    const root = document.documentElement
    const body = document.body
    if (dark) {
      root.classList.add('dark')
      body.classList.add('dark')
      localStorage.setItem('mainalyzer_theme', 'dark')
    } else {
      root.classList.remove('dark')
      body.classList.remove('dark')
      localStorage.setItem('mainalyzer_theme', 'light')
    }
  }, [dark])

  const toggle = () => setDark((prev) => !prev)

  return (
    <ThemeContext.Provider value={{ dark, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}
