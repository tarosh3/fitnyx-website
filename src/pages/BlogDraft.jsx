import { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Arrow, Bars } from '../home/ui'
import Story from '../journal/Story'
import { preparePhoto } from '../journal/photo'
import '../journal/draft.css'

// The key is in the part of the address that browsers never send to a server.
async function call(query, options) {
  const response = await fetch('/api/blog-draft' + query, {
    ...options,
    headers: {
      Authorization: 'Bearer ' + location.hash.slice(1),
      ...options?.headers,
    },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok)
    throw new Error(data.error || 'Something went wrong. Please try again.')
  return data
}

function Photo({ label, src, busy, disabled, onPick }) {
  const input = useRef(null)
  return (
    <li className="draft-photo">
      <div className="draft-thumb">{src && <img src={src} alt="" />}</div>
      <div>
        <h3>{label}</h3>
        <button
          type="button"
          disabled={disabled}
          onClick={() => input.current.click()}
        >
          {busy ? 'Adding…' : src ? 'Change photo' : 'Add photo'}
        </button>
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          aria-label={'Photo for ' + label}
          onChange={(event) => {
            const [file] = event.target.files
            event.target.value = ''
            if (file) onPick(file)
          }}
        />
      </div>
    </li>
  )
}

/** Private page behind the link Claude gives: read a draft, add its photos. */
export default function BlogDraft() {
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let live = true
    call('').then(
      (data) => live && setDraft(data),
      (e) => live && setError(e.message),
    )
    return () => {
      live = false
    }
  }, [])

  async function add(slot, file) {
    setBusy(slot)
    setError('')
    setSaved(false)
    try {
      const photo = await preparePhoto(file).catch(() => {
        throw new Error('That photo couldn’t be read. Try a JPG or PNG.')
      })
      setDraft(
        await call('?slot=' + slot, {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' },
          body: photo,
        }),
      )
      setSaved(true)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(null)
    }
  }

  const photo = (slot, label, src) => (
    <Photo
      key={slot}
      label={label}
      src={src}
      busy={busy === slot}
      disabled={busy !== null}
      onPick={(file) => add(slot, file)}
    />
  )

  return (
    <main
      className="fn journal journal-story draft"
      id="main-content"
      tabIndex={-1}
    >
      <Helmet>
        <title>Draft · FitNyx Journal</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <section className="journal-shell draft-panel" aria-label="Draft">
        <div className="kicker">
          <Bars />
          {draft?.published ? 'Published' : 'Private draft'}
        </div>
        {draft ? (
          <>
            <h2>Photos</h2>
            <ul>
              {photo('cover', 'Cover', draft.post.cover)}
              {draft.slots.map(({ label, src }, i) => photo(i, label, src))}
            </ul>
            <p className="draft-note" role="status">
              {busy !== null
                ? 'Adding your photo…'
                : saved
                  ? 'Photo added.'
                  : 'Photos are optional.'}{' '}
              {draft.published ? (
                <a href={draft.address}>
                  See the live post <Arrow angle={-45} size={16} />
                </a>
              ) : (
                'When you’re happy with the post, go back to Claude and say “publish it”.'
              )}
            </p>
          </>
        ) : (
          !error && <p role="status">Loading your draft…</p>
        )}
        {error && (
          <p className="draft-error" role="alert">
            {error}
          </p>
        )}
      </section>
      {draft && <Story post={draft.post} />}
    </main>
  )
}
