// Posts data layer.
// - Primary source: Supabase posts table (live edits via dashboard).
// - Fallback: static seed in blogPosts.js (used if Supabase env not configured or fetch fails).
//
// Returns posts in the shape the page components expect:
//   { slug, title, excerpt, date, readMinutes, tags[], cover, author:{name,role}, content (HTML string) }

import { supabase, supabaseEnabled } from '../lib/supabaseClient'
import { blogPosts as fallback } from './blogPosts'
import { normalize } from './normalize'

let cache = null
let cacheAt = 0
const TTL_MS = 60 * 1000

async function fetchAll() {
  if (!supabaseEnabled) return null
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('published', true)
    .order('date', { ascending: false })
  if (error || !data) return null
  return data.map(normalize)
}

// The list already contains full articles. Reuse it for the first paint
// when navigating within the journal, while getPost refreshes the article.
export function cachedPosts() {
  return cache && Date.now() - cacheAt < TTL_MS ? cache : []
}

export async function getAllPosts() {
  const recent = cachedPosts()
  if (recent.length) return recent
  const live = await fetchAll()
  cache = live && live.length > 0 ? live : fallback
  cacheAt = Date.now()
  return cache
}

// The server puts the article in the page itself, so it shows at once.
export function embeddedPost(slug) {
  const post = window.__POST__
  return post?.slug === slug ? post : undefined
}

/** The article, or null once we know it isn't published. */
export async function getPost(slug) {
  const spare = embeddedPost(slug) || fallback.find((p) => p.slug === slug)
  if (!supabaseEnabled) return spare || null
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle()
  if (data) return normalize(data)
  if (error) return spare || null
  // The built-in articles stand in only while the blog has no posts of its own.
  return (await getAllPosts()).find((p) => p.slug === slug) || null
}
