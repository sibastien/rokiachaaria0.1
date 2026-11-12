// server/src/middleware/seoMiddleware.js
// Centralized SEO Middleware:
// 1. handleRedirects - Intercepts incoming requests and executes active 301/302 redirects with hit counting.
// 2. renderHtmlWithSeo - Server-Side HTML meta injector for true SSR/prerender indexing.

const fs = require('fs');
const path = require('path');
const prisma = require('../config/prisma');

const SITE_URL = process.env.SITE_URL || 'https://roqiaonline.com';
const REDIRECTS_FILE = path.resolve(__dirname, '../../../content/seo_redirects.json');
const SEO_META_FILE = path.resolve(__dirname, '../../../content/seo_metadata.json');
const ARTICLES_FILE = path.resolve(__dirname, '../../../content/articles/articles.json');

// Memory caches
let activeRedirectsCache = [];
let lastRedirectCacheUpdate = 0;
const htmlTemplateCache = new Map();

// Helper: Escape HTML attributes
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Helper: Load local redirects
function loadLocalRedirects() {
  if (!fs.existsSync(REDIRECTS_FILE)) return [];
  try {
    const raw = fs.readFileSync(REDIRECTS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (_) {
    return [];
  }
}

// Helper: Save local redirects
function saveLocalRedirects(redirects) {
  try {
    fs.writeFileSync(REDIRECTS_FILE, JSON.stringify(redirects, null, 2), 'utf8');
  } catch (err) {
    console.error('[SEO Middleware] Failed to save local redirects:', err.message);
  }
}

// Helper: Refresh redirects cache
async function refreshRedirectsCache() {
  try {
    const fromDb = await prisma.seoRedirect.findMany({
      where: { isActive: true },
    }).catch(() => null);

    if (fromDb && fromDb.length > 0) {
      activeRedirectsCache = fromDb;
      lastRedirectCacheUpdate = Date.now();
      return;
    }
  } catch (_) {}

  // Fallback to local file
  const local = loadLocalRedirects();
  activeRedirectsCache = local.filter((r) => r.isActive !== false);
  lastRedirectCacheUpdate = Date.now();
}

// Initial cache populate
refreshRedirectsCache();

// ─── 1. Redirect Interceptor Middleware ─────────────────────────────────────
async function handleRedirects(req, res, next) {
  // Bypass non-GET, API routes, uploads, and static assets
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const reqPath = req.path;
  if (
    reqPath.startsWith('/api') ||
    reqPath.startsWith('/uploads') ||
    reqPath.match(/\.(css|js|map|jpg|jpeg|png|gif|svg|ico|woff|woff2|ttf|eot|webp|xml|txt)$/i)
  ) {
    return next();
  }

  // Refresh cache every 60 seconds if needed
  if (Date.now() - lastRedirectCacheUpdate > 60000) {
    refreshRedirectsCache();
  }

  const normalizedPath = reqPath.length > 1 ? reqPath.replace(/\/+$/, '') : reqPath;

  const match = activeRedirectsCache.find((r) => {
    const from = (r.fromPath || '').trim();
    if (!from) return false;
    const normFrom = from.length > 1 ? from.replace(/\/+$/, '') : from;
    return normFrom.toLowerCase() === normalizedPath.toLowerCase();
  });

  if (match) {
    // Prevent redirecting to itself
    if (match.toUrl.toLowerCase() === normalizedPath.toLowerCase() || match.toUrl === req.originalUrl) {
      return next();
    }

    // Increment hit counter asynchronously
    try {
      if (match.id) {
        prisma.seoRedirect.update({
          where: { id: match.id },
          data: { hitsCount: { increment: 1 } },
        }).catch(() => {});
      }
    } catch (_) {}

    const code = [301, 302, 307, 308].includes(match.statusCode) ? match.statusCode : 301;
    res.setHeader('X-Redirect-By', 'Ruqyah-SEO-Manager');
    return res.redirect(code, match.toUrl);
  }

  next();
}

// ─── 2. Server-Side HTML Metadata Injector ──────────────────────────────────
function getSeoMetaForPage(pageKey, req) {
  let metadataMap = {};
  if (fs.existsSync(SEO_META_FILE)) {
    try {
      metadataMap = JSON.parse(fs.readFileSync(SEO_META_FILE, 'utf8'));
    } catch (_) {}
  }

  // If looking for a specific article
  if (pageKey === 'article') {
    const slug = req.params?.slug || req.query?.slug || req.query?.id;
    if (slug) {
      // 1. Direct article key in SEO map
      if (metadataMap[`article:${slug}`]) {
        return metadataMap[`article:${slug}`];
      }
      // 2. Check articles.json
      if (fs.existsSync(ARTICLES_FILE)) {
        try {
          const articles = JSON.parse(fs.readFileSync(ARTICLES_FILE, 'utf8'));
          const found = articles.find((a) => a.slug === slug || a.id === slug);
          if (found) {
            return {
              pageKey: `article:${found.slug || found.id}`,
              pageUrl: `${SITE_URL}/article/${found.slug || found.id}`,
              metaTitle: found.meta_title || `${found.title} | مدونة الشفاء`,
              metaDesc: found.meta_description || found.excerpt || '',
              focusKeyword: found.focus_keyword || '',
              canonical: `${SITE_URL}/article/${found.slug || found.id}`,
              ogTitle: found.meta_title || found.title,
              ogDesc: found.meta_description || found.excerpt,
              ogImage: found.cover_image_url || null,
              twitterCard: 'summary_large_image',
              robotsIndex: found.status === 'published',
              robotsFollow: true,
              schemaJson: found.faq && found.faq.length ? JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: found.faq.map(f => ({
                  '@type': 'Question',
                  name: f.question,
                  acceptedAnswer: { '@type': 'Answer', text: f.answer }
                }))
              }) : null,
            };
          }
        } catch (_) {}
      }
    }
  }

  // Standard static page metadata
  if (metadataMap[pageKey]) {
    return metadataMap[pageKey];
  }

  // Sensible defaults
  const defaults = {
    home: {
      pageKey: 'home',
      pageUrl: `${SITE_URL}/`,
      metaTitle: 'الرقية الشرعية أونلاين | سكينة وطمأنينة بين يديك',
      metaDesc: 'منصة إسلامية موثوقة لجلسات الرقية الشرعية المباشرة عبر الإنترنت والاستشارات الإيمانية وفق الكتاب والسنة بفتاوى معتمدة ورقاة مجازين.',
      canonical: `${SITE_URL}/`,
      ogTitle: 'الرقية الشرعية أونلاين | سكينة وطمأنينة بين يديك',
      ogDesc: 'جلسات رقية شرعية موثوقة عن بعد مع مشايخ ورقاة مجازين.',
      ogImage: `${SITE_URL}/images/og-home.jpg`,
      twitterCard: 'summary_large_image',
      robotsIndex: true,
      robotsFollow: true,
    },
    blog: {
      pageKey: 'articles',
      pageUrl: `${SITE_URL}/blog`,
      metaTitle: 'مدونة الشفاء — مقالات الرقية الشرعية والطب النبوي',
      metaDesc: 'مقالات علمية شرعية متخصصة في الرقية الشرعية، الطب النبوي، الأذكار والتحصين، والعلاج من العين والحسد والسحر وفق منهج أهل السنة والجماعة.',
      canonical: `${SITE_URL}/blog`,
      ogTitle: 'مدونة الشفاء — مقالات الرقية الشرعية',
      ogDesc: 'مقالات شرعية متخصصة في الرقية الشرعية والطب النبوي والتحصين.',
      ogImage: null,
      twitterCard: 'summary_large_image',
      robotsIndex: true,
      robotsFollow: true,
    },
    forum: {
      pageKey: 'forum',
      pageUrl: `${SITE_URL}/forum`,
      metaTitle: 'منتدى السكينة — مجتمع الرقية الشرعية والاستفسارات',
      metaDesc: 'مجتمع إسلامي معتمد لطرح استفسارات الرقية الشرعية وتجارب الشفاء بإشراف مباشر من رقاة المنصة ومشايخها.',
      canonical: `${SITE_URL}/forum`,
      ogTitle: 'منتدى السكينة — مجتمع الرقية الشرعية',
      ogDesc: 'استفسارات شرعية وتجارب استشفاء تحت إشراف نخبة من الرقاة المجازين.',
      twitterCard: 'summary_large_image',
      robotsIndex: true,
      robotsFollow: true,
    },
    dashboard: {
      pageKey: 'portal',
      pageUrl: `${SITE_URL}/dashboard`,
      metaTitle: 'بوابة المريض — منصة الرقية الشرعية أونلاين',
      metaDesc: 'إدارة مواعيد جلسات الرقية الشرعية ومتابعة خطط الاستشفاء والتواصل مع الراقي.',
      canonical: `${SITE_URL}/dashboard`,
      robotsIndex: false, // Private dashboard
      robotsFollow: false,
    },
  };

  return defaults[pageKey] || {
    pageKey,
    pageUrl: `${SITE_URL}${req.path}`,
    metaTitle: 'منصة الرقية الشرعية أونلاين المعتمدة',
    metaDesc: 'منصة الرقية الشرعية الأولى المتخصصة في الاستشفاء بالقرآن والسنة.',
    canonical: `${SITE_URL}${req.path}`,
    robotsIndex: true,
    robotsFollow: true,
  };
}

