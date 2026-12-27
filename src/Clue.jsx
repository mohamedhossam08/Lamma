import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { sfx, cheer, toggleMute, isMuted } from './sound'
import { loadRoster, saveRoster } from './utils'
import { clues, clueCats } from './data/clues'

const SEEN_KEY = 'lamma_seen_clues'
const DIFF_LABEL = { easy: '😊 سهل', medium: '🤔 متوسط', hard: '🔥 صعب' }
const MULT = { easy: 1, medium: 1.3, hard: 1.6 }
const WRONG_COST = 20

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

function pickClues(cat, diff, wanted) {
  const pool = clues.filter((c) => (cat === 'all' || c[1] === cat) && (diff === 'mix' || c[3] === diff))
  const count = Math.min(wanted, pool.length)
  let seen = load()
  let fresh = pool.filter((c) => !seen.includes(c[0]))
  if (fresh.length < count) {
    const ids = pool.map((c) => c[0])
    seen = seen.filter((id) => !ids.includes(id))
    fresh = pool
  }
  const chosen = shuffle(fresh).slice(0, count)
  localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, ...chosen.map((c) => c[0])]))
  const goldenIdx = count >= 5 ? Math.floor(Math.random() * count) : -1
  return chosen.map(([id, c, answer, d, hints], i) => ({ id, cat: c, answer, diff: d, hints, golden: i === goldenIdx }))
}

function catLabel(id) {
  const c = clueCats.find((x) => x.id === id)
  return c ? c.icon + ' ' + c.name : ''
}

