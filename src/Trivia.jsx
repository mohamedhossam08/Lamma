import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { questions, categories, difficulties } from './data/questions'
import { sfx, cheer, startMusic, toggleMute, isMuted } from './sound'
import { loadRoster, saveRoster } from './utils'

const SEEN_KEY = 'lamma_seen_questions'
const TIME = 15
const REWARD = { easy: 10, medium: 20, hard: 30, expert: 50 }
const DIFF_LABEL = { easy: '😊 سهل', medium: '🤔 متوسط', hard: '🔥 صعب', expert: '👑 خبير' }
const MAX_POINTS = 100
const JUDGE_POINTS = 70

function loadSeen() {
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

function pickQuestions(cat, diff, wanted) {
  const pool = questions.filter(
    (q) => (cat === 'all' || q.cat === cat) && (diff === 'mix' || q.diff === diff)
  )
  const count = Math.min(wanted, pool.length)
  let seen = loadSeen()
  const fresh = pool.filter((q) => !seen.includes(q.id))
  let picked

  if (fresh.length >= count) {
    picked = shuffle(fresh).slice(0, count)
  } else {
    const others = shuffle(pool.filter((q) => !fresh.includes(q)))
    picked = [...shuffle(fresh), ...others.slice(0, count - fresh.length)]
    const poolIds = pool.map((q) => q.id)
    seen = seen.filter((id) => !poolIds.includes(id))
  }

  seen = [...seen, ...picked.map((q) => q.id)]
  localStorage.setItem(SEEN_KEY, JSON.stringify(seen))

  const goldenIdx = count >= 5 ? Math.floor(Math.random() * count) : -1

  return picked.map((q, i) => {
    const options = shuffle(q.options)
    return { ...q, options, answer: options.indexOf(q.options[0]), golden: i === goldenIdx }
  })
}

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 1.5,
        dur: 2.5 + Math.random() * 2,
        color: ['#ffd60a', '#ff4d8d', '#06d6a0', '#8b5cf6', '#ff9f1c'][i % 5],
        size: 8 + Math.random() * 8,
      })),
    []
  )
  return (
    <div className="confetti">
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            left: p.left + '%',
            background: p.color,
            width: p.size,
            height: p.size * 1.6,
            animationDelay: p.delay + 's',
            animationDuration: p.dur + 's',
          }}
        />
      ))}
    </div>
  )
}

