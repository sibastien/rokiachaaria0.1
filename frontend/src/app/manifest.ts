import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "الرقية الشرعية أونلاين المعتمدة",
    short_name: "الرقية أونلاين",
    description:
      "منصة رقمية رائدة متخصصة في جلسات الرقية الشرعية المباشرة والتحصينات النبوية المعتمدة بالصوت والصورة.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f172a",
    theme_color: "#0284c7",
    dir: "rtl",
    lang: "ar",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: "/images/logo.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
