import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { bombTick, explode, sfx, toggleMute, isMuted } from './sound'
import { loadRoster, saveRoster } from './utils'
import { punishments as p1, punishLevels } from './data/punishments'
import { punishments2 } from './data/punishments2'
import { bombPrompts as bp1, bombCats } from './data/bombPrompts'
import { bombPrompts2 } from './data/bombPrompts2'
import { bombPrompts3 } from './data/bombPrompts3'

const punishments = [...p1, ...punishments2]
const bombPrompts = [...bp1, ...bombPrompts2, ...bombPrompts3]

const PUNISH_SEEN = 'lamma_seen_punish'
const PROMPT_SEEN = 'lamma_seen_bomb_prompts'
const FAST_TIME = 3000
const FREEZE_MS = 4000
const LETTERS = ['ا', 'ب', 'ت', 'ج', 'ح', 'د', 'ر', 'س', 'ش', 'ص', 'ع', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي']

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || []
  } catch {
    return []
  }
}

function pickUnseen(pool, key) {
  let seen = load(key)
  let fresh = pool.filter((p) => !seen.includes(p[0]))
  if (fresh.length === 0) {
    const ids = pool.map((p) => p[0])
    seen = seen.filter((id) => !ids.includes(id))
    fresh = pool
  }
  const p = fresh[Math.floor(Math.random() * fresh.length)]
  localStorage.setItem(key, JSON.stringify([...seen, p[0]]))
  return p
}

function pickPunishment(level) {
  const pool = punishments.filter((p) => level === 'all' || p[1] === level)
  return pickUnseen(pool, PUNISH_SEEN)[2]
}

function pickPrompt(cat) {
  const pool = bombPrompts.filter((p) => cat === 'all' || p[1] === cat)
  return pickUnseen(pool, PROMPT_SEEN)[2]
}

