import type { Metadata } from "next";
import ForumContent from "./ForumContent";

export const metadata: Metadata = {
  title: "منتدى مجتمع السكينة | استشارات وتجارب الرقية الشرعية المعتمدة",
  description:
    "شارك تجربتك واستفساراتك في منتدى مجتمع السكينة: استفسارات شرعية حول الرقية، تجارب وبشائر شفاء، وأوراد تحصين موثقة يجيب عليها رقاة ومشايخ معتمدون.",
  keywords: [
    "منتدى الرقية الشرعية",
    "استفسار عن الرقية",
    "تجارب شفاء من العين",
    "علاج الحسد",
    "أسئلة رقية شرعية",
  ],
  alternates: {
    canonical: "/forum",
  },
  openGraph: {
    title: "منتدى مجتمع السكينة | الرقية الشرعية أونلاين",
    description: "تجارب واستفسارات شرعية في الرقية والتحصين بإشراف رقاة مجازين.",
    url: "/forum",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "منتدى مجتمع السكينة | الرقية الشرعية أونلاين",
    description: "استفسارات وتجارب الرقية الشرعية المعتمدة.",
  },
};

export default function ForumPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://roqiaonline.com/forum#page",
        name: "منتدى مجتمع السكينة للرقية الشرعية",
        description:
          "مساحة أخوية مباركة للمساندة وطرح الأسئلة الشرعية المتعلقة بالرقية والتحصين بإشراف نخبة من المشايخ.",
        url: "https://roqiaonline.com/forum",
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
            name: "المنتدى والمجتمع",
            item: "https://roqiaonline.com/forum",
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
      <ForumContent />
    </>
  );
}
