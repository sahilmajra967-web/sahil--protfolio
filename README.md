# SAHIL MAJRA — Portfolio

My AI & digital marketing portfolio (dark purple theme). The whole site — portfolio,
blogs, resume and admin panel — now lives at the **repo root**, so it deploys to
GitHub Pages as-is with only relative paths (`./js/...`, `./data/...`, `./admin/`).

## Run locally (one server, one port)

```bash
python3 -m http.server 8000
```

- Portfolio: `http://localhost:8000/` (or `/index.html`)
- Blogs: `http://localhost:8000/blog.html` · Post: `/post.html?id=bl_sample_1`
- Admin: `http://localhost:8000/admin/` (login page: `/admin/login.html`)

Portfolio aur admin ek hi origin par hain, isliye admin me save kiya data
(Projects, Skills, Profile, Blogs) seedha portfolio par dikhta hai — localStorage alag nahi hota.

## Project structure

| Path | Kaam |
|---|---|
| `index.html` | Portfolio home (hero, projects, skills, blogs, contact) |
| `blog.html` / `post.html` | Blog list / single post (`post.html?id=...` ya `?slug=...`) |
| `resume.html` | Web resume page |
| `assets/Sahil_Majra_Resume.pdf` | Resume PDF — **Resume buttons yahi download karte hain** (apni PDF se replace karo) |
| `assets/og-image.svg` | Social share preview image (Open Graph) |
| `js/data-loader.js` | Admin localStorage data ko portfolio par render karta hai; blog merge/dedupe; contact form |
| `data/blogs.json` | Blogs ka shared source (auto-blog yahi update karta hai) |
| `admin/` | Admin panel (Dashboard, Blog Agent, All Blogs, Projects, Skills, Profile, Auto Blog, Settings) |
| `scripts/generate-blog.js` + `scripts/topics.json` | Auto Blog generator (Gemini) + topics |
| `sitemap.xml` / `robots.txt` | SEO files (neeche "SEO" dekho) |
| `Sahil_Portfolio/` | Sirf purane URLs ke chhote redirect stubs (`index/blog/post/resume.html` → nayi root location). Safe to delete later. |
| `docs/` | Purani files (blog fields guide docx, old portfolio README) — site se link nahi hain |

## Deploy on GitHub Pages

Repo me `.github/workflows/pages.yml` hai — `main` branch par **push = auto deploy**.

1. GitHub repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. `main` par code push karo (ya Actions tab → "Deploy portfolio to GitHub Pages" → Run workflow).
3. Workflow ke baad repo home par live URL dikhega, format:
   `https://<username>.github.io/<repo-name>/`
4. **SEO ke liye:** jo live URL mile, use `sitemap.xml` me `YOUR_DOMAIN` ki jagah
   badlo aur `robots.txt` ki commented `Sitemap:` line uncomment kardo.

Fallback (classic branch deploy): Settings → Pages → Source = "Deploy from a branch",
branch `main`, folder `/ (root)`. Root par hi asli `index.html` hai aur `.nojekyll`
included hai, isliye ye bhi kaam karega. **Ek time par sirf ek tareeka rakho.**

### Admin live site par?

Admin deploy me shaamil hai (taaki ek hi server/port par chale), lekin **search
engines ke liye band** hai: admin pages par `noindex, nofollow` meta hai aur
`robots.txt` me `/admin/` disallow hai. **Security note:** static site par admin
password sirf basic protection hai — password SHA-256 hash me browser me save hota
hai, lekin devtools se localStorage clear karke koi bhi bypass kar sakta hai. Asli
security chahiye to admin ko kisi server backend / authenticated hosting ke peechhe
rakhna padega. Live par ghumne wala URL hi kaafi "chhupa" nahi hai — password mazboot rakho.

## Admin panel

1. Pehli baar `admin/login.html` kholo → username `admin`, **naya password set karo**
   (min. 6 characters). Password plain text kahin save nahi hota — sirf SHA-256 hash
   (Web Crypto) browser me rehta hai. 5 galat attempts ke baad 5 minute lock.
2. **Settings → Change Password** se password badlo.
3. Sidebar: Dashboard, Blog Agent, All Blogs, Projects, Skills, Profile, Auto Blog, Settings.
   (Experience / Services / Testimonials ke admin pages pehle hi hata diye gaye the;
   un sections ka portfolio content waise hi dikhta hai.)
4. Dashboard par nakli visitors/chart nahi hai — Latest blogs (5) aur Latest projects dikhte hain.

### Blogs dedupe (Total Blogs = 4)

`data/blogs.json` aur localStorage blogs merge hote waqt **slug** se dedupe hote hain
(same blog ke alag `id` ho sakte hain admin vs file me). Later = admin-edited version
jeet-ta hai. Ye Dashboard count, All Blogs, Blog Agent, `blog.html`, home page aur
`post.html` — sab par ek hi rule hai, har blog ek baar dikhta hai. Purani duplicate
entries admin load hone par auto-clean ho jati hain (normalize karke dobara save).

