import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { sfx, cheer, toggleMute, isMuted } from './sound'
import { spyWords, spyCats, spyTips } from './data/spyWords'
import { bonusSpyWords } from './data/bonusPacks'
import { hasPack } from './data/shop'
import { pickUnseenOne, shuffle, loadRoster, saveRoster } from './utils'

const SEEN_KEY = 'lamma_seen_spy'

function catName(id) {
  const c = spyCats.find((x) => x.id === id)
  return c ? c.icon + ' ' + c.name : ''
}

function fmt(s) {
  const m = Math.floor(s / 60)
  return m + ':' + String(s % 60).padStart(2, '0')
}

export default function Spy({ onBack, onEarn }) {
  const [stage, setStage] = useState('setup') // setup | pass | revealRole | discuss | vote | guessWord | result
  const [names, setNames] = useState(() => loadRoster(['أحمد', 'سارة', 'يوسف', 'مريم']))
  const [cat, setCat] = useState('all')
  const [spyCount, setSpyCount] = useState(1)
  const [duration, setDuration] = useState(120)
  const [muted, setMuted] = useState(isMuted())

  const [wordEntry, setWordEntry] = useState(null) // [id, cat, word]
  const [spies, setSpies] = useState([]) // indices
  const [curPlayer, setCurPlayer] = useState(0)
  const [timeLeft, setTimeLeft] = useState(120)
  const [paused, setPaused] = useState(false)
  const [tip, setTip] = useState('')
  const [firstAsker, setFirstAsker] = useState(0)
  const [accused, setAccused] = useState(null)
  const [guessOptions, setGuessOptions] = useState([])
  const [outcome, setOutcome] = useState(null) // { winner: 'team'|'spy', msg }
  const [scores, setScores] = useState([])

  const [vipActive] = useState(() => hasPack('pack_spy'))
  const allSpyWords = vipActive ? [...spyWords, ...bonusSpyWords] : spyWords

  useEffect(() => {
    if (stage !== 'discuss' || paused) return
    if (timeLeft <= 0) {
      sfx.wrong()
      return
    }
    if (timeLeft <= 10) sfx.tick()
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [stage, paused, timeLeft])

  function startRound(keepScores = false) {
    const cleaned = names.map((s) => s.trim()).filter(Boolean)
    if (cleaned.length < 3) return
    saveRoster(cleaned)
    setNames(cleaned)

    const actualSpies = cleaned.length >= 5 ? Math.min(spyCount, 2) : 1
    const pool = allSpyWords.filter((w) => cat === 'all' || w[1] === cat)
    const chosenWord = pickUnseenOne(pool, SEEN_KEY)
    const indices = shuffle(cleaned.map((_, i) => i)).slice(0, actualSpies)

    setWordEntry(chosenWord)
    setSpies(indices)
    setCurPlayer(0)
    setTimeLeft(duration)
    setPaused(false)
    setTip(shuffle(spyTips)[0])
    setFirstAsker(shuffle(cleaned.map((_, i) => i))[0])
    setAccused(null)
    setOutcome(null)
    if (!keepScores || scores.length !== cleaned.length) {
      setScores(Array(cleaned.length).fill(0))
    }

    sfx.start()
    setStage('pass')
  }

  function nextPlayerReveal() {
    if (curPlayer + 1 >= names.length) {
      sfx.start()
      setStage('discuss')
    } else {
      setCurPlayer(curPlayer + 1)
      setStage('pass')
    }
  }

  function handleVote(i) {
    setAccused(i)
    const caughtSpy = spies.includes(i)
    if (caughtSpy) {
      sfx.correct()
      // اعطي الجاسوس فرصة أخيرة يخمّن الكلمة!
      const sameCat = allSpyWords.filter(
        (w) => w[1] === wordEntry[1] && w[2] !== wordEntry[2]
      )
      const decoys = shuffle(sameCat).slice(0, 5).map((w) => w[2])
      setGuessOptions(shuffle([wordEntry[2], ...decoys]))
      setStage('guessWord')
    } else {
      sfx.wrong()
      setScores((prev) => prev.map((v, idx) => (spies.includes(idx) ? v + 2 : v)))
      setOutcome({
        winner: 'spy',
        msg: `غلط! ${names[i]} كان بريء 😅 — اللي برا السالفة: ${spies.map((s) => names[s]).join(' و ')}`,
      })
      onEarn(10)
      setStage('result')
    }
  }

  function spyGuess(word) {
    if (word === wordEntry[2]) {
      sfx.win()
      cheer('combo')
      setScores((prev) => prev.map((v, idx) => (spies.includes(idx) ? v + 2 : v)))
      setOutcome({
        winner: 'spy',
        msg: `انكشف، بس الجاسوس (${names[accused]}) خمّن الكلمة صح وسرق الفوز! 🔥`,
      })
      onEarn(15)
    } else {
      sfx.win()
      cheer('win')
      setScores((prev) => prev.map((v, idx) => (!spies.includes(idx) ? v + 1 : v)))
      setOutcome({
        winner: 'team',
        msg: `مبروك للشلة! مسكتم الجاسوس ومخمّنش الكلمة (خمّن: ${word}) 🎉`,
      })
      onEarn(25)
    }
    setStage('result')
  }

  function newTip() {
    setTip(spyTips[Math.floor(Math.random() * spyTips.length)])
    sfx.tick()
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
        <h2>🕵️ برا السالفة</h2>
        <p style={{ opacity: 0.85 }}>
          الكل يعرف الكلمة ماعدا الجاسوس! اسألوا واكتشفوا مين ({allSpyWords.length} كلمة)
          {vipActive && <span className="vip-pill"> 🌟 برو مفعّل</span>}
        </p>

        <h3>الشلة (على الأقل 3)</h3>
        <div className="names">
          {names.map((n, i) => (
            <div className="name-row" key={i}>
              <input
                value={n}
                onChange={(e) => setNames(names.map((x, k) => (k === i ? e.target.value : x)))}
              />
              {names.length > 3 && (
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

        <h3>النوع</h3>
        <div className="chips">
          {spyCats.map((c) => (
            <button
              key={c.id}
              className={'chip' + (cat === c.id ? ' on' : '')}
              onClick={() => setCat(c.id)}
            >
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        {names.length >= 5 && (
          <>
            <h3>عدد الجواسيس</h3>
            <div className="chips">
              {[1, 2].map((c) => (
                <button
                  key={c}
                  className={'chip' + (spyCount === c ? ' on' : '')}
                  onClick={() => setSpyCount(c)}
                >
                  {c === 1 ? '🕵️ جاسوس واحد' : '🕵️🕵️ جاسوسين'}
                </button>
              ))}
            </div>
          </>
        )}

        <h3>وقت النقاش</h3>
        <div className="chips">
          {[60, 120, 180, 240].map((t) => (
            <button key={t} className={'chip' + (duration === t ? ' on' : '')} onClick={() => setDuration(t)}>
              {t / 60} {t === 60 ? 'دقيقة' : t === 120 ? 'دقيقتين' : 'دقائق'}
            </button>
          ))}
        </div>

        <button className="btn-play big" onClick={() => startRound(false)}>يلا نبدأ 🕵️</button>
      </div>
    )
  }

  if (stage === 'pass') {
    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>لاعب {curPlayer + 1} / {names.length}</span>
          <span>{catName(wordEntry[1])}</span>
        </div>
        <motion.div
          key={curPlayer}
          className="secret-pass-card"
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div style={{ fontSize: 64 }}>🤫</div>
          <h2>سلّم الموبايل لـ</h2>
          <div className="big-name">{names[curPlayer]}</div>
          <p className="muted-small">دوس الزر عشان تشوف دورك بس، ومحدش تاني يبص!</p>
          <button className="btn-play big" onClick={() => setStage('revealRole')}>
            اكشف دوري 👁️
          </button>
        </motion.div>
      </div>
    )
  }

  if (stage === 'revealRole') {
    const isSpy = spies.includes(curPlayer)
    return (
      <div className="screen">
        {muteBtn}
        <motion.div
          className={'role-card ' + (isSpy ? 'spy' : 'crew')}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div style={{ fontSize: 68 }}>{isSpy ? '🕵️' : '✅'}</div>
          <h2>{isSpy ? 'أنت برا السالفة!' : 'أنت مع الشلة'}</h2>
          <div className="role-meta">الفئة: {catName(wordEntry[1])}</div>
          {isSpy ? (
            <p style={{ lineHeight: 1.7 }}>
              متعرفش الكلمة! حاول تسمع إجابات الناس وتتصرف كأنك عارفها ومتتفضحش 😎
            </p>
          ) : (
            <>
              <div className="answer-box" style={{ fontSize: 32 }}>{wordEntry[2]}</div>
              <p className="muted-small">اسأل أسئلة ذكية من غير ما تكشف الكلمة للجاسوس</p>
            </>
          )}
          <button className="btn-play big" onClick={nextPlayerReveal}>
            {curPlayer + 1 >= names.length ? 'فهمت! ابدأ النقاش 🗣️' : 'تمام، أخفيت الدور 👉'}
          </button>
        </motion.div>
      </div>
    )
  }

  if (stage === 'discuss') {
    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>{catName(wordEntry[1])}</span>
          <span className={'timer' + (timeLeft <= 15 ? ' danger' : '')}>⏱ {fmt(timeLeft)}</span>
        </div>

        <motion.div className="secret-pass-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2>🗣️ وقت الأسئلة والنقاش</h2>
          <p>
            ابدأ بـ: <strong style={{ color: '#ffd60a' }}>{names[firstAsker]}</strong> يسأل أي حد!
          </p>
          <div className="tip-box">
            <small>💡 سؤال مقترح:</small>
            <strong>{tip}</strong>
          </div>
          <div className="clue-btns">
            <button className="chip" onClick={newTip}>🔄 سؤال تاني</button>
            <button className="chip" onClick={() => setPaused((p) => !p)}>
              {paused ? '▶️ كمّل الوقت' : '⏸️ وقّف مؤقتاً'}
            </button>
          </div>
          <button className="btn-play big" onClick={() => setStage('vote')}>
            جاهزين نصوّت! ⚖️
          </button>
        </motion.div>
      </div>
    )
  }

  if (stage === 'vote') {
    return (
      <div className="screen">
        {muteBtn}
        <h2>⚖️ مين اللي برا السالفة؟</h2>
        <p className="muted-small">اتفقوا وصوّتوا على أكتر واحد مشكوك فيه:</p>
        <div className="options">
          {names.map((n, i) => (
            <motion.button
              key={i}
              className="option"
              whileTap={{ scale: 0.95 }}
              onClick={() => handleVote(i)}
            >
              🕵️ {n}
            </motion.button>
          ))}
        </div>
      </div>
    )
  }

  if (stage === 'guessWord') {
    return (
      <div className="screen">
        {muteBtn}
        <div style={{ fontSize: 64 }}>🚨</div>
        <h2>مسكتم الجاسوس: {names[accused]}!</h2>
        <p>فرصته الأخيرة! لو خمّن الكلمة صح هيسرق الفوز:</p>
        <div className="options">
          {guessOptions.map((w, i) => (
            <motion.button
              key={i}
              className="option"
              whileTap={{ scale: 0.95 }}
              onClick={() => spyGuess(w)}
            >
              {w}
            </motion.button>
          ))}
        </div>
      </div>
    )
  }

  const ranking = names
    .map((p, i) => ({ p, i, pts: scores[i] || 0 }))
    .sort((a, b) => b.pts - a.pts)
  const medals = ['👑', '🥈', '🥉']

  return (
    <div className="screen">
      <motion.div initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
        <div style={{ fontSize: 72 }}>{outcome.winner === 'team' ? '🎉' : '🕵️'}</div>
        <h2>{outcome.winner === 'team' ? 'الشلة كسبت!' : 'الجاسوس كسب!'}</h2>
        <p>{outcome.msg}</p>
        <div className="answer-box">الكلمة كانت: {wordEntry[2]}</div>
      </motion.div>

      <div className="board">
        <div className="lb-title">🏆 النقط</div>
        {ranking.map((r, k) => (
          <div key={r.i} className="board-row">
            <span>{medals[k] || k + 1} {r.p}</span>
            <strong style={{ color: '#ffd60a' }}>{r.pts}</strong>
          </div>
        ))}
      </div>

      <button className="btn-play big" onClick={() => startRound(true)}>جولة جديدة 🔁</button>
      <button className="back" onClick={() => setStage('setup')}>تغيير الإعدادات</button>
      <button className="back" onClick={onBack}>الرئيسية</button>
    </div>
  )
}
