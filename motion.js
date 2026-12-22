const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = value => Math.max(0, Math.min(1, value))

function setupScrollBlur() {
  const blur = document.querySelector('#scroll-blur feGaussianBlur')
  let previousY = scrollY
  let last = 0
  let strength = 0
  let frame = 0

  function update(now) {
    const dt = Math.max(1, now - last)
    const speed = Math.abs(scrollY - previousY) / dt
    previousY = scrollY
    last = now
    strength = Math.max(Math.min(speed * 2.3, 8), strength * Math.exp(-dt / 62))
    if (strength < .08 || reducedMotion.matches) {
      document.body.classList.remove('scrolling')
      frame = strength = 0
      return
    }
    blur.setStdDeviation(0, strength)
    document.body.classList.add('scrolling')
    frame = requestAnimationFrame(update)
  }

  window.addEventListener('scroll', () => {
    if (reducedMotion.matches) {
      previousY = scrollY
      return
    }
    if (frame) return
    last = performance.now() - 16
    frame = requestAnimationFrame(update)
  }, { passive: true })
}

setupScrollBlur()
