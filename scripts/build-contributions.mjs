// Draws assets/contribution-galaxy.svg from the public GitHub contribution calendar.
// Run by .github/workflows/contributions.yml every day. No token and no dependencies.
import { C, Svg, measure } from './svg.mjs'

const user = process.env.GITHUB_REPOSITORY_OWNER || 'Kalash098676'
const res = await fetch(`https://github.com/users/${user}/contributions`, { headers: { 'accept-language': 'en-US' } })
if (!res.ok) throw new Error(`GitHub answered ${res.status}`)
const html = await res.text()

const counts = new Map()
for (const [, id, label] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g)) {
  counts.set(id, Number((label.match(/^([\d,]+) contribution/)?.[1] ?? '0').replace(/,/g, '')))
}
const days = []
for (const [cell] of html.matchAll(/<td[^>]*ContributionCalendar-day[^>]*>/g)) {
  const get = (name) => cell.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1]
  if (!get('data-date')) continue
  if (!counts.has(get('id'))) throw new Error(`No count for ${get('data-date')}; the page format changed`)
  days.push({ date: get('data-date'), level: Number(get('data-level')), count: counts.get(get('id')) })
}
days.sort((a, b) => a.date.localeCompare(b.date))
// Keep the old picture rather than publish a wrong one.
if (days.length < 360) throw new Error(`Only ${days.length} days found; the page format changed`)

const total = days.reduce((sum, d) => sum + d.count, 0)
const active = days.filter((d) => d.count > 0).length
const number = (v) => v.toLocaleString('en-US')
const summary = `${number(total)} contribution${total === 1 ? '' : 's'} in the last year`

const s = new Svg('contribution-galaxy', 1000, 196, 'My contribution galaxy', `${summary}, on ${active} active days, from ${days[0].date} to ${days.at(-1).date}.`, 88)
const title = 'MY CONTRIBUTION GALAXY'
s.space({ clouds: 12, strength: 0.7, tints: [C.neon, C.pink, C.violet, '#C026D3'] })
s.add(s.text(48, 37, title, { size: 22, weight: 'x', spacing: 0.8 }))
s.add(s.text(66 + measure(title, { size: 22, weight: 'x', spacing: 0.8 }), 36, `${summary}, on ${active} active days`, { size: 16, fill: C.lavender }))

const step = 17
const fills = ['#1F1338', '#6D28D9', '#B53DE0', '#FF64DA', '#FFD6F5']
const first = new Date(`${days[0].date}T00:00:00Z`)
const offset = first.getUTCDay()
const cells = ['', '', '', '', '']
let month = -1
const labels = []
days.forEach((d, i) => {
  const col = Math.floor((i + offset) / 7)
  const row = (i + offset) % 7
  const x = 48 + col * step
  const y = 66 + row * step
  cells[d.level] += `M${x + 3} ${y}h8a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3Z`
  const date = new Date(`${d.date}T00:00:00Z`)
  if (row === 0 && date.getUTCMonth() !== month) {
    month = date.getUTCMonth()
    labels.push([x, date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })])
  }
})
// A month that starts right before the next one would overlap it, so it gets no label.
labels.forEach(([x, name], i) => {
  if (x < 930 && !(labels[i + 1]?.[0] - x < 40)) s.add(s.text(x, 59, name, { size: 14, fill: C.lavender }))
})
cells.forEach((d, level) => d && s.add(`<path d="${d}" fill="${fills[level]}"${level === 4 ? ' class="glow"' : ''}/>`))
s.css.push('.glow{animation:glow 4s ease-in-out infinite}@keyframes glow{50%{fill:#FF9BE8}}')
s.add(s.text(814, 36, 'Less', { size: 14, anchor: 'end', fill: C.lavender }))
fills.forEach((f, i) => s.add(`<rect x="${821 + i * step}" y="24" width="14" height="14" rx="3" fill="${f}"/>`))
s.add(s.text(910, 36, 'More', { size: 14, fill: C.lavender }))
s.frame({ accent: C.pink }).save()
console.log(summary)