export default function Clue({ onBack, onEarn }) {
  const [stage, setStage] = useState('setup')
  const [names, setNames] = useState(() => loadRoster(['لاعب 1', 'لاعب 2', 'لاعب 3']))
  const [cat, setCat] = useState('all')
  const [diff, setDiff] = useState('mix')
  const [count, setCount] = useState(10)
  const [maxTime, setMaxTime] = useState(45)
  const [muted, setMuted] = useState(isMuted())

  const [list, setList] = useState([])
  const [idx, setIdx] = useState(0)
  const [points, setPoints] = useState([])
  const [timeLeft, setTimeLeft] = useState(45)
  const [buzzed, setBuzzed] = useState(null)
  const [showAns, setShowAns] = useState(false)
  const [locked, setLocked] = useState([])
  const [lastRes, setLastRes] = useState(null)

  const q = list[idx]
  const n = q ? q.hints.length : 5
  const interval = maxTime / n
  const shown = q ? Math.min(n, 1 + Math.floor((maxTime - timeLeft) / interval)) : 1

  useEffect(() => {
    if (stage !== 'play' || buzzed !== null) return
    if (timeLeft <= 0) {
      sfx.wrong()
      endPuzzle(null, 0)
      return
    }
    if (timeLeft <= 5) sfx.tick()
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, buzzed, timeLeft])

  useEffect(() => {
    if (stage === 'play' && shown > 1) sfx.tick()
  }, [shown, stage])

  function resetPuzzle() {
    setBuzzed(null)
    setShowAns(false)
    setLocked([])
    setLastRes(null)
    setTimeLeft(maxTime)
  }

  function start() {
    saveRoster(names)
    setList(pickClues(cat, diff, count))
    setIdx(0)
    setPoints(names.map(() => 0))
    resetPuzzle()
    sfx.start()
    setStage('play')
  }

  function endPuzzle(who, pts) {
    setLastRes({ who, pts })
    setStage('result')
  }

  function buzz(i) {
    if (locked.includes(i) || buzzed !== null) return
    sfx.start()
    setBuzzed(i)
    setShowAns(false)
  }

  function judge(correct) {
    if (correct) {
      const base = Math.round(100 - ((shown - 1) / Math.max(1, n - 1)) * 80)
      const pts = Math.round(base * MULT[q.diff] * (q.golden ? 2 : 1))
      sfx.correct()
      if (shown <= 2) cheer('fast')
      setPoints((p) => p.map((v, k) => (k === buzzed ? v + pts : v)))
      onEarn(Math.max(5, Math.round(pts / 5)))
      endPuzzle(buzzed, pts)
    } else {
      sfx.wrong()
      setPoints((p) => p.map((v, k) => (k === buzzed ? Math.max(0, v - WRONG_COST) : v)))
      const nl = [...locked, buzzed]
      setLocked(nl)
      setBuzzed(null)
      setShowAns(false)
      if (nl.length >= names.length) endPuzzle(null, 0)
    }
  }

  function next() {
    if (idx + 1 >= list.length) {
      sfx.win()
      cheer('win')
      setStage('final')
    } else {
      setIdx((i) => i + 1)
      resetPuzzle()
      setStage('play')
    }
  }

  const medals = ['👑', '🥈', '🥉']
  const ranking = names
    .map((p, i) => ({ p, i, pts: points[i] || 0 }))
    .sort((a, b) => b.pts - a.pts || a.i - b.i)
  const top = Math.max(1, ...ranking.map((r) => r.pts))

  const leaderboard = (
    <div className="leaderboard">
      <div className="lb-title">🏆 لوحة الصدارة</div>
      {ranking.map((r, k) => (
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          key={r.i}
          className={'lb-row' + (k === 0 && r.pts > 0 ? ' first' : '') + (stage === 'play' && r.i === buzzed ? ' cur' : '')}
        >
          <span className="lb-pos">{medals[k] || k + 1}</span>
          <div className="lb-main">
            <div className="lb-line">
              <span className="lb-name">{r.p}</span>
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

  if (stage === 'setup') {
    return (
      <div className="screen">
        {muteBtn}
        <button className="back" onClick={onBack}>← رجوع</button>
        <h2>💡 خليك لماح</h2>
        <p style={{ opacity: 0.85 }}>تلميحات بتظهر واحد ورا التاني. أول واحد يعرف الإجابة يدوس على اسمه! ({clues.length} لغز)</p>

        <h3>اللاعبين</h3>
        <div className="names">
          {names.map((n2, i) => (
            <div className="name-row" key={i}>
              <input value={n2} onChange={(e) => setNames(names.map((x, k) => (k === i ? e.target.value : x)))} />
              {names.length > 1 && (
                <button className="x" onClick={() => setNames(names.filter((_, k) => k !== i))}>✕</button>
              )}
            </div>
          ))}
          {names.length < 8 && (
            <button className="chip" onClick={() => setNames([...names, 'لاعب ' + (names.length + 1)])}>+ إضافة لاعب</button>
          )}
        </div>

        <h3>النوع</h3>
        <div className="chips">
          {clueCats.map((c) => (
            <button key={c.id} className={'chip' + (cat === c.id ? ' on' : '')} onClick={() => setCat(c.id)}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        <h3>الصعوبة</h3>
        <div className="chips">
          {[['mix', '🎲 مزيج'], ['easy', '😊 سهل'], ['medium', '🤔 متوسط'], ['hard', '🔥 صعب']].map(([id, l]) => (
            <button key={id} className={'chip' + (diff === id ? ' on' : '')} onClick={() => setDiff(id)}>{l}</button>
          ))}
        </div>

        <h3>وقت كل لغز</h3>
        <div className="chips">
          {[30, 45, 60].map((t) => (
            <button key={t} className={'chip' + (maxTime === t ? ' on' : '')} onClick={() => setMaxTime(t)}>{t} ثانية</button>
          ))}
        </div>

        <h3>عدد الألغاز</h3>
        <div className="chips">
          {[5, 10, 15, 20].map((c) => (
            <button key={c} className={'chip' + (count === c ? ' on' : '')} onClick={() => setCount(c)}>{c}</button>
          ))}
        </div>

        <button className="btn-play big" onClick={start}>يلا نلعب 💡</button>
      </div>
    )
  }

  if (stage === 'final') {
    return (
      <div className="screen">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
          <div style={{ fontSize: 80 }}>🏆</div>
          <h2>{names.length === 1 ? `جمعت ${points[0]} نقطة!` : `الفايز: ${ranking[0].p} 👑`}</h2>
        </motion.div>
        {leaderboard}
        <button className="btn-play big" onClick={start}>العب تاني 🔁</button>
        <button className="back" onClick={() => setStage('setup')}>تغيير الإعدادات</button>
        <button className="back" onClick={onBack}>الرئيسية</button>
      </div>
    )
  }

  if (stage === 'result') {
    return (
      <div className="screen">
        {muteBtn}
        <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }}>
          <div style={{ fontSize: 60 }}>{lastRes && lastRes.who !== null ? '🎉' : '⏰'}</div>
          <h2>الإجابة: {q.answer}</h2>
          {lastRes && lastRes.who !== null ? (
            <p>✅ <strong>{names[lastRes.who]}</strong> عرفها (+{lastRes.pts})</p>
          ) : (
            <p>محدش عرفها 😅</p>
          )}
        </motion.div>
        {leaderboard}
        <button className="btn-play big" onClick={next}>
          {idx + 1 >= list.length ? 'النتيجة النهائية 🏆' : 'اللغز اللي بعده 👉'}
        </button>
      </div>
    )
  }

  return (
    <div className="screen">
      {muteBtn}
      {names.length > 1 && leaderboard}

      <div className="play-top">
        <span>لغز {idx + 1} / {list.length}</span>
        <span className={'badge ' + q.diff}>{DIFF_LABEL[q.diff]}</span>
        <span className={'timer' + (timeLeft <= 5 ? ' danger' : '')}>⏱ {timeLeft}</span>
      </div>

      {names.length === 1 && <div className="turn">🎯 {points[0]} نقطة</div>}
      <div className="turn">النوع: {catLabel(q.cat)} • تلميح {shown} من {n}</div>

      {q.golden && (
        <motion.div className="golden" animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 1.2 }}>
          🌟 لغز ذهبي: النقط مضاعفة!
        </motion.div>
      )}

      <div className="hint-list">
        <AnimatePresence>
          {q.hints.slice(0, shown).map((h, i) => (
            <motion.div
              key={i}
              className={'hint' + (i === shown - 1 ? ' latest' : '')}
              initial={{ opacity: 0, x: 40, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
            >
              <span className="hint-num">{i + 1}</span>
              <span>{h}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {buzzed === null ? (
        <div className="buzzers">
          <p className="buzz-hint">🔔 عرفت؟ دوس على اسمك بسرعة! (الغلط بيخصم {WRONG_COST})</p>
          {names.map((p, i) => (
            <motion.button
              key={i}
              className="buzz-btn"
              whileTap={{ scale: 0.9 }}
              disabled={locked.includes(i)}
              onClick={() => buzz(i)}
            >
              {locked.includes(i) ? '🚫' : '✋'} {p}
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="judge-box">
          <p>🔔 <strong>{names[buzzed]}</strong> دَوَس! قول إجابتك بصوت عالي 🗣️</p>
          {!showAns ? (
            <button className="btn-play" onClick={() => setShowAns(true)}>اكشف الإجابة 👁️</button>
          ) : (
            <>
              <div className="answer-box">{q.answer}</div>
              <div className="judge-btns">
                <button className="judge-btn" onClick={() => judge(true)}>✅ صح</button>
                <button className="judge-btn none" onClick={() => judge(false)}>❌ غلط</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}