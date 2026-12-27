import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { sfx, cheer, toggleMute, isMuted } from './sound'
import {
  stories,
  tools,
  HINT_COSTS,
  buildAdventure,
  normalize,
  ALPHABET,
  PAD_COLORS,
} from './data/treasure'

const BEST_KEY = 'lamma_treasure_best'
const TRAP_COST = 30
const WRONG_COST = 10
const BASE_SCORE = 1000
const TIER = {
  gold: { icon: '🥇', name: 'كنز ذهبي', coins: 150 },
  silver: { icon: '🥈', name: 'كنز فضي', coins: 100 },
  bronze: { icon: '🥉', name: 'كنز برونزي', coins: 50 },
}

function fmt(s) {
  const m = Math.floor(s / 60)
  return m + ':' + String(s % 60).padStart(2, '0')
}

function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY)) || null
  } catch {
    return null
  }
}

// ---------- دفتر الأسرار ----------
function Notebook({ secrets, highlightLast }) {
  if (!secrets.length) return null
  return (
    <div
      style={{
        background: 'rgba(250, 204, 21, 0.15)',
        border: '1px solid rgba(250, 204, 21, 0.55)',
        borderRadius: 12,
        padding: '8px 12px',
        margin: '8px 0',
        fontSize: 15,
      }}
    >
      <strong>📜 دفتر الأسرار:</strong>{' '}
      {secrets.map((s, i) => {
        const last = highlightLast && i === secrets.length - 1
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: '2px 4px',
              padding: '2px 8px',
              borderRadius: 8,
              background: last ? 'rgba(250, 204, 21, 0.45)' : 'rgba(255,255,255,0.12)',
              fontWeight: last ? 700 : 400,
            }}
          >
            س{i + 1} = {s}
            {last ? ' ⬅️ آخر سر' : ''}
          </span>
        )
      })}
    </div>
  )
}

// ---------- ألغاز بإجابة مكتوبة (أرقام / شفرة / جماعي / القفل الأخير) ----------
function TextPuzzle({ puzzle, onSolved, onWrong, children }) {
  const [value, setValue] = useState('')
  const [shake, setShake] = useState(false)

  function submit() {
    if (!value.trim()) return
    if (normalize(value) === normalize(puzzle.answer)) {
      onSolved()
    } else {
      onWrong()
      setShake(true)
      setTimeout(() => setShake(false), 400)
    }
  }

  return (
    <div>
      {puzzle.display && (
        <div className="display-box" dir={puzzle.type === 'numbers' ? 'ltr' : 'rtl'}>
          {puzzle.display}
        </div>
      )}
      {puzzle.alphabet && (
        <>
          <div className="alpha-strip">
            {ALPHABET.map((l, i) => (
              <span key={l}>
                <b>{l}</b>
                <small>{i + 1}</small>
              </span>
            ))}
          </div>
          <p className="muted-small">الأبجدية بتتقرا من اليمين للشمال (ا = 1 ... ي = 28)، وبعد الياء بترجع للألف.</p>
        </>
      )}
      {children}
      <motion.div className="t-row" animate={shake ? { x: [0, -10, 10, -10, 10, 0] } : { x: 0 }}>
        <input
          className="t-input"
          value={value}
          placeholder={puzzle.placeholder}
          inputMode={puzzle.type === 'numbers' || puzzle.type === 'group' ? 'numeric' : 'text'}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        <button className="btn-play" onClick={submit}>تحقق ✅</button>
      </motion.div>
    </div>
  )
}

