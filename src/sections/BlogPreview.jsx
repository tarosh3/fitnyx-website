import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllPosts } from '../data/posts'
import { blogPosts as fallback } from '../data/blogPosts'
import LandingIcon from '../components/LandingIcon'

export default function BlogPreview() {
  const [posts, setPosts] = useState(() => fallback.slice(0, 3))

  useEffect(() => {
    let active = true
    getAllPosts().then((live) => {
      if (!active) return

      const seen = new Set()
      const merged = [...live, ...fallback].filter(({ slug }) => {
        if (seen.has(slug)) return false
        seen.add(slug)
        return true
      })
      setPosts(merged.slice(0, 3))
    }).catch(() => {
      // Keep the published fallback posts visible when the request fails.
    })
    return () => { active = false }
  }, [])

  return (
    <section className="fit-journal" id="insights" tabIndex={-1} aria-labelledby="fit-journal-title">
      <div className="fit-shell">
        <div className="fit-section-heading" data-fit-reveal>
          <div>
            <p className="fit-eyebrow">The FitNyx blog</p>
            <h2 className="fit-display" id="fit-journal-title">Training <em>notes.</em></h2>
          </div>
          <Link to="/blog" className="fit-text-link">View all articles <LandingIcon name="diagonal" size={17} /></Link>
        </div>
        <div className="fit-journal-list" data-fit-reveal>
          {posts.map((post) => (
            <Link to={`/blog/${post.slug}`} key={post.slug} className="fit-story">
              <span className="fit-story-meta">{post.tags[0] && `${post.tags[0]} · `}{post.readMinutes} min read</span>
              <h3>{post.title}</h3>
              <span className="fit-story-arrow"><LandingIcon name="diagonal" /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
