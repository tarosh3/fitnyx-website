import sanitizeHtml from 'sanitize-html'
import { ownImage } from './posts.js'

/** Keep only the HTML an article needs. Runs whenever text is saved. */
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
