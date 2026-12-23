import { Link } from 'react-router-dom'
import { faqs } from '../data/faqs'
import LandingIcon from './LandingIcon'

export default function FAQSection() {
  return (
    <section className="fit-faq" id="faq-s" tabIndex={-1} aria-labelledby="fit-faq-title">
      <div className="fit-shell fit-faq-layout">
        <div data-fit-reveal>
          <p className="fit-eyebrow">FAQ</p>
          <h2 id="fit-faq-title" className="fit-display">Good<br /> <em>questions.</em></h2>
          <Link to="/help" className="fit-text-link">Visit the help center <LandingIcon name="diagonal" size={17} /></Link>
        </div>
        <div className="fit-faq-items" data-fit-reveal>
          {faqs.map(({ q, a }) => (
            <details name="fit-home-faqs" key={q}>
              <summary>{q}<span><LandingIcon name="plus" size={20} /></span></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
