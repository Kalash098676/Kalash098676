// Small SVG toolkit shared by the asset scripts. No dependencies.
// Lettering is drawn from Oxanium outlines (SIL OFL 1.1, see OXANIUM-LICENSE.txt),
// because an SVG shown through <img> cannot load web fonts.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const font = JSON.parse(readFileSync(join(here, 'oxanium-outlines.json'), 'utf8'))
export const assetsDir = join(here, '..', 'assets')

export const C = {
  black: '#05030A', dark: '#10071D', neon: '#8B5CF6', violet: '#A855F7',
  blue: '#6366F1', lavender: '#C4B5FD', white: '#F8FAFC', 
  // Accents only, about 5% of any picture.
  pink: '#D98BCB', rose: '#E7A3D5', blush: '#F5C6E8',
}

export const n = (v) => String(Math.round(v * 100) / 100)
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Seeded random numbers, so a rebuild gives the same picture.
export function random(seed) {
  let a = seed
  return (min = 0, max = 1) => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return min + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min)
  }
}

// x position of every character, plus the full width, in pixels.
export function advances(str, { size = 16, weight = 'm', spacing = 0 } = {}) {
  const { g, kern } = font[weight]
  const stops = [0]
  let x = 0
  for (let i = 0; i < str.length; i++) {
    if (!g[str[i]]) throw new Error(`No outline for "${str[i]}"`)
    x += ((g[str[i]][0] + (kern[str[i] + str[i + 1]] ?? 0)) * size) / 1000 + spacing
    stops.push(x)
  }
  return stops
}
export const measure = (str, o = {}) => advances(str, o).at(-1) - (o.spacing ?? 0)

export class Svg {
  constructor(name, w, h, title, desc, seed = 7) {
    Object.assign(this, { name, w, h, title, desc, body: [], defs: new Map(), css: [], uid: 0 })
    this.rnd = random(seed)
  }
  def(id, markup) { if (!this.defs.has(id)) this.defs.set(id, markup); return id }
  add(...parts) { this.body.push(...parts); return this }

  text(x, y, str, { size = 16, weight = 'm', fill = C.white, anchor = 'start', spacing = 0, extra = '' } = {}) {
    const stops = advances(str, { size, weight, spacing })
    const width = stops.at(-1) - spacing
    const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x
    const k = size / 1000
    const uses = [...str].map((c, i) => {
      if (c === ' ') return ''
      const id = weight + c.codePointAt(0).toString(36)
      this.def(id, `<path id="${id}" d="${font[weight].g[c][1]}"/>`)
      return `<use href="#${id}" x="${Math.round(stops[i] / k)}"/>`
    }).join('')
    return `<g transform="translate(${n(left)} ${n(y)}) scale(${+k.toFixed(4)})" fill="${fill}"${extra}>${uses}</g>`
  }

  // Section titles: white that cools to lavender at the lower edge.
  heading(x, y, str, o = {}) {
    const fill = this.linear('soft', [[0, C.white], [0.55, '#EFE8FF'], [1, C.lavender]], 'gradientUnits="userSpaceOnUse" x1="0" y1="-720" x2="0" y2="40"')
    return this.text(x, y, str, { weight: 'x', ...o, fill })
  }

  linear(id, stops, attrs = 'x1="0" y1="0" x2="1" y2="0"') {
    this.def(id, `<linearGradient id="${id}" ${attrs}>${stopTags(stops)}</linearGradient>`)
    return `url(#${id})`
  }
  radial(id, stops, attrs = '') {
    this.def(id, `<radialGradient id="${id}" ${attrs}>${stopTags(stops)}</radialGradient>`)
    return `url(#${id})`
  }

  // Panel, nebula clouds and stars. Clouds are plain gradients: filters would be redrawn every frame.
  space({ clouds = 12, stars = 0.00055, band = 0.5, strength = 1, r = 18, tints: palette = [C.neon, C.violet, C.blue, C.pink, '#6D28D9', C.neon] } = {}) {
    const { w, h, rnd } = this
    this.def('panel', `<clipPath id="panel"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>`)
    const bg = this.linear('bg', [[0, C.black], [0.55, C.dark], [1, C.black]], 'x1="0" y1="0" x2="1" y2="1"')
    this.add(`<g clip-path="url(#panel)"><rect width="${w}" height="${h}" fill="${bg}"/>`)
    const tints = palette.map((c, i) =>
      this.radial(`cloud${i}`, c === C.pink ? [[0, c, 0.36], [0.45, c, 0.13], [1, c, 0]] : [[0, c, 0.42], [0.45, c, 0.15], [1, c, 0]]))
    for (let i = 0; i < clouds; i++) {
      const t = (i + rnd(0, 1)) / clouds
      const x = t * w
      const y = h * band + (0.5 - t) * h * 0.55 + rnd(-0.2, 0.2) * h
      const rx = rnd(0.1, 0.27) * w
      this.add(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(rx * rnd(0.28, 0.6))}" fill="${tints[i % tints.length]}" opacity="${n(rnd(0.35, 0.85) * strength)}" transform="rotate(${n(rnd(-38, -8))} ${n(x)} ${n(y)})"/>`)
    }
    // One soft rose cloud blending into violet, always in the same corner.
    const rose = this.radial('rosecloud', [[0, C.pink, 0.5], [0.4, '#A855C7', 0.24], [1, C.neon, 0]])
    this.add(`<ellipse cx="${n(w * 0.9)}" cy="${n(h * 0.96)}" rx="${n(Math.min(w * 0.3, 260))}" ry="${n(Math.min(h * 0.5, 130))}" fill="${rose}" opacity="${n(0.85 * strength)}" transform="rotate(-14 ${n(w * 0.9)} ${n(h * 0.96)})"/>`)
    this.stars(Math.round(w * h * stars))
    return this
  }

