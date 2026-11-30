"use client";

import React, { useState } from "react";
import { Share2, CalendarCheck, ChevronDown, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ArticleFaq } from "@/lib/articles";

interface ArticleClientProps {
  articleTitle: string;
  faq?: ArticleFaq[];
}

export default function ArticleClient({ articleTitle, faq }: ArticleClientProps) {
  const { openBookingModal, showToast } = useAuth();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    if (typeof window === "undefined") return;
    if (navigator.share) {
      navigator
        .share({
          title: articleTitle,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showToast("تم نسخ رابط المقال إلى الحافظة بنجاح", "success");
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="space-y-12">
      {/* Share Button Toolbar */}
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={handleShare}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-sky-200 text-xs font-semibold text-sky-700 bg-white hover:bg-sky-50 transition cursor-pointer shadow-xs"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copied ? "تم النسخ بنجاح" : "مشاركة المقال"}</span>
        </button>
      </div>

      {/* FAQ Section if present */}
      {faq && faq.length > 0 && (
        <section className="bg-sky-50/50 rounded-3xl p-6 sm:p-8 border border-sky-100">
          <h2 className="text-xl font-black text-sky-950 mb-6 flex items-center gap-2">
            <span>❓</span>
            <span>أسئلة شائعة متعلقة بهذا الموضوع</span>
          </h2>
          <div className="space-y-3">
            {faq.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-sky-100 overflow-hidden transition shadow-xs"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full text-right p-4 sm:p-5 flex items-center justify-between font-bold text-sky-950 hover:bg-sky-50/50 transition cursor-pointer"
                  >
                    <span className="text-sm sm:text-base leading-snug">{item.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-sky-600 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="p-4 sm:p-5 text-sm text-slate-600 leading-relaxed border-t border-sky-50 bg-sky-50/20">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Consultation & Booking Callout Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-sky-50 to-blue-50 border border-sky-200/80 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="space-y-2 text-right">
          <h3 className="text-base sm:text-lg font-bold text-sky-950">
            هل تحتاج إلى جلسة رقية خاصة أو استشارة إيمانية؟
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-lg leading-relaxed">
            تواصل مباشرة مع نخبة من الرقاة المجازين عبر مكالمات مرئية فردية مشفرة بخصوصية تامة وبمنهج
            أهل السنة والجماعة.
          </p>
        </div>
        <button
          onClick={() => openBookingModal()}
          className="shrink-0 px-6 py-3.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer"
        >
          <CalendarCheck className="w-4 h-4" />
          <span>احجز جلستك الآن</span>
        </button>
      </div>
    </div>
  );
}
