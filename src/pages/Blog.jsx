import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { cachedPosts, getAllPosts } from '../data/posts'

import { Arrow, Bars } from '../home/ui'
import { Cover, Meta, SectionTitle, StoryList } from '../journal/Stories'

const PAGE_TITLE = 'Fitness Insights & Training Science · FitNyx Blog'

const pad = (n) => String(n).padStart(2, '0')

function Featured({ posts }) {
  const [{ index, direction }, setStory] = useState({ index: 0, direction: 1 })
  const touch = useRef(null)
  const post = posts[index]
  const shift = (direction) =>
    setStory(({ index }) => ({
      index: (index + direction + posts.length) % posts.length,
      direction,
    }))
  const link = '/blog/' + post.slug
  return (
    <section
      className="journal-feature"
      aria-label="Featured articles"
      aria-roledescription="carousel"
      data-direction={direction}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          shift(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
      onTouchStart={(event) => {
        touch.current = event.touches.length === 1 ? event.touches[0] : null
      }}
      onTouchEnd={(event) => {
        if (!touch.current) return
        const dx = event.changedTouches[0].clientX - touch.current.clientX
        const dy = event.changedTouches[0].clientY - touch.current.clientY
        if (Math.abs(dx) > 60 && Math.abs(dy) < 45) shift(dx < 0 ? 1 : -1)
        touch.current = null
      }}
    >
      <div className="journal-art">
        <Link
          to={link}
          tabIndex={-1}
          aria-hidden="true"
          className="journal-photo"
        >
          {posts.map((item) => (
            <div key={item.slug} className={post === item ? 'current' : ''}>
              <Cover post={item} priority={item === posts[0]} />
            </div>
          ))}
        </Link>
        <span className="journal-stamp">
          <Bars />
          Featured
        </span>
        {posts.length > 1 && (
          <div className="journal-switch">
            <button
              aria-label="Previous featured article"
              onClick={() => shift(-1)}
            >
              <Arrow angle={180} />
            </button>
            <button aria-label="Next featured article" onClick={() => shift(1)}>
              <Arrow />
            </button>
            <span aria-hidden="true">{pad(index + 1)}</span>
            <span
              aria-hidden="true"
              className="journal-meter"
              style={{ '--total': posts.length, '--index': index }}
            />
            <span aria-hidden="true">{pad(posts.length)}</span>
          </div>
        )}
      </div>
      <div className="journal-summary" aria-live="polite" aria-atomic="true">
        <Link to={link}>
          {/* Stack the teasers so the longest title reserves space for every slide. */}
          {posts.map((item) => (
            <div
              key={item.slug}
              className="journal-tease"
              aria-hidden={item !== post}
            >
              <Meta post={item} />
              <h2 data-long={item.title.length > 52}>{item.title}</h2>
              <p>{item.excerpt}</p>
            </div>
          ))}
          <span className="access">
            Read article <Arrow angle={-45} />
          </span>
        </Link>
      </div>
    </section>
  )
}

function Archive({ posts }) {
  const { search: params } = useLocation()
  const navigate = useNavigate()
  const filters = new URLSearchParams(params)
  const query = filters.get('q') || ''
  const topic = filters.get('topic') || ''
  function filter(text, tag) {
    const next = new URLSearchParams(params)
    if (text) next.set('q', text)
    else next.delete('q')
    if (tag) next.set('topic', tag)
    else next.delete('topic')
    navigate({ search: next.toString(), hash: '#articles' }, { replace: true })
  }
  const search = useRef(null)
  const terms = query.trim().toLowerCase().split(/\s+/)
  const topics = [...new Set(posts.flatMap((p) => p.tags))]
  const results = posts.filter((p) => {
    const text = [p.title, p.excerpt, p.author?.name, ...p.tags]
      .join(' ')
      .toLowerCase()
    return (
      (!topic || p.tags.includes(topic)) &&
      terms.every((term) => text.includes(term))
    )
  })
  return (
    <section className="journal-archive" aria-label="Browse articles">
      <div className="journal-tools">
        <SectionTitle>All articles</SectionTitle>
        <div className="journal-search" role="search">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6" />
          </svg>
          <input
            type="search"
            ref={search}
            aria-label="Search articles"
            placeholder="Search articles"
            value={query}
            onChange={(e) => filter(e.target.value, topic)}
          />
          {query && (
            <button
              aria-label="Clear search"
              onClick={() => {
                filter('', topic)
                search.current.focus()
              }}
            >
              ×
            </button>
          )}
        </div>
      </div>
      {topics.length > 0 && (
        <div
          className="journal-topics"
          role="group"
          aria-label="Filter by topic"
        >
          {['', ...topics].map((t) => (
            <button
              key={t}
              aria-pressed={t === topic}
              onClick={() => filter(query, t)}
            >
              {t || 'All'}
            </button>
          ))}
        </div>
      )}
      <span className="fit-visually-hidden" role="status">
        {results.length} {results.length === 1 ? 'article' : 'articles'}
      </span>
      <StoryList posts={results} topic={topic} />
      {!results.length && (
        <div className="journal-empty">
          <p>No articles match your search.</p>
          <button
            onClick={() => {
              filter('', '')
              search.current.focus()
            }}
          >
            Clear filters <Arrow />
          </button>
        </div>
      )}
    </section>
  )
}

export default function Blog() {
  const [posts, setPosts] = useState(cachedPosts)
  useEffect(() => {
    getAllPosts().then(setPosts)
  }, [])
  useEffect(() => {
    if (
      posts.length &&
      (location.hash === '#articles' || /[?&](q|topic)=/.test(location.search))
    )
      document
        .getElementById('articles')
        ?.scrollIntoView({ behavior: 'instant' })
  }, [posts])
  useEffect(() => {
    document.title = PAGE_TITLE
  }, [])
  const siteUrl = 'https://fitnyx.in'
  const pageUrl = `${siteUrl}/blog`

  return (
    <>
      <Helmet>
        <title>Fitness Insights & Training Science · FitNyx Blog</title>
        <meta
          name="description"
          content="Training science, AI coaching, programming, and recovery — written for lifters who want to know what's actually working."
        />
        <meta
          name="keywords"
          content="fitness blog, workout guides, training science, AI coaching, nutrition, muscle gain, fat loss, recovery, programming"
        />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="FitNyx Insights — training science for serious lifters"
        />
        <meta
          property="og:description"
          content="Training science, AI coaching, programming, and recovery."
        />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/og-image.png`} />
        <meta property="og:site_name" content="FitNyx" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={`${siteUrl}/og-image.png`} />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Blog',
            name: 'FitNyx Insights',
            url: pageUrl,
            publisher: {
              '@type': 'Organization',
              name: 'FitNyx',
              url: siteUrl,
            },
            blogPost: posts.map((p) => ({
              '@type': 'BlogPosting',
              headline: p.title,
              datePublished: p.date,
              url: `${siteUrl}/blog/${p.slug}`,
              author: { '@type': 'Person', name: p.author?.name || 'FitNyx' },
            })),
          })}
        </script>
      </Helmet>

      <main className="fn journal" id="main-content" tabIndex={-1}>
        <div className="journal-shell">
          <div className="journal-mast">
            <h1>
              The <em>Journal.</em>
            </h1>
            <a href="#articles">
              Browse articles <Arrow angle={90} size={18} />
            </a>
          </div>
          {posts.length ? (
            <>
              <Featured posts={posts.slice(0, 3)} />
              <div id="articles">
                <Archive posts={posts} />
              </div>
            </>
          ) : (
            <div role="status" className="journal-loading">
              Loading articles…
            </div>
          )}
        </div>
      </main>
    </>
  )
}
