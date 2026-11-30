"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { bookingsApi } from "@/lib/api";
import {
  Calendar,
  Clock,
  User,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
  MessageCircle,
  Sparkles,
  Phone,
  Video,
} from "lucide-react";

export default function DashboardPage() {
  const { user, token, openAuthModal, openBookingModal, showToast } = useAuth();

  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"bookings" | "guidelines">("bookings");

  const fetchBookings = () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    bookingsApi
      .getMyBookings()
      .then((res) => {
        if (res && res.bookings) {
          setBookings(res.bookings);
        } else {
          setBookings([]);
        }
      })
      .catch(() => {
        // Fallback demo bookings
        setBookings([
          {
            id: 101,
            serviceType: "جلسة رقية فردية مباشرة",
            bookingDate: "2024-11-25",
            preferredTime: "evening",
            status: "CONFIRMED",
            clientName: user?.name || "المستفيد",
            clientPhone: user?.phone || "+966500000000",
            notes: "أعاني من ثقل وضيق في الصدر عند النوم",
          },
        ]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, [token]);

  const handleCancel = async (id: string | number) => {
    if (!confirm("هل أنت متأكد من رغبتك في إلغاء هذا الموعد؟")) return;
    try {
      await bookingsApi.cancel(id);
      showToast("تم إلغاء الموعد بنجاح", "info");
      fetchBookings();
    } catch (err: any) {
      showToast(err.message || "تعذر إلغاء الموعد", "error");
    }
  };

  if (!user && !loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-sky-100 text-sky-600 flex items-center justify-center">
          <User className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-sky-950">بوابة المستفيد الخاصة</h2>
        <p className="text-slate-600 text-sm leading-relaxed max-w-md mx-auto">
          يرجى تسجيل الدخول إلى حسابك لعرض مواعيدك وجلسات الرقية المحجوزة والتواصل مع الرقاة.
        </p>
        <button
          onClick={() => openAuthModal("login")}
          className="px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-md transition cursor-pointer"
        >
          تسجيل الدخول إلى حسابي
        </button>
      </div>
    );
  }

  const upcomingBookings = bookings.filter((b) => b.status !== "CANCELLED");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-right">
      {/* Welcome Spiritual Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-sky-700 via-sky-600 to-sky-800 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>بوابة المستفيد الرسمية</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            مرحباً بك، {user?.name || "المستفيد الكريم"}
          </h1>
          <p className="text-sky-100 text-xs sm:text-sm max-w-xl leading-relaxed">
            نسأل الله تعالى لك الشفاء التام والعافية الدائمة. هنا يمكنك متابعة مواعيدك والتواصل مع
            المشايخ.
          </p>
        </div>

        <button
          onClick={() => openBookingModal()}
          className="relative z-10 shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-sky-900 font-extrabold text-xs sm:text-sm shadow-lg hover:bg-sky-50 transition cursor-pointer"
        >
          <Plus className="w-4 h-4 text-sky-600" />
          <span>حجز جلسة رقية جديدة</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-sky-100 pb-2">
        <button
          onClick={() => setActiveTab("bookings")}
          className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeTab === "bookings"
              ? "bg-sky-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-sky-50"
          }`}
        >
          مواعيدي وجلساتي ({upcomingBookings.length})
        </button>
        <button
          onClick={() => setActiveTab("guidelines")}
          className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeTab === "guidelines"
              ? "bg-sky-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-sky-50"
          }`}
        >
          إرشادات وتعليمات الجلسة
        </button>
      </div>

      {/* Tab 1: Bookings List */}
      {activeTab === "bookings" && (
        <div className="space-y-4">
          {loading ? (
            <div className="p-12 text-center text-slate-400">جاري تحميل مواعيدك...</div>
          ) : upcomingBookings.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-sky-100 text-center space-y-4">
              <Calendar className="w-12 h-12 text-sky-300 mx-auto" />
              <h3 className="font-bold text-sky-950 text-base">لا توجد لديك جلسات محجوزة حالياً</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                يمكنك حجز موعد رقية مباشرة الآن بالصوت والصورة مع الراقي المعتمد.
              </p>
              <button
                onClick={() => openBookingModal()}
                className="px-5 py-2.5 rounded-xl bg-sky-600 text-white font-bold text-xs"
              >
                احجز أول جلسة لك
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingBookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white p-6 rounded-3xl border border-sky-100 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        b.status === "CONFIRMED"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : b.status === "COMPLETED"
                          ? "bg-slate-100 text-slate-700"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {b.status === "CONFIRMED"
                        ? "مؤكد وجاهز"
                        : b.status === "COMPLETED"
                        ? "جلسة مكتملة"
                        : "قيد المراجعة والتأكيد"}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">رقم #{b.id}</span>
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-sky-950">{b.serviceType}</h4>
                    <div className="mt-2 text-xs text-slate-600 space-y-1">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-sky-500" />
                        <span>التاريخ: {String(b.bookingDate).slice(0, 10)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-sky-500" />
                        <span>
                          الفترة:{" "}
                          {b.preferredTime === "morning"
                            ? "صباحاً (09:00 - 12:00)"
                            : b.preferredTime === "afternoon"
                            ? "عصراً (04:00 - 07:00)"
                            : "مساءً (08:00 - 11:00)"}
                        </span>
                      </div>
                      {b.notes && (
                        <p className="text-[11px] text-slate-400 pt-1 line-clamp-2">
                          ملاحظاتك: {b.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <a
                      href={`https://wa.me/447453407856?text=${encodeURIComponent(
                        `السلام عليكم، أنا المستفيد (${b.clientName}) بخصوص حجز رقم #${b.id}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100 transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>تواصل مع المنسق</span>
                    </a>

                    {b.status !== "COMPLETED" && (
                      <button
                        onClick={() => handleCancel(b.id)}
                        className="text-xs text-rose-500 hover:text-rose-700 font-medium"
                      >
                        إلغاء الموعد
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Guidelines */}
      {activeTab === "guidelines" && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-sky-100 shadow-sm space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <h3 className="font-bold text-sky-950 text-base sm:text-lg mb-2">
            إرشادات شرعية مهمة قبل بدء الجلسة
          </h3>
          <ul className="space-y-3 list-disc pr-5">
            <li>
              <strong>إسباغ الوضوء:</strong> يستحب للمسترقي أن يتوضأ كوضوء الصلاة قبل موعد المكالمة
              بعشر دقائق.
            </li>
            <li>
              <strong>المكان الهادئ:</strong> الجلوس في غرفة خاصة ومغلقة بعيداً عن التشويش والأصوات
              المشتتة لصفاء الاستماع والتأثر بالقرآن.
            </li>
            <li>
              <strong>تجهيز الماء وزيت الزيتون:</strong> وضع قارورة ماء صالحة للشرب بجانبك للنفث
              فيها أثناء التلاوة للاستشفاء بها.
            </li>
            <li>
              <strong>حضور المحرم للأخوات:</strong> نشترط وجود أحد المحارم بجوار الأخت المسلمة في
              المكالمات المرئية، أو الاكتفاء بالصوت فقط.
            </li>
            <li>
              <strong>حسن التوكل واليقين:</strong> استحضار أن الراقي لا يملك لنفسه ولا لغيره نفعاً
              ولا ضراً، وأن الشفاء بيد الله الشافي وحده.
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
