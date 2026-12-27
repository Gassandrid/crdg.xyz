/* Small pieces of the game inside the wiki. */

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches
/** The table of contents is a track, and the cart on it is where you are in the article. */
function rideContents() {
  const list = document.querySelector<HTMLElement>(".right.sidebar .toc-content")
  if (!list) return
  const stations = [...list.querySelectorAll<HTMLAnchorElement>("a[data-for]")].flatMap((link) => {
    const heading = document.getElementById(link.dataset.for!)
    return heading ? [{ link, heading }] : []
  })
  if (stations.length < 2) return

  const cart = document.createElement("li")
  cart.className = "toc-cart"
  cart.setAttribute("aria-hidden", "true")
  list.append(cart)

  let queued = 0
  const move = () => {
    queued = 0
    const eye = innerHeight * 0.3
    const stops = stations.map(({ link, heading }) => ({
      y: link.offsetTop + Math.min(link.offsetHeight, 26) / 2,
      at: heading.getBoundingClientRect().top - eye,
    }))
    const next = stops.findIndex(({ at }) => at > 0)
    let y = stops[0].y
    const { scrollHeight } = document.documentElement
    if (next === -1 || scrollY + innerHeight >= scrollHeight - 4) y = stops[stops.length - 1].y
    else if (next > 0) {
      const [a, b] = [stops[next - 1], stops[next]]
      y = a.y + ((b.y - a.y) * -a.at) / (b.at - a.at)
    }
    list.style.setProperty("--cart", `${y}px`)
    const { scrollTop, clientHeight } = list
    if (y < scrollTop + 20 || y > scrollTop + clientHeight - 30)
      list.scrollTop = y - clientHeight / 2
  }
  const queue = () => (queued ||= requestAnimationFrame(move))
  addEventListener("scroll", queue, { passive: true })
  addEventListener("resize", queue)
  window.addCleanup(() => {
    removeEventListener("scroll", queue)
    removeEventListener("resize", queue)
    cancelAnimationFrame(queued)
    cart.remove()
  })
  move()
}

/** Articles that come with a jerry can to throw. */
const CAN_PAGES = new Set(["items/regular-items/jerry-can", "features/explosion"])
/** Pixels per second. A gentle drop from the corner stays under it. */
const BREAKING_SPEED = 900

/** As in the game, a jerry can that hits something hard enough explodes. */
function carryJerryCan() {
  if (!CAN_PAGES.has(document.body.dataset.slug!)) return

  const holder = document.createElement("div")
  holder.className = "jerry-can"
  const can = document.createElement("button")
  can.type = "button"
  can.setAttribute("aria-label", "Jerry can. Drag to throw it, or press Enter to set it off.")
  can.innerHTML =
    '<svg viewBox="0 0 48 60" aria-hidden="true"><path fill="#b51510" d="M6 14 18 4h24v52H6z"/><path fill="#e3221c" d="M6 14 18 4h20v52H6z"/><path fill="none" stroke="#8f0f0b" stroke-width="3" d="m12 24 20 24m0-24L12 48"/><path fill="none" stroke="#8f0f0b" stroke-width="4" d="M22 10h12"/><path fill="#15151a" d="m3 12 7-7 5 5-7 7z"/></svg>'
  holder.append(can)
  document.body.append(holder)

  const size = 52
  const home = () => ({ x: innerWidth - size - 24, y: innerHeight - size - 12 })
  let { x, y } = home()
  let velocity = { x: 0, y: 0 }
  let angle = 0
  let held: { x: number; y: number } | undefined
  let frame = 0
  let last = 0

  const draw = () => {
    holder.style.transform = `translate(${x}px, ${y}px)`
    can.style.transform = `rotate(${angle}deg)`
  }

  const step = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.032)
    last = now
    if (held) {
      // The grab beam: a spring to the pointer, so the can lags and swings.
      velocity.x += ((held.x - size / 2 - x) * 190 - velocity.x * 17) * dt
      velocity.y += ((held.y - size / 2 - y) * 190 - velocity.y * 17) * dt
    } else velocity.y += 2400 * dt
    x += velocity.x * dt
    y += velocity.y * dt
    angle += velocity.x * dt * (held ? 0.12 : 0.6)
    if (held) angle *= 0.92

    let impact = 0
    const [right, floor] = [document.documentElement.clientWidth - size, innerHeight - size - 6]
    if (x < 0 || x > right) {
      impact = Math.abs(velocity.x)
      x = Math.max(0, Math.min(right, x))
      velocity.x *= -0.4
    }
    if (y > floor || y < 0) {
      impact = Math.max(impact, Math.abs(velocity.y))
      y = Math.max(0, Math.min(floor, y))
      velocity.y *= -0.35
      velocity.x *= 0.7
    }
    if (!held && impact > BREAKING_SPEED) return explode()
    draw()
    const resting = !held && y >= floor - 1 && Math.hypot(velocity.x, velocity.y) < 45
    if (resting) {
      angle = Math.round(angle / 90) * 90
      velocity = { x: 0, y: 0 }
      frame = 0
      draw()
    } else frame = requestAnimationFrame(step)
  }
  const wake = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(step)
  }

  function explode() {
    frame = 0
    const centre = { x: x + size / 2, y: y + size / 2 }
    holder.hidden = true
    blast(centre)
    unweld(centre)
    setTimeout(() => {
      ;({ x, y } = home())
      velocity = { x: 0, y: 0 }
      angle = 0
      holder.hidden = false
      draw()
    }, 2600)
  }

  can.addEventListener("pointerdown", (event) => {
    can.setPointerCapture(event.pointerId)
    held = { x: event.clientX, y: event.clientY }
    wake()
  })
  can.addEventListener("pointermove", (event) => {
    if (held) held = { x: event.clientX, y: event.clientY }
  })
  for (const type of ["pointerup", "pointercancel"] as const)
    can.addEventListener(type, () => (held = undefined))
  can.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || holder.hidden) return
    event.preventDefault()
    cancelAnimationFrame(frame)
    explode()
  })
  const settle = () => {
    if (frame) return
    ;({ x, y } = home())
    draw()
  }
  addEventListener("resize", settle)
  window.addCleanup(() => {
    removeEventListener("resize", settle)
    cancelAnimationFrame(frame)
    holder.remove()
  })
  draw()
}

