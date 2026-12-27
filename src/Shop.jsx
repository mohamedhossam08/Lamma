import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { sfx, cheer } from './sound'
import {
  shopThemes,
  shopPacks,
  shopBadges,
  RARITY,
  getBundleInfo,
  canClaimDaily,
  markDailyClaimed,
  rollDailyCoins,
} from './data/shop'
import {
  CoinIcon,
  CheckIcon,
  GiftIcon,
  PaletteIcon,
  LayersIcon,
  CrownIcon,
  CloseIcon,
  SparkleIcon,
} from './Icons'

function ThemeMiniPreview({ theme }) {
  return (
    <div className="mini-phone" style={{ background: theme.bg }}>
      <div className="mini-top">
        <span className="mini-pill" style={{ background: theme.accent }} />
        <span className="mini-dot" style={{ background: theme.surface }} />
      </div>
      <div className="mini-cards">
        <div className="mini-card" style={{ background: theme.surface, borderTop: `3px solid ${theme.blob1}` }} />
        <div className="mini-card" style={{ background: theme.surface, borderTop: `3px solid ${theme.blob2}` }} />
      </div>
      <div
        className="mini-cta"
        style={{ background: theme.accent, boxShadow: `0 2px 0 ${theme.accentLip}` }}
      />
    </div>
  )
}

