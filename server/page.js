import { coverFor } from '../src/journal/covers.js'

const SITE = 'https://fitnyx.in'

// scripts/prerender.js draws the article page with this stand-in, and
// renderArticle puts a real post in its place.
export const placeholder = {
  slug: 'template-slug',
  title: '%%TITLE%%',
  excerpt: '%%EXCERPT%%',
  date: '2001-02-03',
  readMinutes: 98765,
  tags: ['%%TAG%%'],
  cover: '/template-cover',
  author: { name: '%%AUTHOR%%', role: '%%ROLE%%' },
  content: '<p>%%CONTENT%%</p>',
}

export const escapeHtml = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  )
// Safe inside a <script>: nothing in it can close the tag.
const json = (value) =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')

const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export function renderArticle(template, post) {
  const cover = coverFor(post)
  const author = post.author?.name || 'FitNyx'
  const parts = {
    '<p>%%CONTENT%%</p>': post.content,
    '<strong>%%TAG%%</strong>': post.tags[0]
      ? `<strong>${escapeHtml(post.tags[0])}</strong>`
      : '',
    '<span>%</span>': `<span>${escapeHtml(author.charAt(0))}</span>`,
    'data-long="false"': `data-long="${post.title.length > 52}"`,
    [SITE + placeholder.cover]: escapeHtml(new URL(cover, SITE).href),
    [placeholder.cover]: escapeHtml(cover),
    [placeholder.slug]: escapeHtml(post.slug),
    '%%TITLE%%': escapeHtml(post.title),
    '%%EXCERPT%%': escapeHtml(post.excerpt),
    '%%TAG%%': escapeHtml(post.tags[0] || 'Fitness'),
    '%%AUTHOR%%': escapeHtml(author),
    '%%ROLE%%': escapeHtml(post.author?.role || ''),
    [placeholder.date]: post.date,
    'Feb 3, 2001': shortDate.format(new Date(post.date)),
    [placeholder.readMinutes]: String(post.readMinutes),
  }
  // One pass, so text that looks like a placeholder is left alone.
  const pattern = new RegExp(
    Object.keys(parts)
      .map((part) => part.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'))
      .join('|'),
    'g',
  )
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    image: new URL(cover, SITE).href,
    author: { '@type': 'Person', name: author },
    publisher: { '@type': 'Organization', name: 'FitNyx', url: SITE },
    mainEntityOfPage: `${SITE}/blog/${post.slug}`,
  }
  return template
    .replace(
      /<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g,
      '',
    )
    .replace(pattern, (part) => parts[part])
    .replace(
      '</title>',
      () =>
        `</title><script>window.__POST__=${json(post)}</script>` +
        `<script type="application/ld+json">${json(schema)}</script>`,
    )
}
