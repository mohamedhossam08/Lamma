import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { sfx, cheer, toggleMute, isMuted } from './sound'
import { lieFacts, storyPrompts } from './data/lieFacts'
import { pickUnseenMany, loadRoster, saveRoster } from './utils'

const SEEN_FACTS = 'lamma_seen_lie_facts'
const SEEN_STORIES = 'lamma_seen_lie_stories'
const FACT_TIME = 15

export default function LieOrTruth({ onBack, onEarn }) {
  const [stage, setStage] = useState('setup') // setup | playFacts | playStory | final
  const [mode, setMode] = useState('facts') // facts | stories
  const [solo, setSolo] = useState(false)
  const [names, setNames] = useState(() => loadRoster(['أحمد', 'سارة', 'يوسف']))
  const [count, setCount] = useState(10)
  const [muted, setMuted] = useState(isMuted())

  // Facts mode state
  const [facts, setFacts] = useState([])
  const [idx, setIdx] = useState(0)
  const [turn, setTurn] = useState(0)
  const [points, setPoints] = useState([])
  const [streaks, setStreaks] = useState([])
  const [answered, setAnswered] = useState(null) // true | false | 'timeout'
  const [timeLeft, setTimeLeft] = useState(FACT_TIME)

  // Story mode state
  const [stories, setStories] = useState([])
  const [storyStage, setStoryStage] = useState('tell') // tell | judge
  const [caughtVotes, setCaughtVotes] = useState([]) // indices who guessed right

  const activePlayers = mode === 'facts' && solo ? ['أنت'] : names
  const fact = facts[idx]

  useEffect(() => {
    if (stage !== 'playFacts' || answered !== null) return
    const t = setTimeout(() => {
      if (timeLeft <= 1) {
        sfx.wrong()
        setTimeLeft(0)
        setStreaks((s) => s.map((v, k) => (k === turn ? 0 : v)))
        setAnswered('timeout')
      } else {
        if (timeLeft <= 6) sfx.tick()
        setTimeLeft((s) => s - 1)
      }
    }, 1000)
    return () => clearTimeout(t)
  }, [stage, answered, timeLeft, turn])

  function start() {
    let cleaned = ['أنت']
    if (!(mode === 'facts' && solo)) {
      cleaned = names.map((s) => s.trim()).filter(Boolean)
      if (cleaned.length < 2) return
      saveRoster(cleaned)
      setNames(cleaned)
    }

    setIdx(0)
    setTurn(0)
    setPoints(Array(cleaned.length).fill(0))
    setStreaks(Array(cleaned.length).fill(0))
    setAnswered(null)
    setTimeLeft(FACT_TIME)
    setStoryStage('tell')
    setCaughtVotes([])

    sfx.start()

    if (mode === 'facts') {
      setFacts(pickUnseenMany(lieFacts, SEEN_FACTS, count))
      setStage('playFacts')
    } else {
      const rounds = Math.min(count, storyPrompts.length)
      setStories(pickUnseenMany(storyPrompts, SEEN_STORIES, rounds, (s) => s))
      setStage('playStory')
    }
  }

  function guessFact(val) {
    if (answered !== null) return
    setAnswered(val)
    const correct = val === fact[2]
    if (correct) {
      const ns = streaks[turn] + 1
      const pts = 50 + timeLeft * 3 + (ns >= 3 ? 25 : 0)
      setPoints((p) => p.map((v, i) => (i === turn ? v + pts : v)))
      setStreaks((s) => s.map((v, i) => (i === turn ? ns : v)))
      sfx.correct()
      if (ns >= 3) cheer('combo')
      onEarn(15)
    } else {
      setStreaks((s) => s.map((v, i) => (i === turn ? 0 : v)))
      sfx.wrong()
    }
  }

  function nextFact() {
    if (idx + 1 >= facts.length) {
      sfx.win()
      cheer('win')
      setStage('final')
    } else {
      setIdx(idx + 1)
      setTurn((turn + 1) % activePlayers.length)
      setAnswered(null)
      setTimeLeft(FACT_TIME)
    }
  }

  function toggleCatcher(i) {
    setCaughtVotes((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    )
  }

  function finishStoryRound() {
    const guessersCount = names.length - 1
    const fooledAll = caughtVotes.length === 0
    const fooledCount = guessersCount - caughtVotes.length

    setPoints((prev) =>
      prev.map((v, i) => {
        if (i === turn) {
          // نقطة لكل شخص اتخدع + بونص لو خدع الكل
          return v + fooledCount + (fooledAll ? 1 : 0)
        }
        return caughtVotes.includes(i) ? v + 1 : v
      })
    )

    if (fooledAll) {
      cheer('combo')
      sfx.correct()
    } else {
      sfx.correct()
    }
    onEarn(15)

    if (idx + 1 >= stories.length) {
      sfx.win()
      cheer('win')
      setStage('final')
    } else {
      setIdx(idx + 1)
      setTurn((turn + 1) % names.length)
      setStoryStage('tell')
      setCaughtVotes([])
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
        <h2>🤥 اكذب أو صدّق</h2>
        <p style={{ opacity: 0.85 }}>اكشف الكدبة أو خدع شلّتك بموهبتك في الكذب!</p>

        <h3>نوع اللعبة</h3>
        <div className="chips">
          <button
            className={'chip' + (mode === 'facts' ? ' on' : '')}
            onClick={() => setMode('facts')}
          >
            🧠 حقائق ولا كدب ({lieFacts.length})
          </button>
          <button
            className={'chip' + (mode === 'stories' ? ' on' : '')}
            onClick={() => setMode('stories')}
          >
            🎭 حقيقتين وكدبة (مع الشلة)
          </button>
        </div>

        {mode === 'facts' && (
          <>
            <h3>عدد اللاعبين</h3>
            <div className="chips">
              <button className={'chip' + (solo ? ' on' : '')} onClick={() => setSolo(true)}>
                🙋 فردي
              </button>
              <button className={'chip' + (!solo ? ' on' : '')} onClick={() => setSolo(false)}>
                👥 مع الشلة
              </button>
            </div>
          </>
        )}

        {!(mode === 'facts' && solo) && (
          <>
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
          </>
        )}

        <h3>عدد الجولات</h3>
        <div className="chips">
          {[5, 8, 10, 15].map((c) => (
            <button key={c} className={'chip' + (count === c ? ' on' : '')} onClick={() => setCount(c)}>
              {c}
            </button>
          ))}
        </div>

        <button className="btn-play big" onClick={start}>يلا نبدأ 🤥</button>
      </div>
    )
  }

  if (stage === 'playFacts') {
    const isRight = answered === fact[2]
    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>جولة {idx + 1} / {facts.length}</span>
          <span className={'timer' + (timeLeft <= 5 ? ' danger' : '')}>⏱ {timeLeft}</span>
        </div>

        {!solo && <div className="turn">الدور على: <strong>{activePlayers[turn]}</strong></div>}
        {solo && <div className="turn">🎯 {points[0] || 0} نقطة</div>}

        <motion.div
          key={fact[0]}
          className="tod-card truth"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="tod-card-type">صدق ولا كدب؟</div>
          <p className="tod-card-text">{fact[1]}</p>
        </motion.div>

        {answered === null ? (
          <div className="tod-choices" style={{ marginTop: 18 }}>
            <motion.button
              className="tod-btn"
              style={{ background: 'linear-gradient(135deg, #06d6a0, #0d9488)' }}
              whileTap={{ scale: 0.94 }}
              onClick={() => guessFact(true)}
            >
              <span>✅</span>
              <strong>حقيقة!</strong>
            </motion.button>
            <motion.button
              className="tod-btn"
              style={{ background: 'linear-gradient(135deg, #ef4444, #be123c)' }}
              whileTap={{ scale: 0.94 }}
              onClick={() => guessFact(false)}
            >
              <span>❌</span>
              <strong>كدبة!</strong>
            </motion.button>
          </div>
        ) : (
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{ marginTop: 16 }}
          >
            <div
              className="answer-box"
              style={{
                background: isRight ? '#06d6a0' : '#ff4d4d',
                color: isRight ? '#053b2e' : 'white',
                fontSize: 22,
              }}
            >
              {answered === 'timeout'
                ? '⏰ خلص الوقت!'
                : isRight
                  ? '🎉 إجابة صح!'
                  : '😅 غلطت المرة دي!'}
            </div>
            <p className="statement" style={{ textAlign: 'center', marginTop: 10 }}>
              {fact[3]}
            </p>
            <button className="btn-play big" onClick={nextFact}>
              {idx + 1 >= facts.length ? 'النتيجة النهائية 🏆' : 'اللي بعده 👉'}
            </button>
          </motion.div>
        )}
      </div>
    )
  }

  if (stage === 'playStory') {
    const prompt = stories[idx]
    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>جولة {idx + 1} / {stories.length}</span>
        </div>
        <div className="turn">الراوي: <strong>{names[turn]}</strong></div>

        <motion.div
          key={idx}
          className="tod-card dare"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="tod-card-type">🎭 حقيقتين وكدبة</div>
          <p className="tod-card-text">{prompt}</p>
        </motion.div>

        {storyStage === 'tell' ? (
          <div className="secret-pass-card" style={{ marginTop: 14 }}>
            <p style={{ lineHeight: 1.7 }}>
              يا <strong>{names[turn]}</strong> احكي 3 جمل بصوت عالي (اتنين حقيقة وواحدة كدب) بنفس النبرة!
              <br />
              ولما تخلصوا نقاش، دوس الزر عشان نسجل مين كشف الكدبة.
            </p>
            <button className="btn-play big" onClick={() => setStoryStage('judge')}>
              خلصنا! كشف الكدبة 👁️
            </button>
          </div>
        ) : (
          <div className="judge-box" style={{ marginTop: 16 }}>
            <p>
              <strong>مين من الشلة كشف الكدبة صح؟</strong>
              <br />
              <small className="muted-small">الراوي بياخد نقطة عن كل واحد اتخدع!</small>
            </p>
            <div className="chips" style={{ marginBottom: 14 }}>
              {names.map((n, i) => {
                if (i === turn) return null
                const picked = caughtVotes.includes(i)
                return (
                  <button
                    key={i}
                    className={'chip' + (picked ? ' on' : '')}
                    onClick={() => toggleCatcher(i)}
                  >
                    {picked ? '✅ ' : '⬜ '} {n}
                  </button>
                )
              })}
            </div>
            <button className="btn-play big" onClick={finishStoryRound}>
              {idx + 1 >= stories.length ? 'سجّل وانهي 🏆' : 'سجّل وكمل 👉'}
            </button>
          </div>
        )}
      </div>
    )
  }

  const ranking = activePlayers
    .map((p, i) => ({ p, i, pts: points[i] || 0 }))
    .sort((a, b) => b.pts - a.pts)
  const medals = ['👑', '🥈', '🥉']

  return (
    <div className="screen">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
        <div style={{ fontSize: 78 }}>🏆</div>
        <h2>
          {activePlayers.length === 1
            ? `جمعت ${points[0]} نقطة!`
            : `الفايز: ${ranking[0].p} 👑`}
        </h2>
      </motion.div>
      <div className="board">
        {ranking.map((r, k) => (
          <div key={r.i} className="board-row">
            <span>{medals[k] || k + 1} {r.p}</span>
            <strong style={{ color: '#ffd60a' }}>{r.pts} نقطة</strong>
          </div>
        ))}
      </div>
      <button className="btn-play big" onClick={start}>العب تاني 🔁</button>
      <button className="back" onClick={() => setStage('setup')}>تغيير الإعدادات</button>
      <button className="back" onClick={onBack}>الرئيسية</button>
    </div>
  )
}
