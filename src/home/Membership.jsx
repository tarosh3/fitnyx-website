import { useRef, useState } from 'react'
import { Access, Bars } from './ui'
import openDialog from './openDialog'
import './membership.css'

// Keep these limits in sync with the app's ProFeatures screen.
const plans = [
  {
    name: 'Free',
    price: '₹0',
    period: 'forever',
    verb: 'Start',
    features: [
      ['training', 'Log workouts', ' and track your progress'],
      ['coach', '5 daily messages', ' with Filo, your AI coach'],
      ['meal', 'Track meals', ' and daily nutrition'],
      ['pulse', '3 guided cardio programs', ''],
      ['run', 'Record GPS runs', ' with Roam'],
    ],
  },
  {
    name: 'Pro',
    price: '₹129',
    period: '/ month',
    verb: 'Go',
    features: [
      ['coach', 'Everything in Free', ' plus unlimited Filo chats'],
      ['training', 'Adaptive training', ' with weekly check-ins'],
      ['meal', 'AI diet plans', ' and meal logging from photos'],
      ['run', '15 cardio programs', ' and races against past runs'],
      ['report', 'Weekly AI reports*', ' and extra share-card designs'],
    ],
  },
]

const icons = {
  training: 'M3 8v8m3-11v14M1 12h2m3 0h12m0-7v14m3-11v8m0-4h2',
  coach:
    'M21 11.5a9 9 0 0 1-13 8L3 21l1.4-5A9 9 0 1 1 21 11.5ZM8 12h.1m3.9 0h.1m3.9 0h.1',
  meal: 'M6 3v18M3 3v5a3 3 0 0 0 6 0V3m10 18V3c-3 1-5 6-5 11h5',
  pulse: 'M2 12h5l3-9 4 18 3-9h5',
  run: 'M7 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm15-12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM7 18h10a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h10',
  report: 'M4 20V10m8 10V4m8 16v-7',
  compare: 'M3 7h17l-4-4m5 14H4l4 4',
  check: 'm5 12 5 5 9-10',
}

function Icon({ name }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  )
}

// Engraved linework follows the diagonal of the X in the wordmark.
function Pass({ name, front }) {
  return (
    <span
      className={'memberPass ' + (front ? 'passFront' : 'passBack')}
      data-tier={name}
    >
      <svg className="passPrint" viewBox="0 0 480 300" fill="none">
        <g stroke="currentColor" strokeWidth="0.85" opacity=".47">
          {Array.from({ length: 44 }, (_, i) => (
            <path
              key={i}
              d={`M${65 + i * 7} 330 C${345 + i * 3} ${115 + i * 4}, ${115 + i * 7} ${154 - i * 3}, ${380 + i * 7} -30`}
            />
          ))}
        </g>
        <g
          transform="translate(281 -10) scale(5.8 6.6) skewX(-10)"
          fill="currentColor"
        >
          <path d="M0 0H14L22 15L14 25Z M31 30L38 20L55 48H41Z" opacity=".8" />
          <path d="M35 0H49L14 48H0Z" />
        </g>
      </svg>
      <img src="/home/wordmark.svg" alt="" />
      <span className="passType">{name}</span>
      <span className="passSerial">Member pass</span>
      <span className="passCode" />
      <span className="passGlint" />
    </span>
  )
}

