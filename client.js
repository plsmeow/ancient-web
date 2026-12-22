const panels = document.querySelector('.panels')
const active = new Set('AutoTotem|Auto Lunge|AutoSprint|ElytraBooster|ElytraRecast|ClickGUI|HUD|Crosshair|Tags|FreeLook|TargetESP|FullBright|Arrows|ViewModel|ClientSounds|NoDelay|FastExp|Elytra Helper|AntiCheat|BetterChat|DeathPosition|Notifier'.split('|'))

function settingRow(moduleName, name, value) {
  const row = document.createElement('label')
  const title = document.createElement('span')
  title.textContent = name
  row.append(title)
  const input = document.createElement('input')
  if (typeof value === 'boolean') {
    input.type = 'checkbox'
    input.checked = value
    if (moduleName === 'ClickGUI' && name === 'Animations') {
      input.onchange = () => preview.classList.toggle('instant', !input.checked)
    }
    row.append(input)
  } else if (Array.isArray(value)) {
    const [initial, min, max, step, unit] = value
    Object.assign(input, { type: 'range', min, max, step, value: initial })
    const number = document.createElement('output')
    input.oninput = () => {
      number.value = input.value + unit
      input.style.setProperty('--fill', `${(input.value - min) / (max - min) * 100}%`)
    }
    input.oninput()
    row.append(number, input)
  } else {
    const text = document.createElement('span')
    text.textContent = value
    row.append(text)
  }
  return row
}

function moduleRow(name, settings) {
  const row = document.createElement('div')
  row.className = 'module'
  const toggle = document.createElement('button')
  toggle.textContent = name
  toggle.disabled = name === 'AntiCheat' || name === 'ClickGUI'
  toggle.setAttribute('aria-pressed', active.has(name))
  toggle.onclick = () => toggle.setAttribute('aria-pressed', toggle.getAttribute('aria-pressed') !== 'true')
  row.append(toggle)
  if (!Object.keys(settings).length) return row

  const arrow = document.createElement('button')
  arrow.className = 'arrow'
  arrow.setAttribute('aria-label', `Настройки ${name}`)
  arrow.setAttribute('aria-expanded', 'false')
  const body = document.createElement('div')
  body.className = 'settings'
  body.hidden = true
  row.append(arrow, body)
  const animate = expansion(row, body, arrow)
  function expand() {
    if (!body.childElementCount) {
      for (const [label, value] of Object.entries(settings)) body.append(settingRow(name, label, value))
    }
    animate()
  }
  arrow.onclick = expand
  row.oncontextmenu = event => {
    if (body.contains(event.target)) return
    event.preventDefault()
    expand()
  }
  return row
}

let layer = 0
function draggable(panel, header) {
  header.onpointerdown = event => {
    if (event.button !== 0) return
    header.setPointerCapture(event.pointerId)
    panel.style.zIndex = ++layer
    const bounds = panels.getBoundingClientRect()
    const start = panel.getBoundingClientRect()
    const originX = start.left - parseFloat(panel.style.left || 0)
    const originY = start.top - parseFloat(panel.style.top || 0)
    header.onpointermove = move => {
      const x = start.left + move.clientX - event.clientX
      const y = start.top + move.clientY - event.clientY
      const left = Math.max(bounds.left, Math.min(x, bounds.right - start.width))
      const top = Math.max(bounds.top - 48, Math.min(y, bounds.bottom - 100))
      panel.style.left = `${left - originX}px`
      panel.style.top = `${top - originY}px`
      panel.style.setProperty('--shift', panel.style.top)
    }
    header.onlostpointercapture = () => { header.onpointermove = null }
  }
}

for (const [name, modules] of Object.entries(categories)) {
  const panel = document.createElement('article')
  const header = document.createElement('button')
  header.textContent = name
  const list = document.createElement('div')
  list.className = 'rows'
  list.track = scrollTrack(list)
  for (const [name, settings] of Object.entries(modules)) list.append(moduleRow(name, settings))
  header.setAttribute('aria-expanded', 'true')
  draggable(panel, header)
  function collapse() {
    list.hidden = !list.hidden
    header.setAttribute('aria-expanded', !list.hidden)
  }
  header.onclick = event => {
    if (!event.detail) collapse()
  }
  header.oncontextmenu = event => {
    event.preventDefault()
    collapse()
  }
  panel.append(header, list)
  panels.append(panel)
}

window.addEventListener('resize', () => {
  for (const panel of panels.children) panel.style.left = ''
})

const links = [...document.querySelectorAll('nav a')]
const sections = links.map(link => document.querySelector(link.hash))
const scenery = document.querySelector('.scenery')

function fade(progress) {
  const t = clamp((progress - .1) / .76)
  return t * t * (3 - 2 * t)
}

function updatePage() {
  const [, client, install, versions] = sections
  const desktop = client.offsetHeight > 0
  const first = (desktop ? client : install).offsetTop - 92
  const end = document.documentElement.scrollHeight - innerHeight
  const second = Math.min(end, (desktop ? install : versions).offsetTop - 92)
  const marker = scrollY + Math.max(100, innerHeight * .35)
  let current = 0
  if (desktop && marker >= client.offsetTop) current = 1
  if (marker >= install.offsetTop) current = 2
  if (marker >= versions.offsetTop || scrollY >= end - 1) current = 3

  const caveMix = fade(scrollY / first)
  const auroraMix = fade((scrollY - first) / Math.max(1, second - first))
  scenery.style.setProperty('--first', caveMix)
  scenery.style.setProperty('--second', auroraMix)
  const mix = caveMix < 1 ? caveMix : auroraMix
  scenery.style.setProperty('--blend', 4 * mix * (1 - mix))
  if (!links[current].hasAttribute('aria-current')) {
    document.querySelector('nav [aria-current]').removeAttribute('aria-current')
    links[current].setAttribute('aria-current', 'location')
  }
}

window.addEventListener('scroll', updatePage, { passive: true })
new ResizeObserver(updatePage).observe(document.body)
window.addEventListener('pageshow', () => {
  if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
  updatePage()
})
updatePage()
