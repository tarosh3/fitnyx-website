import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import LandingIcon from './LandingIcon'
import PhonePreview from './PhonePreview'

const ScrollScene = lazy(() => import('../three/ScrollScene'))
const motionPreference = '(prefers-reduced-motion: reduce)'

function subscribeToMotion(callback) {
  const query = window.matchMedia(motionPreference)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}

function prefersReducedMotion() {
  return window.matchMedia(motionPreference).matches
}

const features = [
  {
    id: 'coach',
    label: 'AI Coach',
    headline: 'A coach that knows your history.',
    description: 'Ask about your next workout and get guidance informed by your goals, recent sessions, and past conversations.',
    screen: 2,
    alt: 'FitNyx AI Coach conversation with guidance based on recent training',
  },
  {
    id: 'workout',
    label: 'Workouts',
    headline: 'Know what to lift next.',
    description: 'Follow a plan that fits your experience. Log sets, reps, and weight, even when your gym has no signal.',
    screen: 3,
    alt: 'Active FitNyx workout with an exercise demonstration and session timer',
  },
  {
    id: 'nutrition',
    label: 'Nutrition',
    headline: 'Fuel the work you put in.',
    description: 'Get meal ideas and macro targets based on your fitness goals, food preferences, and dietary restrictions.',
    screen: 4,
    alt: 'FitNyx nutrition plan with a meal suggestion, calories, and macros',
  },
  {
    id: 'progress',
    label: 'Progress',
    headline: 'See the work add up.',
    description: 'Review your sessions, training volume, and body metrics to see how your performance changes over time.',
    screen: 5,
    alt: 'FitNyx dashboard with workout streak and weekly progress',
  },
]

function FeatureTabs() {
  const [selected, setSelected] = useState(0)

  const moveTab = (event, index) => {
    const nextByKey = {
      ArrowLeft: (index - 1 + features.length) % features.length,
      ArrowRight: (index + 1) % features.length,
      Home: 0,
      End: features.length - 1,
    }
    const next = nextByKey[event.key]
    if (next === undefined) return

    event.preventDefault()
    setSelected(next)
    document.getElementById(`fit-tab-${features[next].id}`)?.focus()
  }

  return (
    <div className="fit-showcase" data-fit-reveal>
      <div className="fit-tabs" role="tablist" aria-label="Explore FitNyx features">
        {features.map((feature, index) => (
          <button
            key={feature.id}
            type="button"
            role="tab"
            id={`fit-tab-${feature.id}`}
            aria-controls={`fit-panel-${feature.id}`}
            aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => moveTab(event, index)}
          >
            <LandingIcon name={feature.id} size={19} /> {feature.label}
          </button>
        ))}
      </div>
      {features.map((feature, index) => (
        <div
          className={`fit-feature-panel fit-feature-panel--${feature.id}`}
          key={feature.id}
          role="tabpanel"
          id={`fit-panel-${feature.id}`}
          aria-labelledby={`fit-tab-${feature.id}`}
          hidden={selected !== index}
          tabIndex={0}
        >
          <div className="fit-feature-copy">
            <span className="fit-feature-icon"><LandingIcon name={feature.id} size={28} /></span>
            <h3>{feature.headline}</h3>
            <p>{feature.description}</p>
          </div>
          <div className="fit-feature-art">
            <div className="fit-feature-orbit" aria-hidden="true" />
            <PhonePreview screen={feature.screen} alt={feature.alt} />
          </div>
        </div>
      ))}
    </div>
  )
}

function RotatingFeatures() {
  const [shouldLoad, setShouldLoad] = useState(false)
  const [ready, setReady] = useState(false)
  const trackRef = useRef(null)

  useEffect(() => {
    if (window.__PRERENDER__) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return

      setShouldLoad(true)
      observer.disconnect()
    }, { rootMargin: '750px 0px' })

    observer.observe(trackRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={`fit-rotation${ready ? ' fit-rotation--ready' : ''}`} ref={trackRef}>
      <div className="fit-rotation-stage" aria-hidden="true">
        {shouldLoad && (
          <Suspense fallback={null}>
            <ScrollScene trackRef={trackRef} features={features} onReady={setReady} />
          </Suspense>
        )}
      </div>
      <div className="fit-rotation-chapters">
        {features.map((feature, index) => (
          <article className="fit-rotation-chapter" key={feature.id} id={`ps-${index + 1}`} tabIndex={-1}>
            <div className="fit-rotation-fallback">
              <PhonePreview screen={feature.screen} alt={feature.alt} />
            </div>
            <div className="fit-feature-copy fit-rotation-copy">
              <p className="fit-eyebrow"><LandingIcon name={feature.id} size={19} /> {feature.label}</p>
              <h3>{feature.headline}</h3>
              <p>{feature.description}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

export default function PhoneScroll() {
  const reducedMotion = useSyncExternalStore(subscribeToMotion, prefersReducedMotion, () => true)

  return (
    <section className="fit-product" id="phone-scroll" tabIndex={-1} aria-labelledby="fit-product-title">
      <div className="fit-shell" id="how-works-s" tabIndex={-1}>
        <div className="fit-section-heading fit-product-heading" data-fit-reveal>
          <div>
            <p className="fit-eyebrow">Inside FitNyx</p>
            <h2 className="fit-display" id="fit-product-title">Your fitness.<br /> <em>In sync.</em></h2>
          </div>
          <p>
            {reducedMotion
              ? 'Your workouts, nutrition, and progress inform what your coach recommends next.'
              : 'Scroll to explore coaching, workouts, nutrition, and progress.'}
          </p>
        </div>
        {reducedMotion ? <FeatureTabs /> : <RotatingFeatures />}
      </div>
    </section>
  )
}
