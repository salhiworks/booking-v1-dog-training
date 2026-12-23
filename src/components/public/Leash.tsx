import { useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useBusiness } from '@/hooks/useBusiness'

/**
 * The long line: one leash that starts at the dog in the hero photo, clips onto every session card,
 * joins the real leashes in the photos, and ends clipped to the booking panel.
 *
 * It is a drawing only (hidden from screen readers, never in the way of a click). It is measured from
 * the page itself, so it follows any number of sessions, long names and every screen width:
 *   data-leash="dog"    where the line starts
 *   data-leash="card"   a session card, clipped on data-side ("top", "left" or "right")
 *   data-leash="photo"  a point where the leash in a photo leaves the picture
 *   #book .bk-card      where the line ends
 * On phones it runs straight down the left side.
 */

/** A point on the line: position, heading in degrees (0 right, 90 down), and how far it keeps that heading. */
interface P {
  x: number
  y: number
  a: number
  /** Slack before and after the point, in px. */
  i?: number
  o?: number
  /** Start again here: the line was clipped on, and goes on behind the card. */
  cut?: boolean
}
interface Clip {
  x: number
  y: number
  a: number
  s?: number
}
/** Length of a clip, from the end of the line to the edge of the card. */
const CLIP = 50
interface Drawing {
  w: number
  h: number
  /** The part over the hero photo is drawn with a pale edge so it reads on grass. */
  hero: number
  line: string
  leads: string
  dog: Clip
  clips: Clip[]
  tabs: { x: number; y: number; w: number }[]
}

const cos = (a: number) => Math.cos((a * Math.PI) / 180)
const sin = (a: number) => Math.sin((a * Math.PI) / 180)
const n = (v: number) => Math.round(v * 10) / 10

function curve(points: P[]) {
  return points
    .map((p, k) => {
      if (k === 0 || p.cut) return `M${n(p.x)} ${n(p.y)}`
      const q = points[k - 1]
      const far = Math.hypot(p.x - q.x, p.y - q.y) * 0.42
      const o = q.o ?? far
      const i = p.i ?? far
      return `C${n(q.x + o * cos(q.a))} ${n(q.y + o * sin(q.a))} ${n(p.x - i * cos(p.a))} ${n(p.y - i * sin(p.a))} ${n(p.x)} ${n(p.y)}`
    })
    .join('')
}

/** A loose loop lying on the line. `turn` 1 is clockwise, -1 is counter-clockwise. */
function loop(x: number, y: number, r: number, a: number, turn: 1 | -1): P[] {
  const k = r * 0.56
  const nx = -sin(a) * turn
  const ny = cos(a) * turn
  const at = (along: number, up: number, heading: number, size = k): P => ({
    x: x + cos(a) * along * r + nx * up * r,
    y: y + sin(a) * along * r + ny * up * r,
    a: heading,
    i: size,
    o: size,
  })
  return [
    { ...at(-0.55, 0.06, a, k), i: undefined },
    at(1, 0.95, a + 90 * turn),
    at(0.1, 1.72, a + 180 * turn),
    at(-0.86, 0.92, a + 270 * turn),
    { ...at(0.6, -0.08, a, k), o: undefined },
  ]
}

