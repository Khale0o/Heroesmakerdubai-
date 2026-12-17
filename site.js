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
