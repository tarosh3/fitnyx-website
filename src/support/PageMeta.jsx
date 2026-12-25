import { useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import './support.css'

export default function PageMeta({ title, description, path }) {
  const url = 'https://fitnyx.in' + path
  useEffect(() => {
    document.title = title
  }, [title])
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content="https://fitnyx.in/og-image.png" />
      <meta name="twitter:card" content="summary_large_image" />
    </Helmet>
  )
}
