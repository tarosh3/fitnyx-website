import { Link } from 'react-router-dom'
import LandingIcon from './LandingIcon'
import PhonePreview from './PhonePreview'

const assetRoot = `${import.meta.env.BASE_URL}assets/landing/`

export default function Hero({ onPreReg }) {
  return (
    <section className="fit-hero" id="hero" aria-labelledby="hero-title">
      <picture className="fit-hero-photo">
        <source media="(max-width: 740px)" srcSet={`${assetRoot}training-campaign-mobile.webp`} />
        <img src={`${assetRoot}training-campaign.webp`} width="1536" height="1024" alt="" fetchPriority="high" />
      </picture>
      <div className="fit-shell fit-hero-layout">
        <div className="fit-hero-copy">
          <p className="fit-eyebrow"><span className="fit-signal" /> AI fitness coach</p>
          <h1 className="fit-hero-title" id="hero-title">
            <span className="fit-headline-mask"><span>Train with</span></span>
            <span className="fit-headline-mask"><span>purpose.</span></span>
          </h1>
          <p className="fit-hero-description">Personalized training, nutrition, and an AI coach that remembers your progress. Every session builds on the last.</p>
          <div className="fit-hero-actions">
            <button type="button" className="fit-button fit-button--primary" onClick={onPreReg}>
              Get early access <LandingIcon name="diagonal" size={17} />
            </button>
            <Link className="fit-button fit-button--outline" to="/#phone-scroll">
              Explore the app <LandingIcon name="chevron" size={16} />
            </Link>
          </div>
          <p className="fit-platform"><LandingIcon name="phone" size={15} /> Coming to iOS and Android</p>
        </div>
        <div className="fit-hero-device">
          <PhonePreview screen={5} alt="FitNyx home screen with today's workout and weekly training progress" priority />
          <div className="fit-focus-note" aria-hidden="true">
            <span className="fit-focus-icon"><LandingIcon name="workout" size={19} /></span>
            <span><small>Today’s workout</small><strong>Upper body strength</strong></span>
          </div>
        </div>
      </div>
    </section>
  )
}
