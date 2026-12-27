// متجر الكوينز: ثيمات ألوان + باكجات أسئلة إضافية + ألقاب + هدية اليوم

export const SHOP_KEY = 'lamma_shop_state'
export const DAILY_KEY = 'lamma_daily_claim'

export const RARITY = {
  common: { label: 'عادي', color: '#94a3b8' },
  rare: { label: 'مميز', color: '#38bdf8' },
  epic: { label: 'نادر', color: '#c084fc' },
  legendary: { label: 'أسطوري', color: '#fbbf24' },
}

export const shopThemes = [
  {
    id: 'default',
    name: 'ليلة اللمّة',
    rarity: 'common',
    price: 0,
    bg: 'radial-gradient(circle at 20% 0%, #3d217a 0%, #1d103d 48%, #110924 100%)',
    surface: '#2a1855',
    accent: '#fbbf24',
    accentLip: '#b45309',
    accentText: '#1f1202',
    blob1: '#a855f7',
    blob2: '#ec4899',
    modalBg: '#231347',
  },
  {
    id: 'slate',
    name: 'فحمي أنيق',
    rarity: 'common',
    price: 120,
    bg: 'radial-gradient(circle at 80% 0%, #273248 0%, #141a26 52%, #0c1018 100%)',
    surface: '#1f2839',
    accent: '#38bdf8',
    accentLip: '#0369a1',
    accentText: '#071b2e',
    blob1: '#38bdf8',
    blob2: '#6366f1',
    modalBg: '#192130',
  },
  {
    id: 'sunset',
    name: 'جمر المساء',
    rarity: 'rare',
    price: 180,
    bg: 'radial-gradient(circle at 20% 0%, #6b1d35 0%, #2f0e1c 52%, #180810 100%)',
    surface: '#441628',
    accent: '#fb923c',
    accentLip: '#9a3412',
    accentText: '#230d03',
    blob1: '#f43f5e',
    blob2: '#fb923c',
    modalBg: '#361220',
  },
  {
    id: 'emerald',
    name: 'طاولة خضرا',
    rarity: 'rare',
    price: 200,
    bg: 'radial-gradient(circle at 50% 0%, #0e5a44 0%, #092c22 52%, #061813 100%)',
    surface: '#0f3f31',
    accent: '#fcd34d',
    accentLip: '#b45309',
    accentText: '#231602',
    blob1: '#10b981',
    blob2: '#14b8a6',
    modalBg: '#0c3328',
  },
  {
    id: 'royal',
    name: 'مخمل ملكي',
    rarity: 'epic',
    price: 320,
    bg: 'radial-gradient(circle at 50% 0%, #5c3a12 0%, #281909 50%, #140d05 100%)',
    surface: '#3b260e',
    accent: '#fbbf24',
    accentLip: '#92400e',
    accentText: '#1e1202',
    blob1: '#d97706',
    blob2: '#f59e0b',
    modalBg: '#2e1e0c',
  },
  {
    id: 'cobalt',
    name: 'أركيد أزرق',
    rarity: 'legendary',
    price: 420,
    bg: 'radial-gradient(circle at 15% 0%, #1c3a8a 0%, #101944 50%, #090e26 100%)',
    surface: '#192660',
    accent: '#f472b6',
    accentLip: '#9d174d',
    accentText: '#250516',
    blob1: '#3b82f6',
    blob2: '#ec4899',
    modalBg: '#141e4d',
  },
]

