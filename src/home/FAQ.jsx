import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Arrow, Bars } from './ui'
import './faq.css'

const questions = [
  [
    'What does Filo know about me?',
    'Filo is the FitNyx AI coach. It can use your goals, training history and past conversations to help you choose your next workout.',
  ],
  [
    'Can I start as a beginner?',
    'Yes. Tell FitNyx how much you’ve trained, what equipment you have and how much time you can spare. Your starting plan reflects those choices.',
  ],
  [
    'Can I train offline?',
    'You can log sets, reps and weights without a signal. Your sessions sync when you reconnect. You’ll need a connection to chat with Filo.',
  ],
  [
    'Do I need a watch?',
    'No. You can log lifts and record GPS runs with your phone. Connect a compatible health app to add recovery data like sleep and resting heart rate.',
  ],
  [
    'Where can I get FitNyx?',
    'FitNyx is coming to iOS and Android. Early access is the way to get the launch announcement.',
  ],
]

// Trace the photographed rope from the grip to the dot as the section enters.
function Rope() {
  return (
    <svg className="faqRope" viewBox="0 0 1254 1254" aria-hidden="true">
      <defs>
        <filter id="ropeFeather" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <mask
          id="ropeLight"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="1254"
          height="1254"
        >
          <rect className="ropeFloor" width="1254" height="1254" fill="white" />
          <path
            className="ropeCurve"
            pathLength="1"
            d="M330 340 C442 -38 907 42 900 333 C892 616 585 495 582 921"
            stroke="white"
            strokeWidth="215"
            strokeLinecap="round"
            filter="url(#ropeFeather)"
            fill="none"
          />
          <circle className="ropeDot" cx="570" cy="1085" r="108" fill="white" />
        </mask>
      </defs>
      <image
        href="/home/faq-rope.webp"
        width="1254"
        height="1254"
        mask="url(#ropeLight)"
      />
    </svg>
  )
}

export default function FAQ({ open }) {
  const [current, setCurrent] = useState(0)

  function toggle(event, index) {
    if (current === index) {
      setCurrent(null)
      return
    }
    const trigger = event.currentTarget
    const row = trigger.closest('.faqRow')
    const panel = document.getElementById(trigger.getAttribute('aria-controls'))
    setCurrent(index)

    // Wait for both answers to settle before revealing a clipped selection.
    requestAnimationFrame(async () => {
      const transitions = panel.getAnimations()
      await Promise.allSettled(
        transitions.map((animation) => animation.finished),
      )
      if (
        !trigger.isConnected ||
        trigger.getAttribute('aria-expanded') !== 'true'
      )
        return
      const { top, bottom } = row.getBoundingClientRect()
      if (
        bottom > 0 &&
        top < innerHeight &&
        (top < 90 || bottom > innerHeight)
      ) {
        row.scrollIntoView({
          block: 'nearest',
          behavior: transitions.length ? 'smooth' : 'instant',
        })
      }
    })
  }

  function moveFocus(event) {
    const buttons = [...event.currentTarget.querySelectorAll('h3 button')]
    const index = buttons.indexOf(event.target)
    if (index < 0) return
    const next = {
      ArrowDown: (index + 1) % buttons.length,
      ArrowUp: (index + buttons.length - 1) % buttons.length,
      Home: 0,
      End: buttons.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    buttons[next].focus()
  }
  return (
    <section id="faq" aria-label="Frequently asked questions">
      <div className="faqHeading">
        <Rope />
        <div className="kicker">
          <Bars /> FAQ
        </div>
        <h2>
          <span>Need</span>{' '}
          <span>
            help<span className="spokenMark">?</span>
          </span>
        </h2>
      </div>
      <div className="faqList" onKeyDown={moveFocus}>
        {questions.map(([question, answer], i) => {
          const expanded = current === i
          return (
            <div
              className="faqRow"
              key={question}
              data-open={expanded}
              style={{ '--i': i }}
            >
              <h3>
                <button
                  id={'question-' + i}
                  aria-expanded={expanded}
                  aria-controls={'answer-' + i}
                  onClick={(event) => toggle(event, i)}
                >
                  <span className="faqIndex" aria-hidden="true">
                    0{i + 1}
                  </span>
                  <span>{question}</span>
                  <span className="faqToggle" aria-hidden="true" />
                </button>
              </h3>
              <div
                className="faqAnswer"
                id={'answer-' + i}
                role="region"
                aria-labelledby={'question-' + i}
                inert={!expanded}
              >
                <div>
                  <p>
                    {answer}
                    {i === questions.length - 1 && (
                      <button className="faqLink" onClick={open}>
                        Get early access <Arrow angle={-45} size={17} />
                      </button>
                    )}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <div className="faqSupport">
        <Link className="access" to="/help">
          Help center <Arrow angle={-45} />
        </Link>
        <a className="faqLink" href="mailto:support@fitnyx.in">
          Email support <Arrow angle={-45} size={17} />
        </a>
      </div>
    </section>
  )
}
