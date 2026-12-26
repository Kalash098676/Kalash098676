// Draws every illustration in assets/. Edit the text here, then run: node scripts/build-assets.mjs
import { C, Svg, advances, measure, n, random } from './svg.mjs'

const HUES = {
  rose: [C.blush, C.pink, '#8A3FA8', '#1D0638'],
  violet: [C.lavender, C.violet, '#5B21B6', '#1A0838'],
  blue: ['#C7D2FE', C.blue, '#3730A3', '#0A0B3C'],
  neon: ['#DDD6FE', C.neon, '#5B21B6', '#12063A'],
  orchid: ['#F3E8FF', '#C084FC', '#7E22CE', '#1D0638'],
}

/* ---------- hero ---------- */

const ROLES = ['Full Stack Developer', 'MERN Stack Developer', 'Data Analyst', 'Data Analytics Explorer', 'Problem Solver']

// Typewriter: one clip rectangle per phrase, opened a letter at a time.
function typing(s, x, y, size) {
  const slot = 3.4
  const total = slot * ROLES.length
  const o = { size, weight: 'b' }
  const caret = []
  let out = s.text(x, y, '>', { ...o, fill: C.pink })
  const tx = x + size * 1.05
  ROLES.forEach((role, i) => {
    const stops = advances(role, o)
    const keys = [[0, 0]]
    stops.forEach((w, k) => keys.push([i * slot + 0.05 + k * 0.06, w]))
    ;[...stops].reverse().forEach((w, k) => keys.push([(i + 1) * slot - 0.05 - (stops.length - k) * 0.025, w]))
    caret.push(...keys.slice(1))
    if (i < ROLES.length - 1) keys.push([(i + 1) * slot, 0])
    s.def(`ty${i}`, `<clipPath id="ty${i}"><rect x="${n(tx)}" y="${n(y - size)}" width="0" height="${n(size * 1.4)}">${animate('width', keys, total)}</rect></clipPath>`)
    out += `<g class="motion" clip-path="url(#ty${i})">${s.text(tx, y, role, { ...o, fill: C.white })}</g>`
  })
  out += `<rect class="motion" x="${n(tx)}" y="${n(y - size * 0.8)}" width="${n(size * 0.12)}" height="${n(size)}" fill="${C.pink}">${animate('x', [[0, 0], ...caret].map(([t, w]) => [t, tx + w + 3]), total)}</rect>`
  return out + `<g class="still" style="display:none">${s.text(tx, y, ROLES[0], { ...o, fill: C.white })}</g>`
}
const animate = (attr, keys, total) =>
  `<animate attributeName="${attr}" dur="${total}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${keys.map(([t]) => +(t / total).toFixed(4)).join(';')}" values="${keys.map(([, v]) => n(v)).join(';')}"/>`

function skyline(s, height, seed) {
  const { w, h } = s
  let out = ''
  const layers = [[1, '#1B0D38', 0.55], [0.62, '#0A0515', 1]]
  layers.forEach(([k, fill, op], li) => {
    const rnd = random(seed + li)
    let d = `M0 ${h}`
    let windows = ''
    for (let x = 0; x < w;) {
      const bw = rnd(16, 44)
      const top = h - height * k * rnd(0.35, 1)
      d += `V${n(top)}`
      if (rnd() > 0.72) d += `h${n(bw / 2)}v-${n(rnd(8, 18))}h1.5V${n(top)}H${n(x + bw)}`
      else d += `H${n(x + bw)}`
      if (li) for (let wy = top + 7; wy < h - 4; wy += 7) for (let wx = x + 5; wx < x + bw - 5; wx += 6) if (rnd() > 0.66) windows += `M${n(wx)} ${n(wy)}h2.4`
      x += bw
    }
    out += `<path d="${d}V${h}Z" fill="${fill}" opacity="${op}" stroke="${C.neon}" stroke-opacity="${li ? 0.75 : 0.3}" stroke-width="1"/>`
    if (li) out += `<path d="${windows}" stroke="${C.violet}" stroke-width="2.4" opacity=".75"/>`
  })
  const haze = s.linear('haze', [[0, C.violet, 0], [1, C.violet, 0.34]], 'x1="0" y1="0" x2="0" y2="1"')
  return `<rect y="${h - height * 1.7}" width="${w}" height="${height * 1.7}" fill="${haze}"/>${out}`
}

