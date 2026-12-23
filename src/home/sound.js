// The intro's soundtrack, synthesized so it needs no audio file. 120 BPM:
// one beat is 0.5 s, and every cut in intro.css lands on a beat.
const RATE = 44100
const LENGTH = 8.6

export async function renderSoundtrack() {
  const ctx = new OfflineAudioContext(2, RATE * LENGTH, RATE)

  const master = ctx.createDynamicsCompressor()
  master.threshold.value = -14
  master.ratio.value = 5
  master.attack.value = 0.004
  master.release.value = 0.14
  master.connect(ctx.destination)

  const noise = ctx.createBuffer(1, RATE * 3, RATE)
  const grain = noise.getChannelData(0)
  for (let i = 0; i < grain.length; i++) grain[i] = Math.random() * 2 - 1

  // A dark, two-second hall
  const hall = ctx.createBuffer(2, RATE * 2.2, RATE)
  for (let c = 0; c < 2; c++) {
    const data = hall.getChannelData(c)
    let smooth = 0
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length
      smooth += (Math.random() * 2 - 1 - smooth) * (0.6 - 0.5 * t)
      data[i] = smooth * (1 - t) ** 3.2
    }
  }
  const room = ctx.createConvolver()
  room.buffer = hall
  room.connect(master)

  const curve = new Float32Array(1024)
  for (let i = 0; i < 1024; i++) curve[i] = Math.tanh((i / 511.5 - 1) * 2.6)

  function out(level, wet = 0, pan = 0) {
    const input = ctx.createGain()
    const panner = ctx.createStereoPanner()
    input.gain.value = level
    panner.pan.value = pan
    input.connect(panner).connect(master)
    if (wet) {
      const send = ctx.createGain()
      send.gain.value = wet
      panner.connect(send).connect(room)
    }
    return { input, pan: panner.pan }
  }
  // points: [[seconds after t, value], ...]
  function envelope(param, t, points) {
    points.forEach(([at, value], i) =>
      i
        ? param.exponentialRampToValueAtTime(Math.max(value, 0.0001), t + at)
        : param.setValueAtTime(Math.max(value, 0.0001), t + at),
    )
  }
  function tone(type, t, length, pitch, level, target, shape) {
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = type
    envelope(osc.frequency, t, pitch)
    envelope(
      amp.gain,
      t,
      level.map(([at, v]) => [at, v]),
    )
    if (shape) {
      const drive = ctx.createWaveShaper()
      drive.curve = curve
      osc.connect(drive).connect(amp)
    } else osc.connect(amp)
    amp.connect(target)
    osc.start(t)
    osc.stop(t + length)
  }
  function hiss(t, length, filter, sweep, q, level, target) {
    const source = ctx.createBufferSource()
    const tint = ctx.createBiquadFilter()
    const amp = ctx.createGain()
    source.buffer = noise
    source.loop = true
    tint.type = filter
    tint.Q.value = q
    envelope(tint.frequency, t, sweep)
    envelope(amp.gain, t, level)
    source.connect(tint).connect(amp).connect(target)
    source.start(t, (t * 0.37) % 2)
    source.stop(t + length)
  }

  function kick(t, level = 0.9) {
    const { input } = out(level, 0.04)
    // prettier-ignore
    tone('sine', t, 0.4, [[0, 170], [0.05, 68], [0.3, 44]], [[0, 1], [0.12, 0.8], [0.38, 0]], input, true)
    hiss(
      t,
      0.02,
      'highpass',
      [[0, 2500]],
      0.5,
      [
        [0, 0.5],
        [0.018, 0],
      ],
      input,
    )
  }
  function heart(t, level) {
    const { input } = out(level, 0.25)
    // prettier-ignore
    tone('sine', t, 0.3, [[0, 82], [0.12, 46]], [[0, 0.001], [0.012, 1], [0.28, 0]], input, true)
  }
  function impact(t, level = 1) {
    const { input } = out(level, 0.35)
    // prettier-ignore
    tone('sine', t, 1.5, [[0, 120], [0.09, 55], [1.4, 31]], [[0, 0.55], [0.35, 0.34], [1.45, 0]], input, true)
    // The body small speakers can reproduce
    // prettier-ignore
    tone('triangle', t, 0.5, [[0, 420], [0.06, 210], [0.45, 150]], [[0, 0.5], [0.45, 0]], input, true)
    // prettier-ignore
    hiss(t, 0.7, 'lowpass', [[0, 9000], [0.5, 400]], 0.7, [[0, 1], [0.08, 0.45], [0.65, 0]], input)
  }
  function clap(t, level = 0.5) {
    const { input } = out(level * 1.5, 0.3)
    for (const lag of [0, 0.011, 0.023])
      // prettier-ignore
      hiss(t + lag, 0.2, 'bandpass', [[0, 1700]], 0.9, [[0, 1], [lag > 0.02 ? 0.17 : 0.012, 0]], input)
  }
  function hat(t, level = 0.14, pan = 0.2) {
    const { input } = out(level * 1.6, 0.05, pan)
    hiss(
      t,
      0.05,
      'highpass',
      [[0, 8200]],
      0.7,
      [
        [0, 1],
        [0.042, 0],
      ],
      input,
    )
  }
  function stab(t, root, length = 0.42, level = 0.62) {
    const { input } = out(level, 0.18)
    const tint = ctx.createBiquadFilter()
    tint.type = 'lowpass'
    tint.Q.value = 4
    // prettier-ignore
    envelope(tint.frequency, t, [[0, 3400], [length, 260]])
    tint.connect(input)
    for (const ratio of [1, 1.007, 1.5, 2.01])
      // prettier-ignore
      tone('sawtooth', t, length, [[0, root * ratio]], [[0, 0.5], [length * 0.6, 0.35], [length, 0]], tint)
  }
  function whoosh(t, length, level, from = -0.8, to = 0.8) {
    const { input, pan } = out(level, 0.25)
    pan.setValueAtTime(from, t)
    pan.linearRampToValueAtTime(to, t + length)
    // prettier-ignore
    hiss(t, length, 'bandpass', [[0, 300], [length * 0.45, 3600], [length, 500]], 1.1, [[0, 0], [length * 0.4, 1], [length, 0]], input)
  }
  function riser(t, length, level) {
    const { input } = out(level, 0.12)
    // prettier-ignore
    hiss(t, length, 'bandpass', [[0, 260], [length, 6400]], 1.6, [[0, 0.01], [length - 0.02, 1], [length, 0]], input)
    // prettier-ignore
    tone('sawtooth', t, length, [[0, 73.4], [length, 293.7]], [[0, 0.002], [length - 0.02, 0.14], [length, 0]], input)
  }
  function pad(t, length, notes, level, wet) {
    const { input } = out(level, wet)
    const tint = ctx.createBiquadFilter()
    tint.type = 'lowpass'
    envelope(tint.frequency, t, [
      [0, 260],
      [length * 0.35, 1900],
      [length, 320],
    ])
    tint.connect(input)
    for (const note of notes)
      for (const detune of [0.996, 1.004])
        // prettier-ignore
        tone('sawtooth', t, length, [[0, note * detune]], [[0, 0.01], [0.05, 0.3], [length * 0.6, 0.2], [length, 0]], tint)
  }

  // 0.0  Yesterday you stopped: a heartbeat over a low drone
  pad(0, 1.46, [36.7, 73.4, 87.3], 0.32, 0.2)
  heart(0.04, 0.75)
  heart(0.22, 0.5)
  hiss(
    0.5,
    0.3,
    'lowpass',
    [
      [0, 900],
      [0.25, 120],
    ],
    0.8,
    [
      [0, 0.5],
      [0.28, 0],
    ],
    out(0.5, 0.5).input,
  )
  heart(0.5, 0.95)
  heart(0.68, 0.6)
  heart(1.0, 0.9)
  heart(1.18, 0.6)
  riser(0.6, 0.82, 0.75)

  // 1.5  Today, you / 2.0  don't
  impact(1.5)
  kick(1.5)
  stab(1.5, 73.4)
  impact(2.0, 0.8)
  kick(2.0)
  clap(2.0, 0.55)
  stab(2.0, 73.4)
  for (let i = 1; i < 8; i++)
    hat(1.5 + i * 0.125, i % 2 ? 0.09 : 0.16, i % 2 ? -0.3 : 0.3)
  for (const [i, lag] of [0.25, 0.3125, 0.375, 0.4375].entries())
    clap(2 + lag, 0.12 + i * 0.07)

  // 2.5  Run / 3.0  Eat
  whoosh(2.42, 0.5, 0.8)
  kick(2.5)
  impact(2.5, 0.55)
  stab(2.5, 73.4, 0.3)
  kick(2.75, 0.6)
  for (let i = 0; i < 8; i++)
    hat(2.5 + i * 0.0625, 0.08 + (i % 4 ? 0 : 0.1), i / 4 - 1)
  kick(3.0)
  impact(3.0, 0.45)
  clap(3.0, 0.6)
  stab(3.0, 87.3, 0.3)
  kick(3.25, 0.6)
  kick(3.375, 0.5)
  for (let i = 0; i < 4; i++) hat(3 + i * 0.125, 0.15, 0.3)

  // 3.5  Rest: the beat drops out for one long breath
  impact(3.5, 0.7)
  // prettier-ignore
  hiss(3.72, 0.72, 'bandpass', [[0, 500], [0.45, 1300], [0.72, 2600]], 0.9, [[0, 0.005], [0.68, 0.6], [0.72, 0]], out(0.8, 0.4).input)

  // 4.5  The mark
  whoosh(4.4, 0.42, 0.7, -0.9, 0.5)
  impact(4.5, 0.95)
  kick(4.5)
  pad(4.5, 2.6, [73.4, 146.8, 220, 293.7, 370], 0.36, 0.5)
  for (let i = 0; i < 6; i++)
    // prettier-ignore
    tone('triangle', 4.7 + i * 0.045, 0.3, [[0, [587, 659, 740, 880, 988, 1175][i]]], [[0, 0.3], [0.28, 0]], out(0.3, 0.6, 0.5 - i * 0.2).input)
  kick(5.0, 0.7)
  kick(5.5, 0.7)
  clap(5.0, 0.3)
  for (let i = 0; i < 9; i++)
    hat(5 + i * 0.0834, 0.07 + (i % 3 ? 0 : 0.06), 0.25)

  // 6.0  The split
  riser(5.5, 0.48, 0.8)
  impact(6.0, 1)
  kick(6.0)
  clap(6.0, 0.4)
  // Peaks as the halves are moving fastest
  whoosh(5.86, 0.6, 0.75, -0.2, 0.2)
  pad(6.0, 2.2, [73.4, 146.8, 220, 370, 440], 0.32, 0.6)

  const track = await ctx.startRendering()
  // Even out the level and round off the very end.
  let peak = 0
  for (let c = 0; c < 2; c++)
    for (const v of track.getChannelData(c)) peak = Math.max(peak, Math.abs(v))
  for (let c = 0; c < 2; c++) {
    const data = track.getChannelData(c)
    const tail = RATE * 0.6
    for (let i = 0; i < data.length; i++)
      data[i] *= (0.88 / peak) * Math.min(1, (data.length - i) / tail)
  }
  return track
}

