import { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { getAllArticles } from "@/lib/articles";
import BlogContent from "./BlogContent";

export const metadata: Metadata = {
  title: "مدونة الشفاء الشرعية | مقالات في الرقية الشرعية والأذكار والطب النبوي",
  description:
    "مقالات علمية شرعية موثقة في الرقية الشرعية الصحيحة، أعراض العين والحسد، الأذكار النبوية اليومية، والطب النبوي الشريف — بإشراف رقاة ومشايخ معتمدين.",
  keywords: [
    "مدونة الرقية الشرعية",
    "الرقية الشرعية",
    "أعراض الحسد والعين",
    "تحصين البيت",
    "أذكار الصباح والمساء",
    "الطب النبوي",
    "القسط الهندي",
    "آيات إبطال السحر",
  ],
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "مدونة الشفاء الشرعية | مقالات في الرقية الشرعية والأذكار النبوية",
    description:
      "مقالات علمية شرعية موثقة ومحكمة في الرقية الشرعية والطب النبوي والأذكار من الكتاب وصحيح السنة.",
    url: "/blog",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "مدونة الشفاء الشرعية | الرقية أونلاين",
    description: "مقالات موثقة في الرقية الشرعية والتحصينات النبوية والطب النبوي.",
  },
};

export default function BlogListingPage() {
  const articles = getAllArticles();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://roqiaonline.com/blog#webpage",
        url: "https://roqiaonline.com/blog",
        name: "مدونة الشفاء الشرعية | الرقية الشرعية أونلاين",
        description:
          "مقالات علمية شرعية موثقة في الرقية الشرعية، الطب النبوي، الأذكار والتحصين بإشراف رقاة معتمدين.",
        inLanguage: "ar-SA",
      },
      {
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
            name: "المدونة الشرعية",
            item: "https://roqiaonline.com/blog",
          },
        ],
      },
    ],
  };

  return (
    <div className="space-y-12">
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* HERO SECTION */}
      <section className="pattern-bg py-14 relative overflow-hidden border-b border-sky-100">
        <div className="absolute -top-20 right-1/3 w-80 h-80 bg-sky-200/40 rounded-full blur-3xl pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-2xl text-right">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-sky-100 text-sky-800 text-xs font-bold rounded-full mb-5 border border-sky-200">
              <BookOpen className="w-3.5 h-3.5 text-sky-600" />
              مدونة الشفاء الشرعية
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-sky-950 leading-tight mb-4">
              علم نافع من كتاب الله
              <br />
              <span className="text-sky-600">وصحيح السنة النبوية</span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-8">
              مقالات علمية شرعية موثقة في الرقية الشرعية، الطب النبوي، الأذكار والتحصين — بإشراف رقاة
              ومشايخ معتمدين وفق ضوابط أهل السنة والجماعة.
            </p>
          </div>
        </div>
      </section>

      {/* ARTICLES MAIN SECTION */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <BlogContent initialArticles={articles} />
      </main>
    </div>
  );
}
