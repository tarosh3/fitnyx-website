import { Link } from 'react-router-dom'
import Brand from './Brand'
import LandingIcon from './LandingIcon'

export default function Footer({ onPreReg }) {
  return (
    <footer className="fit-footer">
      <div className="fit-shell ftg">
        <div className="fb">
          <Brand />
          <p>Personalized training, nutrition, and an AI coach that remembers your progress.</p>
          <button type="button" onClick={onPreReg} className="fit-button fit-button--outline">Get early access <LandingIcon name="diagonal" size={15} /></button>
          <div className="f-socials" aria-label="Social media">
            <a href="https://www.instagram.com/fitnyx.in" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="f-social">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
          </div>
        </div>
        <div className="fcols">
          <div className="fc">
            <h2>Product</h2>
            <Link to="/#phone-scroll">AI Fitness Coach</Link>
            <Link to="/#how-works-s">How It Works</Link>
            <Link to="/#goals-s">Goals</Link>
            <Link to="/#price-s">Pricing</Link>
            <Link to="/#faq-s">FAQ</Link>
          </div>
          <div className="fc">
            <h2>Guides</h2>
            <Link to="/blog/how-ai-coaching-changes-training">AI Coaching</Link>
            <Link to="/blog/progressive-overload-without-burnout">Progressive Overload</Link>
            <Link to="/blog/nutrition-that-supports-the-goal">Nutrition</Link>
          </div>
          <div className="fc fc-wide">
            <h2>Company</h2>
            <Link to="/#why-exists-s">About FitNyx</Link>
            <Link to="/blog">Blog</Link>
            <Link to="/help">Help &amp; FAQ</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-of-service">Terms of Service</Link>
            <Link to="/delete-account">Delete Account</Link>
            <a href="mailto:support@fitnyx.in">Contact &amp; Support</a>
          </div>
        </div>
      </div>
      <div className="fit-shell fbot">
        <span>&copy; {new Date().getFullYear()} FitNyx. All rights reserved.</span>
        <span className="fbot-meta">
          <a href="mailto:support@fitnyx.in">support@fitnyx.in</a>
          <span className="fbot-dot" aria-hidden="true">•</span>
          <span>iOS &amp; Android</span>
        </span>
      </div>
    </footer>
  )
}
