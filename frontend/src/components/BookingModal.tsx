"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { bookingsApi } from "@/lib/api";
import { CalendarCheck, X, MessageCircle, CheckCircle, Loader2 } from "lucide-react";

export function BookingModal() {
  const { isBookingModalOpen, bookingServiceType, closeBookingModal, user, showToast } = useAuth();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("جلسة رقية فردية مباشرة");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("morning");
  const [notes, setNotes] = useState("");

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minBookingDate = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;

  // Initialize defaults from user and preselected service
  useEffect(() => {
    if (user) {
      if (user.name) setName(user.name);
      if (user.phone) setPhone(user.phone);
    }
    if (bookingServiceType) {
      setService(bookingServiceType);
    }
    // Use the user's local calendar date for tomorrow.
    setDate(minBookingDate);
  }, [user, bookingServiceType, isBookingModalOpen, minBookingDate]);

  if (!isBookingModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      await bookingsApi.create({
        clientName: name,
        clientPhone: phone,
        serviceType: service,
        bookingDate: date,
        preferredTime: time,
        notes,
      });

      setSuccess(true);
      showToast("تم إرسال طلب الحجز بنجاح! سيتواصل معك المنسق قريباً.", "success");
    } catch (err: any) {
      setErrorMsg(err.message || "تعذر إتمام الحجز. يرجى التأكد من البيانات والمحاولة مجدداً.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setErrorMsg("");
    closeBookingModal();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-sky-100 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-sky-100">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-100 text-sky-600 rounded-xl">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-sky-950">حجز جلسة رقية شرعية مباشرة</h3>
          </div>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {!success && (
          <div className="mt-4 rounded-2xl bg-sky-50 border border-sky-100 p-4">
            <p className="text-sm font-bold text-sky-950">اطلب جلستك في 3 خطوات بسيطة</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-sky-800">
              <span>١. بيانات التواصل</span><span>٢. نوع الجلسة</span><span>٣. موعد مناسب</span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-600">هذا طلب مبدئي؛ سيتواصل معك المنسق عبر واتساب لتأكيد الموعد وتفاصيل الجلسة.</p>
          </div>
        )}

        {success ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-extrabold text-sky-950">
              تم استلام طلب الحجز بنجاح مبارك!
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
              سيتواصل معك المشرف الشرعي عبر رقم الواتساب{" "}
              <strong dir="ltr" className="text-sky-700">
                {phone}
              </strong>{" "}
              لتأكيد الموعد وإرسال رابط المكالمة المشفرة والتعليمات الشرعية قبل الجلسة.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={`https://wa.me/447453407856?text=${encodeURIComponent(
                  `السلام عليكم، قمت بحجز جلسة باسم (${name}) لنوع (${service}) وأرغب في تأكيد الموعد.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>تأكيد الموعد سريعاً عبر الواتساب</span>
              </a>
              <button
                onClick={handleClose}
                className="px-5 py-3 rounded-xl bg-sky-50 text-sky-700 font-bold text-xs hover:bg-sky-100 transition"
              >
                إغلاق النافذة
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-right">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                الاسم الكريم <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: عبد الله محمد"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span>
                  رقم الواتساب للتواصل وتأكيد الجلسة <span className="text-rose-500">*</span>
                </span>
                <span className="text-[11px] font-normal text-emerald-600 flex items-center gap-1">
                  <MessageCircle className="w-3.5 h-3.5 inline" />
                  مطلوب
                </span>
              </label>
              <input
                type="tel"
                required
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+966500000000 أو 0500000000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-left focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                يُشترط رقم الواتساب لإرسال تأكيد الموعد ورابط الجلسة المباشرة
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نوع الجلسة المرغوبة
              </label>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-sky-500"
              >
                <option value="جلسة رقية فردية مباشرة">
                  جلسة رقية فردية مباشرة (صوت / فيديو - 45 دقيقة)
                </option>
                <option value="رقية الأطفال والتحصين المنزلي">
                  رقية الأطفال والتحصين المنزلي
                </option>
                <option value="استشارة تشخيصية وتوجيه">استشارة تشخيصية وتوجيه</option>
                <option value="رقية مطولة لعلاج السحر والحسد">
                  رقية مطولة لعلاج السحر والحسد والمس
                </option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  اليوم المفضل
                </label>
                <input
                  type="date"
                  required
                  min={minBookingDate}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  الوقت المفضل
                </label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-sky-500"
                >
                  <option value="morning">صباحاً (09:00 - 12:00)</option>
                  <option value="afternoon">عصراً (04:00 - 07:00)</option>
                  <option value="evening">مساءً (08:00 - 11:00)</option>
                </select>
              </div>
            </div>
            <p className="-mt-2 text-[11px] text-slate-500">اختر اليوم والفترة الأنسب لك. الوقت المحدد تفضيل مبدئي وسيتم تأكيده معك.</p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                وصف موجز للحالة أو الأعراض (اختياري)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ضيق، صداع، كوابيس مستمرة، رغبة في التحصين العام..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-sky-500"
              />
              <p className="text-[11px] text-slate-500">اكتب ما تراه مناسباً فقط؛ لا تشارك معلومات لا ترغب في إرسالها.</p>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>تأكيد طلب الموعد المبدئي</span>
              </button>
              <p className="text-[11px] text-slate-400 text-center mt-2">
                بعد إرسال الطلب، سنتواصل معك لتأكيد الموعد وإرسال تعليمات الجلسة.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
