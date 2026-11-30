import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import {
  Calendar,
  User,
  ArrowRight,
  Clock,
  BookOpen,
  ArrowLeft,
  ChevronLeft,
} from "lucide-react";
import {
  getAllArticles,
  getArticleBySlug,
  getRelatedArticles,
  getAllSlugs,
} from "@/lib/articles";
import ArticleClient from "./ArticleClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllSlugs();
  return slugs.map((slug) => ({
    slug: encodeURIComponent(slug),
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    return {
      title: "المقال غير موجود | الرقية الشرعية أونلاين",
      description: "المقال المطلوب غير متوفر أو تم نقله.",
    };
  }

  const title = article.meta_title || `${article.title} | مدونة الشفاء`;
  const description =
    article.meta_description || article.excerpt || article.summary || "";
  const canonicalUrl = `/blog/${article.slug}`;

  return {
    title,
    description,
    keywords: article.tags || [
      "رقية شرعية",
      "تحصين",
      "أذكار",
      "الطب النبوي",
    ],
    authors: [{ name: article.author || "هيئة الرقاة الشرعية" }],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "article",
      publishedTime: article.published_at || article.created_at,
      modifiedTime: article.updated_at || article.published_at,
      authors: [article.author || "الرقية الشرعية أونلاين"],
      images: article.cover_image_url
        ? [
            {
              url: article.cover_image_url,
              alt: article.cover_image_alt || article.title,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: article.cover_image_url ? [article.cover_image_url] : [],
    },
  };
}

function parseMarkdownToHtml(markdown: string): string {
  if (!markdown) return "";

  // Normalize /article/ links to /blog/ links
  let text = markdown.replace(/\/article\//g, "/blog/");

  const lines = text.split("\n");
  const htmlLines: string[] = [];
  let inList = false;

  for (let line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      if (inList) {
        htmlLines.push("</ul>");
        inList = false;
      }
      continue;
    }

    // Horizontal Rule
    if (/^---|\*\*\*|___$/.test(trimmed)) {
      if (inList) {
        htmlLines.push("</ul>");
        inList = false;
      }
      htmlLines.push("<hr class='my-8 border-sky-100' />");
      continue;
    }

    // Headings
    if (trimmed.startsWith("### ")) {
      if (inList) {
        htmlLines.push("</ul>");
        inList = false;
      }
      const title = formatInline(trimmed.slice(4));
      htmlLines.push(
        `<h3 class="text-lg sm:text-xl font-bold text-sky-950 mt-8 mb-3 scroll-mt-20">${title}</h3>`
      );
      continue;
    }

    if (trimmed.startsWith("## ")) {
      if (inList) {
        htmlLines.push("</ul>");
        inList = false;
      }
      const title = formatInline(trimmed.slice(3));
      htmlLines.push(
        `<h2 class="text-xl sm:text-2xl font-black text-sky-950 mt-10 mb-4 pb-2 border-b border-sky-100/70 scroll-mt-20">${title}</h2>`
      );
      continue;
    }

    if (trimmed.startsWith("# ")) {
      if (inList) {
        htmlLines.push("</ul>");
        inList = false;
      }
      const title = formatInline(trimmed.slice(2));
      htmlLines.push(
        `<h2 class="text-2xl font-black text-sky-950 mt-10 mb-4">${title}</h2>`
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      if (inList) {
        htmlLines.push("</ul>");
        inList = false;
      }
      const quote = formatInline(trimmed.slice(2));
      htmlLines.push(
        `<blockquote class="p-4 my-4 bg-sky-50/80 rounded-2xl border-r-4 border-sky-500 text-sky-950 font-medium text-sm sm:text-base leading-relaxed italic">${quote}</blockquote>`
      );
      continue;
    }

    // Unordered List Items
    if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
      if (!inList) {
        htmlLines.push("<ul class='list-disc pr-6 space-y-2.5 my-4 text-slate-700'>");
        inList = true;
      }
      const item = formatInline(trimmed.slice(2));
      htmlLines.push(`<li class="leading-relaxed">${item}</li>`);
      continue;
    }

    // Numbered list items
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numMatch) {
      if (inList) {
        htmlLines.push("</ul>");
        inList = false;
      }
      const item = formatInline(numMatch[2]);
      htmlLines.push(
        `<div class="flex items-start gap-3 my-3 text-slate-700 leading-relaxed"><span class="w-6 h-6 rounded-lg bg-sky-100 text-sky-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">${numMatch[1]}</span><div>${item}</div></div>`
      );
      continue;
    }

    if (inList) {
      htmlLines.push("</ul>");
      inList = false;
    }

    // Standard paragraph
    htmlLines.push(
      `<p class="text-slate-700 text-base leading-relaxed my-4">${formatInline(trimmed)}</p>`
    );
  }

  if (inList) {
    htmlLines.push("</ul>");
  }

  return htmlLines.join("\n");
}

function formatInline(str: string): string {
  return str
    // Markdown links: [text](url)
    .replace(
      /\[(.*?)\]\((.*?)\)/g,
      '<a href="$2" class="text-sky-600 font-semibold hover:underline">$1</a>'
    )
    // Bold: **text**
    .replace(/\*\*(.*?)\*\*/g, "<strong class='font-bold text-sky-950'>$1</strong>")
    // Quranic bracket symbols: ﴿...﴾
    .replace(
      /﴿(.*?)﴾/g,
      '<span class="font-bold text-emerald-800">﴿$1﴾</span>'
    );
}

function formatDate(d?: string) {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("ar-EG-u-nu-latn", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return new Date(d).toLocaleDateString("ar", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
}

export default async function SingleArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const related = getRelatedArticles(article.category_id, article.slug, 3);
  const contentHtml = parseMarkdownToHtml(article.content);
  const formattedDate = formatDate(article.published_at || article.created_at);
  const articleUrl = `https://roqiaonline.com/blog/${article.slug}`;

  // Structured Data JSON-LD
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    headline: article.title,
    description: article.meta_description || article.excerpt || article.summary,
    image: article.cover_image_url ? [article.cover_image_url] : [],
    datePublished: article.published_at || article.created_at,
    dateModified: article.updated_at || article.published_at || article.created_at,
    author: {
      "@type": "Organization",
      name: article.author || "هيئة الرقاة الشرعية المعتمدة",
    },
    publisher: {
      "@type": "Organization",
      name: "منصة الرقية الشرعية أونلاين",
      logo: {
        "@type": "ImageObject",
        url: "https://roqiaonline.com/favicon.ico",
      },
    },
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "الرئيسية",
        item: "https://roqiaonline.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "المدونة",
        item: "https://roqiaonline.com/blog",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: articleUrl,
      },
    ],
  };

  const faqJsonLd =
    article.faq && article.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: article.faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }
      : null;

  return (
    <div className="py-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-right">
      {/* Schema JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      {/* Breadcrumb Navigation */}
      <nav aria-label="مسار التصفح" className="text-xs text-slate-500">
        <ol className="flex items-center gap-2 flex-wrap">
          <li>
            <Link href="/" className="hover:text-sky-600 transition">
              الرئيسية
            </Link>
          </li>
          <li>
            <ChevronLeft className="w-3 h-3 text-slate-400" />
          </li>
          <li>
            <Link href="/blog" className="hover:text-sky-600 transition">
              المدونة الشرعية
            </Link>
          </li>
          <li>
            <ChevronLeft className="w-3 h-3 text-slate-400" />
          </li>
          <li className="font-bold text-sky-800 line-clamp-1 max-w-[260px] sm:max-w-md">
            {article.title}
          </li>
        </ol>
      </nav>

      {/* Main Semantic Article */}
      <article className="space-y-8">
        {/* Article Header */}
        <header className="space-y-4 border-b border-sky-100 pb-8">
          <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
            <span className="bg-sky-100 text-sky-800 font-bold px-3 py-1 rounded-full">
              {article.category_name || "السنة النبوية"}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <time dateTime={article.published_at || article.created_at}>
                {formattedDate || "مقال موثق"}
              </time>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{article.read_time || "5 دقائق للقراءة"}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>{article.author || "هيئة التحرير الشرعية"}</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-sky-950 leading-tight">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-medium bg-sky-50/60 p-4 rounded-2xl border-r-4 border-sky-400">
              {article.excerpt}
            </p>
          )}

          {article.cover_image_url && (
            <figure className="pt-4 overflow-hidden rounded-3xl">
              <img
                src={article.cover_image_url}
                alt={article.cover_image_alt || article.title}
                className="w-full h-64 sm:h-96 object-cover rounded-3xl border border-sky-100 shadow-xs"
                loading="eager"
              />
              {article.cover_image_alt && (
                <figcaption className="text-center text-xs text-slate-400 mt-2">
                  {article.cover_image_alt}
                </figcaption>
              )}
            </figure>
          )}
        </header>

        {/* Content Body */}
        <div
          className="article-body text-slate-700 leading-relaxed text-base"
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />

        {/* Tags if present */}
        {article.tags && article.tags.length > 0 && (
          <div className="pt-6 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-400 mb-3">الكلمات الدلالية والموضوعات:</h4>
            <div className="flex items-center gap-2 flex-wrap">
              {article.tags.map((tag, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-slate-100 hover:bg-sky-50 text-slate-600 hover:text-sky-700 text-xs rounded-lg transition"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Client Features: Share, FAQ accordion, Booking CTA */}
        <ArticleClient articleTitle={article.title} faq={article.faq} />
      </article>

      {/* Related Articles Section */}
      {related.length > 0 && (
        <section className="pt-12 border-t border-sky-100 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-sky-950">مقالات ذات صلة قد تهمك</h3>
            <Link
              href="/blog"
              className="text-xs font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1"
            >
              <span>جميع المقالات</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/blog/${item.slug}`}
                className="bg-white rounded-2xl p-5 border border-slate-100 hover:border-sky-300 shadow-xs hover:shadow-md transition group block text-inherit no-underline"
              >
                <div className="flex items-center gap-1 text-[11px] text-sky-600 font-bold mb-2">
                  <BookOpen className="w-3 h-3" />
                  <span>{item.category_name || "مقالات عامة"}</span>
                </div>
                <h4 className="text-sm font-bold text-sky-950 line-clamp-2 group-hover:text-sky-600 transition mb-2">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {item.excerpt || item.summary}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
