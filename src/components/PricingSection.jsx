import LandingIcon from './LandingIcon'

const plans = [
  {
    name: 'Starter',
    price: 'Free',
    period: 'forever',
    description: 'The essentials for getting started.',
    note: 'The first early-access signups get Elite features for a limited time.',
    features: ['Basic workout tracking', 'Limited AI insights', 'Progress overview', '7 days of workout history'],
  },
  {
    name: 'Pro',
    price: '₹129',
    period: '/ month',
    description: '7-day free trial at launch.',
    featured: true,
    features: ['Personalized workout plans', 'AI Coach with memory', 'Nutrition planning', 'Progress analytics and unlimited history', 'Offline mode and cloud sync'],
  },
  {
    name: 'Elite',
    price: '₹229',
    period: '/ month',
    description: 'More control over your training and data.',
    features: ['Everything in Pro', 'Advanced analytics and custom templates', 'Export and reports', 'Priority support and early feature access'],
  },
]

export default function PricingSection({ onPreReg }) {
  return (
    <section className="fit-pricing" id="price-s" tabIndex={-1} aria-labelledby="fit-pricing-title">
      <div className="fit-shell">
        <div className="fit-section-heading" data-fit-reveal>
          <div>
            <p className="fit-eyebrow">Pricing</p>
            <h2 className="fit-display" id="fit-pricing-title">Start <em>free.</em></h2>
          </div>
          <p>Track workouts for free. Upgrade for personalized plans, coaching, and deeper insights.</p>
        </div>
        <div className="fit-plans" data-fit-reveal>
          {plans.map(({ name, price, period, description, note, featured, features }) => (
            <article key={name} className={`fit-plan${featured ? ' fit-plan--featured' : ''}`}>
              <h3>{name}</h3>
              <p className="fit-plan-price"><strong>{price}</strong> <span>{period}</span></p>
              <p className="fit-plan-description">{description}</p>
              <ul>
                {features.map((feature) => <li key={feature}><LandingIcon name="check" size={17} /> {feature}</li>)}
              </ul>
              {note && <p className="fit-plan-note">{note}</p>}
              <button type="button" className="fit-button" onClick={onPreReg}>
                {name === 'Starter' ? 'Get early access' : 'Notify me at launch'}<span className="fit-visually-hidden"> for {name}</span> <LandingIcon name="diagonal" size={17} />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
