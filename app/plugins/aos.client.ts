import AOS from 'aos'

export default defineNuxtPlugin((nuxtApp) => {
  if (import.meta.client) {
    nuxtApp.hook('app:mounted', () => {
      AOS.init({
        duration: 850,
        easing: 'ease-out-cubic',
        once: false,
        mirror: true,
        offset: 60
      })
    })

    nuxtApp.hook('page:finish', () => {
      setTimeout(() => {
        AOS.refreshHard()
      }, 150)
    })
  }
})
