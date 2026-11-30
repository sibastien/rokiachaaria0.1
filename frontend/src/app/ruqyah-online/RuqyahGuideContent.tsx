"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  Compass,
  Calendar,
  Sparkles,
  ShieldCheck,
  Video,
  CheckCircle,
  HelpCircle,
  ChevronDown,
  ArrowLeft,
  Heart,
  Droplets,
  BookOpen,
} from "lucide-react";

export default function RuqyahGuideContent() {
  const { openBookingModal } = useAuth();

  return (
    <div className="space-y-16">
      {/* HERO */}
      <section className="bg-gradient-to-br from-sky-900 via-sky-800 to-sky-700 text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10 animate-in fade-in">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 text-sm font-semibold mb-6">
            <Compass className="w-4 h-4 text-sky-300" />
            <span>الدليل الشامل للرقية عن بعد</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-snug mb-5">
            طريقة الرقية الشرعية عن بعد
            <br />
            <span className="text-sky-300">خطوة بخطوة بالصوت والصورة</span>
          </h1>
          <p className="text-sky-100 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto mb-8">
            تعرّف على كيفية أداء جلسة الرقية الشرعية عبر الإنترنت وفق الضوابط الشرعية المعتمدة، من
            لحظة حجز الموعد وحتى إتمام الشفاء بإذن الله.
          </p>
          <div className="flex justify-center">
            <button
              onClick={() => openBookingModal()}
              className="px-6 py-3.5 bg-white text-sky-900 font-extrabold rounded-2xl shadow-lg hover:bg-sky-50 transition cursor-pointer"
            >
              حجز موعد جلسة مباشرة الآن
            </button>
          </div>
        </div>
      </section>

      {/* 4 STEPS DETAILED */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="space-y-12">
          {/* Step 1 */}
          <div className="bg-white rounded-3xl border border-sky-100 p-8 shadow-sm flex flex-col md:flex-row gap-8 items-start">
            <div className="w-14 h-14 rounded-2xl bg-sky-600 text-white font-black text-xl flex items-center justify-center shrink-0">
              1
            </div>
            <div className="space-y-3 text-right flex-1">
              <span className="text-xs font-bold text-sky-600 bg-sky-50 px-3 py-1 rounded-full">
                الخطوة الأولى: الاختيار والحجز
              </span>
              <h2 className="text-2xl font-black text-sky-950">اختيار الراقي وتحديد الموعد المناسب</h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                تصفح قائمة الرقاة المعتمدين والمجازين، واختر التوقيت الملائم لظروفك. يتم تأكيد الحجز
                فورياً وإرسال رابط الجلسة المشفر والمحمي عبر الواتساب.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-3xl border border-sky-100 p-8 shadow-sm flex flex-col md:flex-row gap-8 items-start">
            <div className="w-14 h-14 rounded-2xl bg-sky-600 text-white font-black text-xl flex items-center justify-center shrink-0">
              2
            </div>
            <div className="space-y-3 text-right flex-1">
              <span className="text-xs font-bold text-sky-600 bg-sky-50 px-3 py-1 rounded-full">
                الخطوة الثانية: التهيئة واليقين
              </span>
              <h2 className="text-2xl font-black text-sky-950">إسباغ الوضوء وتهيئة المكان</h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                الرقية عبادة وتضرع؛ يستحب للمسترقي إسباغ الوضوء والجلوس في مكان هادئ مستور بعيداً عن
                التشويش، وتجهيز كوب ماء طاهر للشرب والنفث أثناء القراءة، واستحضار أن الشافي هو الله
                وحده.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-3xl border border-sky-100 p-8 shadow-sm flex flex-col md:flex-row gap-8 items-start">
            <div className="w-14 h-14 rounded-2xl bg-sky-600 text-white font-black text-xl flex items-center justify-center shrink-0">
              3
            </div>
            <div className="space-y-3 text-right flex-1">
              <span className="text-xs font-bold text-sky-600 bg-sky-50 px-3 py-1 rounded-full">
                الخطوة الثالثة: الجلسة التفاعلية
              </span>
              <h2 className="text-2xl font-black text-sky-950">التلاوة المباشرة وملاحظة الأعراض</h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                تبدأ الجلسة عبر مكالمة خاصة ومشفرة بالكامل بدون أي تسجيل؛ يتلو الراقي آيات الرقية
                الشرعية من سورة الفاتحة والبقرة والمعوذات والأدعية النبوية مع تتبع ردات الفعل وتشخيص
                الحالة بدقة.
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div className="bg-white rounded-3xl border border-sky-100 p-8 shadow-sm flex flex-col md:flex-row gap-8 items-start">
            <div className="w-14 h-14 rounded-2xl bg-sky-600 text-white font-black text-xl flex items-center justify-center shrink-0">
              4
            </div>
            <div className="space-y-3 text-right flex-1">
              <span className="text-xs font-bold text-sky-600 bg-sky-50 px-3 py-1 rounded-full">
                الخطوة الرابعة: التحصين والدوام
              </span>
              <h2 className="text-2xl font-black text-sky-950">البرنامج العلاجي والمتابعة الدورية</h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                في نهاية الجلسة يزودك الراقي بجدول أذكار الصباح والمساء، وطريقة الاستشفاء بالماء
                المقروء وزيت الزيتون النبوي لدوام العافية، مع متابعة دورية مستمرة لضمان تمام الشفاء.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
