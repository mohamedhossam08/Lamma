import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { sfx, cheer, toggleMute, isMuted } from './sound'
import { loadRoster, saveRoster } from './utils'
import { explainCards, explainCats } from './data/explainCards'

const SEEN_KEY = 'lamma_seen_explain'
const MAX_SKIPS = 2
const SKIP_COST = 15
const BASE = { medium: 60, hard: 100, expert: 150 }
const DIFF_LABEL = { medium: '🤔 متوسط', hard: '🔥 صعب', expert: '👑 خبير' }
const STYLES = [
  { id: 'normal', icon: '🗣️', name: 'شرح عادي', mult: 1 },
  { id: 'mime', icon: '🎭', name: 'تمثيل بس (من غير كلام)', mult: 1.5 },
  { id: 'sounds', icon: '🔊', name: 'أصوات بس (من غير كلمات)', mult: 1.5 },
  { id: 'one', icon: '☝️', name: 'كلمة واحدة بس', mult: 2 },
]

function load() {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY)) || []
  } catch {
    return []
  }
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function toCard([id, cat, text, diff, forbidden]) {
  return { id, cat, text, diff, forbidden }
}

function pickCards(cat, diff, count, exclude = []) {
  let pool = explainCards.filter(
    (c) => (cat === 'all' || c[1] === cat) && (diff === 'mix' || c[3] === diff) && !exclude.includes(c[0])
  )
  if (pool.length < count) pool = explainCards.filter((c) => !exclude.includes(c[0]))
  let seen = load()
  let fresh = pool.filter((c) => !seen.includes(c[0]))
  if (fresh.length < count) {
    const ids = pool.map((c) => c[0])
    seen = seen.filter((id) => !ids.includes(id))
    fresh = pool
  }
  const chosen = shuffle(fresh).slice(0, count)
  localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, ...chosen.map((c) => c[0])]))
  return chosen.map(toCard)
}