// A moon on a tilted orbit: drawn behind the planet, then again in front for the near half.
function moon(s, cx, cy, rx, r, tilt, dur) {
  const ry = rx * 0.27
  const path = `M${n(-rx)} 0A${n(rx)} ${n(ry)} 0 0 0 ${n(rx)} 0A${n(rx)} ${n(ry)} 0 0 0 ${n(-rx)} 0Z`
  const fill = s.radial('moon', [[0, C.white], [0.5, C.lavender], [1, '#4C1D95']], 'cx=".35" cy=".3" r=".8"')
  s.def('near', `<clipPath id="near"><rect x="${-rx - 30}" y="0" width="${2 * rx + 60}" height="${n(ry + 30)}"/></clipPath>`)
  const ball = `<circle class="motion" r="${r}" fill="${fill}"><animateMotion dur="${dur}s" repeatCount="indefinite" path="${path}"/></circle>`
  const open = `<g transform="translate(${cx} ${cy}) rotate(${tilt})"`
  return {
    back: `${open}><path d="${path}" stroke="${C.lavender}" stroke-opacity=".3" stroke-dasharray="2 7"/>${ball}</g>`,
    front: `${open} ><g clip-path="url(#near)">${ball}</g></g>`,
  }
}

function hero(name, w, h, o) {
  const s = new Svg(name, w, h, 'Kalash Tyagi: Full Stack Developer, Data Analyst',
    'A glowing ringed purple planet above a neon city at night, with the name Kalash Tyagi in large letters. Building scalable web applications and transforming data into meaningful business insights.', o.seed)
  s.space({ clouds: 18, stars: 0.0009, band: o.band, strength: 1.05 })
  s.add(`<path class="shoot" d="M${w * 0.62} 34l-90 32" stroke="${s.linear('tail', [[0, C.white, 0], [1, C.white]])}" stroke-width="1.6" stroke-linecap="round"/>`)
  s.css.push('.shoot{opacity:0;animation:shoot 11s ease-in infinite 3s}@keyframes shoot{0%{opacity:0;transform:translate(120px,-43px)}2%{opacity:.9}7%{opacity:0;transform:translate(-190px,68px)}100%{opacity:0;transform:translate(-190px,68px)}}')
  const halo = s.radial('halo', [[0, C.blush, 0.75], [0.18, C.rose, 0.32], [1, C.pink, 0]])
  for (const [x, y] of o.glints) s.add(`<circle class="tw b" cx="${x}" cy="${y}" r="17" fill="${halo}"/><circle cx="${x}" cy="${y}" r="1.7" fill="${C.white}"/>`)
  const [px, py, pr] = o.planet
  const m = moon(s, px, py, pr * 2, pr * 0.075, -20, 26)
  s.add(m.back, s.planet(px, py, pr, { tilt: -20, glow: 0.62, flow: true }), m.front)
  s.add(skyline(s, o.city, 21))
  // Dark veil behind the text keeps it readable over the clouds.
  s.add(`<rect width="${w}" height="${h}" fill="${o.veil(s)}"/>`)
  const face = s.linear('face', [[0, C.white], [0.5, '#F1EBFF'], [1, C.lavender]], 'gradientUnits="userSpaceOnUse" x1="0" y1="-720" x2="0" y2="60"')
  ;['KALASH', 'TYAGI'].forEach((word, i) => {
    const y = o.name.y + i * o.name.size * 0.9
    const t = { size: o.name.size, weight: 'x', spacing: 2 }
    for (const glow of [190, 150, 112, 78, 46, 20]) {
      s.add(s.text(o.x, y, word, { ...t, fill: 'none', extra: ` stroke="${C.violet}" stroke-width="${glow}" stroke-linejoin="round" opacity=".075"` }))
    }
    s.add(s.text(o.x, y, word, { ...t, fill: face }))
  })
  o.subtitle.lines.forEach((l, i) => s.add(s.text(o.x, o.subtitle.y + i * o.subtitle.size * 1.4, l, { size: o.subtitle.size, weight: 'b', fill: C.lavender, spacing: o.subtitle.spacing })))
  s.add(typing(s, o.x, o.typing.y, o.typing.size))
  o.tagline.lines.forEach((l, i) => s.add(s.text(o.x, o.tagline.y + i * o.tagline.size * 1.45, l, { size: o.tagline.size, fill: '#E4DCFB' })))
  s.frame().save()
}

