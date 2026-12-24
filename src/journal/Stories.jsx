import { Link } from 'react-router-dom'
import { Arrow, Bars } from '../home/ui'
import { coverFor } from './covers'
import './journal.css'

const published = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export function Meta({ post, topic = post.tags[0] }) {
  return (
    <div className="journal-meta">
      {topic && <strong>{topic}</strong>}
      <time dateTime={post.date}>{published.format(new Date(post.date))}</time>
      <span>{post.readMinutes} min read</span>
    </div>
  )
}

export function Cover({ post, priority = false }) {
  return (
    <img
      src={coverFor(post)}
      alt=""
      width="1536"
      height="1024"
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={(e) => {
        if (
          !window.__PRERENDER__ &&
          e.currentTarget.getAttribute('src') !== '/home/sprint.webp'
        )
          e.currentTarget.src = '/home/sprint.webp'
      }}
    />
  )
}

export function StoryList({ posts, topic }) {
  return (
    <ul className="journal-list">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link to={'/blog/' + post.slug} className="journal-row">
            <div className="journal-thumb">
              <Cover post={post} />
            </div>
            <div>
              <Meta post={post} topic={topic || post.tags[0]} />
              <h3>{post.title}</h3>
            </div>
            <span className="journal-go">
              <Arrow angle={-45} size={26} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function SectionTitle({ children }) {
  return (
    <h2 className="journal-label">
      <Bars />
      {children}
    </h2>
  )
}