function measure(main: HTMLElement): Drawing | null {
  const box = main.getBoundingClientRect()
  const w = box.width
  const h = box.height
  const all = <T extends HTMLElement>(sel: string) => Array.from(main.querySelectorAll<T>(sel)).filter((e) => e.offsetParent !== null)
  const rel = (e: Element) => {
    const r = e.getBoundingClientRect()
    return { l: r.left - box.left, r: r.right - box.left, t: r.top - box.top, b: r.bottom - box.top, w: r.width, h: r.height }
  }
  const dogEl = all('[data-leash="dog"]')[0]
  const heroEl = main.querySelector('#top')
  const endEl = main.querySelector('#book .bk-card, #book .panel')
  if (!dogEl || !heroEl || !endEl || !w) return null
  const dog = rel(dogEl)
  const hero = rel(heroEl)
  const end = rel(endEl)
  const cards = all('[data-leash="card"]').map((e) => ({ ...rel(e), side: e.dataset.side ?? 'left' }))
  const photos = all('[data-leash="photo"]').map((e) => ({ x: rel(e).l, y: rel(e).t, frame: rel(e.parentElement as HTMLElement) }))
  const clips: Clip[] = []
  const tabs: Drawing['tabs'] = []

  // Phones: straight down the left side, with a short tab to each card and a lead into each photo.
  if (w < 768) {
    const x = Math.max(12, (cards[0]?.l ?? 40) - 21)
    const s = 0.7
    const endX = end.l + 20
    const pts: P[] = [
      { x: dog.l, y: dog.t + CLIP * 0.7, a: 92, o: hero.w * 0.14 },
      { x: w * 0.47, y: hero.b - hero.w * 0.095, a: 182, i: hero.w * 0.2, o: hero.w * 0.16 },
      { x, y: hero.b + 26, a: 90, i: 90, o: 10 },
      { x, y: end.t - 78, a: 90, i: 10, o: 22 },
      { x: endX, y: end.t - CLIP * s, a: 90, i: 20 },
    ]
    clips.push({ x: endX, y: end.t, a: 90, s })
    for (const c of cards) tabs.push({ x, y: c.t + 34, w: c.l - x + 8 })
    const leads = photos
      .map((p) => curve([{ x, y: p.y - 74, a: 90, o: 34 }, { x: p.x + 1, y: p.y, a: 34, i: 16 }]))
      .join('')
    return { w, h, hero: hero.b, line: curve(pts), leads, dog: { x: dog.l, y: dog.t, a: -90, s: 0.7 }, clips, tabs }
  }

  // Tablets and desktops: loose curves through the open space beside the cards.
  const field = hero.b - hero.h * 0.13
  const pts: P[] = [{ x: dog.l, y: dog.t + CLIP * 0.9, a: 93, o: hero.h * 0.16 }]
  const first = cards[0]
  const r0 = Math.min(46, w * 0.036)
  pts.push(...loop(dog.l - w * 0.2, field + r0 * 0.6, r0, 180, 1))
  pts.push({ x: dog.l - w * 0.36, y: hero.b + 8, a: 78, i: w * 0.075, o: w * 0.05 })
  if (first) {
    const drop = first.l + first.w * 0.78
    pts.push({ x: drop, y: first.t - CLIP, a: 90, i: Math.max(70, (first.t - hero.b) * 0.6) })
    clips.push({ x: drop, y: first.t, a: 90 })
    if (cards.length === 1) pts.push({ x: first.l + first.w * 0.5, y: first.b - 30, a: 120, cut: true })
  }
  cards.slice(1).forEach((c, k) => {
    const left = c.side === 'left'
    const to = left ? 1 : -1 // the way the line runs into this card
    const room = left ? c.l : w - c.r
    const x = left ? c.l : c.r
    const y = c.t + Math.min(c.h * 0.5, 84)
    // The slack: out into the open space beside the card, down, and back in to the clip.
    const belly = Math.max(20, Math.min(room - CLIP - 18, room * 0.62, 236))
    const drop = Math.min(74, (y - cards[k].b) * 0.72)
    // It comes out from behind the card above.
    if (k === 0) pts.push({ x: x - to * (CLIP + belly - 92), y: cards[0].b - 24, a: 160, o: 90, cut: true })
    pts.push({ x: x - to * (CLIP + belly), y: y - drop, a: 90, i: drop * 0.95, o: drop * 0.72 })
    // Now and then it lies in a loop.
    if (k % 3 === 1 && belly > 150) pts.push(...loop(x - to * (CLIP + belly * 0.45), y, 25, left ? 0 : 180, left ? -1 : 1))
    pts.push({ x: x - to * CLIP, y, a: left ? 0 : 180, i: belly * 0.4 })
    clips.push({ x, y, a: left ? 0 : 180 })
    const after = cards[k + 2]
    // Behind this card, to where it comes out for the next one; after the last card, straight down.
    if (after) pts.push({ x: x + to * c.w * 0.42, y: c.b - 24, a: left ? 20 : 160, o: 90, cut: true })
    else pts.push({ x: c.l + c.w * 0.4, y: c.b - 24, a: 100, o: 130, cut: true })
  })

  const bring = photos[0]
  const place = photos[1]
  if (bring) {
    const f = bring.frame
    // Behind the photo, then out along the leash the puppy is really wearing.
    pts.push({ x: f.l + f.w * 0.45, y: f.t + f.h * 0.4, a: 90, i: 200, o: 60 })
    pts.push({ x: bring.x - 2, y: bring.y + 2, a: -57, i: 60, o: 46 })
    const gx = f.r + Math.min(62, w * 0.045)
    pts.push({ x: gx, y: bring.y - 14, a: 72, i: 44, o: 90 })
    if (w >= 1024) pts.push(...loop(gx + 2, f.t + f.h * 0.62, Math.min(30, w * 0.022), 90, 1))
    // Straight on beside the list, never across it.
    const list = main.querySelector('#before dl')
    if (list) pts.push({ x: gx, y: rel(list).b, a: 88, i: 120, o: 110 })
    if (place) {
      const g = place.frame
      const px = g.l - Math.min(84, w * 0.055)
      pts.push({ x: px, y: g.t + g.h * 0.1, a: 90, i: 160, o: g.h * 0.22 })
      pts.push({ x: place.x + 1, y: place.y, a: 26.6, i: 90, o: 40 })
      pts.push({ x: g.l + g.w * 0.42, y: g.b + 6, a: 66, i: 120, o: 110 })
    }
  }
  // The last of the slack lies in one loose loop, then the line clips onto the booking panel.
  const hx = end.r < w * 0.8 ? end.r - 84 : end.r - end.w * 0.28
  const lx = Math.min(hx + 170, w - 84)
  pts.push({ x: Math.min(lx + 128, w - 26), y: end.t - 214, a: 90, i: 170, o: 56 })
  pts.push(...loop(lx, end.t - 128, Math.min(32, w * 0.03), 180, 1))
  pts.push({ x: hx, y: end.t - CLIP, a: 90, i: 46 })
  clips.push({ x: hx, y: end.t, a: 90 })
  return { w, h, hero: hero.b, line: curve(pts), leads: '', dog: { x: dog.l, y: dog.t, a: -90, s: 0.9 }, clips, tabs }
}

