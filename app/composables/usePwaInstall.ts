const showGuideModal = ref(false)
const isInstalled = ref(false)
const hasNativePrompt = ref(false)

export function usePwaInstall() {
  const isIos = computed(() => {
    if (!import.meta.client) return false
    return /iphone|ipad|ipod/i.test(navigator.userAgent)
  })

  const initPwa = () => {
    if (!import.meta.client) return

    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      isInstalled.value = true
    }

    if ((window as any).__safarna_pwa_prompt) {
      hasNativePrompt.value = true
    }

    window.addEventListener('safarna:prompt-ready', () => {
      hasNativePrompt.value = true
    })

    window.addEventListener('appinstalled', () => {
      isInstalled.value = true
      hasNativePrompt.value = false
      ;(window as any).__safarna_pwa_prompt = null
    })
  }

  const triggerInstall = async () => {
    if (!import.meta.client) return
    const promptEvent = (window as any).__safarna_pwa_prompt
    if (promptEvent) {
      promptEvent.prompt()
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

  return {
    isInstalled,
    hasNativePrompt,
    isIos,
    showGuideModal,
    initPwa,
    triggerInstall
  }
}