export default function Shop({ coins, shopState, onEarn, onSpend, onUpdateShop }) {
  const [tab, setTab] = useState('packs') // packs | themes | badges
  const [pending, setPending] = useState(null) // { kind, item }
  const [dailyAvailable, setDailyAvailable] = useState(() => canClaimDaily())
  const [dailyWon, setDailyWon] = useState(null)
  const [toast, setToast] = useState('')

  const bundle = getBundleInfo(shopState.ownedPacks)
  const totalOwned =
    shopState.ownedThemes.length + shopState.ownedPacks.length + shopState.ownedBadges.length
  const totalItems = shopThemes.length + shopPacks.length + shopBadges.length

  function notify(msg) {
    setToast(msg)
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2400)
  }

  function handleDaily() {
    if (!dailyAvailable) return
    const amount = rollDailyCoins()
    markDailyClaimed()
    setDailyAvailable(false)
    setDailyWon(amount)
    onEarn(amount)
    sfx.win()
    cheer('fast')
    setTimeout(() => setDailyWon(null), 3200)
  }

  function openConfirm(kind, item) {
    if (kind === 'theme' && shopState.ownedThemes.includes(item.id)) {
      onUpdateShop({ ...shopState, activeTheme: item.id })
      sfx.tick()
      notify(`تم تفعيل ثيم ${item.name}`)
      return
    }
    if (kind === 'badge' && shopState.ownedBadges.includes(item.id)) {
      onUpdateShop({ ...shopState, activeBadge: item.id })
      sfx.tick()
      notify(`تم تفعيل لقب ${item.name}`)
      return
    }
    if (kind === 'pack' && shopState.ownedPacks.includes(item.id)) return
    setPending({ kind, item })
  }

  function confirmBuy() {
    if (!pending) return
    const { kind, item } = pending
    const price = kind === 'bundle' ? bundle.bundlePrice : item.price
    if (coins < price) {
      sfx.wrong()
      notify(`ناقصك ${price - coins} كوين — العب جولة عشان تجمع أكتر`)
      setPending(null)
      return
    }

    onSpend(price)
    if (kind === 'theme') {
      onUpdateShop({
        ...shopState,
        ownedThemes: [...shopState.ownedThemes, item.id],
        activeTheme: item.id,
      })
      notify(`تم فتح وتفعيل ثيم ${item.name}`)
    } else if (kind === 'pack') {
      onUpdateShop({
        ...shopState,
        ownedPacks: [...shopState.ownedPacks, item.id],
      })
      notify(`اتفتحت أسئلة "${item.name}" في ${item.game}`)
    } else if (kind === 'bundle') {
      const nextPacks = Array.from(
        new Set([...shopState.ownedPacks, ...bundle.remaining.map((p) => p.id)])
      )
      onUpdateShop({ ...shopState, ownedPacks: nextPacks })
      notify('مبروك! اتفتحت كل باكجات الأسئلة')
    } else if (kind === 'badge') {
      onUpdateShop({
        ...shopState,
        ownedBadges: [...shopState.ownedBadges, item.id],
        activeBadge: item.id,
      })
      notify(`تم تفعيل لقب ${item.name}`)
    }

    sfx.win()
    cheer('fast')
    setPending(null)
  }

  const tabs = [
    { id: 'packs', label: 'الباكجات', icon: LayersIcon },
    { id: 'themes', label: 'الثيمات', icon: PaletteIcon },
    { id: 'badges', label: 'الألقاب', icon: CrownIcon },
  ]

  return (
    <div className="shop-v2">
      <div className="shop-hero-head">
        <div>
          <h2 className="section-heading">المتجر</h2>
          <p className="section-sub">افتح محتوى جديد وغيّر شكل اللمّة بالكوينز</p>
        </div>
        <div className="owned-meter">
          <strong>{totalOwned}/{totalItems}</strong>
          <small>مملوك</small>
        </div>
      </div>

      {/* هدية اليوم */}
      <button
        className={'daily-strip' + (dailyAvailable ? ' ready' : ' claimed')}
        onClick={handleDaily}
        disabled={!dailyAvailable}
      >
        <div className="daily-icon-box">
          <GiftIcon size={24} />
        </div>
        <div className="daily-copy">
          <strong>{dailyAvailable ? 'هدية اليوم المجانية' : 'استلمت هدية النهارده'}</strong>
          <small>
            {dailyWon
              ? `كسبت ${dailyWon} كوين دلوقتي!`
              : dailyAvailable
                ? 'اضغط واستلم من 35 لـ 100 كوين'
                : 'ارجع بكرة عشان تستلم هدية جديدة'}
          </small>
        </div>
        <span className="daily-cta">
          {dailyAvailable ? 'استلم' : <CheckIcon size={18} />}
        </span>
      </button>

      {/* العرض المميز: باكج اللمّة الكامل */}
      {bundle.remaining.length > 1 && (
        <div className="bundle-card">
          <div className="bundle-art">
            {bundle.remaining.slice(0, 3).map((p, idx) => (
              <img
                key={p.id}
                src={p.image}
                alt=""
                className="bundle-img"
                style={{
                  transform: `translateX(${(idx - 1) * 14}px) rotate(${(idx - 1) * 7}deg)`,
                  zIndex: idx === 1 ? 3 : 2 - idx,
                }}
              />
            ))}
          </div>
          <div className="bundle-body">
            <div className="bundle-kicker">
              <SparkleIcon size={14} /> عرض موفّر خصم 25%
            </div>
            <h3>كل الباكجات المتبقية</h3>
            <p>
              افتح {bundle.remaining.length} باكجات أسئلة مرة واحدة ووفّر {bundle.savings} كوين.
            </p>
            <button
              className="tactile-btn primary"
              onClick={() =>
                setPending({
                  kind: 'bundle',
                  item: {
                    name: `حزمة ${bundle.remaining.length} باكجات`,
                    price: bundle.bundlePrice,
                    desc: bundle.remaining.map((p) => p.name).join(' • '),
                  },
                })
              }
            >
              <CoinIcon size={18} />
              <span>{bundle.bundlePrice}</span>
              <del>{bundle.fullPrice}</del>
            </button>
          </div>
        </div>
      )}

      {/* التبويبات */}
      <div className="seg-tabs" role="tablist">
        {tabs.map((t) => {
          const Icon = t.icon
          const active = tab === t.id
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              className={'seg-tab' + (active ? ' active' : '')}
              onClick={() => {
                setTab(t.id)
                sfx.tick()
              }}
            >
              {active && (
                <motion.span
                  layoutId="shop-tab-pill"
                  className="seg-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <span className="seg-label">
                <Icon size={17} />
                {t.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* محتوى التبويب */}
      <AnimatePresence mode="wait">
        {tab === 'packs' && (
          <motion.div
            key="packs"
            className="pack-grid"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {shopPacks.map((p) => {
              const owned = shopState.ownedPacks.includes(p.id)
              const r = RARITY[p.rarity]
              return (
                <article
                  key={p.id}
                  className={'pack-card' + (owned ? ' owned' : '')}
                  style={{ '--rarity': r.color }}
                >
                  <div className="pack-cover">
                    <img src={p.image} alt={p.name} />
                    <div className="pack-scrim" />
                    <span className="rarity-tag" style={{ color: r.color, borderColor: r.color }}>
                      {r.label}
                    </span>
                    <span className="pack-count">{p.countLabel}</span>
                  </div>
                  <div className="pack-body">
                    <div className="pack-game-label">{p.game}</div>
                    <h4>{p.name}</h4>
                    <p>{p.desc}</p>
                    <button
                      className={'tactile-btn ' + (owned ? 'done' : 'primary')}
                      disabled={owned}
                      onClick={() => openConfirm('pack', p)}
                    >
                      {owned ? (
                        <>
                          <CheckIcon size={17} /> مفعّل
                        </>
                      ) : (
                        <>
                          <CoinIcon size={17} /> {p.price}
                        </>
                      )}
                    </button>
                  </div>
                </article>
              )
            })}
          </motion.div>
        )}

        {tab === 'themes' && (
          <motion.div
            key="themes"
            className="theme-grid"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {shopThemes.map((t) => {
              const owned = shopState.ownedThemes.includes(t.id)
              const active = shopState.activeTheme === t.id
              const r = RARITY[t.rarity]
              return (
                <article
                  key={t.id}
                  className={'theme-card' + (active ? ' active' : '')}
                  style={{ '--rarity': r.color }}
                >
                  <ThemeMiniPreview theme={t} />
                  <div className="theme-meta">
                    <span className="rarity-dot" style={{ background: r.color }} />
                    <strong>{t.name}</strong>
                  </div>
                  <button
                    className={'tactile-btn ' + (active ? 'done' : owned ? 'ghost' : 'primary')}
                    onClick={() => openConfirm('theme', t)}
                  >
                    {active ? (
                      <>
                        <CheckIcon size={17} /> شغّال
                      </>
                    ) : owned ? (
                      'تفعيل'
                    ) : (
                      <>
                        <CoinIcon size={17} /> {t.price}
                      </>
                    )}
                  </button>
                </article>
              )
            })}
          </motion.div>
        )}

        {tab === 'badges' && (
          <motion.div
            key="badges"
            className="theme-grid"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {shopBadges.map((b) => {
              const owned = shopState.ownedBadges.includes(b.id)
              const active = shopState.activeBadge === b.id
              const r = RARITY[b.rarity]
              return (
                <article
                  key={b.id}
                  className={'badge-card' + (active ? ' active' : '')}
                  style={{ '--rarity': b.color }}
                >
                  <div className="crest-ring" style={{ borderColor: b.color }}>
                    <CrownIcon size={24} />
                  </div>
                  <span className="rarity-tag inline" style={{ color: r.color, borderColor: r.color }}>
                    {r.label}
                  </span>
                  <strong>{b.name}</strong>
                  <button
                    className={'tactile-btn ' + (active ? 'done' : owned ? 'ghost' : 'primary')}
                    onClick={() => openConfirm('badge', b)}
                  >
                    {active ? (
                      <>
                        <CheckIcon size={17} /> مفعّل
                      </>
                    ) : owned ? (
                      'ارتداء'
                    ) : (
                      <>
                        <CoinIcon size={17} /> {b.price}
                      </>
                    )}
                  </button>
                </article>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* شريط تأكيد الشراء من أسفل الشاشة (زي تطبيقات الموبايل) */}
      <AnimatePresence>
        {pending && (
          <motion.div
            className="sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPending(null)}
          >
            <motion.div
              className="bottom-sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sheet-handle" />
              <div className="sheet-head">
                <h3>تأكيد الشراء</h3>
                <button className="sheet-close" onClick={() => setPending(null)}>
                  <CloseIcon size={18} />
                </button>
              </div>
              <div className="sheet-item-box">
                <strong>{pending.item.name}</strong>
                {pending.item.desc && <small>{pending.item.desc}</small>}
              </div>
              <div className="sheet-math">
                <div>
                  <span>السعر</span>
                  <strong>
                    <CoinIcon size={16} /> {pending.kind === 'bundle' ? bundle.bundlePrice : pending.item.price}
                  </strong>
                </div>
                <div>
                  <span>رصيدك بعد الشراء</span>
                  <strong
                    className={
                      coins - (pending.kind === 'bundle' ? bundle.bundlePrice : pending.item.price) < 0
                        ? 'neg'
                        : 'pos'
                    }
                  >
                    {coins - (pending.kind === 'bundle' ? bundle.bundlePrice : pending.item.price)}
                  </strong>
                </div>
              </div>
              <div className="sheet-actions">
                <button className="tactile-btn primary lg" onClick={confirmBuy}>
                  تأكيد وفتح
                </button>
                <button className="tactile-btn ghost lg" onClick={() => setPending(null)}>
                  إلغاء
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* إشعار سفلي خفيف */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className="shop-toast"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