export function createSound() {
  const ctx = new AudioContext()
  const volume = ctx.createGain()
  volume.connect(ctx.destination)
  let track, source, fade
  const loaded = renderSoundtrack().then((buffer) => (track = buffer))

  // Resolves to whether the browser lets us make a sound.
  function unlock() {
    ctx.resume().catch(() => {})
    return new Promise((done) => {
      const started = performance.now()
      const check = () => {
        if (ctx.state === 'running') done(true)
        else if (performance.now() - started > 400) done(false)
        else setTimeout(check, 20)
      }
      check()
    })
  }
  function halt() {
    if (!source) return
    fade.gain.setTargetAtTime(0, ctx.currentTime, 0.015)
    source.onended = null
    source.stop(ctx.currentTime + 0.1)
    source = null
  }
  return {
    loaded,
    unlock,
    // Picks the track up at any point in the film, in ms.
    play(at) {
      halt()
      if (!track) return
      source = ctx.createBufferSource()
      fade = ctx.createGain()
      source.buffer = track
      source.connect(fade).connect(volume)
      source.start(0, Math.max(0, at / 1000 + (ctx.outputLatency || 0)))
    },
    mute(quiet) {
      volume.gain.setTargetAtTime(quiet ? 0 : 1, ctx.currentTime, 0.02)
    },
    // The last hit rings on over the page, then the device is released.
    release() {
      if (source) source.onended = () => ctx.close()
      else ctx.close()
    },
  }
}
