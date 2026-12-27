import { useState, useEffect, lazy, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Welcome from './Welcome'
import { startMusic, toggleMute, isMuted, sfx } from './sound'

const Trivia = lazy(() => import('./Trivia'))
const Bomb = lazy(() => import('./Bomb'))
const Draw = lazy(() => import('./Draw'))
const Song = lazy(() => import('./Song'))
const Explain = lazy(() => import('./Explain'))
const Clue = lazy(() => import('./Clue'))
const Treasure = lazy(() => import('./Treasure'))
const MostLikely = lazy(() => import('./MostLikely'))
const TruthOrDare = lazy(() => import('./TruthOrDare'))
const Spy = lazy(() => import('./Spy'))
const LieOrTruth = lazy(() => import('./LieOrTruth'))
const WouldYouRather = lazy(() => import('./WouldYouRather'))
const Shop = lazy(() => import('./Shop'))

function GameLoader() {
  return (
    <div className="game-loader" role="status" aria-live="polite">
      <div className="loader-ring" />
      <span>جاري التحميل...</span>
    </div>
  )
}
import { loadRoster, saveRoster } from './utils'
import {
  loadShopState,
  saveShopState,
  getThemeObj,
  getBadgeObj,
  canClaimDaily,
} from './data/shop'
import {
  HomeIcon,
  ShopIcon,
  UsersIcon,
  DiceIcon,
  SoundOnIcon,
  SoundOffIcon,
  CoinIcon,
  GiftIcon,
  CloseIcon,
  PlusIcon,
  CrownIcon,
  SparkleIcon,
} from './Icons'
import './App.css'

const GAME_CATS = [
  { id: 'all', label: 'الكل' },
  { id: 'party', label: 'كلام ومواقف' },
  { id: 'action', label: 'حماس وسرعة' },
  { id: 'brain', label: 'ذكاء وتخمين' },
]

const games = [
  { id: 1, cat: 'brain', name: 'تحدي المعلومات', desc: 'أسئلة في كل المجالات', accent: '#f43f5e' },
  { id: 2, cat: 'party', packId: 'pack_most_likely', name: 'مين فينا؟', desc: 'أسئلة جريئة على الشلة', accent: '#8b5cf6' },
  { id: 3, cat: 'action', name: 'القنبلة', desc: 'جاوب بسرعة قبل ما تنفجر', accent: '#f97316' },
  { id: 4, cat: 'party', packId: 'pack_tod', name: 'تحديات ومواقف', desc: 'نفّذ أو اعترف', accent: '#10b981' },
  { id: 5, cat: 'action', name: 'ارسم وخمّن', desc: 'ارسم والشلة تخمّن', accent: '#3b82f6' },
  { id: 6, cat: 'brain', packId: 'pack_spy', name: 'برا السالفة', desc: 'مين الجاسوس فينا؟', accent: '#ef4444' },
  { id: 7, cat: 'brain', name: 'اكذب أو صدّق', desc: 'خمّن مين بيكذب', accent: '#14b8a6' },
  { id: 8, cat: 'party', packId: 'pack_wyr', name: 'لو خيّروك', desc: 'اختار الأصعب', accent: '#f59e0b' },
  { id: 9, cat: 'action', name: 'خمّن المغني', desc: 'مين غنّى الأغنية دي؟', accent: '#ec4899' },
  { id: 10, cat: 'action', name: 'اشرحها في دقيقة', desc: 'اشرح الكارت والشلة تخمّن', accent: '#0ea5e9' },
  { id: 11, cat: 'brain', name: 'خليك لماح', desc: 'تلميحات وخمّن الشخصية', accent: '#a855f7' },
  { id: 12, cat: 'brain', name: 'صيد الكنز', desc: 'حلّوا الألغاز ووصّلوا للكنز', accent: '#d97706' },
]

const SCREENS = {
  1: 'trivia',
  2: 'mostLikely',
  3: 'bomb',
  4: 'truthOrDare',
  5: 'draw',
  6: 'spy',
  7: 'lieOrTruth',
  8: 'wouldYouRather',
  9: 'song',
  10: 'explain',
  11: 'clue',
  12: 'treasure',
}
const EXT = ['png', 'jpg', 'webp']

function GameCover({ id }) {
  const [i, setI] = useState(0)
  if (i >= EXT.length) return <div className="gcard-fallback" />
  return (
    <img
      className="gcard-img"
      src={`/images/game${id}.${EXT[i]}`}
      alt=""
      loading="lazy"
      onError={() => setI(i + 1)}
    />
  )
}

function App() {
  const [screen, setScreen] = useState('welcome')
  const [filter, setFilter] = useState('all')
  const [coins, setCoins] = useState(() => Number(localStorage.getItem('lamma_coins') ?? 250))
  const [muted, setMuted] = useState(isMuted())
  const [showRoster, setShowRoster] = useState(false)
  const [roster, setRoster] = useState(() => loadRoster(['أحمد', 'سارة', 'يوسف']))
  const [pickedGame, setPickedGame] = useState(null)
  const [shopState, setShopState] = useState(() => loadShopState())
  const [installPrompt, setInstallPrompt] = useState(null)
  const [hideInstall, setHideInstall] = useState(
    () => localStorage.getItem('lamma_hide_install') === '1'
  )
  const [isInstalled, setIsInstalled] = useState(
    () =>
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
  )

  const activeTheme = getThemeObj(shopState.activeTheme)
  const activeBadge = getBadgeObj(shopState.activeBadge)
  const dailyReady = canClaimDaily()

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    const onInstalled = () => {
      setIsInstalled(true)
      setInstallPrompt(null)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta && activeTheme.modalBg) meta.setAttribute('content', activeTheme.modalBg)
  }, [activeTheme.modalBg])

  async function handleInstall() {
    if (!installPrompt) return
    installPrompt.prompt()
    const choice = await installPrompt.userChoice
    if (choice.outcome === 'accepted') {
      setIsInstalled(true)
    }
    setInstallPrompt(null)
  }

  function dismissInstall() {
    setHideInstall(true)
    localStorage.setItem('lamma_hide_install', '1')
  }

  const earn = (n) =>
    setCoins((c) => {
      const v = c + n
      localStorage.setItem('lamma_coins', v)
      return v
    })

  const spend = (n) =>
    setCoins((c) => {
      const v = Math.max(0, c - n)
      localStorage.setItem('lamma_coins', v)
      return v
    })

  function updateShop(next) {
    setShopState(next)
    saveShopState(next)
  }

  function handleMute() {
    const next = toggleMute()
    setMuted(next)
    if (!next && screen !== 'welcome') startMusic()
  }

  function enter() {
    startMusic()
    setScreen('home')
  }

  function openGame(g) {
    sfx.tick()
    if (SCREENS[g.id]) setScreen(SCREENS[g.id])
  }

  function openRandomGame() {
    sfx.tick()
    const g = games[Math.floor(Math.random() * games.length)]
    setPickedGame(g)
  }

  function openRosterSheet() {
    setRoster(loadRoster(['أحمد', 'سارة', 'يوسف']))
    setShowRoster(true)
  }

  function saveGroup() {
    const cleaned = roster.map((s) => s.trim()).filter(Boolean)
    const finalNames = cleaned.length > 0 ? cleaned : ['لاعب 1', 'لاعب 2', 'لاعب 3']
    setRoster(finalNames)
    saveRoster(finalNames)
    sfx.correct()
    setShowRoster(false)
  }

  const home = () => {
    setMuted(isMuted())
    setRoster(loadRoster(['أحمد', 'سارة', 'يوسف']))
    setScreen('home')
  }

  const themeStyle = {
    '--bg': activeTheme.bg,
    '--surface': activeTheme.surface,
    '--accent': activeTheme.accent,
    '--accent-lip': activeTheme.accentLip,
    '--accent-text': activeTheme.accentText,
    '--blob1': activeTheme.blob1,
    '--blob2': activeTheme.blob2,
    '--modal-bg': activeTheme.modalBg,
  }

  const filteredGames =
    filter === 'all' ? games : games.filter((g) => g.cat === filter)

  const inShell = screen === 'home' || screen === 'shop'

  const topbar = (
    <header className="app-bar">
      <div className="app-bar-inner">
        <button className="brand-mini" onClick={home}>
          <span className="brand-mark">اللمّة</span>
          <span className="brand-badge" style={{ borderColor: activeBadge.color }}>
            <CrownIcon size={12} /> {activeBadge.name}
          </span>
        </button>

        <div className="app-bar-actions">
          <button
            className="coin-pill"
            aria-label="متجر الكوينز"
            onClick={() => setScreen('shop')}
          >
            <CoinIcon size={19} />
            <strong>{coins}</strong>
          </button>
          <button
            className="ctrl-btn"
            aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
            onClick={handleMute}
          >
            {muted ? <SoundOffIcon size={19} /> : <SoundOnIcon size={19} />}
          </button>
        </div>
      </div>
    </header>
  )

  const gameTopbar = (
    <div className="topbar">
      <button className="coin-pill" onClick={() => setScreen('shop')}>
        <CoinIcon size={18} />
        <strong>{coins}</strong>
      </button>
    </div>
  )

  const wrap = (child) => (
    <div className="game-stage">
      {gameTopbar}
      <Suspense fallback={<GameLoader />}>{child}</Suspense>
    </div>
  )

  let content

  if (screen === 'welcome') {
    content = (
      <Welcome
        onPlay={enter}
        onShop={() => {
          startMusic()
          setScreen('shop')
        }}
        coins={coins}
        rosterCount={roster.length}
        activeBadge={activeBadge}
      />
    )
  } else if (screen === 'shop') {
    content = (
      <div className="shell-main">
        {topbar}
        <main className="shell-content">
          <Suspense fallback={<GameLoader />}>
            <Shop
              coins={coins}
              shopState={shopState}
              onEarn={earn}
              onSpend={spend}
              onUpdateShop={updateShop}
            />
          </Suspense>
        </main>
      </div>
    )
  } else if (screen === 'bomb') content = wrap(<Bomb onBack={home} onEarn={earn} />)
  else if (screen === 'draw') content = wrap(<Draw onBack={home} onEarn={earn} />)
  else if (screen === 'song') content = wrap(<Song onBack={home} onEarn={earn} />)
  else if (screen === 'explain') content = wrap(<Explain onBack={home} onEarn={earn} />)
  else if (screen === 'clue') content = wrap(<Clue onBack={home} onEarn={earn} />)
  else if (screen === 'treasure') content = wrap(<Treasure onBack={home} onEarn={earn} />)
  else if (screen === 'trivia') content = wrap(<Trivia onBack={home} onEarn={earn} />)
  else if (screen === 'mostLikely') content = wrap(<MostLikely onBack={home} onEarn={earn} />)
  else if (screen === 'truthOrDare') content = wrap(<TruthOrDare onBack={home} onEarn={earn} />)
  else if (screen === 'spy') content = wrap(<Spy onBack={home} onEarn={earn} />)
  else if (screen === 'lieOrTruth') content = wrap(<LieOrTruth onBack={home} onEarn={earn} />)
  else if (screen === 'wouldYouRather') content = wrap(<WouldYouRather onBack={home} onEarn={earn} />)
  else {
    content = (
      <div className="shell-main">
        {topbar}
        <main className="shell-content">
          {dailyReady && (
            <motion.button
              className="home-daily-banner"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setScreen('shop')}
            >
              <span className="hdb-icon">
                <GiftIcon size={20} />
              </span>
              <span className="hdb-text">
                <strong>هدية اليوم جاهزة في المتجر</strong>
                <small>افتحها وخد من 35 لـ 100 كوين</small>
              </span>
              <span className="hdb-cta">استلم</span>
            </motion.button>
          )}

          {installPrompt && !isInstalled && !hideInstall && (
            <div className="install-banner">
              <img src="/icon-192.png" alt="اللمّة" className="install-icon" />
              <div className="install-copy">
                <strong>ثبّت اللمّة على موبايلك</strong>
                <small>تفتح في ثانية وتشتغل من غير نت</small>
              </div>
              <button className="install-cta" onClick={handleInstall}>تثبيت</button>
              <button className="install-x" aria-label="إخفاء" onClick={dismissInstall}>
                <CloseIcon size={15} />
              </button>
            </div>
          )}

          <div className="home-heading-row">
            <div>
              <h1 className="home-title">اختار لعبتك</h1>
              <p className="home-sub">{games.length} لعبة جاهزة للشلة على موبايل واحد</p>
            </div>
            <button className="dice-chip" onClick={openRandomGame}>
              <DiceIcon size={18} />
              <span>عشوائي</span>
            </button>
          </div>

          <div className="filter-row" role="tablist" aria-label="تصنيف الألعاب">
            {GAME_CATS.map((c) => {
              const active = filter === c.id
              return (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={active}
                  className={'filter-pill' + (active ? ' active' : '')}
                  onClick={() => {
                    setFilter(c.id)
                    sfx.tick()
                  }}
                >
                  {c.label}
                </button>
              )
            })}
          </div>

          <motion.div layout className="games-grid-v2">
            {filteredGames.map((g, i) => {
              const hasVip = g.packId && shopState.ownedPacks.includes(g.packId)
              return (
                <motion.button
                  layout
                  key={g.id}
                  className="gcard"
                  style={{ '--card-accent': g.accent }}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.03 * i, duration: 0.25 }}
                  whileTap={{ y: 3, scale: 0.98 }}
                  onClick={() => openGame(g)}
                >
                  <div className="gcard-media">
                    <GameCover id={g.id} />
                    <div className="gcard-scrim" />
                    {hasVip && (
                      <span className="gcard-vip">
                        <SparkleIcon size={11} /> بلس
                      </span>
                    )}
                    <div className="gcard-caption">
                      <strong>{g.name}</strong>
                      <small>{g.desc}</small>
                    </div>
                  </div>
                </motion.button>
              )
            })}
          </motion.div>
        </main>
      </div>
    )
  }

  return (
    <div className="app" style={themeStyle}>
      <div className="table-texture" aria-hidden="true" />
      <div className="ambient-glow g1" aria-hidden="true" />
      <div className="ambient-glow g2" aria-hidden="true" />

      {content}

      {/* شريط تنقل سفلي ثابت زي تطبيقات الموبايل */}
      {inShell && (
        <nav className="bottom-nav" aria-label="التنقل الرئيسي">
          <div className="bottom-nav-inner">
            <button
              className={'bnav-item' + (screen === 'home' ? ' active' : '')}
              onClick={home}
            >
              {screen === 'home' && <motion.span layoutId="bnav-ind" className="bnav-ind" />}
              <HomeIcon size={21} />
              <span>الألعاب</span>
            </button>

            <button className="bnav-item" onClick={openRandomGame}>
              <DiceIcon size={21} />
              <span>عشوائي</span>
            </button>

            <button
              className={'bnav-item' + (screen === 'shop' ? ' active' : '')}
              onClick={() => setScreen('shop')}
            >
              {screen === 'shop' && <motion.span layoutId="bnav-ind" className="bnav-ind" />}
              <span className="bnav-icon-wrap">
                <ShopIcon size={21} />
                {dailyReady && <span className="bnav-dot" />}
              </span>
              <span>المتجر</span>
            </button>

            <button className="bnav-item" onClick={openRosterSheet}>
              <UsersIcon size={21} />
              <span>الشلة ({roster.length})</span>
            </button>
          </div>
        </nav>
      )}

      {/* Bottom Sheet: أسماء الشلة */}
      <AnimatePresence>
        {showRoster && (
          <motion.div
            className="sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowRoster(false)}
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
                <div>
                  <h3>أسماء الشلة</h3>
                  <small className="sheet-sub">بتتزامن تلقائياً مع كل الـ 12 لعبة</small>
                </div>
                <button className="sheet-close" onClick={() => setShowRoster(false)}>
                  <CloseIcon size={18} />
                </button>
              </div>
              <div className="roster-list">
                {roster.map((n, i) => (
                  <div className="roster-row" key={i}>
                    <span className="roster-num">{i + 1}</span>
                    <input
                      value={n}
                      placeholder={`اسم اللاعب ${i + 1}`}
                      onChange={(e) =>
                        setRoster(roster.map((x, k) => (k === i ? e.target.value : x)))
                      }
                    />
                    {roster.length > 2 && (
                      <button
                        className="roster-del"
                        aria-label="حذف اللاعب"
                        onClick={() => setRoster(roster.filter((_, k) => k !== i))}
                      >
                        <CloseIcon size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {roster.length < 10 && (
                <button
                  className="add-player-btn"
                  onClick={() => setRoster([...roster, `لاعب ${roster.length + 1}`])}
                >
                  <PlusIcon size={17} /> إضافة لاعب جديد
                </button>
              )}
              <div className="sheet-actions">
                <button className="tactile-btn primary lg" onClick={saveGroup}>
                  حفظ الأسماء
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Bottom Sheet: اللعبة العشوائية */}
        {pickedGame && (
          <motion.div
            className="sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPickedGame(null)}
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
                <h3>الاختيار العشوائي</h3>
                <button className="sheet-close" onClick={() => setPickedGame(null)}>
                  <CloseIcon size={18} />
                </button>
              </div>
              <div className="picked-preview">
                <img src={`/images/game${pickedGame.id}.png`} alt={pickedGame.name} />
                <div>
                  <strong>{pickedGame.name}</strong>
                  <small>{pickedGame.desc}</small>
                </div>
              </div>
              <div className="sheet-actions">
                <button
                  className="tactile-btn primary lg"
                  onClick={() => {
                    const g = pickedGame
                    setPickedGame(null)
                    openGame(g)
                  }}
                >
                  العب دلوقتي
                </button>
                <button className="tactile-btn ghost lg" onClick={openRandomGame}>
                  <DiceIcon size={18} /> اختار تاني
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
