// Draws assets/contribution-galaxy.svg from the public GitHub contribution calendar.
// Run by .github/workflows/contributions.yml every day. No token and no dependencies.
import { C, Svg } from './svg.mjs'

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

const s = new Svg('contribution-galaxy', 1000, 292, 'My contribution galaxy', `${summary}, on ${active} active days, from ${days[0].date} to ${days.at(-1).date}.`, 88)
s.space({ clouds: 12, strength: 0.7 })
s.add(s.text(48, 58, 'MY CONTRIBUTION GALAXY', { size: 34, weight: 'x', spacing: 1 }))
s.add(s.text(48, 88, `${summary}, on ${active} active days`, { size: 18, fill: C.lavender }))
s.add(s.planet(925, 56, 20, {}))

const step = 17
const fills = ['#1C1236', '#4C1D95', '#7C3AED', '#B06CFF', '#EBDDFF']
const first = new Date(`${days[0].date}T00:00:00Z`)
const offset = first.getUTCDay()
const cells = ['', '', '', '', '']
let month = -1
const labels = []
days.forEach((d, i) => {
  const col = Math.floor((i + offset) / 7)
  const row = (i + offset) % 7
  const x = 48 + col * step
  const y = 130 + row * step
  cells[d.level] += `M${x + 3} ${y}h8a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3Z`
  const date = new Date(`${d.date}T00:00:00Z`)
  if (row === 0 && date.getUTCMonth() !== month) {
    month = date.getUTCMonth()
    labels.push([x, date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })])
  }
})
// A month that starts right before the next one would overlap it, so it gets no label.
labels.forEach(([x, name], i) => {
  if (x < 930 && !(labels[i + 1]?.[0] - x < 40)) s.add(s.text(x, 121, name, { size: 14, fill: C.lavender }))
})
cells.forEach((d, level) => d && s.add(`<path d="${d}" fill="${fills[level]}"${level === 4 ? ' class="glow"' : ''}/>`))
s.css.push('.glow{animation:glow 4s ease-in-out infinite}@keyframes glow{50%{fill:#C084FC}}')
s.add(s.text(806, 274, 'Less', { size: 14, anchor: 'end', fill: C.lavender }))
fills.forEach((f, i) => s.add(`<rect x="${814 + i * step}" y="262" width="14" height="14" rx="3" fill="${f}"/>`))
s.add(s.text(904, 274, 'More', { size: 14, fill: C.lavender }))
s.frame().save()
console.log(summary)