  stars(count) {
    const { w, h, rnd } = this
    const dots = (m) => Array.from({ length: m }, () => `M${n(rnd(4, w - 4))} ${n(rnd(4, h - 4))}h0`).join('')
    const layer = (d, width, colour, op, cls = '') =>
      `<path d="${d}" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${cls && ` class="${cls}"`}/>`
    this.add(
      layer(dots(count), 1.1, C.lavender, 0.5),
      layer(dots(Math.round(count / 3)), 1.7, C.white, 0.75),
      layer(dots(Math.round(count / 9)), 2.4, C.white, 0.9, 'tw a'),
      layer(dots(Math.round(count / 9)), 2.3, C.blush, 0.9, 'tw b'),
    )
    this.css.push('.tw{animation:tw 4.5s ease-in-out infinite}.b{animation-duration:6.5s;animation-delay:-3s}@keyframes tw{50%{opacity:.18}}')
    return this
  }

  // Neon hairline around the panel, with bright corner brackets.
  frame({ r = 18, accent = C.pink } = {}) {
    const { w, h } = this
    const s = this.linear('edge', [[0, C.violet, 0.9], [0.5, C.blue, 0.25], [1, accent, 0.75]], 'x1="0" y1="0" x2="1" y2="1"')
    this.add(`</g><rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="${r - 0.75}" fill="none" stroke="${s}" stroke-width="1.5"/>`)
    return this
  }

  planet(cx, cy, r, { hues = [C.lavender, C.violet, '#5B21B6', '#1A0838'], ring = true, tilt = -18, glow = 0.5, flow = false, id = this.uid++ } = {}) {
    const body = this.radial(`pb${id}`, [[0, hues[0]], [0.25, hues[1]], [0.62, hues[2]], [1, hues[3]]], 'cx=".32" cy=".26" r=".85"')
    const halo = this.radial(`ph${id}`, [[0.42, hues[1], glow], [0.62, hues[1], glow * 0.35], [1, hues[1], 0]])
    const shade = this.radial('shade', [[0.5, C.black, 0], [0.8, C.black, 0.45], [1, C.black, 0.85]], 'cx=".34" cy=".3" r=".8"')
    this.def(`pc${id}`, `<clipPath id="pc${id}"><circle r="${r}"/></clipPath>`)
    const rnd = random(100 + r)
    let bands = ''
    for (let y = -0.85; y < 0.95; y += rnd(0.13, 0.26)) {
      bands += `<path d="M${-r} ${n(y * r)}q${r} ${n(r * 0.3)} ${2 * r} 0" stroke="${rnd() > 0.5 ? hues[0] : hues[3]}" stroke-width="${n(rnd(0.03, 0.12) * r)}" opacity="${n(rnd(0.12, 0.34))}"/>`
    }
    const rings = [[1.42, 0.05, 0.5], [1.56, 0.1, 0.85], [1.72, 0.03, 0.6], [1.86, 0.015, 0.8]]
    const metal = ring && this.linear(`pr${id}`, [[0, hues[1], 0.15], [0.25, hues[0], 0.9], [0.5, hues[1], 0.75], [0.8, C.blush, 0.9], [1, C.pink, 0.35]],
      `gradientUnits="userSpaceOnUse" x1="${n(-1.9 * r)}" y1="0" x2="${n(1.9 * r)}" y2="0"`)
    const half = (sweep) => !ring ? '' : `<g fill="none" stroke="${metal}">${rings.map(([k, w, o]) =>
      `<path d="M${n(-k * r)} 0A${n(k * r)} ${n(k * r * 0.24)} 0 0 ${sweep} ${n(k * r)} 0" stroke-width="${n(Math.max(0.8, w * r))}" opacity="${sweep ? o * 0.6 : o}"/>`).join('')}</g>`
    let front = ''
    if (flow) {
      front = `<path class="flow" d="M${n(-1.72 * r)} 0A${n(1.72 * r)} ${n(1.72 * r * 0.24)} 0 0 0 ${n(1.72 * r)} 0" fill="none" stroke="${C.white}" stroke-width="${n(r * 0.022)}" stroke-linecap="round" pathLength="100" stroke-dasharray="9 91"/>`
      this.css.push('.flow{animation:flow 7s linear infinite}@keyframes flow{from{stroke-dashoffset:9}to{stroke-dashoffset:-100}}')
    }
    return `<g transform="translate(${n(cx)} ${n(cy)})"><circle r="${n(r * 2.1)}" fill="${halo}"/><g transform="rotate(${tilt})">${half(1)}</g>` +
      `<circle r="${r}" fill="${body}"/><g clip-path="url(#pc${id})" fill="none" transform="rotate(${tilt})">${bands}</g><circle r="${n(r + 0.4)}" fill="${shade}"/>` +
      `<g transform="rotate(${tilt})">${half(0)}${front}</g></g>`
  }

  save(dir = assetsDir) {
    const css = [...new Set(this.css)].join('') + '@media(prefers-reduced-motion:reduce){*{animation:none!important}.motion{display:none}.still{display:inline!important}}'
    const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" width="${this.w}" height="${this.h}" fill="none" role="img" aria-labelledby="t d"><title id="t">${esc(this.title)}</title><desc id="d">${esc(this.desc)}</desc><style>${css}</style><defs>${[...this.defs.values()].join('')}</defs>${this.body.join('')}</svg>\n`
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, `${this.name}.svg`), out)
    console.log(`${this.name}.svg`.padEnd(32), `${(out.length / 1024).toFixed(1)} KB`)
  }
}

function stopTags(stops) {
  return stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${n(a)}"`}/>`).join('')
}