hero('hero-galaxy', 1000, 500, {
  seed: 11, band: 0.42, x: 52, planet: [790, 170, 112], glints: [[612, 62], [945, 318], [655, 345], [560, 190]], city: 72,
  veil: (s) => s.linear('veil', [[0, C.black, 0.72], [0.45, C.black, 0.45], [0.68, C.black, 0]]),
  name: { y: 136, size: 122 },
  subtitle: { y: 291, size: 24, spacing: 0.6, lines: ['FULL STACK DEVELOPER  |  DATA ANALYST'] },
  typing: { y: 337, size: 27 },
  tagline: { y: 376, size: 17, lines: ['Building scalable web applications and transforming data', 'into meaningful business insights.'] },
})
hero('hero-galaxy-mobile', 600, 760, {
  seed: 12, band: 0.3, x: 36, planet: [420, 150, 92], glints: [[110, 88], [252, 58], [520, 300], [505, 560]], city: 70,
  veil: (s) => s.linear('veil', [[0.25, C.black, 0], [0.5, C.black, 0.5], [1, C.black, 0.3]], 'x1="0" y1="0" x2="0" y2="1"'),
  name: { y: 352, size: 128 },
  subtitle: { y: 520, size: 27, spacing: 0.6, lines: ['FULL STACK DEVELOPER', 'DATA ANALYST'] },
  typing: { y: 608, size: 32 },
  tagline: { y: 652, size: 22, lines: ['Building scalable web applications and', 'transforming data into business insights.'] },
})

/* ---------- identity card ---------- */
{
  const s = new Svg('about-identity', 460, 560, 'Digital identity card of Kalash Tyagi',
    'A holographic card with an astronaut portrait. B.Tech in Information Technology, KIET Group of Institutions, Ghaziabad, 2023 to 2027. Focus: MERN stack and data analytics. Software Engineer Intern at True Knock Tech, July to August 2026.', 5)
  s.space({ clouds: 9, band: 0.3 })
  s.add(s.planet(372, 84, 30, { hues: HUES.blue, tilt: -24 }))
  const grid = Array.from({ length: 12 }, (_, i) => `M0 ${300 - i * 24}H460M${i * 40} 0V300`).join('')
  s.add(`<path d="${grid}" stroke="${C.neon}" stroke-opacity=".09"/>`)
  // Astronaut
  const suit = s.linear('suit', [[0, '#6D4BD0'], [1, '#1B0B3A']], 'x1="0" y1="0" x2="0" y2="1"')
  const visor = s.linear('visor', [[0, '#1E1147'], [0.6, '#6D28D9'], [1, '#B679DC']], 'x1="0" y1="0" x2="1" y2="1"')
  const shell = s.linear('shell', [[0, C.white], [0.6, C.lavender], [1, '#6D4BD0']], 'x1="0" y1="0" x2="1" y2="1"')
  s.add(`<circle cx="230" cy="166" r="118" stroke="${C.violet}" stroke-opacity=".5" stroke-dasharray="3 9"/><circle cx="230" cy="166" r="132" stroke="${C.blue}" stroke-opacity=".45" stroke-dasharray="70 40"/>`)
  s.add(`<path d="M112 300c2-52 38-76 74-80h88c36 4 72 28 74 80Z" fill="${suit}" stroke="${C.lavender}" stroke-opacity=".7" stroke-width="1.5"/><path d="M190 262h80v26h-80z" fill="#10071D" stroke="${C.violet}"/><path class="tw" d="M202 275h14m8 0h8m8 0h18" stroke="${C.blush}" stroke-width="4"/><path d="M146 300v-26m168 26v-26" stroke="${C.lavender}" stroke-opacity=".6" stroke-width="1.5"/>`)
  s.add(`<rect x="184" y="212" width="92" height="17" rx="8" fill="#2A1457" stroke="${C.lavender}"/><circle cx="230" cy="152" r="68" fill="${shell}"/><rect x="156" y="136" width="16" height="36" rx="6" fill="${C.neon}"/><rect x="288" y="136" width="16" height="36" rx="6" fill="${C.neon}"/><rect x="178" y="110" width="104" height="82" rx="38" fill="${visor}" stroke="#2A1457" stroke-width="4"/>`)
  s.add(`<path d="M194 144c2-14 12-22 28-23" stroke="${C.white}" stroke-width="5" stroke-linecap="round" opacity=".75"/><path d="M212 158l-10 9 10 9m36-18l10 9-10 9m-13-22l-9 26" stroke="${C.white}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`)
  s.add(`<rect x="24" y="300" width="412" height="236" rx="14" fill="#0B0518" fill-opacity=".9" stroke="${C.neon}" stroke-opacity=".6"/>`)
  s.add(s.heading(46, 346, 'KALASH TYAGI', { size: 32 }))
  s.add(`<path d="M46 362H414" stroke="${C.pink}" stroke-opacity=".6"/>`)
  ;[['DEGREE', 'B.Tech, Information Technology'], ['CAMPUS', 'KIET, Ghaziabad'], ['BATCH', '2023 – 2027'], ['FOCUS', 'MERN stack, data analytics'], ['INTERN', 'True Knock Tech, 2026']].forEach(([k, v], i) => {
    s.add(s.text(46, 393 + i * 31, k, { size: 14, weight: 'b', fill: C.lavender, spacing: 0.8 }), s.text(136, 393 + i * 31, v, { size: 18 }))
  })
  s.frame().save()
}

