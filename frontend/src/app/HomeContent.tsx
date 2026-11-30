"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { AudioPlayer } from "@/components/AudioPlayer";
import { articlesApi, forumApi } from "@/lib/api";
import {
  Calendar,
  CheckCircle2,
  Video,
  ArrowLeft,
  ChevronLeft,
  ChevronDown,
  Check,
  UserCheck,
  Heart,
  ClipboardList,
  Headphones,
  BookOpen,
  Edit3,
  Info,
  MessageCircle,
  Clock,
} from "lucide-react";

const STEP_DETAILS: Record<
  number,
  { title: string; desc: string; tips: string[]; badge: string }
> = {
  1: {
    title: "اختيار الراقي وتحديد الموعد",
    desc: "تصفح قائمة الرقاة المجازين في القراءات والحديث الشريف، واختر التوقيت الذي يلائم ظروفك والتزاماتك العائلية.",
    tips: [
      "إمكانية اختيار راقٍ مخصص للرجال أو راقٍ مخصص للأخوات والأطفال",
      "مرونة في جدولة وتأكيد المواعيد عبر الواتساب فوراً",
    ],
    badge: "خطوة 1: الحجز المسبق",
  },
  2: {
    title: "التهيئة واستحضار النية",
    desc: "الرقية عبادة وتضرع؛ يستحب للمسترقي إسباغ الوضوء، والجلوس في مكان هادئ مستور، واستحضار أن الشفاء والبرء بيد الله وحده.",
    tips: [
      "إخلاص التوكل على الله ونبذ التعلق بالأشخاص",
      "تجهيز كوب ماء للشرب والنفث أثناء القراءة",
    ],
    badge: "خطوة 2: الإعداد واليقين",
  },
  3: {
    title: "الجلسة التفاعلية المباشرة",
    desc: "تبدأ الجلسة عبر مكالمة آمنة مشفرة؛ يتلو الراقي آيات الرقية من سورة الفاتحة والبقرة والمعوذات والأدعية النبوية مع تتبع ردات الفعل.",
    tips: [
      "مكالمة فردية خاصة ومشفرة بالكامل بدون أي تسجيل",
      "تشخيص وملاحظة أي عوارض ضيق أو اختناق أو تثاؤب وإرشاد مباشر",
    ],
    badge: "خطوة 3: التلاوة والتشخيص",
  },
  4: {
    title: "البرنامج التحصيني والمتابعة",
    desc: "في نهاية الجلسة يزودك الراقي بجدول أذكار الصباح والمساء، وطريقة الاستشفاء بالماء المقروء وزيت الزيتون النبوي لدوام العافية.",
    tips: [
      "برنامج متابعة دوري للتأكد من زوال الأعراض تماماً",
      "استشارات مجانية ممتدة عبر المنصة لضمان السكينة",
    ],
    badge: "خطوة 4: التحصين والدوام",
  },
};

const CATEGORIES_META: Record<string, { label: string; color: string; icon: string }> = {
  sunnah: { label: "السنة النبوية", color: "bg-emerald-100 text-emerald-800", icon: "📖" },
  hasad: { label: "العين والحسد", color: "bg-amber-100 text-amber-800", icon: "🧿" },
  adhkar: { label: "الأذكار والتحصين", color: "bg-sky-100 text-sky-800", icon: "🌙" },
  "السنة النبوية": { label: "السنة النبوية", color: "bg-emerald-100 text-emerald-800", icon: "📖" },
  "العين والحسد": { label: "العين والحسد", color: "bg-amber-100 text-amber-800", icon: "🧿" },
  "الأذكار والتحصين": { label: "الأذكار والتحصين", color: "bg-sky-100 text-sky-800", icon: "🌙" },
};

