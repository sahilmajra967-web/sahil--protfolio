# sahil--protfolio

My AI & digital marketing portfolio — the site lives in `Sahil_Portfolio/` (main page: [`Sahil_Portfolio/index.html`](Sahil_Portfolio/index.html)).

Open `Sahil_Portfolio/index.html` in a browser, or publish the repo root with GitHub Pages — the root `index.html` redirects to `Sahil_Portfolio/index.html`, and `.nojekyll` is included so every file is served as-is.

---

## Auto Blog System

This portfolio includes an **Auto Blog** system that automatically generates new blog posts using AI (Gemini API) and publishes them to your site.

### How It Works

1. **GitHub Actions** runs 3 times a week (Mon/Wed/Fri at 4:30 AM UTC / 10:00 AM IST)
2. The workflow calls `scripts/generate-blog.js` which uses the **Gemini API** to write a new blog post
3. The new post is added to `data/blogs.json` and committed to the repo
4. Your live site (GitHub Pages) automatically shows the new blog post

### Setup Instructions

#### 1. Get a Gemini API Key (Free)

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API key"**
4. Copy the generated key

#### 2. Add API Key as GitHub Secret

1. Go to your GitHub repository
2. Click **Settings** (top tab)
3. In the left sidebar, expand **Secrets and variables** → **Actions**
4. Click **New repository secret**
5. Name: `GEMINI_API_KEY`
6. Value: *paste your API key here*
7. Click **Add secret**

#### 3. Enable GitHub Actions

1. Go to the **Actions** tab in your repository
2. If you see "Workflows aren't being run on this fork", click **I understand my workflows, go ahead and enable them**
3. The "Auto Blog Generator" workflow should appear
4. It will run automatically on schedule (Mon/Wed/Fri)

#### 4. Manual Trigger (Optional)

1. Go to **Actions** tab → **Auto Blog Generator**
2. Click **Run workflow** → **Run workflow** button
3. A new blog post will be generated and committed

### Customizing Topics

Edit `scripts/topics.json` to add/remove blog topics. The system picks unused topics automatically.

### Admin Panel: Auto Blog Section

1. Open `Sahil_Portfolio/admin/index.html` in browser. First visit asks you to create the admin password (username `admin`, min. 6 characters) — it is stored only as a SHA-256 hash in your browser, never in plain text. After 5 wrong attempts the login locks for 5 minutes. The root `admin/` folder is a synced mirror of the same panel — `Sahil_Portfolio/admin.html` and `Sahil_Portfolio/login.html` redirect there automatically.

   > Security note: on a static site this is only basic protection (anyone with devtools can clear localStorage). For real security, put the admin behind a server backend / authenticated hosting.
2. Click **"Auto Blog"** in the sidebar
3. Toggle **Auto Blog: ON/OFF** to control the local agent
4. Click **"Generate Blog Now (Local)"** to create a blog instantly in your browser
5. Add custom topics in the Topics section

### Files Involved

| File | Purpose |
|------|---------|
| `scripts/generate-blog.js` | Node.js script that calls Gemini API and adds blog to `data/blogs.json` |
| `scripts/topics.json` | List of blog topics for the AI to choose from |
| `.github/workflows/auto-blog.yml` | GitHub Actions workflow (runs Mon/Wed/Fri + manual) |
| `data/blogs.json` + `Sahil_Portfolio/data/blogs.json` | Blog data files — kept in sync by the generator (read by `blog.html` and `post.html`) |
| `Sahil_Portfolio/admin/js/app.js` | Admin panel Auto Blog section (local generation + settings); the root `admin/` copy is kept identical |

### Local Development

To test the blog generator locally:

```bash
# Set your API key
export GEMINI_API_KEY=your_key_here

# Run the generator
node scripts/generate-blog.js
```

Model: `gemini-2.5-flash` by default. Override with `GEMINI_MODEL=your-model` if Google retires it.

### Blog Data Format

Each blog post in `data/blogs.json` has these fields:

```json
{
  "id": "bl_xxx",
  "slug": "blog-title-slug",
  "title": "Blog Title",
  "category": "Web Development",
  "excerpt": "Short summary...",
  "content": "<h2>Heading</h2><p>Full HTML content...</p>",
  "metaTitle": "SEO Title",
  "metaDescription": "SEO Description",
  "keywords": "keyword1, keyword2, keyword3",
  "readTime": "4 min read",
  "date": "2026-01-15",
  "coverImage": ""
}
```

### Frontend Display

- `blog.html` — Lists all blogs from `data/blogs.json` + localStorage, newest first
- `post.html` — Shows individual blog post by `?id=` parameter
- Both automatically pick up new blogs from the data file

---

**Made with ❤️ by Sahil Majra**