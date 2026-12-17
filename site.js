const menu = document.querySelector('.toggle')
function setMenu(open) {
  menu.setAttribute('aria-expanded',String(open))
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    menu.focus()
  }
})
window.matchMedia('(max-width: 1000px)').addEventListener('change', () => setMenu(false))

const program = document.querySelector('#program')
if (program) {
  const level = document.querySelector('#level')
  const links = document.querySelectorAll('.tailored, .quick')
  function updateMessage() {
    const message = program.value + (level.value ? '\n' + level.dataset.label + ': ' + level.value : '')
    for (const link of links) link.href = link.href.split('?')[0] + '?text=' + encodeURIComponent(message)
  }
  for (const field of [program,level]) field.addEventListener('change',updateMessage)
  window.addEventListener('pageshow', updateMessage)
}

const dialog = document.querySelector('dialog')
const preview = dialog.querySelector('img')
for (const photo of document.querySelectorAll('.photo')) {
  const img = photo.querySelector('img')
  function fallback() {
    if (photo.closest('figure')) {
      photo.href = document.querySelector('figcaption a').href
      photo.textContent = img.alt + ' ↗'
      photo.style.padding = '25px'
    }
  }
  img.addEventListener('error',fallback)
  if (img.complete && !img.naturalWidth) fallback()
  photo.addEventListener('click', event => {
    if (!img.naturalWidth || !dialog.showModal || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    preview.referrerPolicy = 'no-referrer'
    preview.src = img.currentSrc
    preview.alt = img.alt
    dialog.showModal()
  })
}
dialog.addEventListener('click', event => {
  if (event.target !== preview) dialog.close()
})

const film = document.querySelector('#film')
if (film) {
  const player = film.querySelector('video')
  document.querySelector('.watch').onclick = () => {
    film.showModal()
    if (!player.hasAttribute('src')) {
      player.poster = player.dataset.cover
      player.src = player.dataset.src
    }
    player.play().catch(() => { film.querySelector('a').hidden = false })
  }
  film.querySelector('button').onclick = () => film.close()
  film.addEventListener('click', e => { if (e.target === film) film.close() })
  film.addEventListener('close', () => player.pause())
  player.addEventListener('error', () => { film.querySelector('a').hidden = false })
}

const rail = document.querySelector('#quotes')
if (rail) {
  const cards = Array.from(rail.children)
  const pager = document.querySelector('.pager')
  const auto = pager.querySelector('#auto')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const rtl = document.documentElement.dir === 'rtl'
  let playing = !reduced.matches
  let visible = false
  let timer
  const stride = () => Math.abs(cards[1].offsetLeft - cards[0].offsetLeft)
  const first = () => Math.round(Math.abs(rail.scrollLeft) / stride())
  const count = () => Math.round((rail.clientWidth + 18) / stride())
  function showPosition() {
    const a = first() + 1
    const b = Math.min(cards.length, a + count() - 1)
    pager.querySelector('#position').textContent = (a === b ? a : a + '–' + b) + ' / ' + cards.length
  }
  function move(dir) {
    const pages = cards.length - count() + 1
    const target = (first() + dir + pages) % pages
    rail.scrollTo({left: (rtl ? -1 : 1) * stride() * target, behavior: reduced.matches ? 'instant' : 'smooth'})
  }
  function refresh() {
    clearInterval(timer)
    auto.textContent = playing ? auto.dataset.stop : auto.dataset.start
    if (visible && playing && !document.hidden && !rail.matches(':hover') && !document.querySelector('dialog[open]')) timer = setInterval(() => move(1),6500)
  }
  function stop() { playing = false; refresh() }
  pager.hidden = false
  rail.classList.add('active')
  auto.onclick = () => { playing = !playing; refresh() }
  pager.querySelector('#prev').onclick = () => { stop(); move(-1) }
  pager.querySelector('#next').onclick = () => { stop(); move(1) }
  rail.addEventListener('scroll',showPosition,{passive:true})
  rail.addEventListener('keydown',e => {
    if (['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault()
      stop()
      move((e.key === 'ArrowLeft') === rtl ? 1 : -1)
    }
  })
  for (const ev of ['focusin','pointerdown','touchstart']) rail.addEventListener(ev,stop,{passive:true})
  for (const ev of ['mouseenter','mouseleave']) rail.addEventListener(ev,refresh)
  document.addEventListener('visibilitychange',refresh)
  reduced.addEventListener('change',stop)
  window.addEventListener('resize',showPosition)
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh() },{threshold:0.4}).observe(rail)
  showPosition()
  refresh()
}

// Keep readers on the same section when changing languages.
const languageLink = document.querySelector('.lang')
const translatedPage = languageLink.pathname
function syncSection() {
  const section = location.hash.slice(1)
  languageLink.href = translatedPage + (section && document.getElementById(section) ? location.hash : '')
}
syncSection()
window.addEventListener('hashchange',syncSection)
window.addEventListener('pageshow', () => setMenu(false))
document.querySelector('header').addEventListener('focusout', e => {
  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu(false)
})
