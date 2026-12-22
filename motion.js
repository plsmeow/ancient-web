const preview = document.querySelector('#client')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = value => Math.max(0, Math.min(1, value))
const animated = () => !preview.classList.contains('instant') && !reducedMotion.matches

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

function scrollTrack(list) {
  let frame = 0
  let target = 0
  let value = 0
  let last = 0
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
  }
  function update(now) {
    const dt = Math.min(.1, (now - last) / 1000)
    last = now
    value += (target - value) * (1 - Math.exp(-18 * dt))
    if (Math.abs(value - target) < .001 || !animated()) {
      list.scrollTop = target
      frame = 0
      return
    }
    list.scrollTop = value
    frame = requestAnimationFrame(update)
  }
  function move(to) {
    target = Math.max(0, Math.min(to, list.scrollHeight - list.clientHeight))
    if (!animated()) {
      stop()
      list.scrollTop = target
    } else if (!frame) {
      value = list.scrollTop
      last = performance.now()
      frame = requestAnimationFrame(update)
    }
  }
  list.addEventListener('wheel', event => {
    if (event.ctrlKey || !event.deltaY || list.scrollHeight <= list.clientHeight) return
    const from = frame ? target : list.scrollTop
    if (event.deltaY < 0 ? from <= 0 : from >= list.scrollHeight - list.clientHeight) return
    event.preventDefault()
    const delta = event.deltaMode ? Math.sign(event.deltaY) * 100 : event.deltaY
    move(from + delta / 100 * 32 * list.parentElement.offsetWidth / 126)
  }, { passive: false })
  list.addEventListener('pointerdown', stop)
  return { move }
}

function expansion(row, body, arrow) {
  let progress = 0
  let frame = 0
  return () => {
    cancelAnimationFrame(frame)
    const open = arrow.getAttribute('aria-expanded') !== 'true'
    arrow.setAttribute('aria-expanded', open)
    body.hidden = false
    const list = row.parentElement
    const height = body.scrollHeight
    let last = performance.now()
    function update(now) {
      const delta = Math.min(100, now - last) / 190
      last = now
      progress = animated() ? clamp(progress + (open ? delta : -delta)) : Number(open)
      const eased = progress * progress * (3 - 2 * progress)
      row.style.setProperty('--expansion', eased)
      body.style.height = `${height * eased}px`
      if (open) {
        const bottom = row.offsetTop + row.offsetHeight
        if (bottom > list.scrollTop + list.clientHeight) list.track.move(Math.min(bottom - list.clientHeight, row.offsetTop))
      }
      if (progress === Number(open)) {
        body.hidden = !open
        body.style.height = ''
      } else frame = requestAnimationFrame(update)
    }
    update(last)
  }
}
