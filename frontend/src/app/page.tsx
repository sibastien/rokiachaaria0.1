import type { Metadata } from "next";
import HomeContent from "./HomeContent";

export const metadata: Metadata = {
  title: "الرقية الشرعية أونلاين | جلسات رقية مباشرة فردية مع رقاة معتمدين",
  description:
    "احجز جلستك الفردية المباشرة في الرقية الشرعية عبر مكالمة صوتية أو مرئية آمنة مع نخبة من الرقاة المعتمدين والمجازين بالسنة النبوية، لعلاج العين والحسد والسحر والمس بدون بدع.",
  keywords: [
    "رقية شرعية",
    "رقية شرعية اون لاين",
    "جلسات رقية مباشرة",
    "راقي شرعي معتمد",
    "رقية العين والحسد",
    "رقية السحر والمس",
    "أذكار التحصين",
    "استشارة رقية شرعية",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "الرقية الشرعية أونلاين | جلسات رقية مباشرة مع رقاة معتمدين",
    description:
      "جلسات رقية شرعية مباشرة فردية وموثوقة عبر الإنترنت وفق كتاب الله وصحيح سنة نبيه ﷺ.",
    url: "https://roqiaonline.com/",
    type: "website",
    siteName: "منصة الرقية الشرعية أونلاين",
    locale: "ar_SA",
  },
  twitter: {
    card: "summary_large_image",
    title: "الرقية الشرعية أونلاين | جلسات رقية مباشرة",
    description:
      "جلسات رقية شرعية مباشرة فردية وموثوقة عبر الإنترنت وفق كتاب الله وسنة رسوله ﷺ.",
  },
};

export default function HomePage() {
  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://roqiaonline.com/#website",
        url: "https://roqiaonline.com/",
        name: "منصة الرقية الشرعية أونلاين",
        description:
          "منصة رقمية موثوقة لجلسات الرقية الشرعية المباشرة والاستشارات الإيمانية وفق منهج أهل السنة والجماعة.",
        inLanguage: "ar-SA",
        potentialAction: {
          "@type": "SearchAction",
          target: "https://roqiaonline.com/blog?q={search_term_string}",
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "FAQPage",
        "@id": "https://roqiaonline.com/#faq",
        mainEntity: [
          {
            "@type": "Question",
            name: "هل تجوز الرقية الشرعية عبر الصوت والصورة والإنترنت؟",
            acceptedAnswer: {
              "@type": "Answer",
              text: "نعم، أفتى جمع من أهل العلم المعاصرين بجواز الاستماع للرقية وقراءتها المباشرة عبر وسائل الاتصال الحديثة لمن يتعذر عليه الحضور، حيث إن المقصود هو سماع كلام الله والأدعية وتدبرها وتأثير بركتها بإذن الله.",
            },
          },
          {
            "@type": "Question",
            name: "ما هي المؤهلات التي يتميز بها الرقاة في المنصة؟",
            acceptedAnswer: {
              "@type": "Answer",
              text: "يخضع كل راقٍ في منصتنا لفحص شرعي دقيق للتأكد من سلامة عقيدته، وحفظه لكتاب الله وتجويده، والتزامه التام بما ورد في الكتاب وصحيح السنة دون زيادة أو ابتداع.",
            },
          },
          {
            "@type": "Question",
            name: "كيف يتم الحفاظ على خصوصية الأخوات والنساء أثناء الجلسة؟",
            acceptedAnswer: {
              "@type": "Answer",
              text: "نحن نشترط وجود محرم أثناء الجلسة المرئية للأخت المسلمة، كما يمكن الاكتفاء بالاتصال الصوتي فقط بدون تشغيل الكاميرا من طرف المستفيد إن رغبت في ذلك، وتتم جميع المكالمات عبر تقنيات مشفرة بدون أي إمكانية للتسجيل.",
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      <HomeContent />
    </>
  );
}