function Passes({ selected, select }) {
  const deck = useRef(null)
  function tilt(event) {
    if (
      event.pointerType !== 'mouse' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    deck.current.style.transform = `rotateX(${-y * 16}deg) rotateY(${x * 22}deg)`
    deck.current.style.setProperty('--glint', x * 85 + '%')
  }
  return (
    <button
      className="passStage"
      aria-label={'Show FitNyx ' + plans[1 - selected].name + ' benefits'}
      onClick={() => select(1 - selected)}
      onPointerMove={tilt}
      onPointerLeave={() => {
        deck.current.style.removeProperty('transform')
        deck.current.style.removeProperty('--glint')
      }}
    >
      <span className="passStack" ref={deck} aria-hidden="true">
        {plans.map(({ name }, i) => (
          <Pass key={name} name={name} front={selected === i} />
        ))}
      </span>
    </button>
  )
}

const comparison = [
  ['Workouts, meals & GPS runs', true, true],
  ['Progress tracking', true, true],
  ['Filo messages', '5 / day', 'Unlimited'],
  ['Guided cardio programs', '3', '15'],
  ['Adaptive workouts & weekly check-ins'],
  ['Meal logging from photos'],
  ['AI diet plans'],
  ['Race your past runs in Roam'],
  ['Weekly AI report*'],
  ['Extra share-card designs'],
]

function Comparison({ dialog, open }) {
  return (
    <dialog
      className="planCompare"
      ref={dialog}
      aria-labelledby="compareTitle"
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close()
      }}
    >
      <div className="modal">
        <button
          className="circle"
          aria-label="Close comparison"
          onClick={() => dialog.current.close()}
        >
          ×
        </button>
        <h2 id="compareTitle">
          Free <em>vs Pro.</em>
        </h2>
        <table aria-labelledby="compareTitle">
          <thead>
            <tr>
              <th scope="col">Membership</th>
              {plans.map((plan) => (
                <th key={plan.name} scope="col">
                  {plan.name}
                  <small>
                    {plan.price} {plan.period}
                  </small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.map(([label, free = false, pro = true]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {[free, pro].map((value, i) => (
                  <td key={i}>
                    {typeof value === 'string' ? (
                      value
                    ) : value ? (
                      <span role="img" aria-label="Included">
                        <Icon name="check" />
                      </span>
                    ) : (
                      <span role="img" aria-label="Not included">
                        —
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <small>
          * After 10 training days, Pro members can generate a report every 7
          days. Saved reports stay free to read.
        </small>
        <Access
          open={() => {
            dialog.current.close()
            open()
          }}
        />
      </div>
    </dialog>
  )
}

export default function Membership({ open }) {
  // The initial deal and a later swap have different motion.
  const [choice, setChoice] = useState(null)
  const selected = choice ?? 0
  const select = (index) => {
    if (selected !== index) setChoice(index)
  }
  const dialog = useRef(null)
  const plan = plans[selected]

  function navigatePlans(event) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const next = event.key === 'ArrowRight' ? 1 : 0
    event.currentTarget.querySelectorAll('button')[next].focus()
    select(next)
  }
  return (
    <section
      id="plans"
      aria-label="Membership"
      className="membership"
      data-tier={plan.name}
      data-switched={choice !== null}
    >
      <div className="memberArt">
        <div className="kicker">
          <Bars />
          Membership
        </div>
        <h2 key={plan.name}>
          <span>
            {plan.verb} <em>{plan.name}.</em>
          </span>
        </h2>
        <Passes selected={selected} select={select} />
      </div>
      <div className="memberDetails">
        <div
          className="memberSelector"
          role="group"
          aria-label="Choose a plan to preview"
          onKeyDown={navigatePlans}
        >
          {plans.map(({ name, price, period }, i) => (
            <button
              key={name}
              aria-pressed={selected === i}
              aria-controls="planFeatures"
              onClick={() => select(i)}
            >
              <span>FitNyx {name}</span>
              <span className="memberCost">
                {price} <small>{period}</small>
              </span>
              <span className="memberCheck">
                <Icon name="check" />
              </span>
            </button>
          ))}
        </div>
        <div id="planFeatures" aria-live="polite" aria-atomic="true">
          {plans.map(({ name, features }, index) => (
            <ul
              key={name}
              aria-hidden={selected !== index}
              aria-label={'FitNyx ' + name + ' benefits'}
            >
              {features.map(([icon, lead, detail], i) => (
                <li key={icon} style={{ '--order': i }}>
                  <Icon name={icon} />
                  <span>
                    <strong>{lead}</strong>
                    {detail}
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
        <div className="memberActions">
          <Access open={open} />
          <button
            className="compareTrigger"
            aria-haspopup="dialog"
            onClick={() => {
              openDialog(dialog.current)
              dialog.current.scrollTop = 0
            }}
          >
            <Icon name="compare" />
            Compare plans
          </button>
        </div>
        {selected === 1 && (
          <p className="reportNote">* Available after 10 training days.</p>
        )}
      </div>
      <Comparison dialog={dialog} open={open} />
    </section>
  )
}
