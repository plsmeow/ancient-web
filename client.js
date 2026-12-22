const navigation = document.querySelector('nav')
const links = [...document.querySelectorAll('nav a')]
const sections = links.map(link => document.querySelector(link.hash))
const scenery = document.querySelector('.scenery')

function fade(progress) {
  const t = clamp((progress - .1) / .76)
  return t * t * (3 - 2 * t)
}

function updatePage() {
  const [, install, versions] = sections
  const end = document.documentElement.scrollHeight - innerHeight
  const first = install.offsetTop - 92
  const second = Math.min(end, versions.offsetTop - 92)
  const marker = scrollY + Math.max(100, innerHeight * .35)
  let current = 0
  if (marker >= install.offsetTop) current = 1
  if (marker >= versions.offsetTop || scrollY >= end - 1) current = 2

  const lakeMix = fade(scrollY / first)
  const auroraMix = fade((scrollY - first) / Math.max(1, second - first))
  document.body.style.setProperty('--first', lakeMix)
  scenery.style.setProperty('--second', auroraMix)
  const mix = lakeMix < 1 ? lakeMix : auroraMix
  scenery.style.setProperty('--blend', 4 * mix * (1 - mix))
  if (!links[current].hasAttribute('aria-current')) {
    document.querySelector('nav [aria-current]').removeAttribute('aria-current')
    links[current].setAttribute('aria-current', 'location')
    positionTab()
  }
}

function positionClouds() {
  const sky = scenery.querySelector('.sky')
  const imageHeight = Math.max(sky.clientHeight, sky.clientWidth * 941 / 1672)
  const position = parseFloat(getComputedStyle(sky).backgroundPositionY) / 100
  const horizon = (sky.clientHeight - imageHeight) * position + imageHeight * .82
  scenery.style.setProperty('--cloud-origin', `${horizon}px`)
}

new ResizeObserver(positionClouds).observe(scenery)
reducedMotion.addEventListener('change', positionClouds)
positionClouds()

function positionTab() {
  const activeTab = navigation.querySelector('[aria-current]')
  navigation.style.setProperty('--tab-left', `${activeTab.offsetLeft}px`)
  navigation.style.setProperty('--tab-width', `${activeTab.offsetWidth}px`)
}

const tabObserver = new ResizeObserver(positionTab)
for (const link of links) tabObserver.observe(link)
tabObserver.observe(navigation)

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    entry.target.classList.add('revealed')
    reveal.unobserve(entry.target)
  }
})
for (const item of document.querySelectorAll('.lower h2, li, details, #versions a, footer')) reveal.observe(item)

window.addEventListener('scroll', updatePage, { passive: true })
new ResizeObserver(updatePage).observe(document.body)
window.addEventListener('pageshow', () => {
  if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
  updatePage()
})
updatePage()
