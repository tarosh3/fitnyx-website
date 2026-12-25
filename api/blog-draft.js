import { draftId } from '../server/access.js'
import {
  SITE,
  fillSlot,
  findPost,
  photoSlots,
  updatePost,
  uploadPhoto,
} from '../server/posts.js'
import { normalize } from '../src/data/normalize.js'

const LIMIT = 4 * 1024 * 1024

// Trust the file itself, not the name or type it was sent with.
function imageType(bytes) {
  const text = (from, to) => bytes.toString('latin1', from, to)
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return 'image/jpeg'
  if (text(0, 8) === '\x89PNG\r\n\x1a\n') return 'image/png'
  if (text(0, 4) === 'RIFF' && text(8, 12) === 'WEBP') return 'image/webp'
  return null
}

const view = (row) => ({
  // With its empty photo places, which readers don't get.
  post: { ...normalize(row), content: row.content_html },
  published: row.published,
  address: `${SITE}/blog/${row.slug}`,
  slots: photoSlots(row.content_html),
})

// GET shows the draft. POST ?slot=cover or ?slot=0 adds a photo to it.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  try {
    const id = draftId(req)
    const row = id && (await findPost('id', id))
    if (!row)
      return res
        .status(401)
        .json({ error: 'This link has expired. Ask Claude for a new one.' })
    if (req.method === 'GET') return res.status(200).json(view(row))
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST')
      return res.status(405).json({ error: 'Method not allowed' })
    }

    const { slot } = req.query
    const index = slot === 'cover' ? -1 : Number(slot)
    if (
      slot !== 'cover' &&
      !(/^\d+$/.test(slot) && photoSlots(row.content_html)[index])
    )
      return res
        .status(409)
        .json({ error: 'The article has changed. Reload this page.' })

    const bytes = req.body
    const type = Buffer.isBuffer(bytes) ? imageType(bytes) : null
    if (!type || bytes.length > LIMIT)
      return res
        .status(400)
        .json({ error: 'Please choose a JPG or PNG photo.' })

    const src = await uploadPhoto(row.slug, bytes, type)
    // Read again: the text may have been edited while the photo uploaded.
    const latest = await findPost('id', id)
    const saved = await updatePost(
      id,
      slot === 'cover'
        ? { cover_url: src }
        : {
            content_html: fillSlot(latest.content_html, index, src),
            content: null,
          },
    )
    return res.status(200).json(view(saved))
  } catch (error) {
    console.error('[blog] draft page failed:', error.message)
    return res
      .status(500)
      .json({ error: 'Something went wrong. Please try again.' })
  }
}
