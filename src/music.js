// Спокойная фоновая музыка без слов (в стиле ambient / lo-fi).
// Её не скачивают из файла: браузер сам играет её через Web Audio API.
// Тёплые мягкие аккорды (Fmaj7 → Am7 → Dm9 → B♭maj7), медленно сменяются,
// сверху редкие тихие ноты, как у пианино, и лёгкое «эхо» зала (реверберация).
// Музыка тихая и ровная — не отвлекает, а помогает расслабиться.

let ctx = null
let master = null
let reverb = null
let timer = null
let next = 0
let step = 0

const CHORD = 7 // каждый аккорд звучит 7 секунд
const chords = [
  [87.31, 174.61, 220.0, 261.63, 329.63],  // Fmaj7
  [110.0, 164.81, 220.0, 261.63, 392.0],   // Am7
  [73.42, 174.61, 220.0, 261.63, 329.63],  // Dm9
  [116.54, 174.61, 233.08, 293.66, 349.23], // B♭maj7
]

// «Эхо зала»: делаем импульс из затухающего шума
function makeReverb() {
  const len = ctx.sampleRate * 3.5
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6)
  }
  const conv = ctx.createConvolver()
  conv.buffer = buf
  return conv
}

// Тёплый «пэд»: две чуть расстроенные ноты через мягкий фильтр
function pad(f, at, len) {
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 900
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(0.032, at + 2.8) // очень медленно появляется
  g.gain.setValueAtTime(0.032, at + len - 2.5)
  g.gain.linearRampToValueAtTime(0, at + len + 1.5) // и медленно уходит
  ;[-4, 4].forEach(cents => {
    const o = ctx.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = f
    o.detune.value = cents
    o.connect(filter)
    o.start(at)
    o.stop(at + len + 1.6)
  })
  filter.connect(g)
  g.connect(master)
  g.connect(reverb)
}

// Тихая нота «как пианино»: быстро звучит, долго затухает
function keyNote(f, at, vol = 0.03) {
  const o = ctx.createOscillator()
  const o2 = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o2.type = 'sine'
  o.frequency.value = f
  o2.frequency.value = f * 2 // обертон делает звук «живее»
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(vol, at + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, at + 3.2)
  const g2 = ctx.createGain()
  g2.gain.value = 0.25
  o.connect(g)
  o2.connect(g2).connect(g)
  g.connect(master)
  g.connect(reverb)
  o.start(at); o2.start(at)
  o.stop(at + 3.3); o2.stop(at + 3.3)
}

function chord(at) {
  const ch = chords[step % chords.length]
  ch.forEach(f => pad(f, at, CHORD))
  // 3 тихие ноты сверху в случайные моменты — мелодия каждый раз немного другая
  const top = ch.slice(2).map(f => f * 2)
  for (let i = 0; i < 3; i++) {
    keyNote(top[Math.floor(Math.random() * top.length)], at + 0.8 + i * 2 + Math.random() * 0.8)
  }
  step++
}

function schedule() {
  while (next < ctx.currentTime + 2) { chord(next); next += CHORD }
}

export function startMusic() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
    master = ctx.createGain()
    master.gain.setValueAtTime(0, ctx.currentTime)
    master.gain.linearRampToValueAtTime(0.75, ctx.currentTime + 3) // плавно, за 3 секунды
    master.connect(ctx.destination)
    reverb = makeReverb()
    const wet = ctx.createGain()
    wet.gain.value = 0.55
    reverb.connect(wet).connect(master)
    next = ctx.currentTime + 0.1
    step = 0
    schedule()
    timer = setInterval(schedule, 500)
    return true
  } catch {
    return false // браузер не умеет играть звук — просто молчим
  }
}

export function stopMusic() {
  clearInterval(timer)
  timer = null
  if (!ctx || !master) return
  const old = master
  old.gain.cancelScheduledValues(ctx.currentTime)
  old.gain.setValueAtTime(old.gain.value, ctx.currentTime)
  old.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5) // плавно затихает
  setTimeout(() => old.disconnect(), 1700)
  master = null
}
