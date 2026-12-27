// Turns a year of contributions into one SVG: the block with its lights off, and the lit picture showing through one opening per day.
const W = 1760, H = 640, X = 56.32, Y = 118.53, DX = 31.108, DY = 49.12, COLS = 53, GROUND = Y + 7 * DY
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), n = (x) => +x.toFixed(2)
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 2 ** 32 }

/** days: [{ date: '2026-01-31', count: 4 }] in order. Returns them placed on the block: a column per week, a floor per weekday. */
export function place(days) {
  const day = (d) => new Date(d.date + 'T00:00:00Z').getUTCDay(), out = []; if (!days.length) return out
  let col = 0; days.forEach((d, i) => { if (i && day(d) === 0) col++; out.push({ ...d, col, row: day(d) }) })
  const shift = COLS - 1 - col; return out.map((d) => ({ ...d, col: d.col + shift })).filter((d) => d.col >= 0)
}

export function svg({ days, login, off, on, still = false, seconds = 7 }) {
  const cells = place(days), total = days.reduce((a, d) => a + d.count, 0), when = (d) => n(.6 + (d.col + d.row / 7 + (hash(d.date) - .5) * 7) / COLS * seconds)
  // a room is clearly lit from the first contribution, and as bright as it gets on your busiest tenth of days
  const busy = days.map((d) => d.count).filter(Boolean).sort((a, b) => a - b), top = Math.log1p(busy[Math.floor(busy.length * .9)] || 1), glow = (d) => d.count ? .58 + .42 * Math.min(1, Math.log1p(d.count) / top) : 0
  const groups = new Map(), add = (t, s) => { t = Math.max(.1, Math.round(t * 10) / 10); groups.set(t, (groups.get(t) || '') + s) }
  for (const d of cells) if (d.count > 0) add(when(d), `<path d="M${n(X + d.col * DX)} ${n(Y + d.row * DY)}h${n(DX)}v${n(DY)}h-${n(DX)}z" fill-opacity="${n(glow(d))}"${!still && hash(d.date + 'tv') < .035 ? ` class="tv" style="animation-delay:${n(hash(d.date) * 9 + seconds)}s"` : ''}/>`)
  const mean = Array.from({ length: COLS }, (_, c) => { const w = cells.filter((d) => d.col === c); return w.reduce((a, d) => a + glow(d), 0) / 7 }), all = mean.reduce((a, b) => a + b, 0) / COLS
  let spill = `<path d="M-90 0H${W + 90}V${n(GROUND)}H-90z" fill-opacity="${n(all)}"/>`; mean.forEach((m, c) => { const a = c ? X + c * DX : -90, b = c < COLS - 1 ? X + (c + 1) * DX : W + 90; if (m) spill += `<path d="M${n(a)} ${n(GROUND)}H${n(b)}V${H}H${n(a)}z" fill-opacity="${n(m)}"/>` })
  const lit = [...groups].sort((a, b) => a[0] - b[0]).map(([t, s]) => still ? s : `<g class="on" style="animation-delay:${t}s">${s}</g>`).join('')
  const css = still ? '' : `<style>.on{animation:on .5s steps(3) both}.up{animation:on ${seconds}s linear .6s both}.tv{animation:tv 11s steps(1) infinite}@keyframes on{from{opacity:0}}@keyframes tv{0%,60%,100%{opacity:1}62%{opacity:.72}64%{opacity:.95}67%{opacity:.66}71%{opacity:.9}74%{opacity:.78}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>`
  const label = `${esc(login)}: ${total.toLocaleString('en-US')} contributions in the last year, as lit windows in a Japanese apartment block`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}"><title>${label}</title>${css}<defs><clipPath id="r"><rect width="${W}" height="${H}" rx="14"/></clipPath><filter id="b" filterUnits="userSpaceOnUse" x="-90" y="0" width="${W + 180}" height="${H}"><feGaussianBlur stdDeviation="16 0"/></filter><clipPath id="g"><path d="M0 0H${W}V${H}H0zM${X} ${Y}V${n(GROUND)}H${n(X + COLS * DX)}V${Y}z" clip-rule="evenodd"/></clipPath><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" style="mask-type:alpha"><g fill="#fff">${lit}<g clip-path="url(#g)"><g class="up" filter="url(#b)">${spill}</g></g></g></mask></defs><g clip-path="url(#r)"><image href="${off}" width="${W}" height="${H}"/><image href="${on}" width="${W}" height="${H}" mask="url(#m)"/><g font-family="'Helvetica Neue',Helvetica,Arial,sans-serif" font-weight="700" fill="#e9e4d8" transform="translate(40 606) scale(1 .7)"><text font-size="34" fill-opacity=".6">${esc(login)}</text></g></g></svg>`
}