function injectMetadataIntoHtml(rawHtml, meta) {
  let html = rawHtml;

  // 1. Title
  if (meta.metaTitle) {
    const titleTag = `<title id="pageTitle">${escapeHtml(meta.metaTitle)}</title>`;
    if (html.includes('<title')) {
      html = html.replace(/<title[^>]*>.*?<\/title>/is, titleTag);
    } else {
      html = html.replace(/<head[^>]*>/i, `$& \n  ${titleTag}`);
    }
  }

  // 2. Meta Description
  if (meta.metaDesc) {
    const descTag = `<meta id="metaDesc" name="description" content="${escapeHtml(meta.metaDesc)}">`;
    if (html.includes('name="description"')) {
      html = html.replace(/<meta[^>]*name=["']description["'][^>]*>/is, descTag);
    } else {
      html = html.replace(/<\/title>/i, `$& \n  ${descTag}`);
    }
  }

  // 3. Robots
  const robotsDirectives = [];
  robotsDirectives.push(meta.robotsIndex !== false ? 'index' : 'noindex');
  robotsDirectives.push(meta.robotsFollow !== false ? 'follow' : 'nofollow');
  const robotsTag = `<meta name="robots" content="${robotsDirectives.join(', ')}">`;
  if (html.includes('name="robots"')) {
    html = html.replace(/<meta[^>]*name=["']robots["'][^>]*>/is, robotsTag);
  } else {
    html = html.replace(/<\/title>/i, `$& \n  ${robotsTag}`);
  }

  // 4. Canonical
  const canonicalUrl = meta.canonical || meta.pageUrl;
  if (canonicalUrl) {
    const canonTag = `<link rel="canonical" id="canonicalLink" href="${escapeHtml(canonicalUrl)}">`;
    if (html.includes('rel="canonical"')) {
      html = html.replace(/<link[^>]*rel=["']canonical["'][^>]*>/is, canonTag);
    } else {
      html = html.replace(/<\/title>/i, `$& \n  ${canonTag}`);
    }
  }

  // 5. Open Graph
  const ogTitle = meta.ogTitle || meta.metaTitle;
  const ogDesc = meta.ogDesc || meta.metaDesc;
  const ogImage = meta.ogImage;
  const ogUrl = canonicalUrl;

  const ogTags = [];
  if (ogTitle) ogTags.push(`<meta property="og:title" id="ogTitle" content="${escapeHtml(ogTitle)}">`);
  if (ogDesc) ogTags.push(`<meta property="og:description" id="ogDesc" content="${escapeHtml(ogDesc)}">`);
  if (ogUrl) ogTags.push(`<meta property="og:url" id="ogUrl" content="${escapeHtml(ogUrl)}">`);
  if (ogImage) ogTags.push(`<meta property="og:image" id="ogImage" content="${escapeHtml(ogImage)}">`);
  if (meta.twitterCard) ogTags.push(`<meta name="twitter:card" content="${escapeHtml(meta.twitterCard)}">`);

  // Replace or inject Open Graph tags
  html = html.replace(/<meta\s+property=["']og:(title|description|url|image)["'][^>]*>/gi, '');
  html = html.replace(/<meta\s+name=["']twitter:(card|title|description|image)["'][^>]*>/gi, '');

  if (ogTags.length > 0) {
    html = html.replace(/<\/title>/i, `$& \n  ${ogTags.join('\n  ')}`);
  }

  // 6. JSON-LD Schema
  if (meta.schemaJson) {
    let formattedSchema = meta.schemaJson;
    try {
      // Validate schema JSON string
      const parsed = JSON.parse(meta.schemaJson);
      formattedSchema = JSON.stringify(parsed);
      const schemaTag = `\n  <script type="application/ld+json" id="seo-schema-ld">\n  ${formattedSchema}\n  </script>`;
      // Remove any existing dynamic script
      html = html.replace(/<script[^>]*id=["']seo-schema-ld["'][^>]*>.*?<\/script>/is, '');
      html = html.replace(/<\/head>/i, `${schemaTag}\n</head>`);
    } catch (_) {}
  }

  return html;
}

// Function to serve HTML with injected metadata
function renderHtmlWithSeo(filePath, pageKey) {
  return (req, res) => {
    try {
      if (!fs.existsSync(filePath)) {
        return res.status(404).send('Page not found');
      }

      let rawHtml = htmlTemplateCache.get(filePath);
      if (!rawHtml || process.env.NODE_ENV !== 'production') {
        rawHtml = fs.readFileSync(filePath, 'utf8');
        htmlTemplateCache.set(filePath, rawHtml);
      }

      const meta = getSeoMetaForPage(pageKey, req);
      const renderedHtml = injectMetadataIntoHtml(rawHtml, meta);

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('X-SEO-Injected', 'true');
      res.send(renderedHtml);
    } catch (err) {
      console.error('[SEO Middleware] Error rendering page with SEO:', err);
      res.sendFile(filePath);
    }
  };
}

// Invalidate cache helper
function invalidateSeoCache() {
  htmlTemplateCache.clear();
  refreshRedirectsCache();
}

module.exports = {
  handleRedirects,
  renderHtmlWithSeo,
  refreshRedirectsCache,
  invalidateSeoCache,
  getSeoMetaForPage,
  injectMetadataIntoHtml,
};