export default function Bomb({ onBack, onEarn }) {
  const [stage, setStage] = useState('setup')
  const [names, setNames] = useState(() => loadRoster(['لاعب 1', 'لاعب 2', 'لاعب 3']))
  const [gameMode, setGameMode] = useState('rounds')
  const [withPunish, setWithPunish] = useState(true)
  const [pLevel, setPLevel] = useState('all')
  const [pCat, setPCat] = useState('all')
  const [twists, setTwists] = useState(true)
  const [powers, setPowers] = useState(true)

  const [booms, setBooms] = useState([])
  const [alive, setAlive] = useState([])
  const [shields, setShields] = useState([])
  const [cur, setCur] = useState(0)
  const [dir, setDir] = useState(1)
  const [prompt, setPrompt] = useState('')
  const [fast, setFast] = useState(false)
  const [twistMsg, setTwistMsg] = useState('')
  const [level, setLevel] = useState(0)
  const [loser, setLoser] = useState(0)
  const [punish, setPunish] = useState('')
  const [winner, setWinner] = useState(null)
  const [muted, setMuted] = useState(isMuted())
  const [fastLeft, setFastLeft] = useState(0)
  const [card, setCard] = useState(null)
  const [frozen, setFrozen] = useState(false)
  const [shieldSaved, setShieldSaved] = useState(false)

  const curRef = useRef(0)
  const dirRef = useRef(1)
  const aliveRef = useRef([])
  const shieldsRef = useRef([])
  const endAt = useRef(0)
  const total = useRef(1)
  const fastEnd = useRef(0)
  const frozenUntil = useRef(0)

  function nextAlive(from, step) {
    const n = names.length
    let i = from
    for (let k = 0; k < n; k++) {
      i = (i + step + n) % n
      if (aliveRef.current[i]) return i
    }
    return from
  }

  function newPrompt() {
    let text = pickPrompt(pCat)
    if (twists && Math.random() < 0.15) {
      const l = LETTERS[Math.floor(Math.random() * LETTERS.length)]
      text = '🎯 قول كلمة بتبدأ بحرف (' + l + ')'
    }
    setPrompt(text)
    const isFast = twists && Math.random() < 0.2
    setFast(isFast)
    if (isFast) fastEnd.current = Date.now() + FAST_TIME
    // كارت قوى عشوائي
    if (powers && Math.random() < 0.25) {
      const kinds = ['shield', 'reverse', 'freeze']
      setCard(kinds[Math.floor(Math.random() * kinds.length)])
    } else {
      setCard(null)
    }
  }

  function setupRound(keepScores) {
    total.current = (15 + Math.random() * 20) * 1000
    endAt.current = Date.now() + total.current
    frozenUntil.current = 0
    setFrozen(false)
    setShieldSaved(false)
    if (!keepScores) {
      setBooms(names.map(() => 0))
      aliveRef.current = names.map(() => true)
      shieldsRef.current = names.map(() => 0)
      setAlive(names.map(() => true))
      setShields(names.map(() => 0))
    } else if (gameMode === 'rounds') {
      aliveRef.current = names.map(() => true)
      setAlive(names.map(() => true))
    }
    const alivePlayers = aliveRef.current.map((a, i) => (a ? i : -1)).filter((i) => i >= 0)
    const first = alivePlayers[Math.floor(Math.random() * alivePlayers.length)]
    curRef.current = first
    dirRef.current = 1
    setCur(first)
    setDir(1)
    setLevel(0)
    setTwistMsg('')
    newPrompt()
    sfx.start()
    setStage('play')
  }

  function start() {
    saveRoster(names)
    setupRound(false)
  }

  function nextRound() {
    setupRound(true)
  }

  function pass() {
    let step = dirRef.current
    let msg = ''
    if (twists && Math.random() < 0.18) {
      const r = Math.random()
      if (r < 0.5) {
        dirRef.current = -dirRef.current
        step = dirRef.current
        setDir(dirRef.current)
        msg = '🔄 اتعكس الاتجاه!'
      } else {
        msg = '⏭️ اتخطّى اللي بعدك!'
        curRef.current = nextAlive(curRef.current, step)
      }
    }
    const next = nextAlive(curRef.current, step)
    curRef.current = next
    setCur(next)
    setTwistMsg(msg)
    newPrompt()
    sfx.tick()
  }

  // استخدام كارت القوى
  function useCard() {
    if (!card) return
    const who = curRef.current
    if (card === 'shield') {
      shieldsRef.current = shieldsRef.current.map((v, i) => (i === who ? v + 1 : v))
      setShields([...shieldsRef.current])
      setTwistMsg('🛡️ ' + names[who] + ' خد درع!')
    } else if (card === 'reverse') {
      dirRef.current = -dirRef.current
      setDir(dirRef.current)
      setTwistMsg('🔄 الاتجاه اتعكس!')
    } else if (card === 'freeze') {
      frozenUntil.current = Date.now() + FREEZE_MS
      setFrozen(true)
      setTwistMsg('🧊 القنبلة اتجمّدت!')
      setTimeout(() => setFrozen(false), FREEZE_MS)
    }
    setCard(null)
    sfx.start()
  }

  function boom() {
    const who = curRef.current

    // الدرع بيحميك من انفجار واحد
    if (shieldsRef.current[who] > 0) {
      shieldsRef.current = shieldsRef.current.map((v, i) => (i === who ? v - 1 : v))
      setShields([...shieldsRef.current])
      setShieldSaved(true)
      setTwistMsg('🛡️ الدرع أنقذ ' + names[who] + '!')
      total.current = (10 + Math.random() * 10) * 1000
      endAt.current = Date.now() + total.current
      sfx.start()
      setTimeout(() => setShieldSaved(false), 1500)
      return false
    }

    if (navigator.vibrate) navigator.vibrate([200, 100, 300])
    explode()
    setLoser(who)
    setBooms((b) => b.map((v, k) => (k === who ? v + 1 : v)))
    setPunish(pickPunishment(pLevel))

    if (gameMode === 'survival') {
      aliveRef.current = aliveRef.current.map((a, i) => (i === who ? false : a))
      setAlive([...aliveRef.current])
      const left = aliveRef.current.map((a, i) => (a ? i : -1)).filter((i) => i >= 0)
      if (left.length <= 1) {
        onEarn?.(20)
        setWinner(left[0] ?? who)
        setStage('final')
        return true
      }
    }
    onEarn?.(10)
    setStage('boom')
    return true
  }

  // التكتكة + تحدي الـ 3 ثواني + التجميد
  useEffect(() => {
    if (stage !== 'play') return
    let t
    const loop = () => {
      const now = Date.now()

      if (now < frozenUntil.current) {
        // القنبلة متجمدة: بنأجّل الانفجار
        endAt.current += 150
        fastEnd.current += 150
        t = setTimeout(loop, 150)
        return
      }

      if (now >= endAt.current) {
        if (boom()) return
        t = setTimeout(loop, 150)
        return
      }
      if (fast) {
        const fl = fastEnd.current - now
        setFastLeft(Math.max(0, Math.ceil(fl / 1000)))
        if (fl <= 0) {
          if (boom()) return
          setFast(false)
          t = setTimeout(loop, 150)
          return
        }
        bombTick(0.1)
        t = setTimeout(loop, 150)
        return
      }
      const ratio = (endAt.current - now) / total.current
      setLevel(ratio < 0.2 ? 2 : ratio < 0.5 ? 1 : 0)
      bombTick(ratio)
      t = setTimeout(loop, Math.max(110, 120 + ratio * 700))
    }
    loop()
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, fast, prompt])

  function updateName(i, v) {
    setNames((n) => n.map((x, k) => (k === i ? v : x)))
  }

  const muteBtn = (
    <button className="mute" onClick={() => setMuted(toggleMute())}>{muted ? '🔇' : '🔊'}</button>
  )

  const medals = ['👑', '🥈', '🥉']
  const board = names
    .map((p, i) => ({ p, i, b: booms[i] || 0, out: gameMode === 'survival' && alive[i] === false }))
    .sort((a, b) => Number(a.out) - Number(b.out) || a.b - b.b || a.i - b.i)
  const maxB = Math.max(1, ...board.map((r) => r.b))

  const leaderboard = (
    <div className="leaderboard">
      <div className="lb-title">
        {gameMode === 'survival' ? '🏆 مين لسه عايش' : '📊 الأقل انفجاراً هو الأحسن'}
      </div>
      {board.map((r, k) => (
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          key={r.i}
          className={
            'lb-row' + (k === 0 && !r.out ? ' first' : '') + (stage === 'play' && r.i === cur ? ' cur' : '') + (r.out ? ' out' : '')
          }
        >
          <span className="lb-pos">{r.out ? '💀' : medals[k] || k + 1}</span>
          <div className="lb-main">
            <div className="lb-line">
              <span className="lb-name">
                {r.p}
                {shields[r.i] > 0 ? ' 🛡️' + (shields[r.i] > 1 ? 'x' + shields[r.i] : '') : ''}
              </span>
              <strong style={{ color: '#ff9f1c' }}>💥 {r.b}</strong>
            </div>
            <div className="lb-bar">
              <motion.div className="lb-fill bomb-fill" animate={{ width: (r.b / maxB) * 100 + '%' }} />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )

  // ---------- الإعداد ----------
  if (stage === 'setup') {
    return (
      <div className="screen">
        {muteBtn}
        <button className="back" onClick={onBack}>← رجوع</button>
        <h2>💣 القنبلة</h2>
        <p style={{ opacity: 0.85 }}>جاوب على التحدي ومرّر القنبلة بسرعة قبل ما تنفجر في إيدك!</p>

        <h3>نوع اللعب</h3>
        <div className="systems">
          <button className={'sys' + (gameMode === 'rounds' ? ' on' : '')} onClick={() => setGameMode('rounds')}>
            <strong>🔁 جولات</strong>
            <small>كل انفجار بيتحسب والعقاب بيتنفذ واللعب بيكمل</small>
          </button>
          <button className={'sys' + (gameMode === 'survival' ? ' on' : '')} onClick={() => setGameMode('survival')}>
            <strong>🏆 نجاة</strong>
            <small>اللي ينفجر فيه يخرج، وآخر واحد يفضل هو الفايز</small>
          </button>
        </div>

        <h3>اللاعبين</h3>
        <div className="names">
          {names.map((n, i) => (
            <div className="name-row" key={i}>
              <input value={n} onChange={(e) => updateName(i, e.target.value)} />
              {names.length > 2 && (
                <button className="x" onClick={() => setNames(names.filter((_, k) => k !== i))}>✕</button>
              )}
            </div>
          ))}
          {names.length < 8 && (
            <button className="chip" onClick={() => setNames([...names, 'لاعب ' + (names.length + 1)])}>
              + إضافة لاعب
            </button>
          )}
        </div>

        <h3>نوع التحديات</h3>
        <div className="chips">
          {bombCats.map((c) => (
            <button key={c.id} className={'chip' + (pCat === c.id ? ' on' : '')} onClick={() => setPCat(c.id)}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        <h3>مفاجآت</h3>
        <div className="chips">
          <button className={'chip' + (twists ? ' on' : '')} onClick={() => setTwists(true)}>🎲 تفعيل (عكس وحرف وسريع)</button>
          <button className={'chip' + (!twists ? ' on' : '')} onClick={() => setTwists(false)}>بدون</button>
        </div>

        <h3>كروت القوى</h3>
        <div className="chips">
          <button className={'chip' + (powers ? ' on' : '')} onClick={() => setPowers(true)}>🃏 تفعيل (درع وتجميد وعكس)</button>
          <button className={'chip' + (!powers ? ' on' : '')} onClick={() => setPowers(false)}>بدون</button>
        </div>

        <h3>العقاب</h3>
        <div className="chips">
          <button className={'chip' + (withPunish ? ' on' : '')} onClick={() => setWithPunish(true)}>😈 بعقاب</button>
          <button className={'chip' + (!withPunish ? ' on' : '')} onClick={() => setWithPunish(false)}>😇 من غير عقاب</button>
        </div>

        {withPunish && (
          <>
            <h3>قوة العقاب</h3>
            <div className="chips">
              <button className={'chip' + (pLevel === 'all' ? ' on' : '')} onClick={() => setPLevel('all')}>🎲 مزيج</button>
              {punishLevels.map((l) => (
                <button key={l.id} className={'chip' + (pLevel === l.id ? ' on' : '')} onClick={() => setPLevel(l.id)}>
                  {l.icon} {l.name}
                </button>
              ))}
            </div>
          </>
        )}

        <button className="btn-play big" onClick={start}>ابدأ 💣</button>
      </div>
    )
  }

  // ---------- الفوز النهائي ----------
  if (stage === 'final') {
    return (
      <div className="screen shake">
        <div className="flash" />
        <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.5, 1] }} style={{ fontSize: 100 }}>💥</motion.div>
        <h3 style={{ textAlign: 'center' }}>الانفجار في إيد {names[loser]}</h3>
        {withPunish && <div className="punish">😈 العقاب: {punish}</div>}
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: 'spring' }}>
          <div style={{ fontSize: 80 }}>🏆</div>
          <h2>الفايز: {names[winner]} 👑</h2>
        </motion.div>
        {leaderboard}
        <button className="btn-play big" onClick={start}>العب تاني 🔁</button>
        <button className="back" onClick={() => setStage('setup')}>تغيير الإعدادات</button>
        <button className="back" onClick={onBack}>الرئيسية</button>
      </div>
    )
  }

  // ---------- الانفجار ----------
  if (stage === 'boom') {
    return (
      <div className="screen shake">
        <div className="flash" />
        <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.6, 1] }} transition={{ duration: 0.5 }} style={{ fontSize: 120 }}>
          💥
        </motion.div>
        <h2>بوووم! الانفجار في إيد {names[loser]}</h2>
        {gameMode === 'survival' && <p>💀 {names[loser]} خرج من اللعبة!</p>}
        {withPunish && (
          <>
            <div className="punish">😈 العقاب: {punish}</div>
            <button className="back" onClick={() => setPunish(pickPunishment(pLevel))}>
              🔄 عقاب تاني (تخطّي)
            </button>
          </>
        )}
        {leaderboard}
        <button className="btn-play big" onClick={nextRound}>
          {gameMode === 'survival' ? 'كمّلوا 💣' : 'جولة تانية 🔁'}
        </button>
        <button className="back" onClick={() => setStage('setup')}>تغيير الإعدادات</button>
        <button className="back" onClick={onBack}>الرئيسية</button>
      </div>
    )
  }

  // ---------- اللعب ----------
  const cardInfo = {
    shield: ['🛡️', 'درع: يحميك من انفجار واحد'],
    reverse: ['🔄', 'عكس الاتجاه'],
    freeze: ['🧊', 'تجميد القنبلة 4 ثواني'],
  }

  return (
    <div className="screen">
      {muteBtn}
      {leaderboard}
      <div className="turn">
        الدور على: <strong>{names[cur]}</strong> {dir === -1 ? '↩️' : '↪️'}
      </div>
      {twistMsg && (
        <motion.div key={twistMsg + prompt} className="streak" initial={{ scale: 0.5 }} animate={{ scale: 1 }}>
          {twistMsg}
        </motion.div>
      )}
      {fast && (
        <motion.div className="fast-alert" animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 0.4 }}>
          ⚡ تحدي سريع! جاوب في {fastLeft} ثواني
        </motion.div>
      )}
      {frozen && <div className="freeze-alert">🧊 القنبلة متجمدة!</div>}
      {shieldSaved && <div className="golden">🛡️ الدرع أنقذك!</div>}

      <motion.div
        className={'bomb level' + (frozen ? 0 : fast ? 2 : level)}
        animate={{ scale: frozen ? 1 : fast || level === 2 ? [1, 1.25, 1] : level === 1 ? [1, 1.15, 1] : [1, 1.07, 1] }}
        transition={{ duration: fast || level === 2 ? 0.25 : level === 1 ? 0.45 : 0.8, repeat: Infinity }}
      >
        {frozen ? '🧊' : '💣'}
      </motion.div>

      <motion.h2 key={prompt} className="question" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {prompt}
      </motion.h2>

      {card && (
        <motion.button
          className="power-card"
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          onClick={useCard}
        >
          <span style={{ fontSize: 30 }}>{cardInfo[card][0]}</span>
          <span>كارت قوى! {cardInfo[card][1]}</span>
          <small>دوس عشان تستخدمه</small>
        </motion.button>
      )}

      <motion.button className="btn-play big" whileTap={{ scale: 0.9 }} onClick={pass}>
        مرّرها! 👉
      </motion.button>
    </div>
  )
}