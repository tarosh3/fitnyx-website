import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

const same = (a, b) => a.length === b.length && timingSafeEqual(a, b)
const bearer = (req) =>
  /^Bearer (\S+)$/.exec(req.headers.authorization || '')?.[1] ?? ''

/**
 * The connector's key is long and random, and only its SHA-256 is stored on
 * the server (BLOG_KEY_HASH), so reading the settings doesn't reveal it.
 */
export function ownsBlog(req) {
  const expected = Buffer.from(process.env.BLOG_KEY_HASH || '', 'hex')
  if (expected.length !== 32) return false
  return same(createHash('sha256').update(bearer(req)).digest(), expected)
}

// Draft links open one post for a day. They can show it and add photos to it,
// never publish it.
const DAY = 24 * 60 * 60 * 1000
const sign = (text) =>
  createHmac('sha256', 'draft-link:' + process.env.SUPABASE_SERVICE_ROLE_KEY)
    .update(text)
    .digest()

export function draftToken(id, now = Date.now()) {
  const body = id + '.' + (now + DAY)
  return body + '.' + sign(body).toString('base64url')
}

/** The id of the post a draft link opens, or null. */
export function draftId(req, now = Date.now()) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return null
  const [id, expires, signature] = bearer(req).split('.')
  if (!signature || !(Number(expires) > now)) return null
  return same(Buffer.from(signature, 'base64url'), sign(id + '.' + expires))
    ? id
    : null
}
