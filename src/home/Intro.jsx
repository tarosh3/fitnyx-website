import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createSound } from './sound'
import './intro.css'

// When the final split starts, in ms. Matches --open in intro.css.
const OPEN = 6000
const KEY = 'fitnyx-intro' // also read by the script in index.html

function remember() {
  try {
    sessionStorage.setItem(KEY, '1')
  } catch {
    // Private windows may refuse; the intro then plays again next time.
  }
}

const letters = [
  [0, 'M2 4H39L35 14H14V24H33L29 34H14V52H2Z'],
  [47, 'M0 4H12V52H0Z'],
  [66, 'M4 4H46L42 14H29V52H17V14H0Z'],
  [116, 'M0 4H12L33 33V4H45V52H33L12 23V52H0Z'],
  [167, 'M0 4H13L25 24L37 4H50L31 35V52H19V35Z'],
  [220, 'M0 4H14L22 19L14 29Z M31 34L38 24L55 52H41Z'],
]

// Drawn once in each half of the split, so the logo parts with the screen.
function Mark() {
  return (
    <div className="introMark">
      <svg viewBox="0 0 284 56" fill="#f4f5ea">
        <g transform="matrix(1 0 -0.18 1 11 0)">
          {letters.map(([x, path], i) => (
            <g key={x} transform={'translate(' + x + ' 0)'}>
              <path
                className="introLetter"
                style={{ '--i': letters.length - 1 - i }}
                d={path}
              />
            </g>
          ))}
        </g>
      </svg>
      <div className="introTag">
        {['The', 'coach', 'that', 'remembers.'].map((word, i) => (
          <span key={word} style={{ '--i': i }}>
            <b>{word}</b>
          </span>
        ))}
      </div>
    </div>
  )
}

function Frame({ name, priority }) {
  const path = '/home/intro/' + name
  return (
    <picture>
      <source
        media="(max-aspect-ratio: 1/1)"
        srcSet={path + '-portrait.webp'}
      />
      <img src={path + '.webp'} fetchPriority={priority} alt="" />
    </picture>
  )
}

