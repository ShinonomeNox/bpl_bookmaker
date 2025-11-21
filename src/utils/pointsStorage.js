const KEY = 'bpl_points_v1'
const DEFAULT_POINTS = 1000

export function getPoints() {
  try {
    const v = localStorage.getItem(KEY)
    if (v == null) return DEFAULT_POINTS
    const n = Number(v)
    if (Number.isFinite(n)) return n
    return DEFAULT_POINTS
  } catch (e) {
    return DEFAULT_POINTS
  }
}

export function setPoints(n) {
  try {
    localStorage.setItem(KEY, String(n))
  } catch (e) {
    // ignore
  }
}

export function resetPoints() {
  try {
    localStorage.removeItem(KEY)
  } catch (e) { }
}
