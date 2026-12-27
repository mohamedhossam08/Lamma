import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { sfx, cheer, toggleMute, isMuted } from './sound'
import { truthOrDare, todLevels } from './data/truthOrDare'
import { bonusTruthOrDare } from './data/bonusPacks'
import { hasPack } from './data/shop'
import { pickUnseenOne, loadRoster, saveRoster } from './utils'

const SEEN_KEY = 'lamma_seen_tod'

export default function TruthOrDare({ onBack, onEarn }) {
  const [stage, setStage] = useState('setup') // setup | pick | choose | card | final
  const [names, setNames] = useState(() => loadRoster(['أحمد', 'سارة', 'يوسف']))
  const [level, setLevel] = useState('all')
  const [pickMode, setPickMode] = useState('spin') // spin | order
  const [rounds, setRounds] = useState(10)
  const [muted, setMuted] = useState(isMuted())

  const [round, setRound] = useState(0)
  const [current, setCurrent] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [card, setCard] = useState(null)
  const [points, setPoints] = useState([])
  const [skips, setSkips] = useState([])
  const spinTimerRef = useRef(null)
  const vipActive = hasPack('pack_tod')
  const allCards = vipActive ? [...truthOrDare, ...bonusTruthOrDare] : truthOrDare

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) clearInterval(spinTimerRef.current)
    }
  }, [])

  function start() {
    const cleaned = names.map((s) => s.trim()).filter(Boolean)
    if (cleaned.length < 2) return
    saveRoster(cleaned)
    setNames(cleaned)
    setRound(0)
    setCurrent(0)
    setPoints(Array(cleaned.length).fill(0))
    setSkips(Array(cleaned.length).fill(0))
    setCard(null)
    sfx.start()
    setStage(pickMode === 'spin' ? 'pick' : 'choose')
  }

  function spinPicker() {
    if (spinning) return
    setSpinning(true)
    let ticks = 0
    const maxTicks = 14 + Math.floor(Math.random() * 8)
    let cur = Math.floor(Math.random() * names.length)

    spinTimerRef.current = setInterval(() => {
      cur = (cur + 1) % names.length
      setCurrent(cur)
      sfx.tick()
      ticks++
      if (ticks >= maxTicks) {
        clearInterval(spinTimerRef.current)
        spinTimerRef.current = null
        setSpinning(false)
        sfx.correct()
        setTimeout(() => setStage('choose'), 450)
      }
    }, 95)
  }

  function chooseType(type) {
    const pickedType =
      type === 'random' ? (Math.random() < 0.5 ? 'truth' : 'dare') : type
    const pool = allCards.filter(
      (item) => (level === 'all' || item[1] === level) && item[2] === pickedType
    )
    const fallbackPool = allCards.filter((item) => item[2] === pickedType)
    const chosen = pickUnseenOne(pool.length ? pool : fallbackPool, SEEN_KEY)
    setCard(chosen)
    sfx.start()
    setStage('card')
  }

  function complete(didIt) {
    if (didIt) {
      const gain = card[1] === 'bold' ? 3 : card[1] === 'mid' ? 2 : 1
      setPoints((prev) => prev.map((v, i) => (i === current ? v + gain : v)))
      sfx.correct()
      cheer('fast')
      onEarn(gain * 5)
    } else {
      setSkips((prev) => prev.map((v, i) => (i === current ? v + 1 : v)))
      sfx.wrong()
    }

    if (round + 1 >= rounds) {
      sfx.win()
      cheer('win')
      setStage('final')
      return
    }

    const nextRound = round + 1
    setRound(nextRound)
    if (pickMode === 'order') {
      setCurrent((current + 1) % names.length)
      setStage('choose')
    } else {
      setStage('pick')
    }
  }

  const levelLabel = { light: '😄 خفيف', mid: '😈 متوسط', bold: '🔥 جريء' }
  const muteBtn = (
    <button className="mute" onClick={() => setMuted(toggleMute())}>
      {muted ? '🔇' : '🔊'}
    </button>
  )

  if (stage === 'setup') {
    return (
      <div className="screen">
        {muteBtn}
        <button className="back" onClick={onBack}>← رجوع</button>
        <h2>🎯 تحديات ومواقف</h2>
        <p style={{ opacity: 0.85 }}>
          نفّذ التحدي أو اعترف بالحقيقة ({allCards.length} كارت)
          {vipActive && <span className="vip-pill"> 🌟 السهرة مفعّل</span>}
        </p>

        <h3>الشلة</h3>
        <div className="names">
          {names.map((n, i) => (
            <div className="name-row" key={i}>
              <input
                value={n}
                onChange={(e) => setNames(names.map((x, k) => (k === i ? e.target.value : x)))}
              />
              {names.length > 2 && (
                <button className="x" onClick={() => setNames(names.filter((_, k) => k !== i))}>
                  ✕
                </button>
              )}
            </div>
          ))}
          {names.length < 10 && (
            <button className="chip" onClick={() => setNames([...names, 'لاعب ' + (names.length + 1)])}>
              + إضافة لاعب
            </button>
          )}
        </div>

        <h3>اختيار الدور</h3>
        <div className="chips">
          <button
            className={'chip' + (pickMode === 'spin' ? ' on' : '')}
            onClick={() => setPickMode('spin')}
          >
            🎰 عشوائي (لفّ العجلة)
          </button>
          <button
            className={'chip' + (pickMode === 'order' ? ' on' : '')}
            onClick={() => setPickMode('order')}
          >
            🔁 بالترتيب
          </button>
        </div>

        <h3>المستوى</h3>
        <div className="chips">
          {todLevels.map((l) => (
            <button
              key={l.id}
              className={'chip' + (level === l.id ? ' on' : '')}
              onClick={() => setLevel(l.id)}
            >
              {l.icon} {l.name}
            </button>
          ))}
        </div>

        <h3>عدد الجولات</h3>
        <div className="chips">
          {[6, 10, 15, 20].map((c) => (
            <button key={c} className={'chip' + (rounds === c ? ' on' : '')} onClick={() => setRounds(c)}>
              {c}
            </button>
          ))}
        </div>

        <button className="btn-play big" onClick={start}>يلا نلعب 🎯</button>
      </div>
    )
  }

  if (stage === 'pick') {
    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>جولة {round + 1} / {rounds}</span>
        </div>
        <h2>مين اللي عليه الدور؟ 🎰</h2>
        <div className="spinner-grid">
          {names.map((n, i) => (
            <div key={i} className={'spinner-chip' + (i === current ? ' active' : '')}>
              {n}
            </div>
          ))}
        </div>
        <button className="btn-play big" disabled={spinning} onClick={spinPicker}>
          {spinning ? 'بتلف... 🎲' : 'لفّ واختار! 🎰'}
        </button>
      </div>
    )
  }

  if (stage === 'choose') {
    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>جولة {round + 1} / {rounds}</span>
          <span className="timer">{points[current] || 0} نقطة</span>
        </div>
        <motion.div
          className="secret-pass-card"
          initial={{ scale: 0.88, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div style={{ fontSize: 56 }}>🎯</div>
          <h2>الدور على</h2>
          <div className="big-name">{names[current]}</div>
          <p className="muted-small">اختار مصيرك بنفسك!</p>
          <div className="tod-choices">
            <motion.button
              className="tod-btn truth"
              whileTap={{ scale: 0.94 }}
              onClick={() => chooseType('truth')}
            >
              <span>🤫</span>
              <strong>اعترف (صراحة)</strong>
            </motion.button>
            <motion.button
              className="tod-btn dare"
              whileTap={{ scale: 0.94 }}
              onClick={() => chooseType('dare')}
            >
              <span>🔥</span>
              <strong>نفّذ (تحدي)</strong>
            </motion.button>
          </div>
          <button className="chip" style={{ marginTop: 12 }} onClick={() => chooseType('random')}>
            🎲 فاجئني (عشوائي)
          </button>
        </motion.div>
      </div>
    )
  }

  if (stage === 'card') {
    const isTruth = card[2] === 'truth'
    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>جولة {round + 1} / {rounds}</span>
          <span className={'badge ' + (card[1] === 'bold' ? 'hard' : card[1] === 'mid' ? 'medium' : 'easy')}>
            {levelLabel[card[1]]}
          </span>
        </div>
        <div className="turn">الدور على: <strong>{names[current]}</strong></div>
        <motion.div
          key={card[0]}
          className={'tod-card ' + card[2]}
          initial={{ rotateY: 90, opacity: 0 }}
          animate={{ rotateY: 0, opacity: 1 }}
          transition={{ duration: 0.35 }}
        >
          <div className="tod-card-type">{isTruth ? '🤫 صراحة' : '🔥 تحدي'}</div>
          <p className="tod-card-text">{card[3]}</p>
        </motion.div>
        <div className="judge-btns" style={{ marginTop: 18 }}>
          <motion.button
            className="judge-btn"
            style={{ fontSize: 18, padding: '14px 24px' }}
            whileTap={{ scale: 0.94 }}
            onClick={() => complete(true)}
          >
            ✅ {isTruth ? 'اعترف!' : 'نفّذها!'}
          </motion.button>
          <motion.button
            className="judge-btn none"
            style={{ fontSize: 18, padding: '14px 24px' }}
            whileTap={{ scale: 0.94 }}
            onClick={() => complete(false)}
          >
            🐔 انسحب (سكيب)
          </motion.button>
        </div>
        <button className="chip" style={{ marginTop: 12 }} onClick={() => chooseType(card[2])}>
          🔄 غيّر الكارت
        </button>
      </div>
    )
  }

  const ranking = names
    .map((p, i) => ({ p, i, pts: points[i] || 0, sk: skips[i] || 0 }))
    .sort((a, b) => b.pts - a.pts || a.sk - b.sk)
  const medals = ['👑', '🥈', '🥉']

  return (
    <div className="screen">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
        <div style={{ fontSize: 78 }}>🏆</div>
        <h2>أشجع واحد في اللمّة: {ranking[0].p} 👑</h2>
      </motion.div>
      <div className="board">
        {ranking.map((r, k) => (
          <div key={r.i} className="board-row">
            <span>{medals[k] || k + 1} {r.p}</span>
            <span>
              <strong style={{ color: '#ffd60a' }}>{r.pts} نقطة</strong>
              {r.sk > 0 && <small style={{ opacity: 0.7 }}> • {r.sk} سكيب</small>}
            </span>
          </div>
        ))}
      </div>
      <button className="btn-play big" onClick={start}>العب تاني 🔁</button>
      <button className="back" onClick={() => setStage('setup')}>تغيير الإعدادات</button>
      <button className="back" onClick={onBack}>الرئيسية</button>
    </div>
  )
}
