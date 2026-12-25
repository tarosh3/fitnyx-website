import { Link } from 'react-router-dom'
import { Arrow } from '../home/ui'
import Reader from './Reader'
import { Cover, Meta } from './Stories'

/** One article, on its public page and in the private draft preview. */
export default function Story({ post }) {
  return (
    <article>
      <div className="journal-shell">
        <Link to="/blog" className="journal-back">
          <Arrow angle={180} size={18} />
          The Journal
        </Link>
        <div className="journal-opening">
          <div className="journal-intro">
            <Meta post={post} />
            <h1 data-long={post.title.length > 52}>{post.title}</h1>
            <p>{post.excerpt}</p>
            {post.author?.name && (
              <div className="journal-byline">
                <span>{post.author.name.charAt(0)}</span>
                <div>
                  {post.author.name}
                  <small>{post.author.role}</small>
                </div>
              </div>
            )}
          </div>
          <div className="journal-portrait">
            <Cover priority post={post} />
          </div>
        </div>
      </div>
      <Reader content={post.content} />
    </article>
  )
}
