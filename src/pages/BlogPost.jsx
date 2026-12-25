import { useEffect, useState } from 'react'
import MissingPage from './StatusPage'
import { useParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  cachedPosts,
  embeddedPost,
  getAllPosts,
  getPost,
} from '../data/posts'

import { Arrow } from '../home/ui'
import { SectionTitle, StoryList } from '../journal/Stories'
import { coverFor } from '../journal/covers'
import Story from '../journal/Story'

export default function BlogPost() {
  const { slug } = useParams()
  return <Article key={slug} slug={slug} />
}
function Article({ slug }) {
  const [all, setAll] = useState(cachedPosts)
  const [post, setPost] = useState(
    () => all.find((item) => item.slug === slug) || embeddedPost(slug),
  )

  useEffect(() => {
    // The page template is made from a stand-in article (scripts/prerender.js).
    if (window.__PRERENDER__) return
    let cancelled = false
    Promise.all([getPost(slug), getAllPosts()]).then(([p, list]) => {
      if (cancelled) return
      setPost(p)
      setAll(list)
    })
    return () => {
      cancelled = true
    }
  }, [slug])

  useEffect(() => {
    if (post && post.title) document.title = `${post.title} · FitNyx Insights`
  }, [post])

  if (post === undefined)
    return (
      <main className="fn journal" id="main-content" tabIndex={-1}>
        <div className="journal-loading" role="status">
          Loading article…
        </div>
      </main>
    )
  if (post === null) return <MissingPage article />

  const siteUrl = 'https://fitnyx.in'
  const url = `${siteUrl}/blog/${post.slug}`
  const idx = all.findIndex((p) => p.slug === post.slug)
  const prev = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null
  const next = idx > 0 ? all[idx - 1] : null

  const socialImage = new URL(coverFor(post), siteUrl).href

  return (
    <>
      <Helmet>
        <title>{post.title} · FitNyx Insights</title>
        <meta name="description" content={post.excerpt} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={socialImage} />
        <meta property="og:site_name" content="FitNyx" />
        <meta property="article:published_time" content={post.date} />
        <meta
          property="article:author"
          content={post.author?.name || 'FitNyx'}
        />
        {post.tags.map((t) => (
          <meta property="article:tag" content={t} key={t} />
        ))}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.excerpt} />
        <meta name="twitter:image" content={socialImage} />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.excerpt,
            datePublished: post.date,
            dateModified: post.date,
            image: socialImage,
            author: { '@type': 'Person', name: post.author?.name || 'FitNyx' },
            publisher: {
              '@type': 'Organization',
              name: 'FitNyx',
              url: siteUrl,
              logo: { '@type': 'ImageObject', url: `${siteUrl}/favicon.png` },
            },
            mainEntityOfPage: { '@type': 'WebPage', '@id': url },
            keywords: post.tags.join(', '),
          })}
        </script>
      </Helmet>

      <main
        className="fn journal journal-story"
        id="main-content"
        tabIndex={-1}
      >
        <Story post={post} />
        {(prev || next) && (
          <nav
            className="journal-shell journal-continue"
            aria-label="More articles"
          >
            <div className="journal-tools">
              <SectionTitle>Keep reading</SectionTitle>
              <Link to="/blog#articles" className="journal-back">
                All articles <Arrow angle={-45} size={18} />
              </Link>
            </div>
            <StoryList posts={[prev, next].filter(Boolean)} />
          </nav>
        )}
      </main>
    </>
  )
}
