import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Arrow, Bars } from '../home/ui'
import '../styles/status.css'

export function StatusPage({
  label,
  first,
  accent,
  message,
  appLink,
  article,
  missing,
  confirmed,
  retry,
}) {
  const action = (
    <>
      {retry
        ? 'Try again'
        : appLink
          ? 'Open FitNyx'
          : article
            ? 'All articles'
            : 'Back home'}{' '}
      <Arrow angle={-45} />
    </>
  )
  return (
    <main className="fn status-screen" id="main-content" tabIndex={-1}>
      <Helmet>
        <title>{first + ' ' + accent + ' · FitNyx'}</title>
        <meta name="robots" content="noindex" />
        <meta name="description" content={message} />
      </Helmet>
      <div>
        <div className="kicker">
          <Bars />
          {label}
        </div>
        <h1>
          <span>
            <b>{first}</b>
          </span>{' '}
          <span>
            <b>{accent}.</b>
          </span>
        </h1>
        <p>{message}</p>
        <div className="status-actions">
          {retry ? (
            <button className="access" onClick={() => location.reload()}>
              {action}
            </button>
          ) : appLink ? (
            <a className="access" href={appLink}>
              {action}
            </a>
          ) : (
            <Link className="access" to={article ? '/blog#articles' : '/'}>
              {action}
            </Link>
          )}
          <Link to="/help">
            Help Center <Arrow angle={-45} size={17} />
          </Link>
        </div>
      </div>
      <div className="status-mark" aria-hidden="true">
        {missing ? (
          '404'
        ) : (
          <svg
            viewBox="0 0 100 78"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
          >
            <path
              d={
                retry
                  ? 'M80 23A34 34 0 1 0 84 39'
                  : 'M67 68H3V9H96V46M3 9L50 43L96 9'
              }
            />
            <path
              pathLength="1"
              d={
                retry
                  ? 'M82 4V24H62'
                  : confirmed
                    ? 'M68 57L78 67L98 47'
                    : 'M72 47L93 68M93 47L72 68'
              }
            />
          </svg>
        )}
      </div>
    </main>
  )
}

export default function MissingPage({ article = false }) {
  return (
    <StatusPage
      missing
      article={article}
      label="Error 404"
      first={article ? 'Article' : 'Page'}
      accent="not found"
      message={
        article
          ? 'This article may have moved. Browse the latest FitNyx stories and training guides.'
          : 'We couldn’t find that page. Check the address or head back to FitNyx.'
      }
    />
  )
}
