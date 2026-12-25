import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Access, Arrow, Bars } from '../home/ui'
import useReducedMotion from '../home/useReducedMotion'
import PageMeta from '../support/PageMeta'
import FiloCharacter from '../support/FiloCharacter'
import '../support/filo.css'

const examples = [
  {
    label: 'Training',
    prompt: 'What can I do instead of cable rows?',
    answer:
      'Try a one-arm dumbbell row. If a bench is free, use it for support. Keep the same rep target on each side.',
  },
  {
    label: 'Meals',
    prompt: 'Any quick high-protein ideas for lunch?',
    answer:
      'You mentioned you like paneer. Crumble it into a hot pan with onions and tomatoes, then wrap it in a roti with a spoonful of curd.',
  },
  {
    label: 'Progress',
    prompt: 'How’s my training going this week?',
    answer:
      'You’ve logged three workouts this week, up from two last week. You also added two reps on the cable row at the same weight.',
  },
  {
    label: 'Recovery',
    prompt: 'I have a rest day. What should I do?',
    answer:
      'You trained legs yesterday and prefer getting outside. How about an easy walk? Leave the pace target off and see how you feel.',
  },
]

const features = [
  [
    'Your training history',
    'Filo can use your goals and recent sessions to suggest an exercise swap or help you spot a change in your lifts.',
  ],
  [
    'Coach Memory',
    'Train at home or prefer vegetarian meals? Save a note in Settings → Coach Memory. Filo can use it across conversations.',
  ],
  [
    'Past conversations',
    'Open your chat history to pick up a previous conversation, or start a fresh one when you have a new question.',
  ],
]

export default function Filo({ open }) {
  const [index, select] = useState(0)
  const [thinking, think] = useState(false)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!thinking) return
    const timer = setTimeout(() => think(false), 580)
    return () => clearTimeout(timer)
  }, [thinking, index])
  const example = examples[index]
  return (
    <main id="main-content" tabIndex={-1} className="fn support filo-page">
      <PageMeta
        path="/filo"
        title="Meet Filo · FitNyx AI Coach"
        description="Explore example conversations with Filo, the FitNyx AI coach for training, nutrition, progress and recovery. See how Coach Memory works."
      />
      <div className="support-width filo-hero">
        <div className="filo-intro">
          <div className="kicker">
            <Bars />
            FitNyx AI Coach
          </div>
          <h1>
            Meet <em>Filo.</em>
          </h1>
          <p>
            Ask about your next workout, what to eat or how your training is
            going.
          </p>
        </div>
        <FiloCharacter thinking={thinking} />
        <section className="filo-demo" aria-label="Example conversations">
          <h2>Try an example</h2>
          <div role="group" aria-label="Choose a conversation">
            {examples.map(({ label }, i) => (
              <button
                key={label}
                aria-pressed={index === i}
                onClick={() => {
                  if (i === index) return
                  think(!reduced)
                  select(i)
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div key={index} className="filo-question">
            {example.prompt}
          </div>
          <div
            className="filo-response"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <svg width="36" height="36" viewBox="0 0 32 32" aria-hidden="true">
              <path
                fill="currentColor"
                d="M16 9C8 9 4 15 4 21c0 6 5 9 12 9s12-3 12-9c0-6-4-12-12-12ZM16 10C9 10 9 5 10 2c1 4 9 1 10 5 0 2-2 3-4 3Z"
              />
              <g fill="#103D2C">
                <circle cx="11" cy="19" r="1.7" />
                <circle cx="21" cy="19" r="1.7" />
              </g>
              <path
                d="M12 24q4 4 8 0"
                fill="none"
                stroke="#103D2C"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            {thinking ? (
              <div className="filo-dots" aria-label="Filo is thinking">
                <i />
                <i />
                <i />
              </div>
            ) : (
              <p key={index}>{example.answer}</p>
            )}
          </div>
        </section>
      </div>
      <section className="filo-context">
        <div className="support-width">
          <div>
            <div className="kicker">
              <Bars />
              How it works
            </div>
            <h2>
              What Filo
              <br />
              <em>knows.</em>
            </h2>
            <Link className="support-link" to="/help#coach-memory">
              Manage Coach Memory <Arrow angle={-45} />
            </Link>
          </div>
          <ol className="filo-notes">
            {features.map(([title, text], i) => (
              <li key={title}>
                <span aria-hidden="true">0{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="support-width support-end">
        <div>
          <h2>
            Chat with <em>Filo.</em>
          </h2>
          <p>
            Get five messages a day with Free or unlimited chats with Pro.
            <br />
            Filo chat requires an internet connection in the FitNyx app.
          </p>
          <Link className="support-link" state={{ instant: true }} to="/#plans">
            Compare plans <Arrow angle={-45} />
          </Link>
        </div>
        <Access open={open}>Join the waitlist</Access>
      </section>
    </main>
  )
}
