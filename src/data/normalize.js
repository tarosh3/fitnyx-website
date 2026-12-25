/** A place for a photo: <figure data-photo="what it shows"></figure> */
export const FIGURE = /<figure data-photo="([^"]*)">([\s\S]*?)<\/figure>/g

/** Readers never see a place that has no photo yet. */
const dropEmptyFigures = (html) =>
  html.replace(FIGURE, (whole, label, inner) =>
    inner.includes('<img') ? whole : '',
  )

/** A row of the Supabase posts table, in the shape the blog pages expect. */
export function normalize(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt || '',
    date: row.date,
    readMinutes: row.read_minutes || 5,
    tags: row.tags || [],
    cover: row.cover_url || null,
    author: { name: row.author_name || 'FitNyx', role: row.author_role || '' },
    content: dropEmptyFigures(row.content_html || ''),
  }
}
