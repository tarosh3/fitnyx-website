import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Access, Arrow } from './ui'
import { about, guides } from '../data/helpTopics'

const helpLink = ({ title, id }) => [title, '/help#' + id]

const groups = [
  [
    'Product',
    [
      ['App Overview', '/#app'],
      ['Filo AI Coach', '/filo'],
      ['Roam Race Demo', '/#roam'],
      ['Plans & Pricing', '/#plans'],
      ['FAQ', '/#faq'],
    ],
  ],
  ['Guides', guides.map(helpLink)],
  [
    'Company',
    [
      [about.title, '/about'],
      ['Blog', '/blog'],
      ['Help Center', '/help'],
      ['Privacy Policy', '/privacy-policy'],
      ['Terms of Service', '/terms-of-service'],
      ['Delete Account', '/delete-account'],
      ['Email Support', 'mailto:support@fitnyx.in'],
    ],
  ],
]

function FooterGroup({ group, items }) {
  const { pathname } = useLocation()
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
          {items.map(([label, destination]) => (
            <li key={label}>
              {destination.startsWith('mailto:') ? (
                <a href={destination}>{label}</a>
              ) : (
                <Link
                  to={destination}
                  state={
                    pathname !== '/' && destination.startsWith('/#')
                      ? { instant: true }
                      : undefined
                  }
                >
                  {label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function Footer({ open }) {
  const { pathname, search, hash } = useLocation()
  const navigate = useNavigate()
  const backToTop = () => {
    if (hash) navigate({ pathname, search }, { replace: true })
    else window.scrollTo({ top: 0 })
  }
  return (
    <footer className="site-footer">
      <div className="footer-directory">
        <div className="footer-brand">
          <Link className="footer-mark" to="/" aria-label="FitNyx home">
            <img src="/home/wordmark.svg" alt="FitNyx" />
          </Link>
          <p>
            Log your workouts and meals, track runs with GPS and ask Filo, your
            AI coach, about training and nutrition.
          </p>
          <div className="footer-actions">
            <Access open={open}>Join the waitlist</Access>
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
          <FooterGroup key={group} group={group} items={items} />
        ))}
      </div>
      <div className="colophon">
        <span>© {new Date().getFullYear()} FitNyx. All rights reserved.</span>
        <div className="footer-contact">
          <a href="mailto:support@fitnyx.in">support@fitnyx.in</a>
          <span>Coming to iOS &amp; Android</span>
        </div>
        <button className="to-top" onClick={backToTop}>
          Back to top <Arrow angle={-90} size={17} />
        </button>
      </div>
    </footer>
  )
}
