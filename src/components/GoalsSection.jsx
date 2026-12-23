import LandingIcon from './LandingIcon'

const goals = [
  { icon: 'workout', name: 'Build muscle', description: 'Follow a structured plan and log the weight, reps, and sets behind each lift.' },
  { icon: 'nutrition', name: 'Lose fat', description: 'Match your nutrition to your goal and keep training on a schedule you can stick to.' },
  { icon: 'progress', name: 'Get consistent', description: 'Start at your level, train at home or in the gym, and see how far you’ve come.' },
]

export default function GoalsSection() {
  return (
    <section className="fit-goals" id="goals-s" tabIndex={-1} aria-labelledby="fit-goals-title">
      <div className="fit-shell fit-goals-layout" id="why-exists-s" tabIndex={-1}>
        <figure className="fit-goal-image" data-fit-reveal>
          <img
            src={`${import.meta.env.BASE_URL}assets/landing/strength-training.webp`}
            alt="Athlete between sets in a gym"
            width="780"
            height="1170"
            loading="lazy"
          />
        </figure>
        <div className="fit-goals-copy" data-fit-reveal>
          <p className="fit-eyebrow">Built around your goal</p>
          <h2 className="fit-display" id="fit-goals-title">Make it <em>yours.</em></h2>
          <ul className="fit-goal-list">
            {goals.map(({ icon, name, description }) => (
              <li key={name}>
                <span className="fit-goal-icon"><LandingIcon name={icon} size={23} /></span>
                <div><h3>{name}</h3><p>{description}</p></div>
              </li>
            ))}
          </ul>
          <p className="fit-offline-note"><LandingIcon name="offline" size={19} /> Log workouts offline. Sync when you reconnect.</p>
        </div>
      </div>
    </section>
  )
}