export default function Explain({ onBack, onEarn }) {
  const [stage, setStage] = useState('setup')
  const [names, setNames] = useState(() => {
    const loaded = loadRoster(['لاعب 1', 'لاعب 2', 'لاعب 3'])
    return loaded.length >= 3 ? loaded : [...loaded, 'لاعب 3'].slice(0, 3)
  })
  const [rounds, setRounds] = useState(1)
  const [maxTime, setMaxTime] = useState(60)
  const [cat, setCat] = useState('all')
  const [diff, setDiff] = useState('mix')
  const [useForbidden, setUseForbidden] = useState(false)
  const [twists, setTwists] = useState(true)
  const [finalRound, setFinalRound] = useState(true)
  const [muted, setMuted] = useState(isMuted())

  const [roundIdx, setRoundIdx] = useState(0)
  const [order, setOrder] = useState([])
  const [pos, setPos] = useState(0)
  const [roundCards, setRoundCards] = useState([])
  const [dealIdx, setDealIdx] = useState(0)
  const [dealShown, setDealShown] = useState(false)
  const [dealSkips, setDealSkips] = useState([])
  const [points, setPoints] = useState([])
  const [style, setStyle] = useState(STYLES[0])
  const [timeTotal, setTimeTotal] = useState(60)
  const [timeLeft, setTimeLeft] = useState(60)
  const [timeAdj, setTimeAdj] = useState(0)
  const [lastRes, setLastRes] = useState(null)

  const totalRounds = rounds + (finalRound ? 1 : 0)
  const isFinal = finalRound && roundIdx === rounds
  const explainer = order[pos]
  const card = roundCards[explainer]

  function startRound(r) {
    const n = names.length
    setRoundIdx(r)
    setRoundCards(pickCards(cat, diff, n))
    setOrder(shuffle([...Array(n).keys()]))
    setPos(0)
    setDealIdx(0)
    setDealShown(false)
    setDealSkips(Array(n).fill(MAX_SKIPS))
    setStage('deal')
    sfx.start()
  }

  function startGame() {
    saveRoster(names)
    setPoints(names.map(() => 0))
    setTimeAdj(0)
    startRound(0)
  }

  function enterReady() {
    const special = twists && Math.random() > 0.45
    setStyle(special ? STYLES[1 + Math.floor(Math.random() * 3)] : STYLES[0])
    setLastRes(null)
    setStage('ready')
  }

  function nextDeal() {
    setDealShown(false)
    if (dealIdx + 1 >= names.length) enterReady()
    else setDealIdx((i) => i + 1)
  }

  // تغيير الكارت وقت التوزيع (اللاعب شايف كارته الأول)
  function skipDeal() {
    if (dealSkips[dealIdx] <= 0) return
    const fresh = pickCards(cat, diff, 1, roundCards.map((c) => c.id))[0]
    setRoundCards((cs) => cs.map((c, i) => (i === dealIdx ? fresh : c)))
    setPoints((p) => p.map((v, k) => (k === dealIdx ? Math.max(0, v - SKIP_COST) : v)))
    setDealSkips((s) => s.map((v, k) => (k === dealIdx ? v - 1 : v)))
    sfx.tick()
  }

  function startExplain() {
    const t = Math.max(30, maxTime + timeAdj)
    setTimeTotal(t)
    setTimeLeft(t)
    sfx.start()
    setStage('explain')
  }

  useEffect(() => {
    if (stage !== 'explain') return
    if (timeLeft <= 0) {
      sfx.wrong()
      setStage('timeUp')
      return
    }
    if (timeLeft <= 10) sfx.tick()
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, timeLeft])

  function finishTurn(who, late) {
    if (who !== null) {
      onEarn?.(15)
      const factor = late ? 0.5 : 0.5 + 0.5 * (timeLeft / timeTotal)
      const mult = style.mult * (isFinal ? 2 : 1) * (useForbidden ? 1.2 : 1)
      const pts = Math.round(BASE[card.diff] * factor * mult)
      const ep = Math.round(pts * 0.6)
      const fast = !late && timeLeft > timeTotal * 0.5
      sfx.correct()
      if (fast) cheer('fast')
      setPoints((p) => p.map((v, k) => (k === who ? v + pts : k === explainer ? v + ep : v)))
      setLastRes({ who, pts, ep })
      if (twists && fast) setTimeAdj((a) => Math.max(-30, a - 5))
    } else {
      sfx.wrong()
      setLastRes(null)
      setTimeAdj((a) => Math.min(0, a + 5))
    }
    setStage('result')
  }

  function nextTurn() {
    if (pos + 1 < names.length) {
      setPos((p) => p + 1)
      enterReady()
    } else if (roundIdx + 1 < totalRounds) {
      startRound(roundIdx + 1)
    } else {
      sfx.win()
      cheer('win')
      setStage('final')
    }
  }

  const medals = ['👑', '🥈', '🥉']
  const ranking = names
    .map((p, i) => ({ p, i, pts: points[i] || 0 }))
    .sort((a, b) => b.pts - a.pts || a.i - b.i)
  const top = Math.max(1, ...ranking.map((r) => r.pts))
  const showCur = stage === 'ready' || stage === 'explain' || stage === 'timeUp' || stage === 'result'

  const leaderboard = (
    <div className="leaderboard">
      <div className="lb-title">🏆 لوحة الصدارة</div>
      {ranking.map((r, k) => (
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          key={r.i}
          className={'lb-row' + (k === 0 && r.pts > 0 ? ' first' : '') + (showCur && r.i === explainer ? ' cur' : '')}
        >
          <span className="lb-pos">{medals[k] || k + 1}</span>
          <div className="lb-main">
            <div className="lb-line">
              <span className="lb-name">{r.p}{showCur && r.i === explainer ? ' ⏳' : ''}</span>
              <motion.strong key={r.pts} initial={{ scale: 1.5, color: '#06d6a0' }} animate={{ scale: 1, color: '#ffd60a' }}>
                {r.pts}
              </motion.strong>
            </div>
            <div className="lb-bar">
              <motion.div className="lb-fill" animate={{ width: (r.pts / top) * 100 + '%' }} />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )

  const muteBtn = <button className="mute" onClick={() => setMuted(toggleMute())}>{muted ? '🔇' : '🔊'}</button>

  const forbiddenBox = (c) =>
    useForbidden && c.forbidden ? (
      <div className="forbid">
        🚫 ممنوع تقول: {c.forbidden.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
    ) : null

  // ---------- الإعداد ----------
  if (stage === 'setup') {
    return (
      <div className="screen">
        {muteBtn}
        <button className="back" onClick={onBack}>← رجوع</button>
        <h2>⏳ اشرحها في دقيقة</h2>
        <p style={{ opacity: 0.85 }}>كل واحد ياخد كارت سري يحفظه مرة واحدة، وبعدها يشرحه من ذاكرته. اللي يخمّن ياخد النقاط!</p>

        <h3>اللاعبين (3 على الأقل)</h3>
        <div className="names">
          {names.map((n, i) => (
            <div className="name-row" key={i}>
              <input value={n} onChange={(e) => setNames(names.map((x, k) => (k === i ? e.target.value : x)))} />
              {names.length > 3 && (
                <button className="x" onClick={() => setNames(names.filter((_, k) => k !== i))}>✕</button>
              )}
            </div>
          ))}
          {names.length < 8 && (
            <button className="chip" onClick={() => setNames([...names, 'لاعب ' + (names.length + 1)])}>+ إضافة لاعب</button>
          )}
        </div>

        <h3>عدد الجولات (كل لاعب يشرح كام مرة)</h3>
        <div className="chips">
          {[1, 2].map((n) => (
            <button key={n} className={'chip' + (rounds === n ? ' on' : '')} onClick={() => setRounds(n)}>{n}</button>
          ))}
        </div>

        <h3>وقت الشرح</h3>
        <div className="chips">
          {[45, 60, 90].map((n) => (
            <button key={n} className={'chip' + (maxTime === n ? ' on' : '')} onClick={() => setMaxTime(n)}>{n} ثانية</button>
          ))}
        </div>

        <h3>الصعوبة</h3>
        <div className="chips">
          {[['mix', '🎲 مزيج'], ['medium', '🤔 متوسط'], ['hard', '🔥 صعب'], ['expert', '👑 خبير']].map(([id, l]) => (
            <button key={id} className={'chip' + (diff === id ? ' on' : '')} onClick={() => setDiff(id)}>{l}</button>
          ))}
        </div>

        <h3>نوع الكروت</h3>
        <div className="chips">
          {explainCats.map((c) => (
            <button key={c.id} className={'chip' + (cat === c.id ? ' on' : '')} onClick={() => setCat(c.id)}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        <h3>إضافات</h3>
        <div className="chips">
          <button className={'chip' + (useForbidden ? ' on' : '')} onClick={() => setUseForbidden(!useForbidden)}>🚫 كلمات ممنوعة</button>
          <button className={'chip' + (twists ? ' on' : '')} onClick={() => setTwists(!twists)}>🎲 أساليب مفاجئة والوقت يقل</button>
          <button className={'chip' + (finalRound ? ' on' : '')} onClick={() => setFinalRound(!finalRound)}>🔥 جولة نهائية مضاعفة</button>
        </div>

        <button className="btn-play big" onClick={startGame}>ابدأ ⏳</button>
      </div>
    )
  }

  // ---------- النتيجة النهائية ----------
  if (stage === 'final') {
    return (
      <div className="screen">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
          <div style={{ fontSize: 80 }}>🏆</div>
          <h2>الفايز: {ranking[0].p} 👑</h2>
        </motion.div>
        {leaderboard}
        <button className="btn-play big" onClick={startGame}>العب تاني 🔁</button>
        <button className="back" onClick={() => setStage('setup')}>تغيير الإعدادات</button>
        <button className="back" onClick={onBack}>الرئيسية</button>
      </div>
    )
  }

  // ---------- توزيع الكروت السرية (الكلمة بتظهر مرة واحدة) ----------
  if (stage === 'deal') {
    const p = names[dealIdx]
    return (
      <div className="screen">
        {muteBtn}
        <motion.div className="judge-announce" key={dealIdx + '-' + dealShown + '-' + roundCards[dealIdx].id} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          {!dealShown ? (
            <>
              <div style={{ fontSize: 64 }}>🃏</div>
              <h2>{p}</h2>
              <p>
                سلّم الموبايل لـ <strong>{p}</strong>
                <br />
                وباقي اللاعبين يبعدوا عيونهم 👀
              </p>
              <p className="muted-small">توزيع الكروت: {dealIdx + 1} من {names.length}</p>
              <button className="btn-play big" onClick={() => setDealShown(true)}>أنا {p}، اعرض كارتي 👁️</button>
            </>
          ) : (
            <>
              <p>كارتك السري (هتشوفه مرة واحدة بس!):</p>
              <div className="card-secret">
                <small>{DIFF_LABEL[roundCards[dealIdx].diff]}</small>
                <strong>{roundCards[dealIdx].text}</strong>
                {forbiddenBox(roundCards[dealIdx])}
              </div>
              <p>احفظه كويس، لأنه هيتشال وهتشرحه من ذاكرتك 🧠</p>
              <button className="tool" onClick={skipDeal} disabled={dealSkips[dealIdx] <= 0}>
                🔄 غيّر الكارت ({dealSkips[dealIdx]}) -{SKIP_COST} نقطة
              </button>
              <button className="btn-play big" onClick={nextDeal}>حفظته وخبّيته، سلّم للي بعدي ✅</button>
            </>
          )}
        </motion.div>
      </div>
    )
  }

  // ---------- الاستعداد للشرح ----------
  if (stage === 'ready') {
    return (
      <div className="screen">
        {muteBtn}
        {leaderboard}
        <motion.div className="judge-announce" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }}>
          <div style={{ fontSize: 64 }}>⏳</div>
          <h2>{names[explainer]} هيشرح!</h2>
          <p>
            {isFinal ? '🔥 الجولة النهائية: النقاط مضاعفة!' : 'جولة ' + (roundIdx + 1)} • دور {pos + 1} من {names.length}
          </p>
          <div className="style-badge">{style.icon} {style.name}{style.mult > 1 ? ' (نقاط ×' + style.mult + ')' : ''}</div>
          <p className="muted-small">الوقت: {Math.max(30, maxTime + timeAdj)} ثانية</p>
          <p>
            <strong>{names[explainer]}</strong> افتكر كارتك اللي حفظته، والكلمة مش هتظهر تاني 🧠
          </p>
          <button className="btn-play big" onClick={startExplain}>أنا {names[explainer]}، ابدأ الشرح 🚀</button>
        </motion.div>
      </div>
    )
  }

  // ---------- مرحلة الشرح: التايمر في النص بس ----------
  if (stage === 'explain') {
    const pct = timeLeft / timeTotal
    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>⏳ {names[explainer]} بيشرح</span>
          <span className="style-badge small">{style.icon} {style.name}</span>
        </div>

        <div className="timer-center">
          <div
            className="ring big"
            style={{ background: `conic-gradient(${timeLeft <= 10 ? '#ff4d4d' : '#ffd60a'} ${pct * 360}deg, rgba(255,255,255,0.15) 0deg)` }}
          >
            <div className="ring-in">{timeLeft}</div>
          </div>
          <p className="muted-small">اشرح من ذاكرتك، والباقي يخمّنوا 🗣️</p>
        </div>

        <div className="guess-box">
          <p>🙋 مين خمّنها؟ دوس على اسمه:</p>
          <div className="judge-btns">
            {names.map((p, i) =>
              i === explainer ? null : (
                <button key={i} className="judge-btn" onClick={() => finishTurn(i, false)}>✅ {p}</button>
              )
            )}
          </div>
        </div>
      </div>
    )
  }

  // ---------- انتهى الوقت ----------
  if (stage === 'timeUp') {
    return (
      <div className="screen">
        {muteBtn}
        <div style={{ fontSize: 60 }}>⏰</div>
        <h2>خلص الوقت!</h2>
        <div className="card-secret">
          <small>الكلمة كانت:</small>
          <strong>{card.text}</strong>
        </div>
        <div className="guess-box">
          <p>حد خمّنها في آخر لحظة؟ (نص النقاط)</p>
          <div className="judge-btns">
            {names.map((p, i) =>
              i === explainer ? null : (
                <button key={i} className="judge-btn" onClick={() => finishTurn(i, true)}>✅ {p}</button>
              )
            )}
            <button className="judge-btn none" onClick={() => finishTurn(null, true)}>❌ محدش</button>
          </div>
        </div>
      </div>
    )
  }

  // ---------- نتيجة الدور ----------
  return (
    <div className="screen">
      {muteBtn}
      <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }}>
        <div style={{ fontSize: 60 }}>{lastRes ? '🎉' : '😅'}</div>
        <h2>الكلمة كانت: {card.text}</h2>
        {lastRes ? (
          <p>
            ✅ <strong>{names[lastRes.who]}</strong> خمّنها (+{lastRes.pts})
            <br />
            ⏳ {names[explainer]} ياخد (+{lastRes.ep})
          </p>
        ) : (
          <p>محدش خمّنها</p>
        )}
      </motion.div>
      {leaderboard}
      <button className="btn-play big" onClick={nextTurn}>
        {pos + 1 >= names.length && roundIdx + 1 >= totalRounds ? 'النتيجة النهائية 🏆' : 'الدور اللي بعده 👉'}
      </button>
    </div>
  )
}