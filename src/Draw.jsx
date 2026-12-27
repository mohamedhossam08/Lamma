import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { sfx, toggleMute, isMuted } from './sound'
import { loadRoster, saveRoster } from './utils'
import { drawWords, drawCats } from './data/drawWords'

const SEEN_KEY = 'lamma_seen_draw'
const MAX_SKIPS = 2
const COLORS = ['#ffffff', '#ff4d4d', '#ff9f1c', '#ffd60a', '#06d6a0', '#3b82f6', '#8b5cf6', '#ff4d8d', '#000000']
const SIZES = [3, 7, 14]
const BGS = { dark: '#1b1040', light: '#ffffff' }

function load() {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY)) || []
  } catch {
    return []
  }
}

// بيرجع [الكلمة, الفئة]
function pickWord(cat) {
  const pool = drawWords.filter((w) => cat === 'all' || w[1] === cat)
  let seen = load()
  let fresh = pool.filter((w) => !seen.includes(w[0]))
  if (fresh.length === 0) {
    const ids = pool.map((w) => w[0])
    seen = seen.filter((id) => !ids.includes(id))
    fresh = pool
  }
  const w = fresh[Math.floor(Math.random() * fresh.length)]
  localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, w[0]]))
  return [w[2], w[1]]
}

function catName(id) {
  const c = drawCats.find((x) => x.id === id)
  return c ? c.icon + ' ' + c.name : ''
}

function mask(word) {
  return word
    .split('')
    .map((ch) => (ch === ' ' ? '   ' : '_'))
    .join(' ')
}

