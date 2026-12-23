// Browsers lay screens out in CSS pixels, where a 4K screen at 150% is only
// 2560 wide. The app shows physical pixels like Windows does, so sizes are
// multiplied by each screen's ratio and neighbours are pushed apart to match.

const touches = (startA, sizeA, startB, sizeB) =>
  startA < startB + sizeB && startB < startA + sizeA
const near = (a, b) => Math.abs(a - b) <= 1  // CSS sizes are rounded

// Position of `s` along the shared edge, relative to its placed neighbour `p`.
// The gap runs along whichever screen starts first, so it uses that one's ratio.
const alongEdge = (offset, s, p) => Math.round(offset * (offset < 0 ? s.ratio : p.ratio))

const placeNextTo = (s, p) => {
  const y = p.y + alongEdge(s.top - p.top, s, p)
  const x = p.x + alongEdge(s.left - p.left, s, p)
  if (touches(s.top, s.cssHeight, p.top, p.cssHeight)) {
    if (near(s.left, p.left + p.cssWidth)) return { x: p.x + p.width, y }
    if (near(s.left + s.cssWidth, p.left)) return { x: p.x - s.width, y }
  }
  if (touches(s.left, s.cssWidth, p.left, p.cssWidth)) {
    if (near(s.top, p.top + p.cssHeight)) return { x, y: p.y + p.height }
    if (near(s.top + s.cssHeight, p.top)) return { x, y: p.y - s.height }
  }
  return null
}

// ScreenDetailed[] -> the MonitorInfo[] that get_monitors_command returns
export const toMonitors = (screens) => {
  const all = screens.map((s, id) => {
    const ratio = s.devicePixelRatio || window.devicePixelRatio || 1
    return {
      id,
      ratio,
      left: s.left ?? 0,
      top: s.top ?? 0,
      cssWidth: s.width,
      cssHeight: s.height,
      width: Math.round(s.width * ratio),
      height: Math.round(s.height * ratio),
      is_primary: s.isPrimary ?? id === 0,
      name: s.label || `Screen ${id + 1}`,
    }
  })

  const waiting = [...all].sort((a, b) => b.is_primary - a.is_primary)
  const placed = []
  while (waiting.length) {
    let index = -1
    let position = null
    for (const p of placed) {
      index = waiting.findIndex((s) => (position = placeNextTo(s, p)))
      if (position) break
    }
    // First screen, or one that touches no other
    const s = waiting.splice(Math.max(index, 0), 1)[0]
    position ??= { x: Math.round(s.left * s.ratio), y: Math.round(s.top * s.ratio) }
    placed.push(Object.assign(s, position))
  }

  return all.map(({ id, x, y, width, height, is_primary, name }) =>
    ({ id, x, y, width, height, is_primary, name }))
}
