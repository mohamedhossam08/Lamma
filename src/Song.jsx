import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { sfx, cheer, toggleMute, isMuted } from './sound'
import { loadRoster, saveRoster } from './utils'
import { songs, singers } from './data/songs'

const SEEN_KEY = 'lamma_seen_songs'
const TIME = 15
const REWARD = { easy: 10, medium: 20, hard: 30 }
const LABEL = { easy: '😊 سهل', medium: '🤔 متوسط', hard: '🔥 صعب' }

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

function pick(diff, wanted) {
  const pool = songs.filter((s) => diff === 'mix' || s[3] === diff)
  const count = Math.min(wanted, pool.length)
  let seen = load()
  let fresh = pool.filter((s) => !seen.includes(s[0]))
  let chosen
  if (fresh.length >= count) {
    chosen = shuffle(fresh).slice(0, count)
  } else {
    const others = shuffle(pool.filter((s) => !fresh.includes(s)))
    chosen = [...shuffle(fresh), ...others.slice(0, count - fresh.length)]
    const ids = pool.map((s) => s[0])
    seen = seen.filter((id) => !ids.includes(id))
  }
  localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, ...chosen.map((s) => s[0])]))

  return chosen.map(([id, title, singer, d]) => {
    const wrong = shuffle(singers.filter((x) => x !== singer)).slice(0, 3)
    const options = shuffle([singer, ...wrong])
    return { id, title, singer, diff: d, options, answer: options.indexOf(singer) }
  })
}

