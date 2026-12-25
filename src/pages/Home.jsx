import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useLocation, useNavigationType } from 'react-router-dom'
import End from '../home/End'
import Hero from '../home/Hero'
import Intro from '../home/Intro'
import Product from '../home/Product'
import Roam from '../home/Roam'
import useReducedMotion from '../home/useReducedMotion'

// Section names from the previous home page, in case they were shared.
const renamed = {
  'phone-scroll': 'app',
  'how-works-s': 'app',
  'goals-s': 'app',
  'why-exists-s': 'app',
  'price-s': 'plans',
  'faq-s': 'faq',
}

export default function Home({ openPreReg }) {
  const { hash, key, state } = useLocation()
  const navigation = useNavigationType()
  const reduced = useReducedMotion()
  // index.html decides before first paint, so the page never flashes up first.
  const [intro, setIntro] = useState(() =>
    document.documentElement.classList.contains('intro-pending'),
  )

  useEffect(() => {
    if (!hash) return
    const id = hash.slice(1)
    // The phone menu covers the screen while the page jumps underneath it.
    document
      .getElementById(renamed[id] ?? id)
      ?.scrollIntoView({
        behavior: navigation === 'POP' || state?.instant ? 'instant' : 'auto',
      })
  }, [hash, key, state, navigation])

  const siteUrl = 'https://fitnyx.in'
  const homeTitle = 'FitNyx — AI Fitness Coach, Workout & Diet Planner That Remembers You'

  // react-helmet-async v3's title update is unreliable under React 19 +
  // SPA prerender, so force-set document.title here as a backup.
  useEffect(() => { document.title = homeTitle }, [homeTitle])
  const homeDesc = 'AI fitness app with context-aware coaching, personalized workout plans, diet planner, and progress tracking for muscle gain & fat loss.'
  const ogImage = `${siteUrl}/og-image.png`

  return (
    <>
      <Helmet>
        <link rel="preload" href="/home/sprint.webp" as="image" fetchPriority="high" />
        <title>{homeTitle}</title>
        <meta name="description" content={homeDesc} />
        <meta name="keywords" content="AI fitness app, AI workout planner, diet planner, fitness coach app, muscle gain app, fat loss app, gym workout tracker, offline workout tracker, personalized fitness, progress tracker" />
        <link rel="canonical" href={`${siteUrl}/`} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={siteUrl} />
        <meta property="og:title" content={homeTitle} />
        <meta property="og:description" content={homeDesc} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="FitNyx" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={homeTitle} />
        <meta name="twitter:description" content={homeDesc} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'FitNyx',
          url: siteUrl,
          logo: `${siteUrl}/favicon.png`,
          sameAs: [
            'https://www.instagram.com/fitnyx.in',
          ],
          contactPoint: {
            '@type': 'ContactPoint',
            email: 'support@fitnyx.in',
            contactType: 'customer support',
          },
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'FitNyx',
          applicationCategory: 'HealthApplication',
          operatingSystem: 'iOS, Android',
          description: homeDesc,
          url: siteUrl,
          image: ogImage,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'INR',
            availability: 'https://schema.org/PreOrder',
          },
          publisher: {
            '@type': 'Organization',
            name: 'FitNyx',
            url: siteUrl,
          },
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'FitNyx',
          url: siteUrl,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${siteUrl}/blog?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        })}</script>
      </Helmet>
      {intro && (
        <div className="fn">
          <Intro onDone={() => setIntro(false)} />
        </div>
      )}
      <main className="fn" id="main-content" tabIndex={-1}>
        <Hero reduced={reduced} intro={intro} />
        <Product reduced={reduced} />
        <Roam reduced={reduced} />
        <End open={openPreReg} />
      </main>
    </>
  )
}
