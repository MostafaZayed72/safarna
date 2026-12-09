const isDark = ref(true)

export function useTheme() {
  const applyTheme = () => {
    if (typeof document !== 'undefined') {
      const html = document.documentElement
      if (isDark.value) {
        html.classList.add('dark')
      } else {
        html.classList.remove('dark')
      }
    }
  }

  const initTheme = () => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('safarna-theme')
      isDark.value = saved ? saved === 'dark' : true
      applyTheme()
    }
  }

  const toggleTheme = () => {
    isDark.value = !isDark.value
    if (typeof window !== 'undefined') {
      localStorage.setItem('safarna-theme', isDark.value ? 'dark' : 'light')
    }
    applyTheme()
  }

  return {
    isDark,
    initTheme,
    toggleTheme
  }
}