export const shopPacks = [
  {
    id: 'pack_most_likely',
    gameId: 2,
    game: 'مين فينا؟',
    image: '/images/game2.png',
    name: 'مين فينا؟ بلس',
    countLabel: '+16 سؤال',
    desc: 'أسئلة شلة ومواقف جريئة مخصوصة للقعدة الطويلة.',
    rarity: 'rare',
    price: 120,
  },
  {
    id: 'pack_wyr',
    gameId: 8,
    game: 'لو خيّروك',
    image: '/images/game8.png',
    name: 'لو خيّروك إكستريم',
    countLabel: '+14 موقف',
    desc: 'اختيارات أصعب ومضحكة تخلي النقاش يسخن.',
    rarity: 'rare',
    price: 120,
  },
  {
    id: 'pack_spy',
    gameId: 6,
    game: 'برا السالفة',
    image: '/images/game6.png',
    name: 'برا السالفة برو',
    countLabel: '+20 كلمة',
    desc: 'كلمات مصرية وعالمية جديدة تصعّب كشف الجاسوس.',
    rarity: 'epic',
    price: 150,
  },
  {
    id: 'pack_tod',
    gameId: 4,
    game: 'تحديات ومواقف',
    image: '/images/game4.png',
    name: 'تحديات السهرة',
    countLabel: '+16 كارت',
    desc: 'ميكس صراحة وتحديات تمثيل وضحك آخر الليل.',
    rarity: 'epic',
    price: 150,
  },
]

export const shopBadges = [
  { id: 'b_starter', name: 'عضو في اللمّة', rarity: 'common', color: '#94a3b8', price: 0 },
  { id: 'b_star', name: 'نجم القعدة', rarity: 'rare', color: '#38bdf8', price: 100 },
  { id: 'b_detective', name: 'المحقق السري', rarity: 'rare', color: '#22d3ee', price: 180 },
  { id: 'b_king', name: 'ملك السهرة', rarity: 'epic', color: '#c084fc', price: 250 },
  { id: 'b_legend', name: 'أسطورة الشلة', rarity: 'legendary', color: '#fbbf24', price: 380 },
  { id: 'b_boss', name: 'الريس الكبير', rarity: 'legendary', color: '#f97316', price: 500 },
]

export const DEFAULT_SHOP_STATE = {
  ownedThemes: ['default'],
  activeTheme: 'default',
  ownedPacks: [],
  ownedBadges: ['b_starter'],
  activeBadge: 'b_starter',
}

export function loadShopState() {
  try {
    const raw = JSON.parse(localStorage.getItem(SHOP_KEY))
    if (!raw || typeof raw !== 'object') return DEFAULT_SHOP_STATE
    return {
      ownedThemes: Array.isArray(raw.ownedThemes)
        ? Array.from(new Set(['default', ...raw.ownedThemes]))
        : ['default'],
      activeTheme: raw.activeTheme || 'default',
      ownedPacks: Array.isArray(raw.ownedPacks) ? raw.ownedPacks : [],
      ownedBadges: Array.isArray(raw.ownedBadges)
        ? Array.from(new Set(['b_starter', ...raw.ownedBadges]))
        : ['b_starter'],
      activeBadge: raw.activeBadge || 'b_starter',
    }
  } catch {
    return DEFAULT_SHOP_STATE
  }
}

export function saveShopState(state) {
  try {
    localStorage.setItem(SHOP_KEY, JSON.stringify(state))
  } catch {
    // ignore storage errors
  }
}

export function hasPack(packId) {
  return loadShopState().ownedPacks.includes(packId)
}

export function getThemeObj(id) {
  return shopThemes.find((t) => t.id === id) || shopThemes[0]
}

export function getBadgeObj(id) {
  return shopBadges.find((b) => b.id === id) || shopBadges[0]
}

export function getBundleInfo(ownedPacks) {
  const remaining = shopPacks.filter((p) => !ownedPacks.includes(p.id))
  const fullPrice = remaining.reduce((sum, p) => sum + p.price, 0)
  const bundlePrice = Math.round((fullPrice * 0.75) / 10) * 10
  return {
    remaining,
    fullPrice,
    bundlePrice,
    savings: Math.max(0, fullPrice - bundlePrice),
  }
}

function todayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

export function canClaimDaily() {
  try {
    return localStorage.getItem(DAILY_KEY) !== todayKey()
  } catch {
    return false
  }
}

export function markDailyClaimed() {
  try {
    localStorage.setItem(DAILY_KEY, todayKey())
  } catch {
    // ignore
  }
}

export function rollDailyCoins() {
  const rewards = [35, 45, 50, 60, 75, 100]
  return rewards[Math.floor(Math.random() * rewards.length)]
}
