<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const canvasRef = ref<HTMLCanvasElement | null>(null)
let animationId = 0

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  let width = (canvas.width = canvas.offsetWidth)
  let height = (canvas.height = canvas.offsetHeight)
  let mouseX = width / 2
  let mouseY = height / 2

  interface Node3D {
    x: number
    y: number
    z: number
    vx: number
    vy: number
    vz: number
    size: number
    gold: boolean
  }

  const count = 65
  const nodes: Node3D[] = Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * width * 1.4,
    y: (Math.random() - 0.5) * height * 1.4,
    z: Math.random() * 700 + 100,
    vx: (Math.random() - 0.5) * 0.45,
    vy: (Math.random() - 0.5) * 0.45,
    vz: (Math.random() - 0.5) * 0.8,
    size: Math.random() * 2.2 + 1.2,
    gold: Math.random() > 0.35
  }))

  const onResize = () => {
    if (!canvas) return
    width = canvas.width = canvas.offsetWidth
    height = canvas.height = canvas.offsetHeight
  }

  const onMouseMove = (e: MouseEvent) => {
    mouseX = e.clientX
    mouseY = e.clientY
  }

  window.addEventListener('resize', onResize)
  window.addEventListener('mousemove', onMouseMove, { passive: true })

  const render = () => {
    ctx.clearRect(0, 0, width, height)
    const fov = 420
    const offsetX = (mouseX - width / 2) * 0.05
    const offsetY = (mouseY - height / 2) * 0.05

    const projected: { sx: number; sy: number; scale: number; gold: boolean; size: number }[] = []

    for (const n of nodes) {
      n.x += n.vx
      n.y += n.vy
      n.z += n.vz

      if (n.z < 80) n.z = 780
      if (n.z > 800) n.z = 90
      if (Math.abs(n.x) > width * 0.8) n.vx *= -1
      if (Math.abs(n.y) > height * 0.8) n.vy *= -1

      const scale = fov / (fov + n.z)
      const sx = width / 2 + (n.x - offsetX * 2) * scale
      const sy = height / 2 + (n.y - offsetY * 2) * scale
      projected.push({ sx, sy, scale, gold: n.gold, size: n.size })
    }

    // Draw 3D route connections
    for (let i = 0; i < projected.length; i++) {
      for (let j = i + 1; j < projected.length; j++) {
        const a = projected[i]!
        const b = projected[j]!
        const dx = a.sx - b.sx
        const dy = a.sy - b.sy
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 145) {
          const alpha = (1 - dist / 145) * 0.25 * Math.min(a.scale, b.scale)
          ctx.beginPath()
          ctx.moveTo(a.sx, a.sy)
          ctx.lineTo(b.sx, b.sy)
          ctx.strokeStyle = a.gold ? `rgba(239, 68, 68, ${alpha})` : `rgba(228, 228, 231, ${alpha * 0.8})`
          ctx.lineWidth = 1
          ctx.stroke()
        }
      }
    }

    // Draw glowing 3D particles
    for (const p of projected) {
      const r = p.size * p.scale * 2.1
      ctx.beginPath()
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2)
      ctx.fillStyle = p.gold
        ? `rgba(239, 68, 68, ${0.8 * p.scale})`
        : `rgba(244, 244, 245, ${0.65 * p.scale})`
      ctx.fill()
    }

    animationId = requestAnimationFrame(render)
  }

  render()

  onUnmounted(() => {
    cancelAnimationFrame(animationId)
    window.removeEventListener('resize', onResize)
    window.removeEventListener('mousemove', onMouseMove)
  })
})
</script>

<template>
  <canvas
    ref="canvasRef"
    class="pointer-events-none absolute inset-0 h-full w-full opacity-80"
    aria-hidden="true"
  />
</template>