/* ---------- technology ---------- */

const TECH = [
  ['FRONTEND', HUES.neon, ['HTML5', 'CSS3', 'JavaScript', 'React', 'Tailwind CSS']],
  ['BACKEND', HUES.blue, ['Node.js', 'Express.js', 'REST APIs', 'Socket.IO']],
  ['DATABASE', HUES.rose, ['MongoDB', 'SQL']],
  ['PROGRAMMING', HUES.violet, ['C', 'C++', 'Python', 'JavaScript']],
  ['DATA ANALYTICS', HUES.rose, ['Power BI', 'Tableau', 'Excel', 'SQL', 'DAX', 'Data Visualization']],
  ['CLOUD AND TOOLS', HUES.blue, ['AWS', 'Git', 'GitHub', 'VS Code']],
]
function technology(name, cols) {
  const cell = 500, row = 190, head = 104
  const rows = Math.ceil(TECH.length / cols)
  const s = new Svg(name, cell * cols, head + row * rows + 14, 'Technology galaxy',
    `My tech stack drawn as six planets. ${TECH.map(([t, , l]) => `${t}: ${l.join(', ')}`).join('. ')}.`, 31)
  s.space({ clouds: 14, strength: 0.75 })
  s.add(s.heading(s.w / 2, 62, 'TECHNOLOGY GALAXY', { size: cols === 1 ? 36 : 40, weight: 'x', anchor: 'middle', spacing: 1.5 }))
  TECH.forEach(([title, hues, list], i) => {
    const x = (i % cols) * cell - (cols === 1 ? 20 : 0)
    const y = head + Math.floor(i / cols) * row
    const at = (k) => [x + 218 + (k % 2) * 118, y + 74 + Math.floor(k / 2) * 34]
    // Constellation lines from the planet to the first technology of each row.
    let line = ''
    list.forEach((_, k) => { const [a, b] = at(k); if (k % 2 === 0) line += `M${x + 100} ${y + 84}L${a} ${b - 6}` })
    s.add(`<path d="${line}" stroke="${hues[1]}" stroke-opacity=".6"/>`)
    s.add(s.planet(x + 100, y + 84, 40, { hues, tilt: i % 2 ? 16 : -18, ring: i !== 2 && i !== 4 }))
    if (i === 2 || i === 4) s.add(`<circle cx="${x + 100}" cy="${y + 84}" r="60" stroke="${hues[0]}" stroke-opacity=".55" stroke-dasharray="2 6"/><circle cx="${x + 142}" cy="${y + 41}" r="5" fill="${hues[0]}"/>`)
    s.add(s.text(x + 206, y + 42, title, { size: 23, weight: 'b', fill: C.lavender, spacing: 0.8 }))
    list.forEach((t, k) => {
      const [a, b] = at(k)
      s.add(`<circle cx="${a}" cy="${b - 6}" r="8" fill="${hues[1]}" opacity=".3"/><circle cx="${a}" cy="${b - 6}" r="3.4" fill="${C.white}"/>`, s.text(a + 14, b, t, { size: 18 }))
    })
  })
  s.frame().save()
}
technology('technology-galaxy', 2)
technology('technology-galaxy-mobile', 1)

