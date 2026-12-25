// The "FitNyx Blog" connector: what Claude can do with the blog.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { draftToken } from './access.js'
import { cleanHtml } from './clean.js'
import {
  SITE,
  dropEmptySlots,
  findPost,
  insertPost,
  listPosts,
  minutesToRead,
  ownImage,
  photoSlots,
  slugify,
  today,
  updatePost,
} from './posts.js'

const instructions = `Write and publish articles on the FitNyx blog, "The Journal", at ${SITE}/blog. FitNyx is a fitness app (workouts, meals, GPS runs and an AI coach called Filo) that has not launched yet: readers can join a waitlist.

How to work:
1. Look at list_posts so you don't repeat a topic. Read one with get_post to match its style.
2. Write the article and call save_draft. Give the user the draft link: there they can read it as it will look and add photos from their phone.
3. Photos sent in the chat can't be passed to this connector. Ask the user to add them through the draft link.
4. Call publish_post only after the user has clearly said to publish that post. Saving a draft is not permission to publish.

Writing: plain, specific and practical, 600 to 1200 words, short paragraphs, h2 sections. Never invent studies, statistics, quotes, customer stories or app features. Don't give medical advice.`

const content = z
  .string()
  .min(200)
  .max(100_000)
  .describe(
    'Article body as HTML. Use h2, h3, p, ul, ol, li, strong, em, a, blockquote, table. Do not repeat the title. Where a photo would help, put <figure data-photo="Describe the photo in a few words"></figure>: the user can fill it from the draft link, and slots left empty are removed on publishing.',
  )
const fields = {
  title: z.string().trim().min(5).max(120).describe('Best under 70 characters'),
  excerpt: z
    .string()
    .trim()
    .min(20)
    .max(220)
    .describe(
      'One sentence for the list and for Google. Best under 160 characters',
    ),
  content_html: content,
  tags: z.array(z.string().trim().min(2).max(30)).min(1).max(3),
}
const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .max(80)
  .describe('The last part of the post address, from list_posts')

const reply = (data) => ({
  content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
})
const problem = (text) => ({ isError: true, content: [{ type: 'text', text }] })

function summary(row) {
  const slots = photoSlots(row.content_html)
  return {
    slug: row.slug,
    title: row.title,
    status: row.published ? 'published' : 'draft',
    ...(row.published && { address: `${SITE}/blog/${row.slug}` }),
    draft_link: `${SITE}/blog-draft#${draftToken(row.id)}`,
    draft_link_note:
      'Private and works for 24 hours. For reading the post and adding photos.',
    photos: {
      cover: Boolean(row.cover_url),
      in_article: slots.filter((slot) => slot.src).length,
      still_empty: slots.filter((slot) => !slot.src).map((slot) => slot.label),
    },
  }
}

export function createConnector() {
  const server = new McpServer(
    { name: 'fitnyx-blog', title: 'FitNyx Blog', version: '1.0.0' },
    { instructions },
  )

  function tool(name, config, run) {
    server.registerTool(name, config, async (input) => {
      try {
        return await run(input)
      } catch (error) {
        console.error(`[blog] ${name} failed:`, error.message)
        return problem(
          'The blog could not be reached. Nothing was changed. Try again.',
        )
      }
    })
  }
  const existing = (run) => async (input) => {
    const row = await findPost('slug', input.slug)
    return row
      ? run(row, input)
      : problem(`There is no post "${input.slug}". Use list_posts to find it.`)
  }

  tool(
    'list_posts',
    {
      title: 'List blog posts',
      description:
        'Every post on the FitNyx blog, drafts included, newest first.',
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () =>
      reply(
        (await listPosts()).map(({ published, cover_url, ...post }) => ({
          ...post,
          status: published ? 'published' : 'draft',
          cover: Boolean(cover_url),
        })),
      ),
  )

  tool(
    'get_post',
    {
      title: 'Read a blog post',
      description:
        'The full text of one post, which photos it has, and a fresh draft link.',
      inputSchema: { slug },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    existing((row) =>
      reply({
        ...summary(row),
        date: row.date,
        tags: row.tags,
        excerpt: row.excerpt,
        content_html: row.content_html,
      }),
    ),
  )

  tool(
    'save_draft',
    {
      title: 'Save a new draft',
      description:
        'Save a new article as a private draft. It does not appear on the website. Returns a link for reading it and adding photos.',
      inputSchema: {
        ...fields,
        slug: slug.optional().describe('Leave out to make it from the title'),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async (input) => {
      const address = input.slug || slugify(input.title)
      if (!address) return problem('Give this post a slug in plain letters.')
      const html = cleanHtml(input.content_html)
      try {
        const row = await insertPost({
          slug: address,
          title: input.title,
          excerpt: input.excerpt,
          content: null,
          content_html: html,
          tags: input.tags,
          date: today(),
          read_minutes: minutesToRead(html),
          author_name: 'Tarosh M.',
          author_role: 'Founder, FitNyx',
          published: false,
        })
        return reply(summary(row))
      } catch (error) {
        // Unique violation
        if (error.code === '23505')
          return problem(
            `A post called "${address}" already exists. Change it with edit_post, or choose another slug.`,
          )
        throw error
      }
    },
  )

  tool(
    'edit_post',
    {
      title: 'Edit a blog post',
      description:
        'Change a draft or a published post. Send only the fields to change. Changes to a published post are live at once, so confirm those with the user first. To change the text, send the whole new content_html, keeping existing <figure> photos unless asked to remove them.',
      inputSchema: {
        slug,
        title: fields.title.optional(),
        excerpt: fields.excerpt.optional(),
        content_html: content.optional(),
        tags: fields.tags.optional(),
        cover_url: z
          .string()
          .optional()
          .describe(
            'A photo already on this blog, or an empty string to remove the cover',
          ),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        openWorldHint: true,
      },
    },
    existing(async (row, input) => {
      const changes = { ...input }
      delete changes.slug
      if (!Object.keys(changes).length) return problem('Nothing to change.')
      if (changes.cover_url && !ownImage(changes.cover_url))
        return problem(
          'The cover must be a photo uploaded through the draft link.',
        )
      if (changes.cover_url === '') changes.cover_url = null
      if (changes.content_html) {
        const html = cleanHtml(changes.content_html)
        changes.content_html = row.published ? dropEmptySlots(html) : html
        changes.read_minutes = minutesToRead(html)
        // The desktop editor keeps its own copy, now out of date.
        changes.content = null
      }
      return reply(summary(await updatePost(row.id, changes)))
    }),
  )

  tool(
    'publish_post',
    {
      title: 'Publish a blog post',
      description:
        'Put a draft on the public website, live at once. Only call this after the user has clearly said to publish this post.',
      inputSchema: {
        slug,
        date: z.iso
          .date()
          .optional()
          .describe(
            'Defaults to today. Pass the old date when publishing a post again',
          ),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: true,
      },
    },
    existing(async (row, { date = today() }) => {
      if (row.published)
        return problem(`Already live at ${SITE}/blog/${row.slug}`)
      return reply(
        summary(
          await updatePost(row.id, {
            published: true,
            date,
            content_html: dropEmptySlots(row.content_html),
          }),
        ),
      )
    }),
  )

  tool(
    'unpublish_post',
    {
      title: 'Take a blog post offline',
      description:
        'Turn a published post back into a private draft. Nothing is deleted. Only call this when the user asks.',
      inputSchema: { slug },
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        openWorldHint: true,
      },
    },
    existing(async (row) =>
      row.published
        ? reply(summary(await updatePost(row.id, { published: false })))
        : problem('That post is already a draft.'),
    ),
  )

  return server
}
