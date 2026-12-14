const showGuideModal = ref(false)
const isInstalled = ref(false)
const hasNativePrompt = ref(false)

export function usePwaInstall() {
  const isIos = computed(() => {
    if (!import.meta.client) return false
    return /iphone|ipad|ipod/i.test(navigator.userAgent)
  })

  const isAndroid = computed(() => {
    if (!import.meta.client) return false
    return /android/i.test(navigator.userAgent)
  })

  const initPwa = () => {
    if (!import.meta.client) return

    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      isInstalled.value = true
    }

    if ((window as any).__safarna_pwa_prompt) {
      hasNativePrompt.value = true
    }

    window.addEventListener('beforeinstallprompt', (e: Event) => {
      e.preventDefault()
      ;(window as any).__safarna_pwa_prompt = e
      hasNativePrompt.value = true
    })

    window.addEventListener('safarna:prompt-ready', () => {
      hasNativePrompt.value = true
    })

    window.addEventListener('appinstalled', () => {
      isInstalled.value = true
      hasNativePrompt.value = false
      ;(window as any).__safarna_pwa_prompt = null
      showGuideModal.value = false
    })
  }

  const triggerInstall = async () => {
    if (!import.meta.client) return
    const promptEvent = (window as any).__safarna_pwa_prompt
    if (promptEvent) {
      await promptEvent.prompt()
      const { outcome } = await promptEvent.userChoice
      if (outcome === 'accepted') {
        isInstalled.value = true
      }
      ;(window as any).__safarna_pwa_prompt = null
      hasNativePrompt.value = false
    } else {
      showGuideModal.value = true
    }
  }

  const openInChrome = () => {
    if (!import.meta.client) return
    const url = window.location.href.replace(/^https?:\/\//, '')
    window.location.href = `intent://${url}#Intent;scheme=https;package=com.android.chrome;end`
  }

  return {
    isInstalled,
    hasNativePrompt,
    isIos,
    isAndroid,
    showGuideModal,
    initPwa,
    triggerInstall,
    openInChrome
  }
}
