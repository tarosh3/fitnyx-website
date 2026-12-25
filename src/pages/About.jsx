import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Access, Arrow, Bars } from '../home/ui'
import PageMeta from '../support/PageMeta'
import useDayScroll from '../about/useDayScroll'
import '../about/about.css'

const day = [
  {
    id: 'lift',
    time: '07:20',
    label: 'Training',
    title: 'Twenty',
    accent: 'minutes.',
    copy: 'Your first meeting moved up. You ask Filo, “What can I do with two dumbbells before work?” Three sets later, you’re out the door. FitNyx keeps the weights and reps for next time.',
    alt: 'A hand gripping a dumbbell on a sunlit gym floor',
    to: '/filo',
    link: 'Meet Filo',
  },
  {
    id: 'lunch',
    time: '13:05',
    label: 'Nutrition',
    title: 'Lunch',
    accent: 'from home.',
    copy: 'You packed paneer, rotis and cucumber. Log the portions you actually ate and see how much protein you’ve had so far. Next time, those foods are in your recent list.',
    alt: 'An open steel lunch box filled with paneer, rotis and cucumber',
    to: '/help#log-meal',
    link: 'See how to log a meal',
  },
  {
    id: 'coast',
    time: '18:40',
    label: 'Roam',
    title: 'The long',
    accent: 'way home.',
    copy: 'There’s still daylight when you leave work. You lace up, start Roam and follow the water for a few kilometres. The run sits beside this morning’s lifts in your weekly progress.',
    alt: 'A runner on the waterfront with a long shadow and the city beyond',
    to: '/#roam',
    link: 'Explore Roam',
  },
]

function FinishMark() {
  return (
    <svg
      className="about-mark"
      viewBox="0 0 600 520"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <g id="finish-x" transform="matrix(1 0 -.18 1 10 -4)">
          <path d="M0 4H14L22 19L14 29Z M31 34L38 24L55 52H41Z" />
          <path d="M35 4H49L14 52H0Z" />
        </g>
      </defs>
      {Array.from({ length: 9 }, (_, i) => (
        <use
          key={i}
          href="#finish-x"
          x="0"
          y="0"
          transform={'translate(' + (i * 24 - 14) + ' 85) scale(6.4)'}
          style={{ '--offset': (8 - i) * 24 + 'px' }}
          stroke="currentColor"
          strokeWidth=".19"
          fill={i === 8 ? 'currentColor' : 'none'}
        />
      ))}
    </svg>
  )
}

export default function About({ open }) {
  const page = useRef(null)
  const active = useDayScroll(page)
  function jump(id) {
    const target = document.getElementById(id)
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start' })
  }
  return (
    <main id="main-content" tabIndex={-1} className="fn about" ref={page}>
      <PageMeta
        path="/about"
        title="About FitNyx · Built for real life"
        description="Why we built FitNyx. Follow a day of training, meals and a run with Roam, connected by Filo, your AI fitness coach."
      />
      <section className="about-intro" aria-labelledby="story-title">
        <img
          className="about-cover"
          src="/home/about/runners.webp"
          fetchPriority="high"
          alt="Two runners in stride on a city street"
        />
        <div className="about-lead">
          <div className="kicker">
            <Bars />
            About FitNyx
          </div>
          <h1 id="story-title">
            <span>
              <b>Built for</b>
            </span>{' '}
            <span>
              <b>real life.</b>
            </span>
          </h1>
          <p>
            FitNyx brings your workouts, meals and runs together, with one AI
            coach to help you adjust when plans change.
          </p>
        </div>
        <div className="about-controls">
          <button className="explore" onClick={() => jump('why-fitnyx')}>
            <span className="circle">
              <Arrow angle={90} />
            </span>
            Our story
          </button>
          <nav className="about-strip" aria-label="Jump to a moment in the day">
            {day.map((item) => (
              <button
                key={item.id}
                onClick={() => jump('day-' + item.id)}
                aria-label={item.time + ' ' + item.label}
              >
                <img src={'/home/about/' + item.id + '.webp'} alt="" />
              </button>
            ))}
          </nav>
        </div>
      </section>
      <section className="about-why" tabIndex={-1} id="why-fitnyx">
        <div className="kicker">
          <Bars />
          Why we built FitNyx
        </div>
        <h2>
          Your plan says <span className="break-why">an hour.</span>
          <br />
          You’ve got{' '}
          <em>
            twenty minutes.
            <svg
              viewBox="0 0 640 42"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M4 34Q190 1 630 12Q427 12 354 28" pathLength="1" />
            </svg>
          </em>
        </h2>
        <p>
          Those twenty minutes count. We built FitNyx to help you decide how to
          use them. Tell Filo how much time you have and what’s nearby. Your
          coach can draw on your past workouts to suggest what fits today.
        </p>
      </section>
      <section className="about-day" aria-label="A day with FitNyx">
        <div className="day-stage">
          <div className="day-film" aria-hidden="true">
            {day.map((item) => (
              <div className="day-frame" key={item.id}>
                <img src={'/home/about/' + item.id + '.webp'} alt="" />
              </div>
            ))}
          </div>
          <nav className="day-clock" aria-label="A day with FitNyx">
            {day.map((item, i) => (
              <button
                key={item.id}
                aria-current={active === i ? 'step' : undefined}
                onClick={() => jump('day-' + item.id)}
              >
                <time dateTime={item.time}>{item.time}</time>
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="day-copy">
          {day.map((item) => (
            <article
              className="day-step"
              tabIndex={-1}
              key={item.id}
              id={'day-' + item.id}
            >
              <img
                className="day-still"
                loading="lazy"
                src={'/home/about/' + item.id + '.webp'}
                alt={item.alt}
              />
              <div className="day-text">
                <div className="kicker">
                  <Bars />
                  <time dateTime={item.time}>{item.time}</time> / {item.label}
                </div>
                <h2>
                  {item.title}
                  <br />
                  <em>{item.accent}</em>
                </h2>
                <p>{item.copy}</p>
                <Link
                  className="about-link"
                  to={item.to}
                  state={{ instant: true }}
                >
                  {item.link}
                  <Arrow angle={-45} size={18} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="about-finish">
        <FinishMark />
        <div className="kicker">
          <Bars />
          Our mission
        </div>
        <h2>
          Make it easier
          <br />
          to come back
          <br />
          <em>tomorrow.</em>
        </h2>
        <p>
          A few sets before work. A run you almost skipped. We want you to see
          how much those days add up to.
        </p>
        <div className="about-actions">
          <Access open={open}>Join the waitlist</Access>
          <Link className="about-link" to="/#app" state={{ instant: true }}>
            Explore the app <Arrow angle={-45} size={18} />
          </Link>
        </div>
      </section>
    </main>
  )
}
