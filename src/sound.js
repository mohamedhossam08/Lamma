let ctx = null
let muted = localStorage.getItem('lamma_muted') === '1'
const VOLUME = 0.6

function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    ctx = new AC()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone(freq, start, dur, type = 'sine', vol = 0.1) {
  if (muted) return
  const c = getCtx()
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = freq
  const t = c.currentTime + start
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g)
  g.connect(c.destination)
  o.start(t)
  o.stop(t + dur + 0.05)
}

// تشغيل ملف من مجلد sounds، ولو مش موجود بنرجع للصوت القديم
function playFile(name, fallback) {
  if (muted) return
  const a = new Audio('/sounds/' + name + '.mp3')
  a.volume = VOLUME
  a.addEventListener('error', () => fallback && fallback())
  a.play().catch(() => fallback && fallback())
}

export const sfx = {
  start() {
    ;[392, 523, 659].forEach((f, i) => tone(f, i * 0.08, 0.12, 'triangle', 0.08))
  },
  correct() {
    playFile('correct', () =>
      [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.18, 'triangle', 0.1))
    )
  },
  wrong() {
    playFile('wrong', () => tone(200, 0, 0.3, 'triangle', 0.1))
  },
  tick() {
    tone(900, 0, 0.05, 'square', 0.03)
  },
  win() {
    playFile('win', () =>
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.25, 'triangle', 0.12))
    )
  },
}

// التشجيع: لو فيه ملف صوت بيشتغل، ولو لأ بينطق كلام
const phrases = {
  fast: ['جااامد!', 'برافو عليك!', 'يا سلام!'],
  combo: ['جااامد جداً!', 'أسطورة!', 'ولا غلطة!'],
  win: ['مبروك يا بطل!'],
}
const cheerFiles = { fast: 'cheer', combo: 'combo', win: 'cheer' }

if ('speechSynthesis' in window) window.speechSynthesis.getVoices()

function pickVoice() {
  const vs = window.speechSynthesis.getVoices()
  return vs.find((v) => v.lang === 'ar-EG') || vs.find((v) => v.lang.startsWith('ar')) || null
}

function speak(type) {
  if (!('speechSynthesis' in window)) return
  const list = phrases[type]
  const text = list[Math.floor(Math.random() * list.length)]
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'ar-EG'
  const v = pickVoice()
  if (v) u.voice = v
  u.rate = 1.05
  u.pitch = 1.3
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(u)
}

export function cheer(type) {
  if (muted) return
  setTimeout(() => playFile(cheerFiles[type]), 450)
}


// الموسيقى الخلفية
let bgm = null

export function startMusic() {
  if (muted) return
  if (!bgm) {
    bgm = new Audio('/sounds/music.mp3')
    bgm.loop = true
    bgm.volume = 0.25
  }
  bgm.play().catch(() => {})
}

export function stopMusic() {
  if (bgm) {
    bgm.pause()
    bgm.currentTime = 0
  }
}

export function toggleMute() {
  muted = !muted
  localStorage.setItem('lamma_muted', muted ? '1' : '0')
  if (muted) {
    stopMusic()
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }
  return muted
}

export const isMuted = () => muted
// ---------- أصوات القنبلة ----------
export function bombTick(ratio) {
  // ratio من 1 (لسه بدري) لـ 0 (على وشك الانفجار): النغمة بتعلى كل ما نقرب
  tone(700 + (1 - ratio) * 700, 0, 0.06, 'square', 0.06)
}

export function explode() {
  if (muted) return
  playFile('explosion', () => {
    const c = getCtx()
    const len = c.sampleRate * 1.2
    const buf = c.createBuffer(1, len, c.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const src = c.createBufferSource()
    src.buffer = buf
    const g = c.createGain()
    g.gain.value = 0.5
    src.connect(g)
    g.connect(c.destination)
    src.start()
    tone(120, 0, 0.6, 'sine', 0.4)
  })
}