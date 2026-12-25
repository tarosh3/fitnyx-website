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
    content: row.content_html || '',
  }
}