export default function Trivia({ onBack, onEarn }) {
  const [stage, setStage] = useState('setup')
  const [mode, setMode] = useState('solo')
  const [system, setSystem] = useState('turns') // turns | buzzer | judge
  const [playerNames, setPlayerNames] = useState(() => loadRoster(['لاعب 1', 'لاعب 2', 'لاعب 3']))
  const [teamNames, setTeamNames] = useState(['الفريق الأحمر', 'الفريق الأزرق'])
  const [cat, setCat] = useState('all')
  const [diff, setDiff] = useState('mix')
  const [count, setCount] = useState(10)
  const [muted, setMuted] = useState(isMuted())

  const [list, setList] = useState([])
  const [idx, setIdx] = useState(0)
  const [turn, setTurn] = useState(0)
  const [points, setPoints] = useState([])
  const [correct, setCorrect] = useState([])
  const [streaks, setStreaks] = useState([])
  const [helps, setHelps] = useState([])
  const [chosen, setChosen] = useState(null)
  const [timeLeft, setTimeLeft] = useState(TIME)
  const [hidden, setHidden] = useState([])
  const [gain, setGain] = useState(0)

  // السباق: مين دَوَس، ومين غلط قبل كده في نفس السؤال
  const [buzzed, setBuzzed] = useState(null)
  const [locked, setLocked] = useState([])
  // الحكم
  const [judge, setJudge] = useState(0)
  const [judged, setJudged] = useState(false)
    const [judgeReady, setJudgeReady] = useState(false)

  const effSystem = mode === 'solo' ? 'turns' : mode === 'teams' && system === 'judge' ? 'turns' : system
  const participants =
    mode === 'solo' ? ['أنت'] : mode === 'players' ? playerNames : teamNames

  const q = list[idx]
  const waitingBuzz = stage === 'play' && effSystem === 'buzzer' && buzzed === null && chosen === null
  const judgeMode = effSystem === 'judge'

  // العدّاد (مش بيشتغل في الحكم ولا وإحنا مستنيين حد يدوس)
  useEffect(() => {
    if (stage !== 'play' || chosen !== null || judgeMode) return
    if (waitingBuzz) {
      // وقت انتظار الزرار: لو محدش داس في 15 ثانية السؤال يعدّي
      if (timeLeft <= 0) {
        finishQuestion()
        return
      }
      const w = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
      return () => clearTimeout(w)
    }
    if (timeLeft <= 0) {
      answer(-1)
      return
    }
    if (timeLeft <= 5) sfx.tick()
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, chosen, timeLeft, buzzed])

  // بعد انتهاء السؤال ننقل للي بعده
  useEffect(() => {
    if (chosen === null && !judged) return
    const t = setTimeout(() => {
      nextQuestion()
    }, judged ? 1200 : 1700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosen, judged])

  function resetQuestionState() {
    setChosen(null)
    setHidden([])
    setGain(0)
    setBuzzed(null)
    setLocked([])
    setJudged(false)
        setJudgeReady(false)
    setTimeLeft(TIME)
  }

  function nextQuestion() {
    if (idx + 1 >= list.length) {
      sfx.win()
      cheer('win')
      setStage('result')
      return
    }
    setIdx((i) => i + 1)
    if (judgeMode) {
      const nj = Math.floor(Math.random() * playerNames.length)
      setJudge(nj)
    } else {
      setTurn((x) => (x + 1) % participants.length)
    }
    resetQuestionState()
  }

  function finishQuestion() {
    // محدش جاوب: نعدّي السؤال بعد ما نكشف الإجابة
    setChosen(-1)
    setGain(0)
    sfx.wrong()
  }

  function start() {
    if (mode === 'players') saveRoster(playerNames)
    const picked = pickQuestions(cat, diff, count)
    const n = participants.length
    sfx.start()
    setList(picked)
    setIdx(0)
    setTurn(0)
    setJudge(Math.floor(Math.random() * n))
    setPoints(Array(n).fill(0))
    setCorrect(Array(n).fill(0))
    setStreaks(Array(n).fill(0))
    setHelps(Array.from({ length: n }, () => ({ remove: true, time: true, skip: true })))
    resetQuestionState()
    setStage('play')
  }

  // مين اللي بيجاوب دلوقتي
  const activePlayer = effSystem === 'buzzer' ? buzzed : turn

  function award(who, fromJudge) {
    const speed = Math.max(0, timeLeft) / TIME
    let pts = fromJudge ? JUDGE_POINTS : Math.round(40 + speed * (MAX_POINTS - 40))
    if (q.golden) pts *= 2
    const newStreak = streaks[who] + 1
    const comboBonus = newStreak >= 3 ? 20 : 0
    pts += comboBonus

    sfx.correct()
    setGain(pts)
    setPoints((p) => p.map((v, k) => (k === who ? v + pts : v)))
    setCorrect((c) => c.map((v, k) => (k === who ? v + 1 : v)))
    setStreaks((s) => s.map((v, k) => (k === who ? newStreak : v)))

    if (newStreak >= 3) cheer('combo')
    else if (!fromJudge && timeLeft >= TIME - 5) cheer('fast')

    const coinBonus = newStreak >= 3 ? 5 : 0
    onEarn(REWARD[q.diff] * (q.golden ? 2 : 1) + coinBonus)
  }

  function answer(i) {
    if (chosen !== null || activePlayer === null) return
    if (i === q.answer) {
      setChosen(i)
      award(activePlayer, false)
    } else if (effSystem === 'buzzer') {
      // غلط في السباق: اللاعب يتقفل والسؤال يتفتح للباقي
      sfx.wrong()
      setStreaks((s) => s.map((v, k) => (k === activePlayer ? 0 : v)))
      setPoints((p) => p.map((v, k) => (k === activePlayer ? Math.max(0, v - 20) : v)))
      const newLocked = [...locked, activePlayer]
      setLocked(newLocked)
      setBuzzed(null)
      setHidden((h) => (i >= 0 ? [...h, i] : h))
      if (newLocked.length >= participants.length) {
        setChosen(-1)
      } else {
        setTimeLeft(TIME)
      }
    } else {
      setChosen(i)
      sfx.wrong()
      setGain(0)
      setStreaks((s) => s.map((v, k) => (k === activePlayer ? 0 : v)))
    }
  }

  function buzz(who) {
    if (!waitingBuzz || locked.includes(who)) return
    sfx.start()
    setBuzzed(who)
    setTurn(who)
    setTimeLeft(TIME)
  }

  // الحكم بيدوس على اللي جاوب صح (أو محدش)
  function judgePick(who) {
    if (judged) return
    if (who !== null) award(who, true)
    else sfx.wrong()
    setJudged(true)
  }

  function useHelp(type) {
    const who = activePlayer
    if (who === null || chosen !== null || !helps[who][type] || judgeMode) return
    setHelps((h) => h.map((x, k) => (k === who ? { ...x, [type]: false } : x)))
    sfx.start()

    if (type === 'remove') {
      const wrong = q.options
        .map((_, i) => i)
        .filter((i) => i !== q.answer && !hidden.includes(i))
      setHidden((h) => [...h, ...shuffle(wrong).slice(0, 2)])
    } else if (type === 'time') {
      setTimeLeft((t) => t + 10)
    } else if (type === 'skip') {
      if (idx + 1 >= list.length) {
        sfx.win()
        setStage('result')
      } else {
        setIdx((i) => i + 1)
        if (!judgeMode && effSystem !== 'buzzer') setTurn((x) => (x + 1) % participants.length)
        resetQuestionState()
      }
    }
  }

  function updateName(i, value) {
    const setter = mode === 'players' ? setPlayerNames : setTeamNames
    setter((names) => names.map((n, k) => (k === i ? value : n)))
  }

  function toggleSound() {
    const m = toggleMute()
    setMuted(m)
    if (!m) startMusic()
  }

  const muteBtn = (
    <button className="mute" onClick={toggleSound}>{muted ? '🔇' : '🔊'}</button>
  )

  // ---------- شاشة الإعداد ----------
  if (stage === 'setup') {
    return (
      <div className="screen">
        {muteBtn}
        <button className="back" onClick={onBack}>← رجوع</button>
        <h2>🧠 تحدي المعلومات</h2>

        <h3>طريقة اللعب</h3>
        <div className="chips">
          {[
            ['solo', '🙋 فرد'],
            ['players', '👥 لاعبين'],
            ['teams', '🏆 فريقين'],
          ].map(([id, label]) => (
            <button key={id} className={'chip' + (mode === id ? ' on' : '')} onClick={() => setMode(id)}>
              {label}
            </button>
          ))}
        </div>

        {mode === 'players' && (
          <div className="names">
            {playerNames.map((n, i) => (
              <div className="name-row" key={i}>
                <input value={n} onChange={(e) => updateName(i, e.target.value)} />
                {playerNames.length > 2 && (
                  <button className="x" onClick={() => setPlayerNames(playerNames.filter((_, k) => k !== i))}>✕</button>
                )}
              </div>
            ))}
            {playerNames.length < 8 && (
              <button
                className="chip"
                onClick={() => setPlayerNames([...playerNames, 'لاعب ' + (playerNames.length + 1)])}
              >
                + إضافة لاعب
              </button>
            )}
          </div>
        )}

        {mode === 'teams' && (
          <div className="names">
            {teamNames.map((n, i) => (
              <div className="name-row" key={i}>
                <input value={n} onChange={(e) => updateName(i, e.target.value)} />
              </div>
            ))}
          </div>
        )}

        {mode !== 'solo' && (
          <>
            <h3>نظام الدور</h3>
            <div className="systems">
              <button className={'sys' + (system === 'turns' ? ' on' : '')} onClick={() => setSystem('turns')}>
                <strong>🎲 بالدور</strong>
                <small>اللعبة تختار مين عليه الدور</small>
              </button>
              <button className={'sys' + (system === 'buzzer' ? ' on' : '')} onClick={() => setSystem('buzzer')}>
                <strong>🔔 السباق</strong>
                <small>أول واحد يدوس الزرار يجاوب</small>
              </button>
              {mode === 'players' && (
                <button
                  className={'sys' + (system === 'judge' ? ' on' : '')}
                  onClick={() => setSystem('judge')}
                  disabled={playerNames.length < 3}
                >
                  <strong>⚖️ حكم متغير</strong>
                  <small>{playerNames.length < 3 ? 'محتاج 3 لاعبين على الأقل' : 'حكم عشوائي كل سؤال'}</small>
                </button>
              )}
            </div>
          </>
        )}

        <h3>المجال</h3>
        <div className="chips">
          {categories.map((c) => (
            <button key={c.id} className={'chip' + (cat === c.id ? ' on' : '')} onClick={() => setCat(c.id)}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        <h3>الصعوبة</h3>
        <div className="chips">
          {difficulties.map((d) => (
            <button key={d.id} className={'chip' + (diff === d.id ? ' on' : '')} onClick={() => setDiff(d.id)}>
              {d.icon} {d.name}
            </button>
          ))}
        </div>

        <h3>عدد الأسئلة</h3>
        <div className="chips">
          {[5, 10, 15, 20].map((n) => (
            <button key={n} className={'chip' + (count === n ? ' on' : '')} onClick={() => setCount(n)}>
              {n}
            </button>
          ))}
        </div>

        <button className="btn-play big" onClick={start}>يلا نلعب 🚀</button>
      </div>
    )
  }

  const ranking = participants
    .map((p, i) => ({ p, i, pts: points[i] || 0, ok: correct[i] || 0 }))
    .sort((a, b) => b.pts - a.pts || a.i - b.i)
  const topPts = Math.max(1, ...ranking.map((r) => r.pts))
  const medals = ['👑', '🥈', '🥉']

  // ---------- شاشة النتيجة ----------
  if (stage === 'result') {
    return (
      <div className="screen">
        <Confetti />
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
          <div style={{ fontSize: 80 }}>🏆</div>
          <h2>
            {mode === 'solo'
              ? `جمعت ${points[0]} نقطة!`
              : `الفائز: ${ranking[0].p} 👑`}
          </h2>
        </motion.div>

        <div className="board">
          {ranking.map((r, k) => (
            <motion.div
              className="board-row"
              key={r.i}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 * k }}
            >
              <span>
                {k === 0 ? '👑' : k + 1 + '.'} {r.p} <small>({r.ok} صح)</small>
              </span>
              <strong>{r.pts}</strong>
            </motion.div>
          ))}
        </div>

        <button className="btn-play big" onClick={() => setStage('setup')}>العب تاني 🔁</button>
        <button className="back" onClick={onBack}>الرئيسية</button>
      </div>
    )
  }

    // ---------- شاشة إعلان الحكم (السؤال والإجابة مخفيين) ----------
  if (stage === 'play' && effSystem === 'judge' && !judgeReady) {
    return (
      <div className="screen">
        {muteBtn}
        <div className="leaderboard">
          <div className="lb-title">🏆 لوحة الصدارة</div>
          {participants
            .map((p, i) => ({ p, i, pts: points[i] || 0 }))
            .sort((a, b) => b.pts - a.pts || a.i - b.i)
            .map((r, k) => (
              <div key={r.i} className={'lb-row' + (k === 0 ? ' first' : '')}>
                <span className="lb-pos">{['👑', '🥈', '🥉'][k] || k + 1}</span>
                <div className="lb-main">
                  <div className="lb-line">
                    <span className="lb-name">{r.p}</span>
                    <strong style={{ color: '#ffd60a' }}>{r.pts}</strong>
                  </div>
                </div>
              </div>
            ))}
        </div>

        <motion.div
          className="judge-announce"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring' }}
        >
          <div style={{ fontSize: 64 }}>⚖️</div>
          <h2>{playerNames[judge]} هو الحكم!</h2>
          <p>
            سلّم الموبايل لـ <strong>{playerNames[judge]}</strong>،
            <br />
            وباقي اللاعبين يبعدوا عيونهم 👀
          </p>
          <p className="muted-small">سؤال {idx + 1} من {list.length}</p>
          <motion.button
            className="btn-play big"
            whileTap={{ scale: 0.92 }}
            onClick={() => setJudgeReady(true)}
          >
            أنا الحكم، اعرض السؤال 👁️
          </motion.button>
        </motion.div>
      </div>
    )
  }
  // ---------- شاشة اللعب ----------
  const myHelps = activePlayer !== null ? helps[activePlayer] : null
  const revealed = chosen !== null || judgeMode

  return (
    <div className="screen">
      {muteBtn}

      <div className="leaderboard">
        <div className="lb-title">🏆 لوحة الصدارة</div>
        {ranking.map((r, k) => (
          <motion.div
            layout
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            key={r.i}
            className={
              'lb-row' +
              (k === 0 ? ' first' : '') +
              (r.i === activePlayer && !judgeMode ? ' cur' : '') +
              (judgeMode && r.i === judge ? ' cur' : '')
            }
          >
            <span className="lb-pos">{medals[k] || k + 1}</span>
            <div className="lb-main">
              <div className="lb-line">
                <span className="lb-name">
                  {r.p}
                  {judgeMode && r.i === judge ? ' ⚖️' : ''}
                </span>
                <motion.strong
                  key={r.pts}
                  initial={{ scale: 1.5, color: '#06d6a0' }}
                  animate={{ scale: 1, color: '#ffd60a' }}
                >
                  {r.pts}
                </motion.strong>
              </div>
              <div className="lb-bar">
                <motion.div
                  className="lb-fill"
                  animate={{ width: (r.pts / topPts) * 100 + '%' }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="play-top">
        <span>سؤال {idx + 1} / {list.length}</span>
        <span className={'badge ' + q.diff}>{DIFF_LABEL[q.diff]}</span>
        {!judgeMode && <span className={'timer' + (timeLeft <= 5 ? ' danger' : '')}>⏱ {timeLeft}</span>}
      </div>

      {effSystem === 'turns' && mode !== 'solo' && (
        <div className="turn">الدور على: <strong>{participants[turn]}</strong></div>
      )}
      {effSystem === 'buzzer' && buzzed !== null && (
        <div className="turn">🔔 <strong>{participants[buzzed]}</strong> دَوَس الأول!</div>
      )}
      {judgeMode && (
        <div className="turn">⚖️ الحكم: <strong>{playerNames[judge]}</strong></div>
      )}

      {q.golden && (
        <motion.div
          className="golden"
          initial={{ scale: 0.5 }}
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
        >
          🌟 سؤال ذهبي: النقط مضاعفة!
        </motion.div>
      )}

      {activePlayer !== null && !judgeMode && streaks[activePlayer] >= 2 && (
        <motion.div key={streaks[activePlayer]} className="streak" initial={{ scale: 0.5 }} animate={{ scale: 1 }}>
          🔥 {streaks[activePlayer]} على التوالي!
        </motion.div>
      )}

      <motion.h2 key={q.id} className="question" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {q.q}
      </motion.h2>

      {/* السباق: أزرار الضغط قبل ما تظهر الاختيارات */}
      {waitingBuzz && (
        <div className="buzzers">
          <p className="buzz-hint">🔔 أول واحد يعرف الإجابة يدوس على اسمه!</p>
          {participants.map((p, i) => (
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
      )}

      {/* الاختيارات: بتظهر لما اللاعب يتحدد، أو في الحكم (والإجابة الصح باينة للحكم) */}
      {!waitingBuzz && (
        <div className="options">
          {q.options.map((o, i) => {
            if (hidden.includes(i) && !revealed) return <div key={i} className="option ghost" />
            let cls = 'option'
            if (judgeMode && i === q.answer) cls += ' right'
            if (chosen !== null) {
              if (i === q.answer) cls += ' right'
              else if (i === chosen) cls += ' wrong'
            }
            return (
              <motion.button
                key={i}
                className={cls}
                whileTap={{ scale: judgeMode ? 1 : 0.95 }}
                disabled={judgeMode}
                onClick={() => answer(i)}
              >
                {o} {judgeMode && i === q.answer ? '✅' : ''}
              </motion.button>
            )
          })}
        </div>
      )}

      {/* الحكم: مين جاوب صح؟ */}
      {judgeMode && (
        <div className="judge-box">
          <p>اسأل اللاعبين وإدوس على اللي جاوب صح 👇</p>
          <div className="judge-btns">
            {playerNames.map((p, i) =>
              i === judge ? null : (
                <button key={i} className="judge-btn" disabled={judged} onClick={() => judgePick(i)}>
                  ✅ {p}
                </button>
              )
            )}
            <button className="judge-btn none" disabled={judged} onClick={() => judgePick(null)}>
              ❌ محدش جاوب صح
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {gain > 0 && (
          <motion.div
            className="gain"
            initial={{ opacity: 0, y: 20, scale: 0.6 }}
            animate={{ opacity: 1, y: -10, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            +{gain} نقطة
          </motion.div>
        )}
      </AnimatePresence>

      {!judgeMode && !waitingBuzz && myHelps && (
        <div className="helps">
          <button className="help" disabled={!myHelps.remove || chosen !== null} onClick={() => useHelp('remove')}>
            🗑️ احذف إجابتين
          </button>
          <button className="help" disabled={!myHelps.time || chosen !== null} onClick={() => useHelp('time')}>
            ⏱️ +10 ثواني
          </button>
          <button className="help" disabled={!myHelps.skip || chosen !== null} onClick={() => useHelp('skip')}>
            ⏭️ تخطّي
          </button>
        </div>
      )}
    </div>
  )
}