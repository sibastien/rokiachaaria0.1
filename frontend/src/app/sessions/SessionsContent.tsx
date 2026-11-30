"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutGrid,
  Check,
  CheckCircle,
  User,
  Eye,
  ShieldAlert,
  ShieldCheck,
  Heart,
  HelpCircle,
  ArrowLeft,
  CalendarCheck,
} from "lucide-react";

const SESSIONS = [
  {
    id: "individual",
    name: "الرقية الفردية المباشرة",
    badge: "الأكثر طلباً",
    icon: User,
    color: "sky",
    desc: "جلسة رقية شرعية كاملة وجهاً لوجه مع الراقي عبر مكالمة مرئية آمنة، تشمل التلاوة والتشخيص والتوجيه الشامل.",
    duration: "45 – 60 دقيقة",
    features: [
      "تلاوة مباشرة من الراقي المجاز",
      "تشخيص شامل للحالة والنبض",
      "مدتها 45 – 60 دقيقة",
      "توصيات وخطة علاجية مكتوبة",
    ],
  },
  {
    id: "evil-eye",
    name: "رقية العين والحسد",
    badge: "متخصصة",
    icon: Eye,
    color: "emerald",
    desc: "جلسة متخصصة لعلاج أعراض العين والحسد بتلاوة آيات الشفاء والأدعية النبوية المأثورة وفق السنة الصحيحة.",
    duration: "30 – 45 دقيقة",
    features: [
      "تحديد وتتبع أعراض الإصابة",
      "آيات وأدعية متخصصة بإبطال العين",
      "مدتها 30 – 45 دقيقة",
      "إرشادات الوقاية المستقبلية",
    ],
  },
  {
    id: "magic-possession",
    name: "رقية السحر والمس",
    badge: "علاجية مكثفة",
    icon: ShieldAlert,
    color: "rose",
    desc: "جلسة مكثفة بحضور محرم لمعالجة حالات السحر والمس، مع متابعة دقيقة لردود الفعل وتفكيك العقد بإذن الله.",
    duration: "60 – 75 دقيقة",
    features: [
      "قراءة مكثفة لآيات إبطال السحر",
      "إرشاد عملي على ماء مقروء وزيت",
      "مدتها 60 – 75 دقيقة",
      "متابعة دورية مستمرة",
    ],
  },
  {
    id: "children",
    name: "رقية الأطفال والتحصين",
    badge: "لطيفة ومهدئة",
    icon: Heart,
    color: "amber",
    desc: "جلسة رفيقة وهادئة مخصصة للأطفال لعلاج الفزع والبكاء المستمر وتعليم الوالدين كيفية التحصين اليومي الصحيح.",
    duration: "20 – 30 دقيقة",
    features: [
      "أسلوب لطيف يناسب الأطفال",
      "أدعية نبوية للتعويذ والسكينة",
      "مدتها 20 – 30 دقيقة",
      "جدول تحصين يومي للأمهات",
    ],
  },
  {
    id: "consultation",
    name: "استشارة تشخيصية أولية",
    badge: "توجيهية",
    icon: HelpCircle,
    color: "purple",
    desc: "جلسة استشارية قصيرة للتفريق بين الأعراض النفسية والروحية وتحديد ما إذا كان الشخص بحاجة لرقية شرعية أم لا.",
    duration: "20 – 30 دقيقة",
    features: [
      "تقييم دقيق للأعراض والشكاوى",
      "توجيه نفسي وشرعي متوازن",
      "مدتها 20 – 30 دقيقة",
      "تحديد نوع الجلسة المناسبة",
    ],
  },
];

export default function SessionsContent() {
  const { openBookingModal } = useAuth();

  return (
    <div className="space-y-16">
      {/* HERO */}
      <section className="bg-gradient-to-br from-sky-950 via-sky-900 to-sky-800 text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10 animate-in fade-in">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold mb-6">
            <LayoutGrid className="w-4 h-4 text-sky-400" />
            <span>خيارات الجلسات المعتمدة</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight mb-5">
            جلسات الرقية الشرعية المباشرة
            <br />
            <span className="text-sky-300">بالصوت والصورة مع رقاة معتمدين</span>
          </h1>
          <p className="text-sky-100 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto mb-8">
            اختر نوع الجلسة الملائم لحالتك، واستفد من رقية فردية مشفرة بخصوصية تامة وفق منهج أهل
            السنة والجماعة، بدون بدع أو طلاسم.
          </p>
        </div>
      </section>

      {/* SESSIONS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SESSIONS.map((sess) => {
            const Icon = sess.icon;
            return (
              <div
                key={sess.id}
                className="bg-white rounded-3xl border border-sky-100 p-8 shadow-sm hover:shadow-xl hover:border-sky-300 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center group-hover:bg-sky-600 group-hover:text-white transition-colors duration-300 shadow-xs">
                      <Icon className="w-7 h-7" />
                    </div>
                    <span className="text-xs font-bold px-3 py-1 bg-sky-100/80 text-sky-800 rounded-full border border-sky-200">
                      {sess.badge}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-sky-950 mb-3">{sess.name}</h2>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">{sess.desc}</p>

                  <div className="space-y-3 pt-4 border-t border-slate-100 mb-8">
                    {sess.features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 text-xs text-slate-700">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="bg-slate-50 rounded-2xl p-4 mb-5 flex items-center justify-between text-xs text-slate-600">
                    <span className="font-semibold text-slate-500">مدة الجلسة:</span>
                    <span className="font-bold text-sky-900">{sess.duration}</span>
                  </div>
                  <button
                    onClick={() => openBookingModal(sess.name)}
                    className="w-full py-3.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer group-hover:shadow-lg group-hover:shadow-sky-600/20"
                  >
                    <CalendarCheck className="w-4 h-4" />
                    <span>حجز هذا الموعد</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* TRUST BANNER */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-r from-sky-50 via-sky-100/50 to-blue-50 border border-sky-200 rounded-3xl p-8 sm:p-10 text-center space-y-4">
          <ShieldCheck className="w-12 h-12 text-sky-600 mx-auto" />
          <h3 className="text-xl sm:text-2xl font-black text-sky-950">
            ضوابطنا الشرعية في جميع الجلسات
          </h3>
          <p className="text-slate-600 text-sm max-w-2xl mx-auto leading-relaxed">
            جميع جلساتنا تلتزم التزاماً كاملاً بكتاب الله وصحيح السنة النبوية، بدون أي تمائم أو
            أدعية مجهولة أو طلاسم، مع اشتراط تواجد محرم للنساء في المكالمات المرئية صيانة للحرمات.
          </p>
        </div>
      </section>
    </div>
  );
}
