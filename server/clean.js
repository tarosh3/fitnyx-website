import rehypeParse from 'rehype-parse'
import rehypeSanitize from 'rehype-sanitize'
import rehypeStringify from 'rehype-stringify'
import { unified } from 'unified'
import { ownImage } from './posts.js'

const allowed = {
  tagNames: [
    ...['h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'strong', 'em', 'b', 'i'],
    ...['s', 'a', 'br', 'hr', 'blockquote', 'code', 'pre'],
    ...['figure', 'figcaption', 'img'],
    ...['table', 'thead', 'tbody', 'tr', 'th', 'td'],
  ],
  attributes: {
    a: ['href'],
    img: ['src', 'alt'],
    figure: ['dataPhoto'],
    h2: ['id'],
    h3: ['id'],
    th: ['scope'],
  },
  // tidy() then keeps only photos stored on this site.
  protocols: { href: ['https', 'http', 'mailto'], src: ['https', 'http'] },
  // Dropped with everything inside them. Other unknown tags keep their text.
  strip: ['script', 'style', 'template', 'noscript', 'iframe', 'svg', 'math'],
  clobber: [],
}

/** Runs on what is left after cleaning. */
function tidy(node) {
  node.children = node.children?.filter(
    ({ tagName, properties }) =>
      tagName !== 'img' || ownImage(String(properties.src ?? '')),
  )
  node.children?.forEach(tidy)
  const { tagName, properties } = node
  if (tagName === 'a' && /^https?:/i.test(properties.href))
    Object.assign(properties, {
      target: '_blank',
      rel: ['noopener', 'noreferrer'],
    })
  // photoSlots and fillSlot in posts.js expect src first.
  if (tagName === 'img')
    node.properties = { src: properties.src, alt: properties.alt ?? '' }
}

/** The page already has its title as the h1. */
function demote(node) {
  if (node.tagName === 'h1') node.tagName = 'h2'
  node.children?.forEach(demote)
}

const cleaner = unified()
  .use(rehypeParse, { fragment: true })
  .use(() => demote)
  .use(rehypeSanitize, allowed)
  .use(() => tidy)
  .use(rehypeStringify, { characterReferences: { useNamedReferences: true } })

/** Keep only the HTML an article needs. Runs whenever text is saved. */
export const cleanHtml = (html) => String(cleaner.processSync(html)).trim()