// ---------- ترتيب ----------
function OrderPuzzle({ puzzle, onSolved, onWrong }) {
  const [picked, setPicked] = useState([])
  const [bad, setBad] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  function tap(item) {
    if (bad || picked.includes(item)) return
    const next = [...picked, item]
    setPicked(next)
    if (next.length === puzzle.items.length) {
      if (next.join('|') === puzzle.correct.join('|')) {
        onSolved()
      } else {
        setBad(true)
        onWrong()
        timer.current = setTimeout(() => {
          setPicked([])
          setBad(false)
        }, 700)
      }
    }
  }

  return (
    <div>
      <div className="order-items">
        {puzzle.items.map((it) => {
          const n = picked.indexOf(it)
          return (
            <motion.button
              key={it}
              className={'order-item' + (n >= 0 ? ' on' : '') + (bad ? ' bad' : '')}
              whileTap={{ scale: 0.92 }}
              onClick={() => tap(it)}
            >
              {n >= 0 && <span className="order-n">{n + 1}</span>}
              {it}
            </motion.button>
          )
        })}
      </div>
      <button className="tool" onClick={() => !bad && setPicked([])}>🗑️ ابدأ الترتيب من الأول</button>
    </div>
  )
}

// ---------- منطق ----------
function LogicPuzzle({ puzzle, hintN, onSolved, onWrong }) {
  const [locked, setLocked] = useState([])
  const fx = hintN > 0 ? puzzle.hints[hintN - 1].fx : null
  const elim = fx && fx.elim ? fx.elim : []

  function choose(i) {
    if (i === puzzle.answer) {
      onSolved()
    } else {
      onWrong()
      setLocked((l) => [...l, i])
    }
  }

  return (
    <div>
      <div className="statements">
        {puzzle.lines.map((l, i) => (
          <div className="statement" key={i}>
            <strong>{l.speaker}:</strong> «{l.text}»
          </div>
        ))}
      </div>
      <p className="muted-small">مين الحرامي؟</p>
      <div className="judge-btns">
        {puzzle.names.map((n, i) => (
          <button
            key={i}
            className="judge-btn"
            disabled={locked.includes(i) || elim.includes(i)}
            onClick={() => choose(i)}
          >
            {elim.includes(i) ? '🚫' : '🕵️'} {n}
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------- المختلف ----------
function OddPuzzle({ puzzle, hintN, onSolved, onWrong }) {
  const [dim, setDim] = useState([])
  const fx = hintN > 0 ? puzzle.hints[hintN - 1].fx : null
  const size = puzzle.size

  function tap(i) {
    if (dim.includes(i)) return
    if (i === puzzle.answer) {
      onSolved()
    } else {
      onWrong()
      setDim((d) => [...d, i])
    }
  }

  return (
    <div className="tgrid" style={{ gridTemplateColumns: `repeat(${size}, 1fr)`, direction: 'ltr' }}>
      {puzzle.cells.map((c, i) => {
        const r = Math.floor(i / size) + 1
        const col = (i % size) + 1
        const hl = fx && ((fx.row && r === fx.row) || (fx.col && col === fx.col))
        return (
          <button
            key={i}
            className={'tcell' + (hl ? ' hl' : '') + (dim.includes(i) ? ' dim' : '')}
            onClick={() => tap(i)}
          >
            {c}
          </button>
        )
      })}
    </div>
  )
}

// ---------- خريطة ----------
function MapPuzzle({ puzzle, hintN, onSolved, onWrong }) {
  const [dim, setDim] = useState([])
  const marks = puzzle.hints
    .slice(0, hintN)
    .map((x) => (x.fx && x.fx.mark !== undefined ? x.fx.mark : null))
    .filter((m) => m !== null)

  function tap(i) {
    if (dim.includes(i)) return
    if (i === puzzle.answer) {
      onSolved()
    } else {
      onWrong()
      setDim((d) => [...d, i])
    }
  }

  return (
    <div>
      <ol className="moves">
        {puzzle.moves.map((m, i) => (
          <li key={i}>{m.text}</li>
        ))}
      </ol>
      <div className="tgrid" style={{ gridTemplateColumns: `repeat(${puzzle.size}, 1fr)`, direction: 'ltr' }}>
        {puzzle.cells.map((c, i) => (
          <button
            key={i}
            className={
              'tcell' + (i === puzzle.start ? ' start' : '') + (marks.includes(i) ? ' mark' : '') + (dim.includes(i) ? ' dim' : '')
            }
            onClick={() => tap(i)}
          >
            {c}
            {i === puzzle.start && <span className="start-dot">🟢</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------- ذاكرة الألوان ----------
function MemoryPuzzle({ puzzle, hintN, onSolved, onWrong }) {
  const [playId, setPlayId] = useState(1)
  const [playing, setPlaying] = useState(true)
  const [lit, setLit] = useState(null)
  const [input, setInput] = useState([])
  const expected = puzzle.expected || puzzle.seq

  useEffect(() => {
    if (hintN > 0) setPlayId((p) => p + 1)
  }, [hintN])

  useEffect(() => {
    let cancelled = false
    const timers = []
    setPlaying(true)
    setInput([])
    puzzle.seq.forEach((c, i) => {
      timers.push(
        setTimeout(() => {
          if (!cancelled) {
            setLit(c)
            sfx.tick()
          }
        }, 800 + i * 900)
      )
      timers.push(setTimeout(() => !cancelled && setLit(null), 800 + i * 900 + 600))
    })
    timers.push(setTimeout(() => !cancelled && setPlaying(false), 800 + puzzle.seq.length * 900))
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
  }, [playId, puzzle])

  function press(c) {
    if (playing) return
    setLit(c)
    setTimeout(() => setLit(null), 200)
    if (c !== expected[input.length]) {
      onWrong()
      setInput([])
      return
    }
    const next = [...input, c]
    setInput(next)
    if (next.length === expected.length) onSolved()
  }

  return (
    <div>
      <p className="muted-small">
        {playing ? '👀 اتفرج كويس...' : `دورك! (${input.length} من ${expected.length})`}
      </p>
      <div className="pads">
        {PAD_COLORS.map((p) => (
          <button
            key={p.id}
            className={'pad' + (lit === p.id ? ' lit' : '')}
            style={{ background: p.color }}
            disabled={playing}
            onClick={() => press(p.id)}
          >
            {p.name}
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------- جماعي ----------
function GroupPuzzle({ puzzle, players, onSolved, onWrong }) {
  const [viewing, setViewing] = useState(null)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  function view(i) {
    clearTimeout(timer.current)
    setViewing(i)
    timer.current = setTimeout(() => setViewing(null), 6000)
  }

  return (
    <TextPuzzle puzzle={puzzle} onSolved={onSolved} onWrong={onWrong}>
      <div className="clue-btns">
        {puzzle.clues.map((c, i) => (
          <button key={i} className="tool" onClick={() => view(i)}>
            👁️ إشارة {c.order} ({players[i % players.length]})
          </button>
        ))}
      </div>
      {viewing !== null && (
        <motion.div className="display-box" dir="ltr" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <small style={{ display: 'block', fontSize: 14 }}>
            الإشارة {puzzle.clues[viewing].order} (6 ثواني وتختفي)
          </small>
          {puzzle.clues[viewing].expr} = ؟
        </motion.div>
      )}
    </TextPuzzle>
  )
}

function PuzzleView({ puzzle, hintN, players, onSolved, onWrong }) {
  const common = { puzzle, hintN, onSolved, onWrong }
  if (puzzle.kind === 'order') return <OrderPuzzle {...common} />
  if (puzzle.kind === 'logic') return <LogicPuzzle {...common} />
  if (puzzle.kind === 'odd') return <OddPuzzle {...common} />
  if (puzzle.kind === 'map') return <MapPuzzle {...common} />
  if (puzzle.kind === 'memory') return <MemoryPuzzle {...common} />
  if (puzzle.kind === 'group') return <GroupPuzzle {...common} players={players} />
  return <TextPuzzle {...common} />
}

// ---------- اللعبة ----------
export default function Treasure({ onBack, onEarn }) {
  const [stage, setStage] = useState('setup')
  const [storyId, setStoryId] = useState('random')
  const [names, setNames] = useState(['لاعب 1', 'لاعب 2', 'لاعب 3'])
  const [minutes, setMinutes] = useState(15)
  const [muted, setMuted] = useState(isMuted())

  const [story, setStory] = useState(stories[0])
  const [puzzles, setPuzzles] = useState([])
  const [idx, setIdx] = useState(0)
  const [timeLeft, setTimeLeft] = useState(900)
  const [hintN, setHintN] = useState(0)
  const [wrongHere, setWrongHere] = useState(0)
  const [hintPenalty, setHintPenalty] = useState(0)
  const [hintsTotal, setHintsTotal] = useState(0)
  const [wrongTotal, setWrongTotal] = useState(0)
  const [trapTotal, setTrapTotal] = useState(0)
  const [inventory, setInventory] = useState([])
  const [shield, setShield] = useState(false)
  const [foundTool, setFoundTool] = useState(null)
  const [toast, setToast] = useState('')
  const [result, setResult] = useState(null)

  const puzzle = puzzles[idx]
  const totalSecs = minutes * 60

  useEffect(() => {
    if (stage !== 'puzzle') return
    if (timeLeft <= 0) {
      sfx.wrong()
      setStage('lose')
      return
    }
    if (timeLeft <= 10) sfx.tick()
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [stage, timeLeft])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(t)
  }, [toast])

  function startAdventure() {
    const s = storyId === 'random' ? stories[Math.floor(Math.random() * stories.length)] : stories.find((x) => x.id === storyId)
    setStory(s)
    setPuzzles(buildAdventure(s))
    setIdx(0)
    setTimeLeft(totalSecs)
    setHintN(0)
    setWrongHere(0)
    setHintPenalty(0)
    setHintsTotal(0)
    setWrongTotal(0)
    setTrapTotal(0)
    setInventory([])
    setShield(false)
    setFoundTool(null)
    setResult(null)
    sfx.start()
    setStage('intro')
  }

  function beginPuzzles() {
    sfx.start()
    setStage('puzzle')
  }

  function askHint(free) {
    if (hintN >= 3) return
    const n = hintN + 1
    setHintN(n)
    setHintsTotal((c) => c + 1)
    if (!free) setHintPenalty((p) => p + HINT_COSTS[n - 1])
    sfx.start()
  }

  function applyTool(id) {
    if (id === 'flash' && hintN >= 3) return
    if (id === 'shield' && shield) return
    setInventory((inv) => {
      const i = inv.indexOf(id)
      return i < 0 ? inv : [...inv.slice(0, i), ...inv.slice(i + 1)]
    })
    if (id === 'flash') askHint(true)
    else if (id === 'sand') {
      setTimeLeft((t) => t + 45)
      setToast('⏳ اتزوّد 45 ثانية!')
      sfx.correct()
    } else if (id === 'shield') {
      setShield(true)
      setToast('🛡️ الدرع شغّال، هيصدّ أول فخ.')
      sfx.start()
    }
  }

  function handleWrong() {
    sfx.wrong()
    setWrongTotal((w) => w + 1)
    const n = wrongHere + 1
    setWrongHere(n)
    if (n % 3 === 0) {
      if (shield) {
        setShield(false)
        setToast('🛡️ الدرع صدّ الفخ!')
      } else {
        setTimeLeft((t) => Math.max(0, t - TRAP_COST))
        setTrapTotal((c) => c + 1)
        setToast('⚠️ فخ! اتخصم ' + TRAP_COST + ' ثانية من الوقت')
      }
    }
  }

  function handleSolved() {
    sfx.correct()
    onEarn(10)
    let found = null
    if (idx === 1 || idx === 3) {
      found = tools[Math.floor(Math.random() * tools.length)].id
      setInventory((inv) => [...inv, found])
    }
    setFoundTool(found)
    setStage('found')
  }

  function nextStage() {
    if (idx === puzzles.length - 1) {
      finish()
      return
    }
    setIdx((i) => i + 1)
    setHintN(0)
    setWrongHere(0)
    sfx.start()
    setStage('puzzle')
  }

  function finish() {
    const bonus = Math.floor(timeLeft / 2)
    const score = Math.max(0, BASE_SCORE + bonus - hintPenalty - wrongTotal * WRONG_COST - trapTotal * TRAP_COST)
    const max = BASE_SCORE + Math.floor(totalSecs / 2)
    const ratio = score / max
    const tier = ratio >= 0.85 ? 'gold' : ratio >= 0.65 ? 'silver' : 'bronze'
    const secs = totalSecs - timeLeft
    const best = loadBest()
    const record = !best || score > best.score
    if (record) localStorage.setItem(BEST_KEY, JSON.stringify({ score, secs }))
    onEarn(TIER[tier].coins)
    sfx.win()
    cheer('win')
    setResult({ score, tier, secs, record })
    setStage('win')
  }

  const muteBtn = <button className="mute" onClick={() => setMuted(toggleMute())}>{muted ? '🔇' : '🔊'}</button>

  const keysRow = (count) => (
    <div className="tkeys">
      {story.keys.map((k, i) => (
        <div key={i} className={'tkey' + (i < count ? ' got' : '')} title={k}>
          {i < count ? '🗝️' : '🔒'}
        </div>
      ))}
    </div>
  )

  // الأسرار اللي اتجمعت لحد المرحلة الحالية (بدون المرحلة الأخيرة اللي مالهاش سر)
  const secretsBefore = puzzles.slice(0, idx).map((p) => p.token).filter((t) => t !== null && t !== undefined)

  // ---------- الإعداد ----------
  if (stage === 'setup') {
    const best = loadBest()
    return (
      <div className="screen">
        {muteBtn}
        <button className="back" onClick={onBack}>← رجوع</button>
        <h2>🗝️ صيد الكنز</h2>
        <p style={{ opacity: 0.85 }}>
          5 مراحل مترابطة: كل لغز لما تحلّوه بيدّيكم سر، والسر ده هو اللي هيفتح اللغز اللي بعده.
          والقفل الأخير محتاج الأسرار كلها. اكتبوا الأسرار في دفتر الأسرار 📜 وفكّروا مع بعض!
        </p>
        {best && <p className="muted-small">🏆 أحسن نتيجة: {best.score} نقطة في {fmt(best.secs)}</p>}

        <h3>القصة</h3>
        <div className="chips">
          <button className={'chip' + (storyId === 'random' ? ' on' : '')} onClick={() => setStoryId('random')}>🎲 مفاجأة</button>
          {stories.map((s) => (
            <button key={s.id} className={'chip' + (storyId === s.id ? ' on' : '')} onClick={() => setStoryId(s.id)}>
              {s.icon} {s.name}
            </button>
          ))}
        </div>

        <h3>الفريق</h3>
        <div className="names">
          {names.map((n, i) => (
            <div className="name-row" key={i}>
              <input value={n} onChange={(e) => setNames(names.map((x, k) => (k === i ? e.target.value : x)))} />
              {names.length > 1 && (
                <button className="x" onClick={() => setNames(names.filter((_, k) => k !== i))}>✕</button>
              )}
            </div>
          ))}
          {names.length < 8 && (
            <button className="chip" onClick={() => setNames([...names, 'لاعب ' + (names.length + 1)])}>+ إضافة لاعب</button>
          )}
        </div>

        <h3>وقت المغامرة كلها</h3>
        <div className="chips">
          {[10, 15, 20].map((m) => (
            <button key={m} className={'chip' + (minutes === m ? ' on' : '')} onClick={() => setMinutes(m)}>{m} دقيقة</button>
          ))}
        </div>

        <p className="muted-small">كل غلطة -{WRONG_COST} نقطة، و3 غلطات في نفس اللغز = فخ (-{TRAP_COST} ثانية). التلميحات بتخصم نقاط.</p>
        <button className="btn-play big" onClick={startAdventure}>ابدأ المغامرة 🗝️</button>
      </div>
    )
  }

  // ---------- مقدمة القصة ----------
  if (stage === 'intro') {
    return (
      <div className="screen">
        {muteBtn}
        <motion.div className="judge-announce" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }}>
          <div style={{ fontSize: 70 }}>{story.icon}</div>
          <h2>{story.name}</h2>
          <p>{story.intro}</p>
          {keysRow(0)}
          <p className="muted-small">⏱ الوقت الكلي: {fmt(totalSecs)} • 5 مراحل مترابطة</p>
          <p>اتفقوا مع بعض، وفكّروا بصوت عالي 🗣️</p>
          <button className="btn-play big" onClick={beginPuzzles}>ندخل! 🚪</button>
        </motion.div>
      </div>
    )
  }

  // ---------- انتهى الوقت ----------
  if (stage === 'lose') {
    return (
      <div className="screen">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
          <div style={{ fontSize: 80 }}>⏰</div>
          <h2>خلص الوقت!</h2>
          <p>وصلتوا لمرحلة {idx + 1} من 5 وجمعتوا {idx} مفاتيح. {story.chest} فضل مقفول 😢</p>
        </motion.div>
        {keysRow(idx)}
        <button className="btn-play big" onClick={startAdventure}>حاولوا تاني (ألغاز جديدة) 🔁</button>
        <button className="back" onClick={() => setStage('setup')}>تغيير الإعدادات</button>
        <button className="back" onClick={onBack}>الرئيسية</button>
      </div>
    )
  }

  // ---------- الفوز ----------
  if (stage === 'win' && result) {
    const t = TIER[result.tier]
    return (
      <div className="screen">
        <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: [0, 1.4, 1], rotate: 0 }} transition={{ duration: 0.8 }}>
          <div style={{ fontSize: 100 }}>🎁</div>
        </motion.div>
        <h2>فتحتوا {story.chest}!</h2>
        <motion.div className="golden" animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 1.3 }}>
          {t.icon} {t.name} (+{t.coins} 🪙)
        </motion.div>
        {keysRow(5)}
        <div className="board">
          <div className="board-row"><span>⭐ النتيجة</span><strong>{result.score}</strong></div>
          <div className="board-row"><span>⏱ الوقت المستغرق</span><strong>{fmt(result.secs)}</strong></div>
          <div className="board-row"><span>💡 تلميحات</span><strong>{hintsTotal}</strong></div>
          <div className="board-row"><span>❌ غلطات</span><strong>{wrongTotal}</strong></div>
          <div className="board-row"><span>⚠️ فخاخ</span><strong>{trapTotal}</strong></div>
        </div>
        {result.record && <div className="streak">🏆 رقم قياسي جديد!</div>}
        <button className="btn-play big" onClick={startAdventure}>مغامرة جديدة 🔁</button>
        <button className="back" onClick={() => setStage('setup')}>تغيير الإعدادات</button>
        <button className="back" onClick={onBack}>الرئيسية</button>
      </div>
    )
  }

  // ---------- فتحتوا اللغز ----------
  if (stage === 'found') {
    const tool = foundTool ? tools.find((x) => x.id === foundTool) : null
    const token = puzzle.token
    const secretsNow = puzzles.slice(0, idx + 1).map((p) => p.token).filter((t) => t !== null && t !== undefined)
    return (
      <div className="screen">
        {muteBtn}
        <motion.div className="judge-announce" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }}>
          <div style={{ fontSize: 64 }}>🗝️</div>
          <h2>حليتوا اللغز!</h2>
          <p>لقيتوا <strong>{story.keys[idx]}</strong></p>
          {keysRow(idx + 1)}
          {token !== null && token !== undefined && (
            <div className="streak">
              🔐 السر المنقوش على المفتاح: <strong style={{ fontSize: 26 }}>{token}</strong>
              <div style={{ fontSize: 14, marginTop: 4 }}>
                اتسجّل في دفتر الأسرار باسم س{idx + 1}. اللغز اللي جاي مبني عليه!
              </div>
            </div>
          )}
          <Notebook secrets={secretsNow} highlightLast={true} />
          {tool && (
            <div className="streak">
              {tool.icon} لقيتوا في الحقيبة: {tool.name} ({tool.desc})
            </div>
          )}
          <p className="muted-small">⏱ فاضل {fmt(timeLeft)}</p>
          <button className="btn-play big" onClick={nextStage}>
            {idx === puzzles.length - 1 ? `افتحوا ${story.chest} 🎁` : 'المرحلة اللي بعدها 🚪'}
          </button>
        </motion.div>
      </div>
    )
  }

  // ---------- مرحلة اللغز ----------
  const hintsShown = puzzle.hints.slice(0, hintN)
  const nextCost = hintN < 3 ? HINT_COSTS[hintN] : 0
  return (
    <div className="screen">
      {muteBtn}
      <AnimatePresence>
        {toast && (
          <motion.div className="toast" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="play-top">
        <span>{story.icon} {idx + 1} / 5</span>
        <span className={'timer' + (timeLeft <= 60 ? ' danger' : '')}>⏱ {fmt(timeLeft)}</span>
      </div>
      {keysRow(idx)}

      <Notebook secrets={secretsBefore} highlightLast={puzzle.usesSecret} />

      <div className="turn">📍 {story.stages[idx]} {'⭐'.repeat(puzzle.level)} {shield ? '🛡️' : ''}</div>
      <p className="scene">{story.scenes[idx]}</p>
      <h3 className="ptitle">{puzzle.info.icon} {puzzle.info.title}</h3>
      {puzzle.usesSecret && (
        <p className="muted-small">🔗 اللغز ده مربوط باللي قبله: هتحتاجوا آخر سر في دفتر الأسرار.</p>
      )}
      {puzzle.usesAll && (
        <p className="muted-small">🔗 القفل الأخير مربوط بكل الأسرار الأربعة اللي في دفتر الأسرار.</p>
      )}
      <p className="muted-small" style={{ fontSize: 16, opacity: 0.95 }}>{puzzle.prompt}</p>

      <PuzzleView key={idx} puzzle={puzzle} hintN={hintN} players={names} onSolved={handleSolved} onWrong={handleWrong} />

      {hintsShown.length > 0 && (
        <div className="hint-list">
          {hintsShown.map((x, i) => (
            <div key={i} className={'hint' + (i === hintsShown.length - 1 ? ' latest' : '')}>
              <span className="hint-num">{i + 1}</span>
              <span>{x.text}</span>
            </div>
          ))}
        </div>
      )}

      <div className="tools">
        <button className="help" disabled={hintN >= 3} onClick={() => askHint(false)}>
          💡 تلميح {hintN < 3 ? hintN + 1 : ''} {hintN < 3 ? `(-${nextCost})` : '(خلصوا)'}
        </button>
        {inventory.map((id, i) => {
          const t = tools.find((x) => x.id === id)
          return (
            <button key={id + i} className="help" onClick={() => applyTool(id)}>
              {t.icon} {t.name}
            </button>
          )
        })}
      </div>
      <p className="muted-small">
        غلطات في اللغز ده: {wrongHere % 3}/3 {wrongHere % 3 === 2 ? '⚠️ الغلطة الجاية فخ!' : ''}
      </p>
    </div>
  )
}