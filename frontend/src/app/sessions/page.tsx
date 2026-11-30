import type { Metadata } from "next";
import SessionsContent from "./SessionsContent";

export const metadata: Metadata = {
  title: "حجز جلسات الرقية الشرعية المباشرة أونلاين | صوت وفيديو مع رقاة معتمدين",
  description:
    "اختر نوع جلسة الرقية الشرعية المناسبة لك: رقية فردية مباشرة، رقية العين والحسد، رقية السحر والمس، أو رقية الأطفال. مكالمات آمنة ومشفرة مع نخبة من الرقاة المجازين.",
  keywords: [
    "حجز موعد رقية شرعية",
    "جلسات رقية مباشرة",
    "رقية فردية اون لاين",
    "رقية العين والحسد",
    "رقية السحر والمس",
    "رقية الأطفال",
    "استشارة رقية شرعية",
  ],
  alternates: {
    canonical: "/sessions",
  },
  openGraph: {
    title: "حجز جلسات الرقية الشرعية المباشرة | الرقية أونلاين",
    description:
      "جلسات رقية شرعية خاصة ومباشرة عبر مكالمات مرئية وصوتية آمنة مع مشايخ ورقاة مجازين.",
    url: "/sessions",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "حجز جلسات الرقية الشرعية المباشرة | الرقية أونلاين",
    description: "جلسات رقية شرعية فردية ومباشرة عبر مكالمات مرئية آمنة.",
  },
};

export default function SessionsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": "https://roqiaonline.com/sessions#service",
        name: "جلسات الرقية الشرعية المباشرة أونلاين",
        provider: {
          "@type": "Organization",
          name: "منصة الرقية الشرعية أونلاين",
          url: "https://roqiaonline.com",
        },
        description:
          "جلسات رقية شرعية فردية ومباشرة عبر مكالمات مرئية وصوتية آمنة ومشفرة مع خيرة الرقاة المعتمدين والمشايخ الموثوقين.",
        serviceType: "Spiritual Healing and Quranic Ruqyah",
        areaServed: {
          "@type": "Country",
          name: "Worldwide",
        },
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
            name: "الجلسات المباشرة",
            item: "https://roqiaonline.com/sessions",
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
      <SessionsContent />
    </>
  );
}
