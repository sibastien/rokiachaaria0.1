import fs from "fs";
import path from "path";

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface Article {
  id: string | number;
  title: string;
  slug: string;
  category_id?: string;
  category_name?: string;
  categoryKey?: string;
  categoryName?: string;
  status?: string;
  excerpt?: string;
  summary?: string;
  content: string;
  meta_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  tags?: string[];
  author?: string;
  read_time?: string;
  readTime?: string;
  cover_image_url?: string;
  cover_image_alt?: string;
  faq?: ArticleFaq[];
  published_at?: string;
  publishedAt?: string;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
}

function getArticlesFilePath(): string {
  // Check if we are running in frontend/ or root
  const inFrontend = path.join(process.cwd(), "..", "content", "articles", "articles.json");
  if (fs.existsSync(inFrontend)) {
    return inFrontend;
  }
  const inRoot = path.join(process.cwd(), "content", "articles", "articles.json");
  if (fs.existsSync(inRoot)) {
    return inRoot;
  }
  // Fallback to absolute or relative
  return path.resolve(process.cwd(), "content", "articles", "articles.json");
}

export function getAllArticles(): Article[] {
  try {
    const filePath = getArticlesFilePath();
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const raw = fs.readFileSync(filePath, "utf-8");
    const articles: Article[] = JSON.parse(raw);
    return articles.sort((a, b) => {
      const dateA = new Date(a.published_at || a.created_at || 0).getTime();
      const dateB = new Date(b.published_at || b.created_at || 0).getTime();
      return dateB - dateA;
    });
  } catch (err) {
    console.error("Failed to read articles:", err);
    return [];
  }
}

export function getArticleBySlug(slug: string): Article | null {
  const articles = getAllArticles();
  const decoded = decodeURIComponent(slug).trim();
  return (
    articles.find(
      (a) => a.slug === slug || a.slug === decoded || String(a.id) === slug
    ) || null
  );
}

export function getRelatedArticles(
  categoryKeyOrId?: string,
  excludeSlug?: string,
  limit = 3
): Article[] {
  const articles = getAllArticles();
  return articles
    .filter((a) => {
      if (a.slug === excludeSlug) return false;
      if (!categoryKeyOrId) return true;
      const cat = a.category_id || a.categoryKey || a.category_name || "";
      return (
        cat === categoryKeyOrId ||
        (categoryKeyOrId === "sunnah" && cat.includes("السنة")) ||
        (categoryKeyOrId === "hasad" && (cat.includes("العين") || cat.includes("الحسد"))) ||
        (categoryKeyOrId === "adhkar" && (cat.includes("الأذكار") || cat.includes("التحصين")))
      );
    })
    .slice(0, limit);
}

export function getAllSlugs(): string[] {
  const articles = getAllArticles();
  return articles.map((a) => a.slug).filter(Boolean);
}
