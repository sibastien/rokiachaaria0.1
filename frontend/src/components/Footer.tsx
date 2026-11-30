"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ShieldCheck, MessageCircle, HeartHandshake, PhoneCall } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Col 1: Platform Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-md overflow-hidden p-1 border border-slate-700">
                <img
                  src="/images/logo.png"
                  alt="شعار منصة الرقية الشرعية أونلاين"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="text-lg font-extrabold text-white tracking-tight block">
                  الرقية الشرعية
                </span>
                <span className="text-xs font-semibold text-sky-400">
                  أونلاين المعتمدة
                </span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              منصة رقمية رائدة متخصصة في تقديم جلسات الرقية الشرعية الفردية والمباشرة عبر الإنترنت،
              بإشراف نخبة من الرقاة المجازين الموثوقين، وفق هدي الكتاب وصحيح السنة النبوية، بعيداً
              عن البدع والشعوذة.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-sky-950/80 border border-sky-800/60 text-xs text-sky-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>منهج أهل السنة والجماعة 100%</span>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-sky-500 rounded-full"></span>
              روابط سريعة
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href="/" className="hover:text-sky-400 transition-colors">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link href="/ruqyah-online" className="hover:text-sky-400 transition-colors">
                  كيف تعمل الرقية عن بعد؟
                </Link>
              </li>
              <li>
                <Link href="/sessions" className="hover:text-sky-400 transition-colors">
                  أنواع الجلسات المعتمدة
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-sky-400 transition-colors">
                  مدونة الشفاء والمقالات
                </Link>
              </li>
              <li>
                <Link href="/forum" className="hover:text-sky-400 transition-colors">
                  المنتدى والمجتمع
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-sky-400 transition-colors">
                  الأسئلة الشائعة والضوابط
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Sessions */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-sky-500 rounded-full"></span>
              الجلسات الشرعية
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href="/sessions" className="hover:text-sky-400 transition-colors">
                  الرقية الفردية المباشرة (صوت وفيديو)
                </Link>
              </li>
              <li>
                <Link href="/sessions" className="hover:text-sky-400 transition-colors">
                  رقية العين والحسد
                </Link>
              </li>
              <li>
                <Link href="/sessions" className="hover:text-sky-400 transition-colors">
                  رقية السحر والمس
                </Link>
              </li>
              <li>
                <Link href="/sessions" className="hover:text-sky-400 transition-colors">
                  رقية الأطفال والتحصين
                </Link>
              </li>
              <li>
                <Link href="/sessions" className="hover:text-sky-400 transition-colors">
                  الاستشارة التشخيصية والتوجيه
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Trust & WhatsApp Contact */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-sky-500 rounded-full"></span>
              التواصل والدعم الفوري
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              فريق المشرفين والمنسقين جاهز لمساعدتك في حجز المواعيد والإجابة عن أي استفسار شرعي أو تقني عبر الواتساب المعتمد.
            </p>
            <a
              href="https://wa.me/447453407856"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-900/30 transition-all duration-200"
            >
              <MessageCircle className="w-4 h-4" />
              <span>تواصل عبر الواتساب (+44 7453 407856)</span>
            </a>
            <div className="text-[11px] text-slate-500 flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
              <span>تشفير تام وحفاظ على سرية المستفيدين</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800/80 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} منصة الرقية الشرعية أونلاين. جميع الحقوق محفوظة.</p>
          <p className="text-center text-slate-400">
            الشفاء والبرء بيد الله وحده، والرقية بالقرآن والأدعية النبوية سبب مشروع مبارك.
          </p>
        </div>
      </div>
    </footer>
  );
}
