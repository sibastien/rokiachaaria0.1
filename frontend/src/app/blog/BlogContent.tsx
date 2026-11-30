"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { BookOpen, Search, ArrowLeft, Clock } from "lucide-react";
import { Article } from "@/lib/articles";

const CATEGORIES: Record<string, { label: string; color: string; icon: string }> = {
  sunnah: { label: "السنة النبوية", color: "bg-emerald-100 text-emerald-800", icon: "📖" },
  hasad: { label: "العين والحسد", color: "bg-amber-100 text-amber-800", icon: "🧿" },
  adhkar: { label: "الأذكار والتحصين", color: "bg-sky-100 text-sky-800", icon: "🌙" },
  "السنة النبوية": { label: "السنة النبوية", color: "bg-emerald-100 text-emerald-800", icon: "📖" },
  "العين والحسد": { label: "العين والحسد", color: "bg-amber-100 text-amber-800", icon: "🧿" },
  "الأذكار والتحصين": { label: "الأذكار والتحصين", color: "bg-sky-100 text-sky-800", icon: "🌙" },
};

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

interface BlogContentProps {
  initialArticles: Article[];
}

export default function BlogContent({ initialArticles }: BlogContentProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    const cat = selectedCategory;

    return initialArticles.filter((a) => {
      const catKey = a.categoryKey || a.category_id || a.categoryName || a.category_name || "";
      const matchCat =
        !cat ||
        catKey === cat ||
        (cat === "sunnah" && catKey.includes("السنة")) ||
        (cat === "hasad" && (catKey.includes("العين") || catKey.includes("الحسد"))) ||
        (cat === "adhkar" && (catKey.includes("الأذكار") || catKey.includes("التحصين")));

      const matchQ =
        !q ||
        (a.title || "").toLowerCase().includes(q) ||
        (a.excerpt || a.summary || "").toLowerCase().includes(q) ||
        (a.author || "").toLowerCase().includes(q);

      return matchCat && matchQ;
    });
  }, [initialArticles, search, selectedCategory]);

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[220px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث في عناوين ومواضيع المقالات..."
            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-sky-200 bg-white text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300 text-sm shadow-sm"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-3 rounded-2xl border border-sky-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-300 text-sm shadow-sm cursor-pointer"
        >
          <option value="">جميع التصنيفات</option>
          <option value="sunnah">السنة النبوية</option>
          <option value="hasad">العين والحسد</option>
          <option value="adhkar">الأذكار والتحصين</option>
        </select>
      </div>

      {/* Stats bar */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100 flex-wrap gap-3">
        <p className="text-sm text-slate-500">
          عرض <span className="font-bold text-sky-700">{filteredArticles.length}</span> من{" "}
          <span className="font-bold text-slate-800">{initialArticles.length}</span> مقال موثق
        </p>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
            <span>موثق شرعياً</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-400 inline-block"></span>
            <span>مُحكَّم</span>
          </span>
        </div>
      </div>

      {/* Articles Grid */}
      {filteredArticles.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-sky-100 text-slate-500">
          <BookOpen className="w-12 h-12 mx-auto text-sky-400 mb-3" />
          <p className="font-bold text-base text-sky-950">لم يتم العثور على مقالات مطابقة</p>
          <p className="text-xs text-slate-400 mt-1">جرّب استخدام كلمات بحث أخرى أو إزالة الفلتر</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((art) => {
            const catKey = art.categoryKey || art.category_id || "";
            const cat =
              CATEGORIES[catKey] ||
              CATEGORIES[art.categoryName || art.category_name || ""] || {
                label: art.categoryName || art.category_name || "مقالات عامة",
                color: "bg-slate-100 text-slate-600",
                icon: "📄",
              };

            const readTime = art.readTime || art.read_time || "5 دقائق";
            const author = art.author || "المحرر";
            const authorInitial = author.charAt(0);
            const dateStr = formatDate(art.publishedAt || art.published_at || art.createdAt);
            const linkHref = `/blog/${encodeURIComponent(art.slug || String(art.id))}`;

            return (
              <Link
                key={art.id || art.slug}
                href={linkHref}
                className="article-card block bg-white rounded-3xl border border-slate-100 hover:border-sky-300 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 group no-underline text-inherit cursor-pointer"
              >
                {/* Card top accent */}
                <div className="h-1.5 bg-gradient-to-l from-sky-400 to-sky-600"></div>

                <div className="p-6">
                  {/* Category badge & Read time */}
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${cat.color}`}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.label}</span>
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{readTime}</span>
                    </span>
                  </div>

                  {/* Title */}
                  <h2 className="text-base font-extrabold text-sky-950 leading-snug mb-3 line-clamp-2 group-hover:text-sky-600 transition-colors">
                    {art.title || "بدون عنوان"}
                  </h2>

                  {/* Excerpt */}
                  <p className="text-slate-500 text-sm leading-relaxed line-clamp-3 mb-5">
                    {art.excerpt || art.summary || ""}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-sky-100 flex items-center justify-center text-sky-700 text-[11px] font-black shrink-0">
                        {authorInitial}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-700 leading-tight">{author}</p>
                        <p className="text-[10px] text-slate-400 leading-tight">{dateStr}</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 group-hover:gap-2 transition-all">
                      <span>اقرأ المقال</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