## Links jo tumhe bharne hain (placeholders)

Projects ke kuch links abhi tak mujhe nahi pata the — unhe `YOUR_*` placeholders rakha hai.
Admin → **Projects** me har project edit karke sahi links daalo (portfolio par buttons
auto-update honge). Wahi list yahan hai:

| Project | Live link | GitHub link |
|---|---|---|
| Gym Website | **YOUR_LIVE_LINK** daalna hai | **YOUR_GITHUB_LINK** daalna hai |
| Reelix | **YOUR_LIVE_LINK** daalna hai | **YOUR_GITHUB_LINK** daalna hai (tech stack bhi Admin me sahi karna — abhi `JavaScript, Web APIs` placeholder hai) |
| Turbo Race | hai (ai.studio) | **YOUR_GITHUB_LINK** daalna hai |
| This Portfolio | hai (`index.html`) | **YOUR_GITHUB_LINK** daalna hai |

Baki jagah bharne wali jaankari:

- **Social links** (LinkedIn, YouTube, Instagram, Facebook, WhatsApp): Admin → Settings
  me URL daalo. Khaali rehne par wo links portfolio par hide ho jate hain (dead `#` nahi dikhte).
  GitHub abhi `https://github.com/sahilmajra967-web` set hai.
- **Resume PDF:** `assets/Sahil_Majra_Resume.pdf` auto-generated placeholder hai
  (resume.html ke content se). Apni asli PDF usi naam se replace kar do.
- **Testimonials:** home page ke "What They Say" section me abhi sample reviews hain —
  asli feedback mile to Admin data se replace karna hoga (ya section hata sakte ho).

## Contact form (Formspree → tumhare email par)

Form abhi Formspree endpoint se juda hai, lekin ID placeholder hai
(`js/data-loader.js` me `FORMSPREE_ENDPOINT = 'https://formspree.io/f/YOUR_FORMSPREE_ID'`).

1. [formspree.io](https://formspree.io) par free account banao → **New Form**.
2. Form ka email apna email (`sahilmajra967@gmail.com`) rakho aur activation email confirm karo.
3. Form ki ID copy karo (endpoint `https://formspree.io/f/xxxxxx` jaisa dikhta hai).
4. `js/data-loader.js` me `YOUR_FORMSPREE_ID` ki jagah apni ID daalo, commit/push karo.
5. Site par ek test message bhejo — email aana chahiye.

Tab tak form khaali/error submit nahi hone deta (validation hai), aur placeholder
rehe to visitor ko seedha email likhne ko kaha jata hai (message sirf usi browser
me backup save hota hai). EmailJS bhi use kar sakte ho — Formspree zyada simple hai.

## Auto Blog (hafte me 3 baar: Mon / Wed / Fri)

GitHub Actions `.github/workflows/auto-blog.yml` cron `30 4 * * 1,3,5` (UTC) par
`scripts/generate-blog.js` chalata hai. Gemini API se naya post banta hai aur
`data/blogs.json` me commit/push hota hai — live site par auto dikhne lagta hai.

Setup:

1. [Google AI Studio](https://aistudio.google.com/app/apikey) se free `GEMINI_API_KEY` banao.
2. Repo → Settings → Secrets and variables → Actions → secret `GEMINI_API_KEY` add karo.
3. (Optional) Variable `GEMINI_MODEL` set karke model badal sakte ho — default `gemini-2.5-flash`.
4. Topics badalna hai to `scripts/topics.json` edit karo (used topics auto-skip hote hain — duplicate nahi banta).
5. Manual test: Actions tab → "Auto Blog Generator" → **Run workflow**.

Har generated post me ye fields hote hain: `id, slug, title, category, excerpt,
content (600–900 words target), metaTitle, metaDescription, keywords, tags,
readTime, date, coverImage`, plus `agentGenerated: true` / `aiGenerated: true` flag —
`post.html` in posts par **"AI-generated"** badge dikhata hai.

Admin ke **Auto Blog** page ka ON/OFF switch sirf *local* agent ko control karta hai
(abhi **OFF** hai). GitHub wala auto-blog workflow ke schedule se chalta hai —
use band karna hai to workflow me schedule comment kardo ya Actions me disable karo.

Local test (bina GitHub ke):

```bash
export GEMINI_API_KEY=your_key_here
node scripts/generate-blog.js
```

## SEO

Har page par title, meta description, Open Graph + Twitter tags (preview image:
`assets/og-image.svg`), favicon. `sitemap.xml` aur `robots.txt` root par hain —
live domain milte hi `YOUR_DOMAIN` replace karna (upar Deploy dekho). Naya blog
add ho to uska `post.html?id=...` URL sitemap me manually add kar sakte ho (optional).

---

**Made with ❤️ by Sahil Majra**
