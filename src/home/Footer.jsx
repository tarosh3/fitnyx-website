import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Access, Arrow, Bars } from './ui'

const groups = [
  [
    'Product',
    [
      ['AI Fitness Coach', 'coach'],
      ['How It Works', '/#app'],
      ['Goals', 'goals'],
      ['Pricing', '/#plans'],
      ['FAQ', '/#faq'],
    ],
  ],
  [
    'Guides',
    [
      ['Muscle Gain', 'muscle'],
      ['Fat Loss', 'nutrition'],
      ['Home Workouts', 'home'],
      ['Beginner Plans', 'beginner'],
      ['AI vs Personal Trainer', 'comparison'],
    ],
  ],
  [
    'Company',
    [
      ['About FitNyx', 'about'],
      ['Blog', '/blog'],
      ['Help & FAQ', '/help'],
      ['Privacy Policy', '/privacy-policy'],
      ['Terms of Service', '/terms-of-service'],
      ['Delete Account', '/delete-account'],
      ['Contact & Support', 'mailto:support@fitnyx.in'],
    ],
  ],
]

// Short reads that open in place, from any page.
const topics = {
  coach: [
    'Ask Filo a question you’d ask between sets. “I’ve got 25 minutes and the cable machine is taken. What can I swap in?”',
    'Filo uses your goals, recent sessions and previous chats to suggest changes that fit the day. You decide which ones to take into your workout.',
  ],
  goals: [
    'Choose a goal you can check against your training log. To build strength, follow one lift over several weeks. To run faster, pick a saved route and race your previous pace in Roam.',
    'If your goal is consistency, start with the number of sessions you can fit into a busy week. Check your progress at the end of the month.',
  ],
  muscle: [
    'Pick a lift you’ll repeat next week. Record the weight, reps and how the last set felt. Include the machine setting or grip so you can repeat the same movement.',
    'Next time, open your log before choosing a weight. When the last set feels comfortable, try one more controlled rep. Look back over a few weeks to see what changed.',
  ],
  nutrition: [
    'Start with a meal you already eat. Open Nutrition, pick the dish and check the portion against what’s on your plate. FitNyx shows how it fits your calorie and protein goals.',
    'Save the portion you actually had. Review a full week of meals alongside your workouts to see where your plan fits your routine and where it needs adjusting.',
  ],
  home: [
    'Tell Filo how much time and space you have, what equipment is nearby and whether jumping is off the table. A living room session might pair chair squats with wall push-ups and glute bridges.',
    'Check the exercise demos before you start. Save the routine so you can repeat it without rebuilding the session next time.',
  ],
  beginner: [
    'Pick two days you can keep free next week. Choose a short full-body session, preview the movements and leave time to learn the setup.',
    'Repeat the session on your second day. Compare your notes, mark which movements felt familiar and ask Filo for an alternative to anything that felt awkward.',
  ],
  comparison: [
    'Filo can look back at your log, suggest an exercise swap and help you rearrange a week when your schedule changes.',
    'A trainer can watch you lift and give feedback as you move. If you use both, bring your training log to the session and save the trainer’s cues for your next solo workout.',
  ],
  about: [
    'FitNyx brings strength training, outdoor activity and nutrition into one app for iOS and Android.',
    'Your workout log gives Filo, your AI coach, context for the next session. Roam lets you race a past run, and Progress shows how your training changes over time.',
  ],
}

function FooterGroup({ group, items, showTopic }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <section className="footer-group" aria-label={group}>
      <h2>
        <span>{group}</span>
        <button
          aria-expanded={expanded}
          aria-controls={'links-' + group}
          onClick={() => setExpanded(!expanded)}
        >
          {group}
          <i aria-hidden="true" />
        </button>
      </h2>
      <div id={'links-' + group} className="footer-links">
        <ul>
          {items.map(([label, destination]) => {
            return (
              <li key={label}>
                {topics[destination] ? (
                  <button
                    aria-haspopup="dialog"
                    onClick={() =>
                      showTopic({ label, group, copy: topics[destination] })
                    }
                  >
                    {label}
                  </button>
                ) : destination.startsWith('/') ? (
                  <Link to={destination}>{label}</Link>
                ) : (
                  <a href={destination}>{label}</a>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export default function Footer({ open }) {
  const [topic, setTopic] = useState(null)
  const reader = useRef(null)
  const showTopic = (info) => {
    setTopic(info)
    reader.current.showModal()
  }
  return (
    <footer className="site-footer">
      <div className="footer-directory">
        <div className="footer-brand">
          <Link className="footer-mark" to="/" aria-label="FitNyx home">
            <img src="/home/wordmark.svg" alt="FitNyx" />
          </Link>
          <p>
            Train with a plan. Eat with purpose. Improve with context. Your AI
            fitness coach that actually remembers you.
          </p>
          <div className="footer-actions">
            <Access open={open}>Pre-Register</Access>
            <a
              className="circle"
              href="https://www.instagram.com/fitnyx.in"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="FitNyx on Instagram"
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.5" />
                <circle cx="12" cy="12" r="4.25" />
                <circle
                  cx="17.5"
                  cy="6.5"
                  r="1.25"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>
            </a>
          </div>
        </div>
        {groups.map(([group, items]) => (
          <FooterGroup
            key={group}
            group={group}
            items={items}
            showTopic={showTopic}
          />
        ))}
      </div>
      <div className="colophon">
        <span>© {new Date().getFullYear()} FitNyx. All rights reserved.</span>
        <div className="footer-contact">
          <a href="mailto:support@fitnyx.in">support@fitnyx.in</a>
          <span>iOS &amp; Android</span>
        </div>
        <button className="to-top" onClick={() => window.scrollTo({ top: 0 })}>
          Back to top <Arrow angle={-90} size={17} />
        </button>
      </div>
      <dialog
        ref={reader}
        className="footer-reader"
        aria-labelledby="reader-title"
        onClick={(e) => {
          if (e.target === reader.current) reader.current.close()
        }}
      >
        <article className="modal">
          <button
            className="circle"
            aria-label="Close"
            onClick={() => reader.current.close()}
          >
            ×
          </button>
          <div className="kicker">
            <Bars /> {topic?.group}
          </div>
          <h2 id="reader-title">{topic?.label}</h2>
          {topic?.copy.map((text) => (
            <p key={text}>{text}</p>
          ))}
          {topic?.group === 'Guides' ? (
            <Link
              className="access"
              to="/blog"
              onClick={() => reader.current.close()}
            >
              Visit the FitNyx blog <Arrow angle={-45} />
            </Link>
          ) : (
            <Link
              className="access"
              to="/#app"
              onClick={() => reader.current.close()}
            >
              Explore the app <Arrow angle={-90} />
            </Link>
          )}
        </article>
      </dialog>
    </footer>
  )
}