/* ---------- section banners ---------- */

function banner(name, h, lines, desc, seed, art, { size = 42, x = 46, note } = {}) {
  const s = new Svg(name, 1000, h, lines.join(' '), desc, seed)
  s.space({ clouds: 12, strength: 0.85 })
  art(s)
  const lead = size * 1.12
  const top = (h - (lines.length - 1) * lead - (note ? 30 : 0)) / 2 + size * 0.35
  lines.forEach((l, i) => s.add(s.heading(x, top + i * lead, l, { size, spacing: 1 })))
  if (note) s.add(s.text(x, top + (lines.length - 1) * lead + 36, note, { size: 19, fill: C.lavender }))
  s.frame().save()
}

banner('projects-constellation', 220, ['FEATURED', 'PROJECTS'], 'A constellation whose stars are SharePlate, SkillBarter, UniNest and PulseWatch.', 41, (s) => {
  const pts = [[450, 142, 'SharePlate'], [590, 62, 'SkillBarter'], [745, 134, 'UniNest'], [895, 66, 'PulseWatch']]
  s.add(`<path d="M${pts.map((p) => `${p[0]} ${p[1]}`).join('L')}" stroke="${C.pink}" stroke-opacity=".7" stroke-width="1.5"/>`)
  const glow = s.radial('star', [[0, C.blush, 0.9], [0.25, C.pink, 0.4], [1, C.violet, 0]])
  pts.forEach(([x, y, t], i) => s.add(`<circle class="tw${i % 2 ? ' b' : ''}" cx="${x}" cy="${y}" r="26" fill="${glow}"/><path d="M${x} ${y - 11}l2.6 8.4 8.4 2.6-8.4 2.6-2.6 8.4-2.6-8.4-8.4-2.6 8.4-2.6Z" fill="${C.white}"/>`, s.text(x, y + 33, t, { size: 17, weight: 'b', anchor: 'middle' })))
})

banner('analytics-control-room', 240, ['DATA ANALYTICS &', 'BUSINESS INTELLIGENCE'], 'A control room with a radar planet and holographic screens. The screens are decoration and show no data.', 52, (s) => {
  // Floor grid in perspective
  let g = ''
  for (let i = -14; i <= 14; i++) g += `M${780 + i * 22} 168L${780 + i * 95} 240`
  for (const y of [168, 176, 188, 205, 228]) g += `M0 ${y}H1000`
  const fade = s.linear('floor', [[0.3, C.blue, 0], [0.7, C.neon, 0.6], [1, C.blue, 0.2]], 'gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0"')
  s.add(`<path d="${g}" stroke="${fade}"/>`)
  s.add(s.planet(790, 104, 50, { hues: HUES.blue, tilt: -12, flow: true }))
  const glass = s.linear('glass', [[0, C.blue, 0.32], [1, C.violet, 0.1]], 'x1="0" y1="0" x2="1" y2="1"')
  const screen = (d, inner) => s.add(`<path d="${d}" fill="${glass}" stroke="${C.lavender}" stroke-opacity=".7"/>`, inner)
  screen('M604 60l72 12v76l-72 10z', `<path d="M618 128V112m12 14V98m12 26V106m12 16V92" stroke="${C.lavender}" stroke-width="6" opacity=".85"/>`)
  screen('M976 60l-72 12v76l72 10z', `<path d="M916 126l14-18 14 9 20-28" stroke="${C.pink}" stroke-width="2.6" opacity=".9"/><circle cx="964" cy="89" r="3.5" fill="${C.white}"/>`)
}, { size: 36 })

