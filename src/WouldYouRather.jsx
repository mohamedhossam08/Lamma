import { useState } from 'react'
import { motion } from 'framer-motion'
import { sfx, cheer, toggleMute, isMuted } from './sound'
import { wyrQuestions, wyrCats } from './data/wouldYouRather'
import { bonusWouldYouRather } from './data/bonusPacks'
import { hasPack } from './data/shop'
import { pickUnseenMany, loadRoster, saveRoster } from './utils'

const SEEN_KEY = 'lamma_seen_wyr'

export default function WouldYouRather({ onBack, onEarn }) {
  const [stage, setStage] = useState('setup') // setup | pass | vote | reveal | final
  const [mode, setMode] = useState('group') // solo | group
  const [rule, setRule] = useState('majority') // majority | minority
  const [names, setNames] = useState(() => loadRoster(['أحمد', 'سارة', 'يوسف']))
  const [cat, setCat] = useState('all')
  const [count, setCount] = useState(10)
  const [muted, setMuted] = useState(isMuted())

  const [list, setList] = useState([])
  const [idx, setIdx] = useState(0)
  const [voter, setVoter] = useState(0)
  const [choices, setChoices] = useState([]) // 0 or 1 per voter
  const [points, setPoints] = useState([])
  const [soloChoice, setSoloChoice] = useState(null)
  const [soloPctA, setSoloPctA] = useState(50)

  const vipActive = hasPack('pack_wyr')
  const allQuestions = vipActive
    ? [...wyrQuestions, ...bonusWouldYouRather]
    : wyrQuestions
  const q = list[idx]

  function start() {
    let activeNames = ['أنت']
    if (mode === 'group') {
      activeNames = names.map((s) => s.trim()).filter(Boolean)
      if (activeNames.length < 2) return
      saveRoster(activeNames)
      setNames(activeNames)
    }
    const pool = allQuestions.filter((x) => cat === 'all' || x[1] === cat)
    const picked = pickUnseenMany(pool, SEEN_KEY, count)
    setList(picked)
    setIdx(0)
    setVoter(0)
    setChoices([])
    setSoloChoice(null)
    setPoints(Array(activeNames.length).fill(0))
    sfx.start()
    setStage(mode === 'group' ? 'pass' : 'vote')
  }

  function pickOption(opt) {
    sfx.tick()
    if (mode === 'solo') {
      setSoloChoice(opt)
      // نسبة افتراضية واقعية بين 28% و 72%
      const fakeA = 28 + Math.floor(Math.random() * 45)
      setSoloPctA(fakeA)
      onEarn(5)
      sfx.correct()
      setStage('reveal')
      return
    }

    const nextChoices = [...choices, opt]
    setChoices(nextChoices)

    if (voter + 1 >= names.length) {
      const cA = nextChoices.filter((c) => c === 0).length
      const cB = nextChoices.filter((c) => c === 1).length
      if (cA !== cB) {
        const winOpt =
          rule === 'majority' ? (cA > cB ? 0 : 1) : cA < cB ? 0 : 1
        setPoints((prev) => prev.map((v, i) => (nextChoices[i] === winOpt ? v + 1 : v)))
      }
      sfx.correct()
      onEarn(10)
      setStage('reveal')
    } else {
      setVoter(voter + 1)
      setStage('pass')
    }
  }

  function nextQuestion() {
    if (idx + 1 >= list.length) {
      sfx.win()
      cheer('win')
      setStage('final')
    } else {
      setIdx(idx + 1)
      setVoter(0)
      setChoices([])
      setSoloChoice(null)
      setStage(mode === 'group' ? 'pass' : 'vote')
    }
  }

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
        <h2>⚖️ لو خيّروك</h2>
        <p style={{ opacity: 0.85 }}>
          اختيارات صعبة ومجنونة ({allQuestions.length} موقف)
          {vipActive && <span className="vip-pill"> 🌟 إكستريم مفعّل</span>}
        </p>

        <h3>طريقة اللعب</h3>
        <div className="chips">
          <button className={'chip' + (mode === 'solo' ? ' on' : '')} onClick={() => setMode('solo')}>
            🙋 فردي
          </button>
          <button className={'chip' + (mode === 'group' ? ' on' : '')} onClick={() => setMode('group')}>
            👥 مع الشلة
          </button>
        </div>

        {mode === 'group' && (
          <>
            <h3>قانون النقط</h3>
            <div className="chips">
              <button
                className={'chip' + (rule === 'majority' ? ' on' : '')}
                onClick={() => setRule('majority')}
              >
                🤝 نقطة مع الأغلبية
              </button>
              <button
                className={'chip' + (rule === 'minority' ? ' on' : '')}
                onClick={() => setRule('minority')}
              >
                🦄 نقطة للمختلف (الأقلية)
              </button>
            </div>

            <h3>اللاعبين</h3>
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
          </>
        )}

        <h3>النوع</h3>
        <div className="chips">
          {wyrCats.map((c) => (
            <button
              key={c.id}
              className={'chip' + (cat === c.id ? ' on' : '')}
              onClick={() => setCat(c.id)}
            >
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        <h3>عدد المواقف</h3>
        <div className="chips">
          {[5, 10, 15, 20].map((c) => (
            <button key={c} className={'chip' + (count === c ? ' on' : '')} onClick={() => setCount(c)}>
              {c}
            </button>
          ))}
        </div>

        <button className="btn-play big" onClick={start}>يلا نبدأ ⚖️</button>
      </div>
    )
  }

  if (stage === 'pass') {
    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>موقف {idx + 1} / {list.length}</span>
          <span className="timer">{voter + 1} / {names.length}</span>
        </div>
        <motion.div
          key={`${idx}-${voter}`}
          className="secret-pass-card"
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div style={{ fontSize: 64 }}>⚖️</div>
          <h2>الدور على</h2>
          <div className="big-name">{names[voter]}</div>
          <p className="muted-small">اختار من غير ما تتأثر برأي الباقي</p>
          <button className="btn-play big" onClick={() => setStage('vote')}>
            جاهز، اعرض الاختيارات
          </button>
        </motion.div>
      </div>
    )
  }

  if (stage === 'vote') {
    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>موقف {idx + 1} / {list.length}</span>
          {mode === 'group' && <span className="turn-pill">{names[voter]}</span>}
        </div>
        <h2 className="question" style={{ minHeight: 40 }}>لو خيّروك...</h2>
        <div className="wyr-grid">
          <motion.button
            className="wyr-card a"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => pickOption(0)}
          >
            <span className="wyr-tag">أ</span>
            <span>{q[2]}</span>
          </motion.button>
          <div className="wyr-vs">ولا</div>
          <motion.button
            className="wyr-card b"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => pickOption(1)}
          >
            <span className="wyr-tag">ب</span>
            <span>{q[3]}</span>
          </motion.button>
        </div>
      </div>
    )
  }

  if (stage === 'reveal') {
    const cA = choices.filter((c) => c === 0).length
    const cB = choices.filter((c) => c === 1).length
    const total = Math.max(1, cA + cB)
    const pctA = mode === 'solo' ? soloPctA : Math.round((cA / total) * 100)
    const pctB = 100 - pctA
    const votersA = names.filter((_, i) => choices[i] === 0)
    const votersB = names.filter((_, i) => choices[i] === 1)

    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>موقف {idx + 1} / {list.length}</span>
        </div>
        <h2>النتيجة ⚖️</h2>
        <div className="wyr-grid">
          <div className={'wyr-card a revealed' + (mode === 'solo' && soloChoice === 0 ? ' picked' : '')}>
            <div className="wyr-pct">{pctA}%</div>
            <span>{q[2]}</span>
            {mode === 'group' && votersA.length > 0 && (
              <small className="wyr-voters">{votersA.join('، ')}</small>
            )}
          </div>
          <div className={'wyr-card b revealed' + (mode === 'solo' && soloChoice === 1 ? ' picked' : '')}>
            <div className="wyr-pct">{pctB}%</div>
            <span>{q[3]}</span>
            {mode === 'group' && votersB.length > 0 && (
              <small className="wyr-voters">{votersB.join('، ')}</small>
            )}
          </div>
        </div>

        <div className="wyr-bar">
          <motion.div
            className="wyr-bar-a"
            initial={{ width: '50%' }}
            animate={{ width: `${pctA}%` }}
          />
          <motion.div
            className="wyr-bar-b"
            initial={{ width: '50%' }}
            animate={{ width: `${pctB}%` }}
          />
        </div>

        <button className="btn-play big" onClick={nextQuestion}>
          {idx + 1 >= list.length ? (mode === 'solo' ? 'خلصنا! 🎉' : 'النتيجة النهائية 🏆') : 'الموقف اللي بعده 👉'}
        </button>
      </div>
    )
  }

  const ranking = names
    .map((p, i) => ({ p, i, pts: points[i] || 0 }))
    .sort((a, b) => b.pts - a.pts)
  const medals = ['👑', '🥈', '🥉']

  return (
    <div className="screen">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
        <div style={{ fontSize: 78 }}>🏆</div>
        <h2>
          {mode === 'solo'
            ? 'خلصت كل المواقف! أنت صاحب رأي 💪'
            : `الفايز: ${ranking[0].p} 👑`}
        </h2>
      </motion.div>

      {mode === 'group' && (
        <div className="board">
          {ranking.map((r, k) => (
            <div key={r.i} className="board-row">
              <span>{medals[k] || k + 1} {r.p}</span>
              <strong style={{ color: '#ffd60a' }}>{r.pts} نقطة</strong>
            </div>
          ))}
        </div>
      )}

      <button className="btn-play big" onClick={start}>العب تاني 🔁</button>
      <button className="back" onClick={() => setStage('setup')}>تغيير الإعدادات</button>
      <button className="back" onClick={onBack}>الرئيسية</button>
    </div>
  )
}
