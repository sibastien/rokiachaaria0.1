import type { Metadata } from "next";
import Script from "next/script";
import { Cairo } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/AuthModal";
import { BookingModal } from "@/components/BookingModal";
import { AssessmentModal } from "@/components/AssessmentModal";
import { Toast } from "@/components/Toast";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://roqiaonline.com"),
  alternates: {
    canonical: "/",
  },
  title: "الرقية الشرعية أونلاين | سكينة وطمأنينة بين يديك",
  description:
    "منصة الرقية الشرعية أونلاين المعتمدة: جلسات رقية شرعية فردية ومباشرة عبر مكالمات مرئية وصوتية آمنة ومشفرة مع نخبة من الرقاة المعتمدين وفق منهج أهل السنة والجماعة، بدون بدع أو طلاسم.",
  keywords: [
    "رقية شرعية",
    "رقية شرعية اون لاين",
    "رقية العين والحسد",
    "رقية السحر",
    "راقي شرعي معتمد",
    "علاج المس",
    "أذكار التحصين",
    "استشارات شرعية",
  ],
  authors: [{ name: "منصة الرقية الشرعية أونلاين" }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    locale: "ar_SA",
    type: "website",
    title: "الرقية الشرعية أونلاين | سكينة وطمأنينة بين يديك",
    description:
      "جلسات رقية شرعية فردية ومباشرة عبر مكالمات مرئية آمنة مع خيرة الرقاة المعتمدين والمشايخ الموثوقين، وفق هدي المصطفى ﷺ.",
    url: "https://roqiaonline.com/",
    siteName: "الرقية الشرعية أونلاين",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "منصة الرقية الشرعية أونلاين",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "الرقية الشرعية أونلاين | سكينة وطمأنينة بين يديك",
    description:
      "جلسات رقية شرعية فردية ومباشرة عبر مكالمات مرئية آمنة مع خيرة الرقاة المعتمدين والمشايخ الموثوقين.",
    images: ["/images/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} scroll-smooth`}>
      <head>
        <link rel="canonical" href="https://roqiaonline.com/" />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5373772264489652"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        {/* Schema JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": "https://roqiaonline.com/#website",
                  url: "https://roqiaonline.com/",
                  name: "الرقية الشرعية أونلاين",
                  description:
                    "منصة رقمية موثوقة لجلسات الرقية الشرعية المباشرة والاستشارات الإيمانية وفق منهج أهل السنة والجماعة.",
                  inLanguage: "ar-SA",
                },
                {
                  "@type": "Organization",
                  "@id": "https://roqiaonline.com/#organization",
                  name: "منصة الرقية الشرعية أونلاين",
                  url: "https://roqiaonline.com/",
                  logo: "https://roqiaonline.com/images/logo.png",
                  telephone: "+447453407856",
                  contactPoint: [
                    {
                      "@type": "ContactPoint",
                      telephone: "+447453407856",
                      contactType: "customer support",
                      areaServed: "Worldwide",
                      availableLanguage: ["Arabic", "English"],
                    },
                  ],
                  description:
                    "منصة متخصصة في تقديم الرقية الشرعية الفردية والتحصينات النبوية المعتمدة عبر الإنترنت.",
                },
              ],
            }),
          }}
        />
      </head>
      <body className="text-slate-800 bg-slate-50 flex flex-col min-h-screen selection:bg-sky-200 selection:text-sky-900 font-[family-name:var(--font-cairo)]">
        <AuthProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <AuthModal />
          <BookingModal />
          <AssessmentModal />
          <Toast />
        </AuthProvider>
      </body>
    </html>
  );
}