export default function Song({ onBack, onEarn }) {
  const [stage, setStage] = useState('setup')
  const [names, setNames] = useState(() => loadRoster(['لاعب 1', 'لاعب 2']))
  const [solo, setSolo] = useState(true)
  const [diff, setDiff] = useState('mix')
  const [count, setCount] = useState(10)
  const [muted, setMuted] = useState(isMuted())

  const [list, setList] = useState([])
  const [idx, setIdx] = useState(0)
  const [turn, setTurn] = useState(0)
  const [points, setPoints] = useState([])
  const [streaks, setStreaks] = useState([])
  const [chosen, setChosen] = useState(null)
  const [timeLeft, setTimeLeft] = useState(TIME)
  const [gain, setGain] = useState(0)

  const players = solo ? ['أنت'] : names
  const q = list[idx]

  useEffect(() => {
    if (stage !== 'play' || chosen !== null) return
    if (timeLeft <= 0) {
      answer(-1)
      return
    }
    if (timeLeft <= 5) sfx.tick()
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, chosen, timeLeft])

  useEffect(() => {
    if (chosen === null) return
    const t = setTimeout(() => {
      if (idx + 1 >= list.length) {
        sfx.win()
        cheer('win')
        setStage('result')
      } else {
        setIdx((i) => i + 1)
        setTurn((x) => (x + 1) % players.length)
        setChosen(null)
        setGain(0)
        setTimeLeft(TIME)
      }
    }, 1700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosen])

  function start() {
    if (!solo) saveRoster(names)
    const n = players.length
    setList(pick(diff, count))
    setIdx(0)
    setTurn(0)
    setPoints(Array(n).fill(0))
    setStreaks(Array(n).fill(0))
    setChosen(null)
    setGain(0)
    setTimeLeft(TIME)
    sfx.start()
    setStage('play')
  }

  function answer(i) {
    if (chosen !== null) return
    setChosen(i)
    if (i === q.answer) {
      const pts = Math.round(40 + (Math.max(0, timeLeft) / TIME) * 60)
      const ns = streaks[turn] + 1
      const total = pts + (ns >= 3 ? 20 : 0)
      sfx.correct()
      setGain(total)
      setPoints((p) => p.map((v, k) => (k === turn ? v + total : v)))
      setStreaks((s) => s.map((v, k) => (k === turn ? ns : v)))
      if (ns >= 3) cheer('combo')
      onEarn(REWARD[q.diff])
    } else {
      sfx.wrong()
      setStreaks((s) => s.map((v, k) => (k === turn ? 0 : v)))
    }
  }

  const ranking = useMemo(
    () =>
      players
        .map((p, i) => ({ p, i, pts: points[i] || 0 }))
        .sort((a, b) => b.pts - a.pts || a.i - b.i),
    [players, points]
  )
  const top = Math.max(1, ...ranking.map((r) => r.pts))
  const medals = ['👑', '🥈', '🥉']

  const muteBtn = <button className="mute" onClick={() => setMuted(toggleMute())}>{muted ? '🔇' : '🔊'}</button>

  if (stage === 'setup') {
    return (
      <div className="screen">
        {muteBtn}
        <button className="back" onClick={onBack}>← رجوع</button>
        <h2>🎧 خمّن المغني</h2>
        <p style={{ opacity: 0.85 }}>مين غنّى الأغنية دي؟ ({songs.length} أغنية)</p>

        <h3>طريقة اللعب</h3>
        <div className="chips">
          <button className={'chip' + (solo ? ' on' : '')} onClick={() => setSolo(true)}>🙋 فرد</button>
          <button className={'chip' + (!solo ? ' on' : '')} onClick={() => setSolo(false)}>👥 لاعبين</button>
        </div>

        {!solo && (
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
              <button className="chip" onClick={() => setNames([...names, 'لاعب ' + (names.length + 1)])}>+ إضافة لاعب</button>
            )}
          </div>
        )}

        <h3>الصعوبة</h3>
        <div className="chips">
          {[['mix', '🎲 مزيج'], ['easy', '😊 سهل'], ['medium', '🤔 متوسط'], ['hard', '🔥 صعب']].map(([id, l]) => (
            <button key={id} className={'chip' + (diff === id ? ' on' : '')} onClick={() => setDiff(id)}>{l}</button>
          ))}
        </div>

        <h3>عدد الأسئلة</h3>
        <div className="chips">
          {[5, 10, 15, 20].map((n) => (
            <button key={n} className={'chip' + (count === n ? ' on' : '')} onClick={() => setCount(n)}>{n}</button>
          ))}
        </div>

        <button className="btn-play big" onClick={start}>يلا نلعب 🎧</button>
      </div>
    )
  }

  if (stage === 'result') {
    return (
      <div className="screen">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
          <div style={{ fontSize: 80 }}>🏆</div>
          <h2>{solo ? `جمعت ${points[0]} نقطة!` : `الفايز: ${ranking[0].p} 👑`}</h2>
        </motion.div>
        <div className="board">
          {ranking.map((r, k) => (
            <div className="board-row" key={r.i}>
              <span>{medals[k] || k + 1} {r.p}</span>
              <strong>{r.pts}</strong>
            </div>
          ))}
        </div>
        <button className="btn-play big" onClick={() => setStage('setup')}>العب تاني 🔁</button>
        <button className="back" onClick={onBack}>الرئيسية</button>
      </div>
    )
  }

  return (
    <div className="screen">
      {muteBtn}
      {!solo && (
        <div className="leaderboard">
          <div className="lb-title">🏆 لوحة الصدارة</div>
          {ranking.map((r, k) => (
            <motion.div layout key={r.i} className={'lb-row' + (k === 0 ? ' first' : '') + (r.i === turn ? ' cur' : '')}>
              <span className="lb-pos">{medals[k] || k + 1}</span>
              <div className="lb-main">
                <div className="lb-line">
                  <span className="lb-name">{r.p}</span>
                  <strong style={{ color: '#ffd60a' }}>{r.pts}</strong>
                </div>
                <div className="lb-bar">
                  <motion.div className="lb-fill" animate={{ width: (r.pts / top) * 100 + '%' }} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <div className="play-top">
        <span>سؤال {idx + 1} / {list.length}</span>
        <span className={'badge ' + q.diff}>{LABEL[q.diff]}</span>
        <span className={'timer' + (timeLeft <= 5 ? ' danger' : '')}>⏱ {timeLeft}</span>
      </div>

      {!solo && <div className="turn">الدور على: <strong>{players[turn]}</strong></div>}
      {solo && points[0] > 0 && <div className="turn">🎯 {points[0]} نقطة</div>}

      <motion.h2 key={q.id} className="question" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        🎵 مين غنّى أغنية «{q.title}»؟
      </motion.h2>

      <div className="options">
        {q.options.map((o, i) => {
          let cls = 'option'
          if (chosen !== null) {
            if (i === q.answer) cls += ' right'
            else if (i === chosen) cls += ' wrong'
          }
          return (
            <motion.button key={i} className={cls} whileTap={{ scale: 0.95 }} onClick={() => answer(i)}>
              {o}
            </motion.button>
          )
        })}
      </div>

      {chosen !== null && gain > 0 && <div className="gain">+{gain} نقطة</div>}
    </div>
  )
}