function formatArabicDate(d?: string) {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("ar-EG-u-nu-latn", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return new Date(d).toLocaleDateString("ar", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
}

const HOMEPAGE_ARTICLES = [
  {
    id: "art_1790939609088_6qafs",
    slug: "daily-fortress-adhkar-protection-guide",
    title: "أذكار التحصين اليومي: 5 أوراد نبوية تحفظك طوال اليوم والليلة",
    excerpt: "دليل عملي نبوي يجمع أعظم 5 أوراد في أذكار التحصين اليومي لدفع العين والحسد والشياطين وفجأة البلاء، مع بيان فضلها وأوقاتها المأثورة.",
    categoryKey: "adhkar",
    categoryName: "الأذكار والتحصين",
    author: "د. يوسف النابلسي (إشراف هيئة التحرير)",
    readTime: "4 دقائق",
    publishedAt: "2026-10-02T11:13:29.088Z",
  },
  {
    id: "art_1790939555951_vbeh3",
    slug: "signs-of-evil-eye-and-self-ruqyah-guide",
    title: "أعراض الإصابة بالعين وكيف ترقي نفسك في بيتك بالسنة النبوية",
    excerpt: "دليل شامل يشرح أهم أعراض الإصابة بالعين والحسد الجسدية والنفسية، مع بيان خطوات الرقية الشرعية الذاتية في بيتك بالقرآن والأدعية النبوية وعلامات الشفاء.",
    categoryKey: "hasad",
    categoryName: "العين والحسد",
    author: "الشيخ عمر القاسم (إشراف هيئة التحرير)",
    readTime: "6 دقائق",
    publishedAt: "2026-10-02T11:12:35.951Z",
  },
  {
    id: "art_1790939506478_uyakn",
    slug: "difference-between-sharia-ruqyah-and-sorcery",
    title: "الفرق بين الرقية والكهانة: دليلك لكشف الدجالين وضوابط التداوى",
    excerpt: "تعرف على الفرق الجوهري بين الرقية الشرعية الصحيحة والكهانة المحرمة، وأهم 7 علامات تكشف بها الدجالين والسحرة وفق ضوابط الكتاب والسنة النبوية.",
    categoryKey: "sunnah",
    categoryName: "السنة النبوية",
    author: "د. عبد الرحمن السعدي (إشراف هيئة التحرير)",
    readTime: "5 دقائق",
    publishedAt: "2026-10-02T11:11:46.478Z",
  },
];

export default function HomeContent() {
  const { openBookingModal } = useAuth();

  const [activeStep, setActiveStep] = useState(1);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const [articles, setArticles] = useState<any[]>(HOMEPAGE_ARTICLES);
  const [forumPosts, setForumPosts] = useState<any[]>([]);

  useEffect(() => {
    articlesApi
      .getAll({ limit: 3 })
      .then((res) => {
        const list = res.articles || res.data;
        if (Array.isArray(list) && list.length > 0) {
          setArticles(list.slice(0, 3));
        }
      })
      .catch(() => {});

    forumApi
      .getPosts({ limit: 3 })
      .then((res) => {
        if (res && res.posts && res.posts.length > 0) {
          setForumPosts(res.posts);
        } else {
          setForumPosts([
            {
              id: 1,
              title: "تجربة وبشرى شفاء من ضيق مستمر بعد المداومة على الرقية",
              authorName: "أم أحمد - الرياض",
              category: "تجربة وبشرى",
              repliesCount: 4,
              content:
                "الحمد لله الذي بنعمته تتم الصالحات، بعد جلستين مع الشيخ وملازمة سورة البقرة وأذكار الصباح والمساء، زال الضيق والصداع نهائياً بفضل الله.",
            },
            {
              id: 2,
              title: "استفسار: هل يجوز للمرأة الاستماع للرقية بدون تشغيل الفيديو؟",
              authorName: "أخت مسلمة",
              category: "استفسار شرعي",
              repliesCount: 2,
              content:
                "السلام عليكم، هل يمكن أن تتم الجلسة بالاتصال الصوتي فقط صيانة للستر والخصوصية؟ وجزاكم الله خيراً.",
            },
            {
              id: 3,
              title: "ما هو أفضل وقت لقراءة أذكار التحصين للأطفال قبل النوم؟",
              authorName: "أبو يوسف",
              category: "نصيحة وأذكار",
              repliesCount: 3,
              content:
                "أود معرفة التوجيه النبوي في تعويذ الأطفال من الفزع الليلي والكوابيس وكيفية النفث بالمعوذات.",
            },
          ]);
        }
      })
      .catch(() => {});
  }, []);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx));
  };

  const currentStepInfo = STEP_DETAILS[activeStep];

  return (
    <div className="flex-grow">
      {/* ── HERO SECTION ──────────────────────────────────────────────── */}
      <section id="hero" className="relative overflow-hidden py-10 sm:py-14 lg:py-24 pattern-bg">
        <div className="absolute -top-24 right-1/4 w-96 h-96 bg-sky-200/40 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute top-1/2 left-10 w-80 h-80 bg-sky-300/20 rounded-full blur-2xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 text-right">
              <div className="inline-flex max-w-full flex-wrap items-center justify-center sm:justify-start gap-2 px-3.5 py-1.5 rounded-2xl sm:rounded-full bg-sky-100/80 text-sky-700 text-xs sm:text-sm font-bold mb-6 border border-sky-200/60 shadow-xs">
                <CheckCircle2 className="w-4 h-4 text-sky-600" />
                <span>منهج نبوي قويم • جلسات خاصة مشفّرة • راحة وطمأنينة</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-sky-950 leading-tight mb-6">
                سكينة وشفاء أينما كنت <br className="hidden sm:inline" />
                <span className="text-transparent bg-clip-text bg-gradient-to-l from-sky-600 via-sky-500 to-sky-700">
                  الرقية الشرعية المباشرة
                </span>{" "}
                عبر الإنترنت
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8 max-w-2xl">
                اختبر جلسات رقية شرعية فردية ومباشرة عبر مكالمات مرئية وصوتية آمنة مع خيرة الرقاة
                المعتمدين والمشايخ الموثوقين، وفق هدي المصطفى ﷺ، بدون خرافات أو ادعاءات باطلة.
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 items-stretch sm:items-center">
                <button
                  onClick={() => openBookingModal()}
                  className="max-w-full justify-center px-5 sm:px-7 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold shadow-lg shadow-sky-600/25 transition-all duration-200 transform hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer"
                >
                  <span>احجز جلستك الآن</span>
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <a
                  href="#how-it-works"
                  className="max-w-full justify-center px-4 sm:px-6 py-3.5 rounded-xl bg-white hover:bg-sky-50 border border-sky-200 text-sky-800 font-semibold shadow-xs transition-all duration-200 flex items-center gap-2 text-sm sm:text-base"
                >
                  <Video className="w-4 h-4 text-sky-500" />
                  <span>كيف تجري الجلسة عن بعد؟</span>
                </a>
              </div>

              <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-sky-100 grid grid-cols-3 gap-2 sm:gap-4 text-slate-700 text-center sm:text-right">
                <div className="min-w-0">
                  <div className="text-xl sm:text-2xl font-black text-sky-700">+12,500</div>
                  <div className="text-xs text-slate-500">جلسة تمت بأمان</div>
                </div>
                <div className="min-w-0">
                  <div className="text-xl sm:text-2xl font-black text-sky-700">100%</div>
                  <div className="text-xs text-slate-500">كتاب الله وسنة نبيه</div>
                </div>
                <div className="min-w-0">
                  <div className="text-xl sm:text-2xl font-black text-sky-700">4.9/5</div>
                  <div className="text-xs text-slate-500">تقييم الراحة والرضا</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5" id="audio-player">
              <AudioPlayer />
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-16 bg-white border-y border-sky-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-sky-600 font-bold text-sm tracking-wide uppercase bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
              الضوابط الشرعية والتقنية
            </span>
            <h2 className="text-3xl font-extrabold text-sky-950 mt-3 mb-4">
              كيف تجري جلسة الرقية الشرعية أونلاين؟
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              خطوات سهلة، آمنة وموثوقة لتحصيل الرقية النافعة من منزلك، مع راقٍ معتمد يتلو عليك كتاب
              الله ويشخص الحالة بحكمة ورفق.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            {[1, 2, 3, 4].map((s) => {
              const info = STEP_DETAILS[s];
              const isSelected = s === activeStep;
              return (
                <button
                  key={s}
                  onClick={() => setActiveStep(s)}
                  className={`p-4 rounded-2xl border-2 text-right transition-all cursor-pointer ${
                    isSelected
                      ? "border-sky-600 bg-sky-50 text-sky-900 shadow-xs"
                      : "border-transparent bg-slate-50 hover:bg-sky-50/50 text-slate-800"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl font-bold flex items-center justify-center mb-2 ${
                      isSelected ? "bg-sky-600 text-white" : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {s}
                  </div>
                  <div className="font-bold text-sm">{info.title}</div>
                  <div className="text-xs text-slate-500 mt-1">{info.badge}</div>
                </button>
              );
            })}
          </div>

          <div className="bg-gradient-to-r from-sky-50/80 to-white rounded-3xl p-6 sm:p-8 border border-sky-100 shadow-xs flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 space-y-3 text-right">
              <span className="text-xs font-bold text-sky-600 bg-sky-100 px-3 py-1 rounded-full">
                {currentStepInfo.badge}
              </span>
              <h3 className="text-xl font-extrabold text-sky-950">{currentStepInfo.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{currentStepInfo.desc}</p>
              <ul className="space-y-1.5 pt-2 text-xs text-slate-600">
                {currentStepInfo.tips.map((tip, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="shrink-0 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => openBookingModal()}
                className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-md transition cursor-pointer"
              >
                احجز موعد الآن
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVICES / SESSIONS SECTION ────────────────────────────────── */}
      <section id="services" className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-sky-600 font-bold text-sm tracking-wide uppercase bg-sky-100 px-3 py-1 rounded-full">
                الخيارات المتاحة
              </span>
              <h2 className="text-3xl font-extrabold text-sky-950 mt-3">
                أنواع الجلسات والخدمات المتاحة
              </h2>
              <p className="text-slate-600 mt-2 text-sm sm:text-base">
                اختر صيغة الرقية المناسبة لحالتك أو لأفراد أسرتك بكل يسر
              </p>
            </div>
            <Link
              href="/sessions"
              className="mt-4 md:mt-0 text-sky-600 font-bold hover:text-sky-700 flex items-center gap-1.5 self-start md:self-auto text-sm"
            >
              <span>عرض جميع الرقاة المتاحين الآن</span>
              <ChevronLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1 */}
            <div className="bg-white rounded-2xl p-6 border border-sky-100 shadow-xs hover:shadow-md hover:border-sky-300 transition-all group flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center mb-4 group-hover:bg-sky-600 group-hover:text-white transition-colors">
                  <UserCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-sky-950 mb-2">جلسة رقية فردية مباشرة</h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4">
                  جلسة خاصة 45 دقيقة مع الراقي بالصوت أو الفيديو. استماع، قراءة مكثفة، وتوجيه فوري
                  بحسب الأعراض.
                </p>
                <ul className="text-xs text-slate-500 space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-sky-500" />
                    <span>خصوصية كاملة للأفراد</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-sky-500" />
                    <span>تشخيص دقيق مستند للسنة</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => openBookingModal("جلسة رقية فردية مباشرة")}
                className="w-full py-2.5 rounded-xl border border-sky-600 text-sky-600 hover:bg-sky-600 hover:text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                حجز موعد
              </button>
            </div>

            {/* Card 2 */}
            <div className="bg-white rounded-2xl p-6 border-2 border-sky-500 shadow-lg shadow-sky-500/10 relative flex flex-col justify-between">
              <span className="absolute -top-3 left-6 bg-sky-600 text-white text-[11px] font-bold px-3 py-0.5 rounded-full">
                الأكثر طلباً
              </span>
              <div>
                <div className="w-12 h-12 rounded-xl bg-sky-600 text-white flex items-center justify-center mb-4">
                  <Heart className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-sky-950 mb-2">رقية الأطفال والتحصين المنزلي</h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4">
                  جلسة هادئة مخصصة للأطفال، علاج الفزع الليلي والاضطراب، وتعليم الأمهات أسلوب
                  التحصين اليومي الصحيح.
                </p>
                <ul className="text-xs text-slate-500 space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-sky-500" />
                    <span>أسلوب رفيق يناسب سن الطفل</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-sky-500" />
                    <span>دليل أذكار مكتوب للوالدين</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => openBookingModal("رقية الأطفال والتحصين المنزلي")}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm transition-colors shadow-xs cursor-pointer"
              >
                حجز موعد للطفل
              </button>
            </div>

            {/* Card 3 */}
            <div className="bg-white rounded-2xl p-6 border border-sky-100 shadow-xs hover:shadow-md hover:border-sky-300 transition-all group flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center mb-4 group-hover:bg-sky-600 group-hover:text-white transition-colors">
                  <ClipboardList className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-sky-950 mb-2">استشارة تشخيصية وتوجيه</h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4">
                  مقابلة استشارية للتفريق بين الأمراض النفسية/العضوية والروحية (العين، الحسد،
                  السحر)، وتحديد الخطة المناسبة.
                </p>
                <ul className="text-xs text-slate-500 space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-sky-500" />
                    <span>حوار شرعي ونفسي وازن</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-sky-500" />
                    <span>تجنب الأوهام والوساوس</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => openBookingModal("استشارة تشخيصية وتوجيه")}
                className="w-full py-2.5 rounded-xl border border-sky-600 text-sky-600 hover:bg-sky-600 hover:text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                طلب استشارة
              </button>
            </div>

            {/* Card 4 */}
            <div className="bg-white rounded-2xl p-6 border border-sky-100 shadow-xs hover:shadow-md hover:border-sky-300 transition-all group flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center mb-4 group-hover:bg-sky-600 group-hover:text-white transition-colors">
                  <Headphones className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-sky-950 mb-2">رقية مسجلة مخصصة</h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4">
                  تسجيل صوتي عالي النقاء بصوت قارئ مجاز، يركز على الآيات المناسبة لحالتك للاستماع
                  المتكرر يومياً.
                </p>
                <ul className="text-xs text-slate-500 space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-sky-500" />
                    <span>تحميل مباشر بصيغة MP3</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-sky-500" />
                    <span>جدول استماع مخصص أسبوعياً</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => openBookingModal("رقية مسجلة مخصصة")}
                className="w-full py-2.5 rounded-xl border border-sky-600 text-sky-600 hover:bg-sky-600 hover:text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                طلب تسجيل
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── BLOG SECTION ──────────────────────────────────────────────── */}
      <section id="blog" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
            <div>
              <span className="text-sky-600 font-bold text-sm tracking-wide uppercase bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
                المعرفة الشرعية
              </span>
              <h2 className="text-3xl font-extrabold text-sky-950 mt-3">مدونة الشفاء والنور</h2>
              <p className="text-slate-600 mt-2 text-sm sm:text-base">
                مقالات موثقة بأدلة الوحيين لتصحيح المفاهيم وبث الطمأنينة
              </p>
            </div>
            <Link
              href="/blog"
              className="hidden md:inline-flex items-center gap-2 mt-4 md:mt-0 text-sky-600 font-bold hover:text-sky-700 transition-colors text-sm"
            >
              <span>عرض جميع المقالات</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {articles.map((art) => {
              const catKey = art.categoryKey || art.category_id || "";
              const cat =
                CATEGORIES_META[catKey] ||
                CATEGORIES_META[art.categoryName || art.category_name || ""] || {
                  label: art.categoryName || art.category_name || "السنة النبوية",
                  color: "bg-emerald-100 text-emerald-800",
                  icon: "📖",
                };

              const readTime = art.readTime || art.read_time || "5 دقائق";
              const author = art.author || "المحرر";
              const authorInitial = author.charAt(0);
              const dateStr = formatArabicDate(art.publishedAt || art.published_at || art.createdAt);
              const linkHref = `/blog/${encodeURIComponent(art.slug || String(art.id))}`;

              return (
                <Link
                  key={art.id || art.slug}
                  href={linkHref}
                  className="article-card block bg-white rounded-3xl border border-slate-100 hover:border-sky-300 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 group no-underline text-inherit cursor-pointer"
                >
                  <div className="h-1.5 bg-gradient-to-l from-sky-400 to-sky-600"></div>

                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${cat.color}`}
                      >
                        <span>{cat.icon}</span>
                        <span>{cat.label}</span>
                      </span>
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{readTime}</span>
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-sky-950 leading-snug mb-3 line-clamp-2 group-hover:text-sky-600 transition-colors">
                      {art.title || "بدون عنوان"}
                    </h3>

                    <p className="text-slate-500 text-sm leading-relaxed line-clamp-3 mb-5">
                      {art.excerpt || art.summary || ""}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-sky-100 flex items-center justify-center text-sky-700 text-[11px] font-black shrink-0">
                          {authorInitial}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-700 leading-tight">{author}</p>
                          <p className="text-[10px] text-slate-400 leading-tight">{dateStr}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 group-hover:gap-2 transition-all">
                        <span>اقرأ المقال</span>
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-lg shadow-sky-600/20 hover:-translate-y-0.5 transition-all duration-200"
            >
              <BookOpen className="w-4 h-4" />
              <span>اقرأ المزيد من المقالات</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FORUM FEED SECTION ────────────────────────────────────────── */}
      <section id="forum" className="py-16 bg-sky-50/60 border-t border-sky-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
            <div>
              <span className="text-sky-600 font-bold text-sm tracking-wide uppercase bg-sky-100 px-3 py-1 rounded-full">
                تواصل وتواص بالحق
              </span>
              <h2 className="text-3xl font-extrabold text-sky-950 mt-2">منتدى مجتمع السكينة</h2>
              <p className="text-slate-600 text-sm mt-1">
                تجارب حقيقية، استفسارات مجاب عليها من المشايخ، ومساندة أخوية
              </p>
            </div>
            <Link
              href="/forum"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold shadow-md shadow-sky-600/20 active:scale-95 transition"
            >
              <Edit3 className="w-4 h-4" />
              <span>أضف سؤالك / شارك تجربتك</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {forumPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white p-5 rounded-2xl border border-sky-100 shadow-xs hover:border-sky-300 transition"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="text-sky-700 font-bold bg-sky-50 px-2.5 py-0.5 rounded-md">
                      {post.category || "استفسار شرعي"}
                    </span>
                    <span>بواسطة {post.authorName || "مستفيد"}</span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-sky-950 mb-2">
                    {post.title || post.content?.slice(0, 60)}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                    {post.content}
                  </p>
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1 text-sky-600 font-medium">
                      <MessageCircle className="w-3.5 h-3.5" />
                      {post.repliesCount || 0} تعقيبات
                    </span>
                    <Link
                      href="/forum"
                      className="text-sky-600 hover:underline font-bold text-xs"
                    >
                      عرض النقاش ←
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-sky-100 shadow-xs">
                <h4 className="font-bold text-sky-950 text-base mb-3 flex items-center gap-2">
                  <Info className="w-4 h-4 text-sky-600" />
                  <span>ميثاق المشاركة في المنتدى</span>
                </h4>
                <ul className="text-xs text-slate-600 space-y-2.5 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-sky-500 font-bold">•</span>
                    <span>الالتزام بالأدب الإسلامي وعدم نشر أي ادعاءات غيبية أو خرافية.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-sky-500 font-bold">•</span>
                    <span>المنتدى لا يغني عن مراجعة الطبيب العضوي والنفسي عند وجود أعراض مرضية.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-sky-500 font-bold">•</span>
                    <span>يتم مراجعة الإجابات الفقهية والرقية من قبل رقاة الموقع المعتمدين.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ SECTION ───────────────────────────────────────────────── */}
      <section className="py-16 bg-white" id="faq">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <span className="text-sky-600 font-bold text-xs bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
              أسئلة شائعة
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-sky-950 mt-2">
              كل ما تحتاج لمعرفته حول الرقية أونلاين
            </h2>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "هل تجوز الرقية الشرعية عبر الصوت والصورة والإنترنت؟",
                a: "نعم، أفتى جمع من أهل العلم المعاصرين بجواز الاستماع للرقية وقراءتها المباشرة عبر وسائل الاتصال الحديثة لمن يتعذر عليه الحضور، حيث إن المقصود هو سماع كلام الله والأدعية وتدبرها وتأثير بركتها بإذن الله، مع تأكيد أن رقية الإنسان لنفسه ومباشرتها أتم وأفضل متى ما استطاع.",
              },
              {
                q: "ما هي المؤهلات التي يتميز بها الرقاة في المنصة؟",
                a: "يخضع كل راقٍ في منصتنا لفحص شرعي دقيق للتأكد من سلامة عقيدته، وحفظه لكتاب الله وتجويده، والتزامه التام بما ورد في الكتاب وصحيح السنة دون زيادة أو ابتداع، وخلو أسلوبه من أي طقوس غريبة أو طلبات مريبة.",
              },
              {
                q: "كيف يتم الحفاظ على خصوصية الأخوات والنساء أثناء الجلسة؟",
                a: "نحن نشترط وجود محرم أثناء الجلسة المرئية للأخت المسلمة، كما يمكن الاكتفاء بالاتصال الصوتي فقط بدون تشغيل الكاميرا من طرف المستفيد إن رغبت في ذلك، وتتم جميع المكالمات عبر تقنيات مشفرة بدون أي إمكانية للتسجيل.",
              },
            ].map((faq, i) => {
              const isOpen = openFaqIndex === i;
              return (
                <div key={i} className="border border-sky-100 rounded-2xl overflow-hidden transition">
                  <button
                    onClick={() => toggleFaq(i)}
                    className="w-full text-right p-4 sm:p-5 bg-sky-50/50 hover:bg-sky-50 font-bold text-sky-950 flex items-center justify-between transition cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-sky-600 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="p-5 text-sm text-slate-600 leading-relaxed bg-white border-t border-sky-50 animate-in fade-in">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
