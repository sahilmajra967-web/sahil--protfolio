/**
 * Auto blog generator for Sahil Majra's portfolio.
 * Uses the Gemini API (free flash model) to write one new blog post per run.
 *
 * Requirements: Node 18+ (built-in fetch), no extra packages.
 * Set the GEMINI_API_KEY environment variable before running.
 *
 * Usage:
 *   GEMINI_API_KEY=your_key_here node scripts/generate-blog.js
 */

// Change this single constant to switch the Gemini model, or set GEMINI_MODEL env.
// NOTE: gemini-1.5-flash was shut down by Google; gemini-2.5-flash is the current free flash model.
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const path = require('path');
const fs = require('fs');

const SCRIPT_DIR = path.dirname(__filename);
const BLOGS_FILE = path.join(SCRIPT_DIR, '..', 'data', 'blogs.json');
const TOPICS_FILE = path.join(SCRIPT_DIR, 'topics.json');
const CONFIG_FILE = path.join(SCRIPT_DIR, 'auto-blog-config.json');

function readJsonFile(path, fallback) {
  try {
    const raw = fs.readFileSync(path, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
}

function writeJsonFile(path, data) {
  fs.writeFileSync(path, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function makeSlug(title) {
  return String(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

function makeId() {
  return 'bl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function cleanAiJson(text) {
  // Gemini sometimes wraps JSON in markdown code fences; strip them.
  let cleaned = String(text).trim();
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/, '');
  cleaned = cleaned.replace(/^```\s*/i, '').replace(/\s*```$/, '');
  return cleaned.trim();
}

function estimateReadTime(words) {
  const wpm = 200;
  const minutes = Math.ceil(words / wpm);
  return Math.max(1, minutes) + ' min read';
}

function countWords(text) {
  return String(text).trim().split(/\s+/).filter(Boolean).length;
}

async function main() {
  // Read auto-blog config from scripts/auto-blog-config.json
  const config = readJsonFile(CONFIG_FILE, { enabled: false, postsPerWeek: 3, topics: [] });
  if (!config.enabled) {
    console.log('✓ Auto blog skipped: enabled is false in scripts/auto-blog-config.json');
    return;
  }
  if (!process.env.GEMINI_API_KEY) {
    console.log('✓ Auto blog skipped: GEMINI_API_KEY not set');
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Error: GEMINI_API_KEY environment variable is not set.');
    process.exit(1);
  }

  // Load existing blogs and topics.
  const existingBlogs = readJsonFile(BLOGS_FILE, []);
  const topics = readJsonFile(TOPICS_FILE, []);

  if (!Array.isArray(topics) || topics.length === 0) {
    console.error('Error: topics.json is empty or invalid.');
    process.exit(1);
  }

  const usedTitles = (existingBlogs || [])
    .map((b) => String(b.title || '').toLowerCase())
    .filter(Boolean);

  const usedSlugs = (existingBlogs || [])
    .map((b) => String(b.slug || makeSlug(b.title || '')).toLowerCase())
    .filter(Boolean);

  // Pick an unused topic (exact title match, or same slug as an existing post).
  const unusedTopics = topics.filter(
    (t) =>
      !usedTitles.includes(String(t).toLowerCase()) &&
      !usedSlugs.includes(makeSlug(String(t)))
  );
  const topic = unusedTopics.length
    ? unusedTopics[Math.floor(Math.random() * unusedTopics.length)]
    : topics[Math.floor(Math.random() * topics.length)];

  const prompt = `You are a helpful technical writer. Write ONE original, helpful blog post about: "${topic}".

Return ONLY valid JSON (no markdown fences, no extra text) with exactly these keys:
- title: a catchy blog title (max 70 chars)
- slug: URL-friendly slug (auto-generated from title if missing)
- category: one of "AI Tools", "Web Development", "Frontend", "CSS", "JavaScript", "SEO", "Freelancing", "Career", "Portfolio"
- excerpt: a short summary, max 160 characters
- content: full HTML article using only <h2>, <h3>, <p>, <ul>, <li>, <strong>, <em> tags. 600-900 words. Original, helpful, beginner-friendly. Write in Hinglish or simple English.
- metaTitle: SEO title (max 60 chars)
- metaDescription: SEO description (max 160 chars)
- keywords: comma-separated SEO keywords (5-8 keywords)
- tags: comma-separated topic tags (3-5 tags)
- readTime: estimated read time like "4 min read"
- date: today's date in YYYY-MM-DD format
- coverImage: empty string

The post is for Sahil Majra's frontend web developer portfolio (Kaithal, Haryana, India). Keep the tone practical, encouraging, and personal. Use Hinglish (Hindi + English mix) naturally where it fits.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 3072
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Gemini API error:', response.status, errorText);
    process.exit(1);
  }

  const result = await response.json();
  const candidates = result.candidates || [];
  if (!candidates.length) {
    console.error('Error: Gemini returned no candidates.');
    console.error(JSON.stringify(result, null, 2));
    process.exit(1);
  }

  const rawText = candidates[0].content.parts.map((p) => p.text || '').join('');
  const cleaned = cleanAiJson(rawText);

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    console.error('Error: Gemini did not return valid JSON.');
    console.error('Raw response:', rawText);
    console.error('Parse error:', err.message);
    process.exit(1);
  }

  const title = String(parsed.title || '').trim().slice(0, 70);
  const slug = String(parsed.slug || '').trim() || makeSlug(title);
  const category = String(parsed.category || 'Blog').trim();
  const excerpt = String(parsed.excerpt || '').trim().slice(0, 160);
  const content = String(parsed.content || '').trim();
  const metaTitle = String(parsed.metaTitle || '').trim().slice(0, 60);
  const metaDescription = String(parsed.metaDescription || '').trim().slice(0, 160);
  const keywords = String(parsed.keywords || '').trim();
  const tags = String(parsed.tags || '').trim() || keywords;
  const readTime = String(parsed.readTime || '').trim() || estimateReadTime(countWords(content));
  const date = String(parsed.date || '').trim() || todayIso();
  const coverImage = String(parsed.coverImage || '').trim();

  if (!title || !excerpt || !content) {
    console.error('Error: Gemini response missing required fields.');
    console.error(JSON.stringify(parsed, null, 2));
    process.exit(1);
  }

  const wordCount = countWords(content);
  if (wordCount < 600 || wordCount > 900) {
    console.warn('Warning: generated content is ' + wordCount + ' words (target 600-900 words).');
  }

  const newPost = {
    id: makeId(),
    slug,
    title,
    category,
    excerpt,
    content,
    metaTitle,
    metaDescription,
    keywords,
    tags,
    readTime,
    date,
    coverImage,
    // AI-generated flag: post.html is flag par "AI-generated" badge dikhata hai.
    agentGenerated: true,
    aiGenerated: true,
    generatedBy: 'AI (Gemini)'
  };

  const updatedBlogs = [...(existingBlogs || []), newPost];
  writeJsonFile(BLOGS_FILE, updatedBlogs);

  console.log('Blog post generated and saved:');
  console.log('  id:            ' + newPost.id);
  console.log('  slug:          ' + newPost.slug);
  console.log('  title:         ' + newPost.title);
  console.log('  category:      ' + newPost.category);
  console.log('  excerpt:       ' + newPost.excerpt);
  console.log('  metaTitle:     ' + newPost.metaTitle);
  console.log('  metaDescription: ' + newPost.metaDescription);
  console.log('  keywords:      ' + newPost.keywords);
  console.log('  tags:          ' + newPost.tags);
  console.log('  readTime:      ' + newPost.readTime);
  console.log('  date:          ' + newPost.date);
  console.log('  coverImage:    ' + newPost.coverImage);
  console.log('  Total posts in data/blogs.json: ' + updatedBlogs.length);
}

main().catch((err) => {
  console.error('Unexpected error:', err);
  process.exit(1);
});