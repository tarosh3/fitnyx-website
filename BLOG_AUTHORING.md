# Writing for The Journal

Articles live in the Supabase `posts` table. Publishing one puts it on
`/blog`, at `/blog/<slug>` and in `/sitemap.xml` within about a minute. No
build or deployment is needed.

## From Claude, on any device

The **FitNyx Blog** connector lets Claude list, read, draft, edit, publish and
unpublish posts. It can't delete them, and it can't reach the waitlist.

1. "Write a blog about protein for beginners."
2. Claude saves a private draft and gives you a link that works for 24 hours.
3. Open the link to read the draft and add photos from your phone.
4. "Publish it."

### Setting it up

- Address: `https://fitnyx.in/api/mcp`
- Sign-in: API key, sent as `Authorization: Bearer <key>`

Vercel holds only the key's SHA-256, in `BLOG_KEY_HASH`. To replace the key,
make a new random one, put its hash there and redeploy:

```bash
openssl rand -hex 32 | tee new-key.local | tr -d '\n' | shasum -a 256
```

## From the dashboard

The local dashboard edits the same posts.

## How it fits together

| File                        | What it does                                        |
| --------------------------- | --------------------------------------------------- |
| `api/mcp.js`                | The connector. Its tools are in `server/connector.js` |
| `api/blog-draft.js`         | Shows a draft and takes its photos                  |
| `src/pages/BlogDraft.jsx`   | The private draft page, `/blog-draft`               |
| `api/article.js`            | Serves `/blog/<slug>` from the latest saved text    |
| `api/sitemap.js`            | Serves `/sitemap.xml`                               |
| `src/data/blogPosts.js`     | Shown only if the database can't be reached         |

Photos are stored in the `blog-images` bucket. The HTML of a post is cleaned
when it is saved: see `cleanHtml` in `server/clean.js` for what is allowed.