export default function Intro({ onDone }) {
  const root = useRef(null)
  const sound = useRef(null)
  const [ready, setReady] = useState(false)
  const [audio, setAudio] = useState('starting')
  const soundOn = audio === 'on' || audio === 'starting'

  useEffect(() => {
    const node = root.current
    const page = [...document.getElementById('root').children].filter(
      (el) => !el.contains(node),
    )
    page.forEach((el) => (el.inert = true))

    // Start on a full set of frames, but never hold a slow connection for long.
    let live = true
    const frames = Array.from(node.querySelectorAll('.introScene img'), (img) =>
      img.decode(),
    )
    const player = (sound.current = createSound())
    // Ask for audio while the images load. A blocked autoplay attempt is
    // different from the visitor deliberately muting the intro.
    player.unlock().then((allowed) => {
      if (!live) return
      setAudio((value) => {
        if (value !== 'starting') return value
        return allowed ? 'on' : 'blocked'
      })
    })
    Promise.race([
      Promise.allSettled([
        document.fonts.load('1em Anton'),
        player.loaded,
        ...frames,
      ]),
      new Promise((done) => setTimeout(done, 2500)),
    ]).then(() => {
      if (live) setReady(true)
    })

    return () => {
      live = false
      player.release()
      page.forEach((el) => (el.inert = false))
    }
  }, [])

  // A motion preference change can cancel the closing animation.
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const finish = () => {
      remember()
      onDone()
    }
    if (motion.matches) return finish()
    motion.addEventListener('change', finish)
    const timer = ready ? setTimeout(finish, OPEN + 2500) : null
    return () => {
      clearTimeout(timer)
      motion.removeEventListener('change', finish)
    }
  }, [onDone, ready])

  // The headline underneath runs on the film's clock too.
  const film = () => [
    ...root.current.getAnimations({ subtree: true }),
    ...document.querySelector('.hero').getAnimations({ subtree: true }),
  ]
  // Take over from the script in index.html, which kept the page dark so far.
  useLayoutEffect(() => {
    const { classList } = document.documentElement
    classList.add('introducing')
    classList.remove('intro-pending')
    return () => classList.remove('introducing', 'rolling')
  }, [])
  useLayoutEffect(() => {
    if (ready) document.documentElement.classList.add('rolling')
  }, [ready])

  // Animations start a frame or two after they are asked to, so read the
  // film's own clock before dropping the needle.
  function playInSync() {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        // The green edge is the last thing to finish, so its clock never stops early.
        const edge = root.current?.querySelector('.introEdge')
        const clock = edge?.getAnimations()[0]
        if (clock) sound.current.play(clock.currentTime)
      }),
    )
  }
  useEffect(() => {
    if (!ready || audio !== 'on') return
    let live = true
    sound.current.loaded.then(() => {
      if (live) playInSync()
    })
    return () => {
      live = false
    }
  }, [ready, audio])

  async function toggleSound() {
    if (soundOn) {
      sound.current.mute(true)
      return setAudio('muted')
    }
    // Resume in the gesture itself, then join at the current frame.
    const player = sound.current
    if (!(await player.unlock()) || !root.current) return
    player.mute(false)
    setAudio('on')
  }

  function skip() {
    if (!ready) {
      remember()
      return onDone()
    }
    // Land on the slash as it strikes, just ahead of the hit.
    const cue = OPEN - 200
    let jumped = false
    for (const animation of film())
      if (animation.currentTime < cue) {
        animation.currentTime = cue
        jumped = true
      }
    if (jumped && audio === 'on') playInSync()
  }
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') skip()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })

  return (
    <div
      ref={root}
      className={'intro' + (ready ? ' playing' : '')}
      onClick={(event) => {
        if (audio === 'blocked' && !event.target.closest('button'))
          toggleSound()
      }}
      onAnimationEnd={(e) => {
        // The page is only touched once everything has stopped moving.
        if (e.target.classList.contains('introEdge')) {
          remember()
          onDone()
        }
      }}
    >
      {/* Back to front: green edge, black halves, slash, then the scenes. */}
      <div className="introHalf introEdge" aria-hidden="true" />
      <div className="introHalf introEdge introRight" aria-hidden="true" />
      <div className="introHalf" aria-hidden="true">
        <Mark />
      </div>
      <div className="introHalf introRight" aria-hidden="true">
        <Mark />
      </div>
      <div className="introSlash" aria-hidden="true" />
      <div className="introStage" aria-hidden="true">
        <div className="introScene introStop">
          <Frame name="pause" priority="high" />
          <div className="introLine">
            <span>
              <b>Yesterday</b>
            </span>
            <span>
              <b>you stopped.</b>
            </span>
          </div>
        </div>
        <div className="introScene introGo">
          <Frame name="focus" />
          <div className="introLine">
            <span>
              <b>Today,</b>
            </span>
          </div>
          <strong>
            <span>You</span>
            <span>don’t.</span>
          </strong>
        </div>
        <div className="introScene introRun">
          <Frame name="stride" />
          <strong>
            Run.
            <i>Run.</i>
            <i>Run.</i>
            <i>Run.</i>
          </strong>
        </div>
        <div className="introScene introEat">
          {[0, 1, 2].map((row) => (
            <strong key={row}>
              Eat. <span>Eat.</span> Eat.
            </strong>
          ))}
        </div>
        <div className="introScene introRest">
          <Frame name="float" />
          <strong>
            {[...'Rest.'].map((letter, i) => (
              <span key={i}>{letter}</span>
            ))}
          </strong>
        </div>
        <div className="introFlash" />
        <div className="introMatte" />
        <div className="introMatte" />
      </div>
      <div className="introControls">
        <button
          className={audio === 'blocked' ? 'introAsk' : ''}
          onClick={toggleSound}
        >
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M3 7.5h3L10.5 4v12L6 12.5H3z" fill="currentColor" />
            <path
              d={
                soundOn
                  ? 'M13 7.5q2 2.5 0 5M15.3 5.2q4 4.8 0 9.6'
                  : 'M13.5 8l4 4m0-4l-4 4'
              }
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          {audio === 'blocked' ? 'Tap for sound' : soundOn ? 'Mute' : 'Unmute'}
        </button>
        <button onClick={skip}>Skip intro</button>
      </div>
    </div>
  )
}