banner('command-center', 110, ['GITHUB COMMAND CENTER'], 'A starship console with a small ringed planet on the radar.', 63, (s) => {
  s.add(`<g transform="translate(860 55)"><g stroke="${C.violet}" stroke-opacity=".5"><circle r="18"/><circle r="29"/><circle r="40" stroke-dasharray="4 6"/><path d="M-84 0H84M0-44V44" stroke-opacity=".3"/></g><path class="sweep" d="M0 0L40 0A40 40 0 0 0 28.3-28.3Z" fill="${C.violet}" opacity=".45"/></g>`)
  s.css.push('.sweep{animation:sweep 8s linear infinite}@keyframes sweep{to{transform:rotate(360deg)}}')
  s.add(s.planet(860, 55, 11, { hues: HUES.rose }))
}, { size: 38 })

banner('contact-portal', 250, ['LET’S CONNECT', 'ACROSS THE', 'DIGITAL UNIVERSE'], 'A glowing portal made of turning rings, with a planet visible on the other side.', 74, (s) => {
  const core = s.radial('core', [[0, '#1E1147'], [0.7, '#2E1065'], [1, C.violet]])
  s.add(`<g transform="translate(800 125)"><circle r="190" fill="${s.radial('pg', [[0.35, C.violet, 0.6], [1, C.violet, 0]])}"/><circle r="84" fill="${core}"/><g class="spin"><circle r="98" stroke="${C.lavender}" stroke-width="3" stroke-dasharray="120 34 20 34"/></g><g class="spin back"><circle r="110" stroke="${C.pink}" stroke-width="5" stroke-dasharray="60 26"/></g><circle r="84" stroke="${C.white}" stroke-width="2.5"/></g>`)
  s.css.push('.spin{animation:spin 30s linear infinite}.back{animation-direction:reverse;animation-duration:44s}@keyframes spin{to{transform:rotate(360deg)}}')
  s.add(s.planet(800, 125, 30, { hues: HUES.rose, flow: true }))
}, { size: 44 })

// Slim strips that separate the two kinds of dashboards.
function label(name, title, hues, seed) {
  const s = new Svg(name, 1000, 76, title, 'A slim neon strip with a small ringed planet.', seed)
  s.space({ clouds: 9, strength: 0.7, r: 14 })
  s.add(s.planet(58, 38, 15, { hues }), s.heading(104, 48, title, { size: 28, weight: 'x', spacing: 1.2 }))
  const beam = s.linear('beam', [[0, C.violet], [0.6, C.pink, 0.8], [1, C.pink, 0]], 'gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="960" y2="0"')
  s.add(`<path d="M${n(130 + measure(title, { size: 28, weight: 'x', spacing: 1.2 }))} 38H960" stroke="${beam}" stroke-width="2"/>`)
  s.frame({ r: 14 }).save()
}
label('label-tableau', 'TABLEAU', HUES.blue, 57)
label('label-power-bi', 'POWER BI', HUES.rose, 58)

/* ---------- certifications ---------- */