function blast({ x, y }: { x: number; y: number }) {
  const colors = ["#fff27a", "#ffc02e", "#ff7a1a", "#e3331c", "#5a5050"]
  const cloud = document.createElement("div")
  cloud.className = "blast"
  cloud.setAttribute("aria-hidden", "true")
  document.body.append(cloud)
  const still = calm()
  for (let i = 0; i < (still ? 6 : 34); i++) {
    const puff = document.createElement("i")
    const reach = 60 + Math.random() * 190
    const turn = Math.random() * Math.PI * 2
    const width = 50 + Math.random() * 130
    puff.style.cssText = `left:${x - width / 2}px;top:${y - width / 2}px;width:${width}px;height:${width}px;background:${colors[i % colors.length]}`
    cloud.append(puff)
    const far = still ? 0 : 1
    puff.animate(
      [
        { transform: "scale(0.1)", opacity: 1 },
        {
          transform: `translate(${Math.cos(turn) * reach * far}px, ${Math.sin(turn) * reach * far - 50 * far}px) scale(1.2)`,
          opacity: 0,
        },
      ],
      {
        duration: 500 + Math.random() * 700,
        easing: "cubic-bezier(0.1, 0.7, 0.3, 1)",
        fill: "both",
      },
    )
  }
  setTimeout(() => cloud.remove(), 1400)
}

/** Knock the nearby blocks of the article loose, then put them back. */
function unweld({ x, y }: { x: number; y: number }) {
  if (calm()) return
  for (const block of document.querySelectorAll<HTMLElement>(
    ".center .markdown-rendered > *, .page-listing li, .page-header h1",
  )) {
    const box = block.getBoundingClientRect()
    if (box.bottom < 0 || box.top > innerHeight || !box.height) continue
    const dx = box.left + box.width / 2 - x
    const dy = box.top + box.height / 2 - y
    const distance = Math.hypot(dx, dy)
    const force = Math.max(0, 1 - distance / 1300)
    if (!force) continue
    const spin = (Math.random() - 0.5) * 50 * force
    const push = `translate(${(dx / distance) * 200 * force}px, ${-260 * force}px) rotate(${spin}deg)`
    const fall = `translate(${(dx / distance) * 330 * force}px, ${innerHeight}px) rotate(${spin * 3}deg)`
    block.animate(
      [
        { transform: "none", easing: "cubic-bezier(0.1, 0.8, 0.4, 1)" },
        { transform: push, offset: 0.16, easing: "cubic-bezier(0.6, 0, 1, 0.6)" },
        { transform: fall, opacity: 1, offset: 0.42 },
        { transform: fall, opacity: 0, offset: 0.43 },
        { transform: "none", opacity: 0, offset: 0.8 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 2600 },
    )
  }
}

document.addEventListener("nav", () => {
  rideContents()
  carryJerryCan()
})