export function Leash() {
  const { setup, services } = useBusiness()
  const [d, setD] = useState<Drawing | null>(null)

  useLayoutEffect(() => {
    const main = document.getElementById('main')
    if (!main) return
    setD(measure(main))
    // Redrawn before the browser paints, so the line never trails behind a resize or a late font.
    const watch = new ResizeObserver(() => flushSync(() => setD(measure(main))))
    watch.observe(main)
    return () => watch.disconnect()
  }, [setup, services])

  if (!d) return null
  const svg = { width: d.w, height: d.h, viewBox: `0 0 ${d.w} ${d.h}`, fill: 'none', 'aria-hidden': true, focusable: false } as const
  return (
    <>
      <svg {...svg} className="leash z-[1]">
        <clipPath id="leash-hero">
          <rect width={d.w} height={d.hero} />
        </clipPath>
        <path d={d.line} clipPath="url(#leash-hero)" className="leash-edge" />
        <path d={d.line + d.leads} className="leash-line" />
      </svg>
      <svg {...svg} className="leash z-[3]">
        <Hook {...d.dog} />
        {d.clips.map((c, k) => (
          <Hook key={k} {...c} card />
        ))}
        {d.tabs.map((t, k) => (
          <g key={k}>
            <rect x={n(t.x + 4)} y={n(t.y - 5)} width={n(t.w)} height="10" rx="3" className="leash-web" />
            <circle cx={n(t.x)} cy={n(t.y)} r="6.5" className="leash-knot" />
          </g>
        ))}
      </svg>
    </>
  )
}

/** The end of the line: stitched webbing, a snap hook, and the ring it holds (on a card, with its webbing tab). */
function Hook({ x, y, a, s = 1, card = false }: Clip & { card?: boolean }) {
  return (
    <g transform={`translate(${n(x)} ${n(y)}) rotate(${a}) scale(${s})`}>
      {card && <rect x="3" y="-9" width="13" height="18" rx="3" className="leash-web" />}
      {!card && <path d="M-30 0C-30 -9 -23 -9.5 -15 -9.5C-5 -9.5 2 -6 2 0C2 6 -4 9.5 -11 9.5M8 0A8 8 0 1 0 -8 0A8 8 0 1 0 8 0" className="leash-edge" />}
      {card ? <path d="M7 -8.5C-9 -8.5 -9 8.5 7 8.5" className="leash-metal" /> : <circle r="8" className="leash-metal" />}
      <path d="M-30 0C-30 -9 -23 -9.5 -15 -9.5C-5 -9.5 2 -6 2 0C2 6 -4 9.5 -11 9.5" className="leash-metal" />
      <path d="M-28.5 4L-12 9" className="leash-gate" />
      <rect x="-35" y="-3" width="6" height="6" rx="1.5" className="leash-swivel" />
      <rect x="-51" y="-5" width="17" height="10" rx="2.5" className="leash-web" />
      <path d="M-48 -2.3H-37M-48 2.3H-37" className="leash-stitch" />
    </g>
  )
}
