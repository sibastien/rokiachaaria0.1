import type { Metadata } from "next";
import RuqyahGuideContent from "./RuqyahGuideContent";

export const metadata: Metadata = {
  title: "دليل الرقية الشرعية عن بعد خطوة بخطوة | الضوابط الشرعية والتقنية",
  description:
    "دليل شامل يوضح كيفية إجراء جلسة الرقية الشرعية عبر الإنترنت بالصوت والصورة، والضوابط الشرعية المعتمدة من لحظة الحجز وحتى تمام الشفاء بإذن الله.",
  keywords: [
    "كيف تعمل الرقية عن بعد",
    "طريقة الرقية اون لاين",
    "ضوابط الرقية الشرعية",
    "رقية شرعية بالصوت والصورة",
    "استشارة رقية",
  ],
  alternates: {
    canonical: "/ruqyah-online",
  },
  openGraph: {
    title: "دليل الرقية الشرعية عن بعد خطوة بخطوة | الرقية أونلاين",
    description: "تعرف على خطوات وضوابط جلسة الرقية الشرعية المباشرة عبر الإنترنت.",
    url: "/ruqyah-online",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "دليل الرقية الشرعية عن بعد خطوة بخطوة",
    description: "تعرف على كيفية أداء جلسة الرقية الشرعية أونلاين.",
  },
};

export default function RuqyahOnlinePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "HowTo",
        name: "طريقة إجراء جلسة الرقية الشرعية عن بعد عبر الإنترنت",
        description:
          "خطوات سهلة وآمنة لإجراء جلسة رقية شرعية فردية ومباشرة عبر مكالمة آمنة مع راقٍ معتمد.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "اختيار الراقي وتحديد الموعد",
            text: "تصفح قائمة الرقاة المجازين في القراءات والحديث الشريف، واختر التوقيت الذي يلائمك.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "التهيئة واستحضار النية",
            text: "إسباغ الوضوء والجلوس في مكان هادئ وتجهيز كوب ماء للشرب والنفث مع استحضار التوكل على الله.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "الجلسة التفاعلية المباشرة",
            text: "تبدأ الجلسة عبر مكالمة مشفرة يتلو فيها الراقي آيات الرقية من سورة الفاتحة والبقرة والأدعية النبوية.",
          },
          {
            "@type": "HowToStep",
            position: 4,
            name: "البرنامج التحصيني والمتابعة",
            text: "تزويد المسترقي بجدول أذكار التحصين وطريقة الاستشفاء بالماء المقروء وزيت الزيتون.",
          },
        ],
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
            name: "دليل الرقية عن بعد",
            item: "https://roqiaonline.com/ruqyah-online",
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <RuqyahGuideContent />
    </>
  );
}
