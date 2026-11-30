"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { assessmentApi } from "@/lib/api";
import {
  Sparkles,
  X,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Calendar,
  ShieldAlert,
} from "lucide-react";

const QUESTIONS = [
  {
    id: "q1",
    text: "ما الذي دفعك إلى زيارة موقعنا اليوم؟",
    options: [
      "أبحث عن الرقية الشرعية المباشرة.",
      "أبحث عن استشارة وتوجيه شرعي.",
      "أعاني من القلق أو الضيق أو الوسواس.",
      "أعاني من مشاكل واضطرابات في النوم.",
      "أبحث عن السكينة والطمأنينة والأذكار.",
      "أريد التعرف على خدمات ورقاة الموقع.",
    ],
  },
  {
    id: "q2",
    text: "ما نوع الصعوبات التي ترغب في مناقشتها؟",
    options: [
      "القلق والتوتر المستمر.",
      "صعوبات النوم والكوابيس.",
      "الخوف والانزعاج غير المبرر.",
      "الإرهاق والتعب وثقل الجسد.",
      "صعوبات أسرية أو شخصية أخرى.",
      "لا توجد صعوبات محددة، أبحث عن التوجيه العام.",
    ],
  },
  {
    id: "q3",
    text: "منذ متى تواجه هذه الصعوبات؟",
    options: [
      "منذ أيام قليلة.",
      "منذ عدة أسابيع.",
      "منذ عدة أشهر.",
      "منذ سنوات.",
      "لا أعرف بالتحديد.",
      "لا ينطبق.",
    ],
  },
  {
    id: "q4",
    text: "ما مدى تكرار هذه الصعوبات؟",
    options: [
      "يومياً وبشكل متواصل.",
      "عدة مرات في الأسبوع.",
      "من حين لآخر.",
      "بشكل نادر.",
      "لا ينطبق.",
    ],
  },
  {
    id: "q5",
    text: "ما نوع المساعدة التي تبحث عنها؟",
    options: [
      "جلسة رقية شرعية فردية ومباشرة.",
      "استشارة أولية مع راقٍ معتمد.",
      "برنامج متابعة وتحصين منزلي.",
      "معلومات وإرشادات وأذكار.",
      "أريد معرفة المزيد قبل اتخاذ القرار.",
    ],
  },
];

const WHATSAPP_NUMBER = "447453407856";

export function AssessmentModal() {
  const { isAssessmentOpen, openAssessment, closeAssessment, openBookingModal } = useAuth();

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [completed, setCompleted] = useState(false);

  // Automatically prompt assessment after 10 seconds if not previously completed/dismissed
  useEffect(() => {
    try {
      const dismissed = localStorage.getItem("roa_assessment_dismissed");
      const done = localStorage.getItem("roa_assessment_completed");
      if (!dismissed && !done) {
        const timer = setTimeout(() => {
          openAssessment();
        }, 12000);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, [openAssessment]);

  if (!isAssessmentOpen) return null;

  const handleSelectOption = (questionId: string, option: string) => {
    const updated = { ...answers, [questionId]: option };
    setAnswers(updated);

    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      // Completed all questions
      setCompleted(true);
      try {
        localStorage.setItem("roa_assessment_completed", "true");
        assessmentApi.submit({ answers: updated }).catch(() => {});
      } catch {
        // ignore
      }
    }
  };

  const handleDismiss = () => {
    try {
      localStorage.setItem("roa_assessment_dismissed", "true");
    } catch {
      // ignore
    }
    closeAssessment();
  };

  const currentQ = QUESTIONS[step];

  // Construct WhatsApp consultation link with user answers
  const whatsappMsg = encodeURIComponent(
    `السلام عليكم ورحمة الله وبركاته،\nأجريت استبيان التقييم الشرعي الأولي على موقعكم وكانت النتائج:\n- الدافع: ${
      answers["q1"] || "عام"
    }\n- نوع الصعوبات: ${answers["q2"] || "غير محدد"}\n- المدة: ${
      answers["q3"] || "غير محدد"
    }\n- التكرار: ${answers["q4"] || "غير محدد"}\n- المساعدة المطلوبة: ${
      answers["q5"] || "استشارة"
    }\n\nأرجو إفادتي وتوجيهي للأنسب.`
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMsg}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-sky-100 max-h-[92vh] overflow-y-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-sky-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-sky-100 text-sky-600 rounded-xl">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-sky-600 block">
                استبيان وتشخيص إيماني أولي
              </span>
              <h3 className="text-base font-bold text-sky-950">
                تقييم الحالة وتحديد الجلسة الأنسب
              </h3>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {!completed ? (
          <div className="mt-5 space-y-5">
            {/* Progress indicators */}
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
              <span>
                السؤال {step + 1} من {QUESTIONS.length}
              </span>
              <span>{Math.round(((step + 1) / QUESTIONS.length) * 100)}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-l from-sky-500 to-sky-600 transition-all duration-300"
                style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>

            {/* Question Text */}
            <h4 className="text-base font-extrabold text-sky-950 text-right">
              {currentQ.text}
            </h4>

            {/* Options list */}
            <div className="space-y-2.5">
              {currentQ.options.map((opt, i) => {
                const isSelected = answers[currentQ.id] === opt;
                return (
                  <button
                    key={i}
                    onClick={() => handleSelectOption(currentQ.id, opt)}
                    className={`w-full text-right p-3.5 rounded-2xl border text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center justify-between ${
                      isSelected
                        ? "bg-sky-50 border-sky-400 text-sky-950 shadow-2xs font-bold"
                        : "bg-white hover:bg-sky-50/50 border-slate-200 text-slate-700"
                    }`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mr-2 ${
                        isSelected
                          ? "border-sky-600 bg-sky-600 text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Navigation back */}
            {step > 0 && (
              <div className="pt-2 flex justify-start">
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-sky-600 transition"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>السؤال السابق</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Recommendation / Results Screen */
          <div className="mt-5 space-y-5 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                تم التقييم بنجاح
              </span>
              <h4 className="text-lg font-black text-sky-950 mt-2">
                التوصية الشرعية الأنسب لحالتك
              </h4>
            </div>

            <div className="p-4 rounded-2xl bg-sky-50/80 border border-sky-200/80 text-right text-xs leading-relaxed text-slate-700 space-y-2">
              <p className="font-bold text-sky-900">
                بناءً على إجاباتك الكريمة، يُوصى بحجز:
              </p>
              <p className="text-sky-800 font-extrabold text-sm">
                • جلسة رقية فردية ومباشرة مع راقٍ معتمد (صوت أو فيديو)
              </p>
              <p className="text-slate-600">
                مع تزويدك بخطة أذكار وتحصين منزلي يومية بإشراف مباشر وفق الكتاب والسنة النبوية.
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition"
              >
                <MessageCircle className="w-5 h-5" />
                <span>إرسال التقييم للراقي والتواصل عبر الواتساب</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  closeAssessment();
                  openBookingModal("جلسة رقية فردية مباشرة");
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-sm transition"
              >
                <Calendar className="w-4 h-4" />
                <span>حجز موعد الجلسة مباشرة عبر الموقع</span>
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                className="text-xs text-slate-400 hover:text-slate-600 pt-1"
              >
                إغلاق
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
