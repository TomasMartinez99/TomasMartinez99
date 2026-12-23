// Generates every SVG in assets/ in a dark and a light version.
// Usage: node scripts/build.mjs
// Icons: Simple Icons (https://simpleicons.org).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const themes = {
  dark: { bg: '#0b1220', panel: '#111b2e', line: '#26364f', text: '#eef3fa', muted: '#9fb0c8', accent: '#7fb0ee', packet: '#ffb454' },
  light: { bg: '#f6f8fc', panel: '#ffffff', line: '#cfd9e8', text: '#14213a', muted: '#4d5f7a', accent: '#2f5f9e', packet: '#c96a00' },
}
const SANS = "'Segoe UI',-apple-system,BlinkMacSystemFont,Helvetica,Arial,sans-serif"
const MONO = "ui-monospace,SFMono-Regular,Consolas,'Liberation Mono',monospace"

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const iconPath = name => readFileSync(new URL(`scripts/icons/${name}.svg`, root), 'utf8').match(/ d="([^"]+)"/)[1]
const icon = (name, x, y, size, fill) =>
  `<path transform="translate(${x} ${y}) scale(${size / 24})" fill="${fill}" d="${iconPath(name)}"/>`
const text = (x, y, size, fill, value, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(value)}</text>`
const mono = `font-family="${MONO}"`
const arrow = (x, y, c) => `<path d="M${x} ${y + 10}l10-10m-8 0h8v8" fill="none" stroke="${c}" stroke-width="1.8"/>`
const svg = (w, h, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" font-family="${SANS}"><title>${esc(title)}</title>${body}</svg>\n`
const card = (w, h, t, r = 14) =>
  `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${r}" fill="${t.bg}" stroke="${t.line}"/>`

function hero(t) {
  const node = (x, y, w, label) =>
    `<rect x="${x}" y="${y}" width="${w}" height="44" rx="9" fill="${t.panel}" stroke="${t.line}"/>` +
    text(x + w / 2, y + 27, 14, t.text, label, `text-anchor="middle" ${mono}`)
  const wires = {
    request: 'M546 150H586',
    db: 'M676 150H686Q698 150 698 138V84Q698 72 710 72H722',
    n8n: 'M676 150H722',
    ai: 'M676 150H686Q698 150 698 162V216Q698 228 710 228H722',
  }
  const packet = (d, begin) =>
    `<circle class="packet" r="4" fill="${t.packet}" opacity="0"><animateMotion path="${d}" dur="4s" begin="${begin}s" repeatCount="indefinite" calcMode="linear" keyPoints="0;1;1" keyTimes="0;.25;1"/><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.24;.25;1" dur="4s" begin="${begin}s" repeatCount="indefinite"/></circle>`
  return svg(840, 300, 'Tomás Martinez, Backend Developer',
    `<style>@media (prefers-reduced-motion:reduce){.packet{display:none}}</style>` + card(840, 300, t) +
    text(40, 118, 50, t.text, 'Tomás Martinez', 'font-weight="700" letter-spacing="-1.2"') +
    text(41, 156, 23, t.accent, 'Backend Developer', 'font-weight="600"') +
    text(41, 200, 18, t.muted, 'APIs, business apps and automation') +
    text(41, 225, 18, t.muted, 'that run in production.') +
    Object.values(wires).map(d => `<path d="${d}" fill="none" stroke="${t.accent}" stroke-opacity=".55" stroke-width="1.5"/>`).join('') +
    node(466, 128, 80, 'client') + node(586, 128, 90, 'Laravel') +
    node(722, 50, 82, 'MySQL') + node(722, 128, 82, 'n8n') + node(722, 206, 82, 'AI') +
    packet(wires.request, 0) + packet(wires.db, 1) + packet(wires.n8n, 1.5) + packet(wires.ai, 2))
}

const social = (name, label) => t => svg(180, 46, label,
  card(180, 46, t, 11) + (name ? icon(name, 16, 14, 18, t.text)
    : `<g fill="none" stroke="${t.text}" stroke-width="1.6"><circle cx="25" cy="23" r="8.5"/><ellipse cx="25" cy="23" rx="3.6" ry="8.5"/><path d="M16.500 23h17"/></g>`) +
  text(44, 28.500, 15, t.text, label, 'font-weight="600"') + arrow(152, 18, t.muted))

const project = ({ name, lines, stack }) => t => svg(840, 142, `${name}: ${lines.join(' ')}`,
  card(840, 142, t) + text(28, 40, 22, t.text, name, 'font-weight="700"') + arrow(800, 26, t.muted) +
  lines.map((l, i) => text(28, 68 + i * 23, 17, t.muted, l)).join('') +
  text(28, 122, 14, t.accent, stack, mono))

const tools = [
  ['php', 'PHP'], ['laravel', 'Laravel'], ['nodedotjs', 'Node.js'], ['express', 'Express'], ['python', 'Python'], ['mysql', 'MySQL'], ['postgresql', 'PostgreSQL'],
  ['prisma', 'Prisma'], ['docker', 'Docker'], ['vuedotjs', 'Vue.js'], ['tailwindcss', 'Tailwind'], ['n8n', 'n8n'], ['claude', 'Claude'], ['wordpress', 'WordPress'],
]
const stack = t => svg(840, 208, `Stack: ${tools.map(x => x[1]).join(', ')}`, tools.map(([id, label], i) => {
  const x = (i % 7) * 121, y = Math.floor(i / 7) * 108
  return `<rect x="${x + .5}" y="${y + .5}" width="113" height="99" rx="12" fill="${t.bg}" stroke="${t.line}"/>` +
    icon(id, x + 42, y + 20, 30, t.text) + text(x + 57, y + 78, 15, t.muted, label, 'text-anchor="middle"')
}).join(''))

const projects = {
  keypedidos: { name: 'KeyPedidos', lines: ['Multi-tenant SaaS for wholesalers. Sales reps take orders from their phone, even offline,', 'and everything syncs once they reconnect.'], stack: 'Laravel · Vue 3 · Inertia.js · MySQL · PWA' },
  turiarooms: { name: 'Turia Rooms', lines: ['Automation platform for a room-rental company: AI WhatsApp bot, digitally signed', 'contracts, bank reconciliation and alerts.'], stack: 'n8n · Docker · Airtable · WhatsApp API · OpenAI / Claude' },
  keygas: { name: 'KeyGas', lines: ['Tracks medical and industrial gas cylinders in and out, including rentals,', 'delivery notes and expiry dates.'], stack: 'Laravel · Livewire · MySQL · Tailwind' },
  keypronto: { name: 'KeyPronto', lines: ['Manages subscription services: customers, plans, renewals', 'and automatic expiry notices.'], stack: 'Laravel · Vue 3 · Inertia.js · MySQL · Tailwind' },
}

const assets = {
  hero, stack,
  'social-portfolio': social(null, 'Portfolio'),
  'social-linkedin': social('linkedin', 'LinkedIn'),
  'social-email': social('gmail', 'Email'),
  ...Object.fromEntries(Object.entries(projects).map(([id, p]) => [`project-${id}`, project(p)])),
}

mkdirSync(new URL('assets/', root), { recursive: true })
for (const [name, render] of Object.entries(assets))
  for (const [theme, colors] of Object.entries(themes))
    writeFileSync(new URL(`assets/${name}-${theme}.svg`, root), render(colors))