export default function Draw({ onBack, onEarn }) {
  const [stage, setStage] = useState('setup')
  const [names, setNames] = useState(() => loadRoster(['لاعب 1', 'لاعب 2', 'لاعب 3']))
  const [rounds, setRounds] = useState(1)
  const [maxTime, setMaxTime] = useState(60)
  const [guessTime, setGuessTime] = useState(30)
  const [cat, setCat] = useState('all')
  const [bgKey, setBgKey] = useState('dark')

  const [points, setPoints] = useState([])
  const [turnIdx, setTurnIdx] = useState(0)
  const [word, setWord] = useState('')
  const [wordCat, setWordCat] = useState('')
  const [skips, setSkips] = useState(MAX_SKIPS)
  const [timeLeft, setTimeLeft] = useState(60)
  const [guessLeft, setGuessLeft] = useState(30)
  const [aids, setAids] = useState({ first: false, count: false, cat: false })
  const [color, setColor] = useState('#ffffff')
  const [size, setSize] = useState(7)
  const [erase, setErase] = useState(false)
  const [muted, setMuted] = useState(isMuted())
  const [lastGain, setLastGain] = useState(null)

  const canvasRef = useRef(null)
  const drawing = useRef(false)
  const last = useRef(null)
  const strokes = useRef([])
  const current = useRef(null)
  const saved = useRef(null)

  const bg = BGS[bgKey]
  const totalTurns = names.length * rounds
  const drawer = turnIdx % names.length

  function start() {
    saveRoster(names)
    setPoints(names.map(() => 0))
    setTurnIdx(0)
    beginTurn()
  }

  function beginTurn() {
    const [w, c] = pickWord(cat)
    setWord(w)
    setWordCat(c)
    setSkips(MAX_SKIPS)
    setTimeLeft(maxTime)
    setGuessLeft(guessTime)
    setAids({ first: false, count: false, cat: false })
    setLastGain(null)
    setErase(false)
    strokes.current = []
    saved.current = null
    setColor(bgKey === 'light' ? '#000000' : '#ffffff')
    setStage('reveal')
  }

  function showWord() {
    sfx.start()
    setStage('draw')
  }

  function skipWord() {
    if (skips <= 0) return
    setSkips((s) => s - 1)
    const [w, c] = pickWord(cat)
    setWord(w)
    setWordCat(c)
    sfx.tick()
  }

  // نهاية مرحلة الرسم: ننتقل للتخمين
  function startGuessing() {
    saved.current = strokes.current
    setGuessLeft(guessTime)
    sfx.start()
    setStage('guess')
  }

  // عدّاد مرحلة الرسم
  useEffect(() => {
    if (stage !== 'draw') return
    if (timeLeft <= 0) {
      startGuessing()
      return
    }
    if (timeLeft <= 5) sfx.tick()
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, timeLeft])

  // عدّاد مرحلة التخمين
  useEffect(() => {
    if (stage !== 'guess') return
    if (guessLeft <= 0) {
      sfx.wrong()
      finishTurn(null)
      return
    }
    if (guessLeft <= 5) sfx.tick()
    const t = setTimeout(() => setGuessLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, guessLeft])

  function paintBg() {
    const c = canvasRef.current
    const ctx = c.getContext('2d')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, c.width, c.height)
  }

  function redraw() {
    paintBg()
    const ctx = canvasRef.current.getContext('2d')
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    strokes.current.forEach((s) => {
      ctx.lineWidth = s.w
      ctx.strokeStyle = s.c
      ctx.beginPath()
      s.pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
      if (s.pts.length === 1) ctx.lineTo(s.pts[0].x + 0.1, s.pts[0].y)
      ctx.stroke()
    })
  }

  // تهيئة اللوحة (في الرسم والتخمين)
  useEffect(() => {
    if (stage !== 'draw' && stage !== 'guess') return
    const c = canvasRef.current
    if (!c) return
    const w = c.parentElement.clientWidth
    c.width = w
    c.height = Math.min(420, Math.round(w * 1.05))
    redraw()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, bgKey])

  function pos(e) {
    const c = canvasRef.current
    const r = c.getBoundingClientRect()
    return {
      x: ((e.clientX - r.left) / r.width) * c.width,
      y: ((e.clientY - r.top) / r.height) * c.height,
    }
  }

  function down(e) {
    if (stage !== 'draw') return
    drawing.current = true
    const p = pos(e)
    last.current = p
    current.current = { c: erase ? bg : color, w: erase ? size * 2.5 : size, pts: [p] }
    strokes.current.push(current.current)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    move(e)
  }

  function move(e) {
    if (!drawing.current) return
    const ctx = canvasRef.current.getContext('2d')
    const p = pos(e)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = current.current.w
    ctx.strokeStyle = current.current.c
    ctx.beginPath()
    ctx.moveTo(last.current.x, last.current.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    last.current = p
    current.current.pts.push(p)
  }

  function up() {
    drawing.current = false
  }

  function undo() {
    strokes.current.pop()
    redraw()
  }

  function clearAll() {
    strokes.current = []
    redraw()
  }

  function useAid(type) {
    if (aids[type]) return
    setAids((a) => ({ ...a, [type]: true }))
    sfx.start()
  }

  function finishTurn(who) {
    if (who !== null) {
      onEarn?.(15)
      const aidsUsed = Object.values(aids).filter(Boolean).length
      const factor = Math.max(0.4, 1 - aidsUsed * 0.2)
      const guessPts = Math.round((50 + (guessLeft / guessTime) * 50) * factor)
      const drawPts = 30 + Math.round((guessLeft / guessTime) * 20)
      sfx.correct()
      setPoints((p) => p.map((v, k) => (k === who ? v + guessPts : k === drawer ? v + drawPts : v)))
      setLastGain({ who, guessPts, drawPts })
    } else {
      setLastGain(null)
    }
    setStage('turnEnd')
  }

  function nextTurn() {
    if (turnIdx + 1 >= totalTurns) {
      sfx.win()
      setStage('final')
      return
    }
    setTurnIdx((i) => i + 1)
    beginTurn()
  }

  const medals = ['👑', '🥈', '🥉']
  const ranking = names
    .map((p, i) => ({ p, i, pts: points[i] || 0 }))
    .sort((a, b) => b.pts - a.pts || a.i - b.i)
  const topPts = Math.max(1, ...ranking.map((r) => r.pts))

  const leaderboard = (
    <div className="leaderboard">
      <div className="lb-title">🏆 لوحة الصدارة</div>
      {ranking.map((r, k) => (
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          key={r.i}
          className={'lb-row' + (k === 0 && r.pts > 0 ? ' first' : '') + (stage !== 'final' && r.i === drawer ? ' cur' : '')}
        >
          <span className="lb-pos">{medals[k] || k + 1}</span>
          <div className="lb-main">
            <div className="lb-line">
              <span className="lb-name">{r.p}{stage !== 'final' && r.i === drawer ? ' 🎨' : ''}</span>
              <motion.strong key={r.pts} initial={{ scale: 1.5, color: '#06d6a0' }} animate={{ scale: 1, color: '#ffd60a' }}>
                {r.pts}
              </motion.strong>
            </div>
            <div className="lb-bar">
              <motion.div className="lb-fill" animate={{ width: (r.pts / topPts) * 100 + '%' }} />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )

  const muteBtn = (
    <button className="mute" onClick={() => setMuted(toggleMute())}>{muted ? '🔇' : '🔊'}</button>
  )

  // ---------- الإعداد ----------
  if (stage === 'setup') {
    return (
      <div className="screen">
        {muteBtn}
        <button className="back" onClick={onBack}>← رجوع</button>
        <h2>🎨 ارسم وخمّن</h2>
        <p style={{ opacity: 0.85 }}>الرسام يرسم في وقته، وبعدها الباقي يخمّنوا في وقت التخمين!</p>

        <h3>اللاعبين</h3>
        <div className="names">
          {names.map((n, i) => (
            <div className="name-row" key={i}>
              <input value={n} onChange={(e) => setNames(names.map((x, k) => (k === i ? e.target.value : x)))} />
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

        <h3>عدد الجولات (كل لاعب يرسم كام مرة)</h3>
        <div className="chips">
          {[1, 2, 3].map((n) => (
            <button key={n} className={'chip' + (rounds === n ? ' on' : '')} onClick={() => setRounds(n)}>{n}</button>
          ))}
        </div>

        <h3>وقت الرسم</h3>
        <div className="chips">
          {[45, 60, 90].map((n) => (
            <button key={n} className={'chip' + (maxTime === n ? ' on' : '')} onClick={() => setMaxTime(n)}>{n} ثانية</button>
          ))}
        </div>

        <h3>وقت التخمين</h3>
        <div className="chips">
          {[20, 30, 45, 60].map((n) => (
            <button key={n} className={'chip' + (guessTime === n ? ' on' : '')} onClick={() => setGuessTime(n)}>{n} ثانية</button>
          ))}
        </div>

        <h3>لون اللوحة</h3>
        <div className="chips">
          <button className={'chip' + (bgKey === 'dark' ? ' on' : '')} onClick={() => setBgKey('dark')}>🌙 غامق</button>
          <button className={'chip' + (bgKey === 'light' ? ' on' : '')} onClick={() => setBgKey('light')}>☀️ أبيض</button>
        </div>

        <h3>نوع الكلمات</h3>
        <div className="chips">
          {drawCats.map((c) => (
            <button key={c.id} className={'chip' + (cat === c.id ? ' on' : '')} onClick={() => setCat(c.id)}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        <button className="btn-play big" onClick={start}>ابدأ 🎨</button>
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
        <button className="btn-play big" onClick={start}>العب تاني 🔁</button>
        <button className="back" onClick={() => setStage('setup')}>تغيير الإعدادات</button>
        <button className="back" onClick={onBack}>الرئيسية</button>
      </div>
    )
  }

  // ---------- شاشة إخفاء الكلمة ----------
  if (stage === 'reveal') {
    return (
      <div className="screen">
        {muteBtn}
        {leaderboard}
        <motion.div className="judge-announce" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }}>
          <div style={{ fontSize: 64 }}>🎨</div>
          <h2>{names[drawer]} هو الرسام!</h2>
          <p>
            سلّم الموبايل لـ <strong>{names[drawer]}</strong>،
            <br />
            وباقي اللاعبين يبعدوا عيونهم 👀
          </p>
          <p className="muted-small">دور {turnIdx + 1} من {totalTurns}</p>
          <motion.button className="btn-play big" whileTap={{ scale: 0.92 }} onClick={showWord}>
            أنا الرسام، ابدأ 👁️
          </motion.button>
        </motion.div>
      </div>
    )
  }

  // ---------- نهاية الدور ----------
  if (stage === 'turnEnd') {
    return (
      <div className="screen">
        {muteBtn}
        <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }}>
          <div style={{ fontSize: 60 }}>{lastGain ? '🎉' : '⏰'}</div>
          <h2>الكلمة كانت: {word}</h2>
          {lastGain ? (
            <p>
              ✅ <strong>{names[lastGain.who]}</strong> خمّنها (+{lastGain.guessPts})
              <br />
              🎨 {names[drawer]} ياخد (+{lastGain.drawPts})
            </p>
          ) : (
            <p>محدش خمّنها 😅</p>
          )}
        </motion.div>
        {leaderboard}
        <button className="btn-play big" onClick={nextTurn}>
          {turnIdx + 1 >= totalTurns ? 'النتيجة النهائية 🏆' : 'الدور اللي بعده 👉'}
        </button>
      </div>
    )
  }

  const canvasBlock = (
    <div className="canvas-wrap">
      <canvas
        ref={canvasRef}
        className="draw-canvas"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        onPointerCancel={up}
      />
    </div>
  )

  // ---------- مرحلة التخمين ----------
  if (stage === 'guess') {
    const shown = word
      .split('')
      .map((ch, i) => (ch === ' ' ? '   ' : aids.first && i === 0 ? ch : '_'))
      .join(' ')
    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>🤔 وقت التخمين</span>
          <span className={'timer' + (guessLeft <= 10 ? ' danger' : '')}>⏱ {guessLeft}</span>
        </div>

        <div className="mask">
          <small>الكلمة:</small>
          <span>{aids.count || aids.first ? shown : '❓ ❓ ❓'}</span>
          {aids.cat && <small>الفئة: {catName(wordCat)}</small>}
        </div>

        {canvasBlock}

        <div className="helps">
          <button className="help" disabled={aids.first} onClick={() => useAid('first')}>🔤 أول حرف</button>
          <button className="help" disabled={aids.count} onClick={() => useAid('count')}>🔢 عدد الحروف</button>
          <button className="help" disabled={aids.cat} onClick={() => useAid('cat')}>📂 الفئة</button>
        </div>
        <p className="muted-small">كل وسيلة بتقلل نقاط المخمّن شوية</p>

        <div className="guess-box">
          <p>🙋 مين خمّن صح؟ دوس على اسمه:</p>
          <div className="judge-btns">
            {names.map((p, i) =>
              i === drawer ? null : (
                <button key={i} className="judge-btn" onClick={() => finishTurn(i)}>
                  ✅ {p}
                </button>
              )
            )}
            <button className="judge-btn none" onClick={() => finishTurn(null)}>⏭️ محدش خمّن</button>
          </div>
        </div>
      </div>
    )
  }

  // ---------- مرحلة الرسم ----------
  return (
    <div className="screen">
      {muteBtn}
      <div className="play-top">
        <span>🎨 {names[drawer]} بيرسم</span>
        <span className={'timer' + (timeLeft <= 10 ? ' danger' : '')}>⏱ {timeLeft}</span>
      </div>

      <div className="secret-word">
        <small>ارسم (الكلمة سرية):</small>
        <strong>{word}</strong>
      </div>

      {canvasBlock}

      <div className="tools">
        {COLORS.map((c) => (
          <button
            key={c}
            className={'color' + (!erase && color === c ? ' sel' : '')}
            style={{ background: c }}
            onClick={() => {
              setColor(c)
              setErase(false)
            }}
          />
        ))}
      </div>
      <div className="tools">
        {SIZES.map((s) => (
          <button key={s} className={'tool' + (size === s ? ' on' : '')} onClick={() => setSize(s)}>
            <span style={{ width: s + 4, height: s + 4 }} className="dot" />
          </button>
        ))}
        <button className={'tool' + (erase ? ' on' : '')} onClick={() => setErase(!erase)}>🧽 ممحاة</button>
        <button className="tool" onClick={undo}>↩️ تراجع</button>
        <button className="tool" onClick={clearAll}>🗑️ مسح</button>
        <button className="tool" onClick={skipWord} disabled={skips <= 0}>⏭️ تخطّي ({skips})</button>
      </div>

      <button className="btn-play big" onClick={startGuessing}>خلصت الرسم، يلا نخمّن ✅</button>
    </div>
  )
}