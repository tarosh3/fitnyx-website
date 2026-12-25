// Shared by the blog functions in api/. Runs on the server only: it uses the
// service-role key, which can read drafts and write posts.
import { createClient } from '@supabase/supabase-js'
import sanitizeHtml from 'sanitize-html'
import { blogPosts as builtIn } from '../src/data/blogPosts.js'
import { normalize } from '../src/data/normalize.js'

export const SITE = process.env.BLOG_SITE_URL || 'https://fitnyx.in'
const BUCKET = 'blog-images'

let client
export function db() {
  client ??= createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } },
  )
  return client
}

function check({ data, error }) {
  if (!error) return data
  const failure = new Error(error.message)
  failure.code = error.code
  throw failure
}

export const listPosts = async () =>
  check(
    await db()
      .from('posts')
      .select('slug,title,date,tags,published,cover_url')
      .order('date', { ascending: false }),
  )

export const findPost = async (column, value) =>
  check(await db().from('posts').select('*').eq(column, value).maybeSingle())

export const insertPost = async (row) =>
  check(await db().from('posts').insert(row).select().single())

export const updatePost = async (id, changes) =>
  check(await db().from('posts').update(changes).eq('id', id).select().single())

/** Published posts for the public pages. Falls back to the built-in articles. */
export async function publishedPosts() {
  try {
    const rows = check(
      await db()
        .from('posts')
        .select('*')
        .eq('published', true)
        .order('date', { ascending: false }),
    )
    return rows.length ? rows.map(normalize) : builtIn
  } catch (error) {
    console.error('[blog] could not read posts:', error.message)
    return builtIn
  }
}

export async function uploadPhoto(slug, bytes, type) {
  const name = `${slug}-${Date.now()}.${type === 'image/jpeg' ? 'jpg' : type.slice(6)}`
  check(
    await db().storage.from(BUCKET).upload(name, bytes, {
      contentType: type,
      cacheControl: '31536000',
    }),
  )
  return db().storage.from(BUCKET).getPublicUrl(name).data.publicUrl
}

export const slugify = (text) =>
  text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .slice(0, 80)
    .replace(/-$/, '')

/** Today in India, where FitNyx publishes from. */
export const today = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format()

export const minutesToRead = (html) =>
  Math.max(
    1,
    Math.round(
      html
        .replace(/<[^>]*>/g, ' ')
        .split(/\s+/)
        .filter(Boolean).length / 220,
    ),
  )

/** Only photos stored on this site, so no post can load a stranger's image. */
export function ownImage(src) {
  return (
    /^\/(?!\/)/.test(src) ||
    src.startsWith(
      new URL(`/storage/v1/object/public/${BUCKET}/`, process.env.SUPABASE_URL)
        .href,
    )
  )
}

export function cleanHtml(html) {
  return sanitizeHtml(html, {
    allowedTags: [
      ...['h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'strong', 'em', 'b', 'i'],
      ...['s', 'a', 'br', 'hr', 'blockquote', 'code', 'pre'],
      ...['figure', 'figcaption', 'img'],
      ...['table', 'thead', 'tbody', 'tr', 'th', 'td'],
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt'],
      figure: ['data-photo'],
      h2: ['id'],
      h3: ['id'],
      th: ['scope'],
    },
    allowedSchemes: ['https', 'http', 'mailto'],
    allowProtocolRelative: false,
    // The page already has its title as the h1.
    transformTags: {
      h1: 'h2',
      a: (tagName, { href = '' }) => ({
        tagName,
        attribs: /^https?:/.test(href)
          ? { href, target: '_blank', rel: 'noopener noreferrer' }
          : { href },
      }),
      img: (tagName, { src = '', alt = '' }) => ({
        tagName,
        attribs: { src, alt },
      }),
    },
    exclusiveFilter: ({ tag, attribs }) =>
      tag === 'img' && !ownImage(attribs.src || ''),
  }).trim()
}

// A photo slot is <figure data-photo="what to photograph"></figure>. It stays
// empty until a photo is added from the draft page.
const FIGURE = /<figure data-photo="([^"]*)">([\s\S]*?)<\/figure>/g
const hasImage = (inner) => inner.includes('<img')

export const photoSlots = (html) =>
  Array.from(html.matchAll(FIGURE), ([, label, inner]) => ({
    label: label
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&'),
    src: inner.match(/<img src="([^"]*)"/)?.[1] ?? null,
  }))

export function fillSlot(html, index, src) {
  let i = -1
  return html.replace(FIGURE, (whole, label, inner) => {
    i += 1
    if (i !== index) return whole
    const caption = inner.replace(/<img[^>]*>/g, '')
    return `<figure data-photo="${label}"><img src="${src}" alt="${label}" />${caption}</figure>`
  })
}

/** Readers never see a slot that did not get its photo. */
export const dropEmptySlots = (html) =>
  html.replace(FIGURE, (whole, _, inner) => (hasImage(inner) ? whole : ''))
