import { useState } from 'react'
import { motion } from 'framer-motion'
import { sfx, cheer, toggleMute, isMuted } from './sound'
import { mostLikelyQuestions, mostLikelyCats } from './data/mostLikely'
import { bonusMostLikely } from './data/bonusPacks'
import { hasPack } from './data/shop'
import { pickUnseenMany, loadRoster, saveRoster } from './utils'

const SEEN_KEY = 'lamma_seen_most_likely'

export default function MostLikely({ onBack, onEarn }) {
  const [stage, setStage] = useState('setup') // setup | pass | vote | reveal | final
  const [names, setNames] = useState(() => loadRoster(['أحمد', 'سارة', 'يوسف']))
  const [cat, setCat] = useState('all')
  const [count, setCount] = useState(10)
  const [voteMode, setVoteMode] = useState('secret') // secret | quick
  const [muted, setMuted] = useState(isMuted())

  const [list, setList] = useState([])
  const [idx, setIdx] = useState(0)
  const [voter, setVoter] = useState(0)
  const [roundVotes, setRoundVotes] = useState([])
  const [totalVotes, setTotalVotes] = useState([])
  const [winnerRecords, setWinnerRecords] = useState([]) // { q, topIdx }

  const allQuestions = hasPack('pack_most_likely')
    ? [...mostLikelyQuestions, ...bonusMostLikely]
    : mostLikelyQuestions
  const vipActive = hasPack('pack_most_likely')
  const q = list[idx]

  function start() {
    const cleaned = names.map((s) => s.trim()).filter(Boolean)
    if (cleaned.length < 2) return
    saveRoster(cleaned)
    setNames(cleaned)
    const pool = allQuestions.filter((x) => cat === 'all' || x[1] === cat)
    const picked = pickUnseenMany(pool, SEEN_KEY, count)
    setList(picked)
    setIdx(0)
    setVoter(0)
    setRoundVotes(Array(cleaned.length).fill(0))
    setTotalVotes(Array(cleaned.length).fill(0))
    setWinnerRecords([])
    sfx.start()
    setStage(voteMode === 'secret' ? 'pass' : 'vote')
  }

  function finishRound(votes) {
    const maxV = Math.max(...votes)
    const winners = votes
      .map((v, i) => (v === maxV ? i : -1))
      .filter((i) => i >= 0)
    setTotalVotes((prev) => prev.map((v, i) => v + votes[i]))
    setWinnerRecords((prev) => [...prev, { q: q[2], winners, count: maxV }])
    sfx.correct()
    cheer('fast')
    onEarn(10)
    setStage('reveal')
  }

  function castVote(targetIdx) {
    sfx.tick()
    const nextVotes = [...roundVotes]
    nextVotes[targetIdx] += 1
    setRoundVotes(nextVotes)

    if (voteMode === 'quick') {
      finishRound(nextVotes)
      return
    }

    if (voter + 1 >= names.length) {
      finishRound(nextVotes)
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
      setRoundVotes(Array(names.length).fill(0))
      setStage(voteMode === 'secret' ? 'pass' : 'vote')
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
        <h2>🎭 مين فينا؟</h2>
        <p style={{ opacity: 0.85 }}>
          أسئلة جريئة ومضحكة على الشلة ({allQuestions.length} سؤال)
          {vipActive && <span className="vip-pill"> 🌟 VIP مفعّل</span>}
        </p>

        <h3>الشلة ({names.length})</h3>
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

        <h3>طريقة التصويت</h3>
        <div className="chips">
          <button
            className={'chip' + (voteMode === 'secret' ? ' on' : '')}
            onClick={() => setVoteMode('secret')}
          >
            🤫 تصويت سري (مرّر الموبايل)
          </button>
          <button
            className={'chip' + (voteMode === 'quick' ? ' on' : '')}
            onClick={() => setVoteMode('quick')}
          >
            ⚡ تصويت سريع (الكل بصوت واحد)
          </button>
        </div>

        <h3>النوع</h3>
        <div className="chips">
          {mostLikelyCats.map((c) => (
            <button
              key={c.id}
              className={'chip' + (cat === c.id ? ' on' : '')}
              onClick={() => setCat(c.id)}
            >
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        <h3>عدد الأسئلة</h3>
        <div className="chips">
          {[5, 10, 15, 20].map((c) => (
            <button key={c} className={'chip' + (count === c ? ' on' : '')} onClick={() => setCount(c)}>
              {c}
            </button>
          ))}
        </div>

        <button className="btn-play big" onClick={start}>يلا نبدأ 🎭</button>
      </div>
    )
  }

  if (stage === 'pass') {
    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>سؤال {idx + 1} / {list.length}</span>
          <span className="timer">تصويت {voter + 1} / {names.length}</span>
        </div>
        <motion.div
          key={`${idx}-${voter}`}
          className="secret-pass-card"
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div style={{ fontSize: 64 }}>📱</div>
          <h2>سلّم الموبايل لـ</h2>
          <div className="big-name">{names[voter]}</div>
          <p className="muted-small">الباقي ميبصوش عشان التصويت يفضل سري 😉</p>
          <button className="btn-play big" onClick={() => setStage('vote')}>
            أنا {names[voter]}، ورّيني السؤال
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
          <span>سؤال {idx + 1} / {list.length}</span>
          {voteMode === 'secret' && <span className="turn-pill">دور {names[voter]}</span>}
        </div>
        <motion.h2
          key={q[0]}
          className="question"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {q[2]}
        </motion.h2>
        <p className="muted-small">
          {voteMode === 'quick' ? 'عدّوا ١-٢-٣ وشاوروا، وبعدين اختاروا الفايز' : 'اختار أكتر واحد ينطبق عليه السؤال:'}
        </p>
        <div className="options">
          {names.map((p, i) => (
            <motion.button
              key={i}
              className="option vote-opt"
              whileTap={{ scale: 0.95 }}
              onClick={() => castVote(i)}
            >
              🎯 {p}
            </motion.button>
          ))}
        </div>
      </div>
    )
  }

  if (stage === 'reveal') {
    const maxV = Math.max(...roundVotes)
    const total = Math.max(1, roundVotes.reduce((a, b) => a + b, 0))
    const sorted = names
      .map((p, i) => ({ p, i, v: roundVotes[i] }))
      .sort((a, b) => b.v - a.v)
    const winners = sorted.filter((x) => x.v === maxV)

    return (
      <div className="screen">
        {muteBtn}
        <div className="play-top">
          <span>سؤال {idx + 1} / {list.length}</span>
        </div>
        <h3 className="ptitle">{q[2]}</h3>
        <motion.div
          className="answer-box"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          👑 {winners.map((w) => w.p).join(' و ')}
        </motion.div>

        {voteMode === 'secret' && (
          <div className="leaderboard" style={{ marginTop: 18 }}>
            {sorted.map((r) => (
              <div key={r.i} className={'lb-row' + (r.v === maxV ? ' first' : '')}>
                <div className="lb-main">
                  <div className="lb-line">
                    <span className="lb-name">{r.p}</span>
                    <strong style={{ color: '#ffd60a' }}>
                      {r.v} صوت ({Math.round((r.v / total) * 100)}%)
                    </strong>
                  </div>
                  <div className="lb-bar">
                    <motion.div
                      className="lb-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${(r.v / total) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <button className="btn-play big" onClick={nextQuestion}>
          {idx + 1 >= list.length ? 'الملخص النهائي 🏆' : 'السؤال اللي بعده 👉'}
        </button>
      </div>
    )
  }

  const ranking = names
    .map((p, i) => ({ p, i, v: totalVotes[i] || 0 }))
    .sort((a, b) => b.v - a.v)
  const top = Math.max(1, ...ranking.map((r) => r.v))
  const medals = ['👑', '🥈', '🥉']

  return (
    <div className="screen">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
        <div style={{ fontSize: 78 }}>🎭</div>
        <h2>أكتر واحد اتختار: {ranking[0].p} 👑</h2>
        <p className="muted-small">نجم الشلة النهارده بـ {ranking[0].v} صوت!</p>
      </motion.div>

      <div className="leaderboard" style={{ marginTop: 18 }}>
        <div className="lb-title">🏆 إجمالي الأصوات</div>
        {ranking.map((r, k) => (
          <div key={r.i} className={'lb-row' + (k === 0 ? ' first' : '')}>
            <span className="lb-pos">{medals[k] || k + 1}</span>
            <div className="lb-main">
              <div className="lb-line">
                <span className="lb-name">{r.p}</span>
                <strong style={{ color: '#ffd60a' }}>{r.v}</strong>
              </div>
              <div className="lb-bar">
                <motion.div className="lb-fill" animate={{ width: `${(r.v / top) * 100}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {winnerRecords.length > 0 && (
        <div className="board">
          <div className="lb-title">📜 أبرز اللقطات</div>
          {winnerRecords.slice(-5).map((rec, i) => (
            <div key={i} className="board-row" style={{ fontSize: 15, gap: 10, textAlign: 'right' }}>
              <span>{rec.q}</span>
              <strong style={{ color: '#ffd60a', whiteSpace: 'nowrap' }}>
                {rec.winners.map((w) => names[w]).join('، ')}
              </strong>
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
