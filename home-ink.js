import { createInkFluid } from './ink-fluid.js'

const hero = document.querySelector('.hero')
const title = hero.querySelector('.hero-title')
const baseline = title.querySelector('.hero-baseline')
const image = hero.querySelector('.hero-figure img')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let fluid
let observer

function paintMask(mask, ctx) {
  const area = hero.getBoundingClientRect()
  if (!area.width || !area.height) return
  mask.width = Math.ceil(area.width * 1.5)
  mask.height = Math.ceil(area.height * 1.5)
  ctx.scale(mask.width / area.width, mask.height / area.height)
  const ring = image.getBoundingClientRect()
  ctx.drawImage(image, ring.left - area.left, ring.top - area.top, ring.width, ring.height)

  const style = getComputedStyle(title)
  const x = title.getBoundingClientRect().left - area.left
  const y = baseline.getBoundingClientRect().top - area.top
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  ctx.lang = document.documentElement.lang
  // CJK glyphs are laid out individually so letter-spacing also works on older canvases.
  let pen = x
  for (const character of title.textContent) {
    ctx.fillText(character, pen, y)
    pen += ctx.measureText(character).width + parseFloat(style.letterSpacing)
  }
  fluid?.setMask(mask, hero, false, [image, title])
}

async function mount() {
  try { await Promise.all([image.decode(), document.fonts.ready]) } catch { return }
  if (motion.matches || fluid) return
  const mask = document.createElement('canvas')
  const ctx = mask.getContext('2d')
  if (!ctx) return
  fluid = createInkFluid(hero, () => {
    observer?.disconnect()
    fluid = undefined
  }, hero)
  if (!fluid) return
  // Repaint in CSS coordinates when responsive layout changes either target.
  observer = new ResizeObserver(() => paintMask(mask, ctx))
  observer.observe(hero)
  observer.observe(title)
  observer.observe(image)
}

motion.addEventListener('change', () => { if (!motion.matches) void mount() })
void mount()