const CERTS = [
  ['AWS', ['AWS Certified', 'Cloud Practitioner'], 'Amazon Web Services'],
  ['A1', ['German Language', 'Certification, Level A1'], '160 hours of training'],
  ['IT', ['Essentials of Solution', 'Development in IT'], 'NSQF Level 5'],
  ['C', ['C Programming', 'Foundations'], 'LinkedIn Learning'],
  ['WEB', ['Complete Web', 'Development Course'], 'Udemy'],
  ['DB', ['NoSQL Course', 'Training'], 'Infosys Springboard'],
]
function achievements(name, cols) {
  const cw = 304, ch = cols === 1 ? 150 : 172, gap = 18
  const w = cols === 1 ? 500 : 1000
  const cardW = cols === 1 ? 444 : cw
  const rows = Math.ceil(CERTS.length / cols)
  const s = new Svg(name, w, 104 + rows * (ch + gap) + 10, 'Certifications', CERTS.map(([, t, i]) => `${t.join(' ')} (${i})`).join('; ') + '.', 85)
  s.space({ clouds: 13, strength: 0.8 })
  s.add(s.heading(w / 2, 62, 'CERTIFICATIONS', { size: 40, weight: 'x', anchor: 'middle', spacing: 1.5 }))
  const holo = s.linear('holo', [[0, C.neon, 0.34], [0.5, C.blue, 0.1], [1, C.violet, 0.3]], 'x1="0" y1="0" x2="1" y2="1"')
  const rim = s.linear('rim', [[0, C.lavender], [0.5, C.neon, 0.35], [1, C.violet]], 'x1="0" y1="0" x2="1" y2="1"')
  const left = (w - cols * cardW - (cols - 1) * gap) / 2
  CERTS.forEach(([mark, title, issuer], i) => {
    const x = left + (i % cols) * (cardW + gap)
    const y = 100 + Math.floor(i / cols) * (ch + gap)
    s.add(`<rect x="${x}" y="${y}" width="${cardW}" height="${ch}" rx="14" fill="#0B0518" fill-opacity=".82"/><rect x="${x}" y="${y}" width="${cardW}" height="${ch}" rx="14" fill="${holo}" stroke="${rim}" stroke-width="1.4"/>`)
    const cy = y + ch / 2 - (cols === 1 ? 0 : 34)
    const cx = x + 46
    const hex = Array.from({ length: 6 }, (_, k) => `${n(cx + 28 * Math.sin((k * Math.PI) / 3))} ${n(cy - 28 * Math.cos((k * Math.PI) / 3))}`).join('L')
    s.add(`<path d="M${hex}Z" fill="#2A1457" stroke="${s.linear('hex', [[0, C.violet], [0.5, C.violet], [1, C.rose]], 'x1="0" y1="0" x2="1" y2="1"')}" stroke-width="2"/>`, s.text(cx, cy + 6, mark, { size: 17, weight: 'x', anchor: 'middle' }))
    if (cols === 1) {
      title.forEach((l, k) => s.add(s.text(x + 92, y + 52 + k * 28, l, { size: 24, weight: 'b' })))
      s.add(s.text(x + 92, y + 116, issuer, { size: 19, fill: C.lavender }))
    } else {
      s.add(s.text(x + 88, cy + 6, issuer, { size: 17, fill: C.lavender }))
      title.forEach((l, k) => s.add(s.text(x + 20, y + 118 + k * 26, l, { size: 21, weight: 'b' })))
    }
  })
  s.frame().save()
}
achievements('achievements-galaxy', 3)
achievements('achievements-galaxy-mobile', 1)

/* ---------- footer, divider, placeholder ---------- */
{
  const s = new Svg('footer-galaxy', 1000, 230, 'Designed with passion. Built with code. Inspired by innovation.',
    'A small glowing ringed planet in a purple nebula, with a thank-you message.', 96)
  s.space({ clouds: 14 })
  s.add(s.planet(500, 72, 27, { hues: HUES.rose, flow: true, glow: 0.6 }))
  s.add(s.heading(500, 160, 'DESIGNED WITH PASSION.  BUILT WITH CODE.  INSPIRED BY INNOVATION.', { size: 22, weight: 'b', anchor: 'middle', spacing: 0.8 }))
  s.add(s.text(500, 196, 'Thank you for visiting my corner of the universe.', { size: 19, fill: C.lavender, anchor: 'middle' }))
  s.frame().save()
}
{
  const s = new Svg('section-divider', 1000, 28, 'Divider', 'A thin neon orbit line with a small star.', 3)
  const line = s.linear('l', [[0, C.neon, 0], [0.45, C.violet], [0.55, C.pink], [1, C.neon, 0]], 'gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0"')
  s.add(`<path d="M0 14H476M524 14H1000" stroke="${line}" stroke-width="2"/><ellipse cx="500" cy="14" rx="20" ry="6" stroke="${C.neon}" stroke-width="1.6" transform="rotate(-18 500 14)"/><circle cx="500" cy="14" r="6" fill="${C.pink}"/>`)
  s.save()
}
{
  const s = new Svg('projects/real-estate-placeholder', 1200, 675, 'Real Estate Market Trends: no screenshot yet',
    'Placeholder. The repository has a Power BI file but no dashboard screenshot.', 17)
  s.space({ clouds: 14, r: 1 })
  s.add(s.planet(600, 235, 88, { hues: HUES.blue }))
  s.add(s.heading(600, 460, 'REAL ESTATE MARKET TRENDS', { size: 54, weight: 'x', anchor: 'middle' }))
  s.add(s.text(600, 520, 'Dashboard screenshot coming soon', { size: 34, fill: C.lavender, anchor: 'middle' }), '</g>')
  s.save()
}

if (measure('KALASH', { size: 122, weight: 'x', spacing: 2 }) > 560) console.warn('Hero name may touch the planet')
