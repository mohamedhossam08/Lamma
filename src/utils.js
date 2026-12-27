// أدوات مشتركة بين الألعاب

export const ROSTER_KEY = 'lamma_saved_players'

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function loadSeen(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || []
  } catch {
    return []
  }
}

export function pickUnseenMany(pool, key, wanted, getId = (x) => x[0]) {
  const count = Math.min(wanted, pool.length)
  let seen = loadSeen(key)
  let fresh = pool.filter((item) => !seen.includes(getId(item)))
  let chosen
  if (fresh.length >= count) {
    chosen = shuffle(fresh).slice(0, count)
  } else {
    const freshIds = new Set(fresh.map(getId))
    const rest = shuffle(pool.filter((item) => !freshIds.has(getId(item))))
    chosen = [...shuffle(fresh), ...rest.slice(0, count - fresh.length)]
    const poolIds = new Set(pool.map(getId))
    seen = seen.filter((id) => !poolIds.has(id))
  }
  localStorage.setItem(key, JSON.stringify([...seen, ...chosen.map(getId)]))
  return chosen
}

export function pickUnseenOne(pool, key, getId = (x) => x[0]) {
  if (!pool.length) return null
  return pickUnseenMany(pool, key, 1, getId)[0]
}

export function loadRoster(fallback = ['لاعب 1', 'لاعب 2', 'لاعب 3']) {
  try {
    const saved = JSON.parse(localStorage.getItem(ROSTER_KEY))
    if (Array.isArray(saved) && saved.length > 0) {
      const cleaned = saved.map((s) => String(s).trim()).filter(Boolean)
      if (cleaned.length > 0) return cleaned
    }
  } catch {
    // ignore storage errors
  }
  return fallback
}

export function saveRoster(names) {
  try {
    const cleaned = names.map((s) => String(s).trim()).filter(Boolean)
    localStorage.setItem(ROSTER_KEY, JSON.stringify(cleaned))
  } catch {
    // ignore storage errors
  }
}
