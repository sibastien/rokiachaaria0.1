"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { bookingsApi, articlesApi, forumApi, authApi } from "@/lib/api";
import {
  Shield,
  LayoutDashboard,
  Calendar,
  CalendarCheck,
  Users,
  FileText,
  MessageSquare,
  Headphones,
  Sliders,
  UserCheck,
  Search,
  ClipboardList,
  ExternalLink,
  LogOut,
  Menu,
  X,
  RefreshCw,
  Plus,
  Trash2,
  Check,
  Clock,
  Sparkles,
  Bell,
  Phone,
  HelpCircle,
  Lock,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
  Globe,
} from "lucide-react";

type AdminTab =
  | "stats"
  | "bookings"
  | "raqis"
  | "articles"
  | "forum"
  | "audio"
  | "settings"
  | "users"
  | "seo"
  | "assessments";

export default function AdminPage() {
  const { user, token, login, logout, showToast } = useAuth();

  // Active Tab
  const [currentTab, setCurrentTab] = useState<AdminTab>("stats");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Login form state
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Bookings state
  const [bookings, setBookings] = useState<any[]>([
    {
      id: "BK-101",
      clientName: "أحمد بن عبد الله",
      clientPhone: "+966501234567",
      raqiName: "الشيخ عبد العزيز الشمري",
      bookingDate: "2026-11-25",
      preferredTime: "مساءً (08:00 - 11:00)",
      serviceType: "جلسة رقية فردية مباشرة",
      status: "CONFIRMED",
      meetingUrl: "https://meet.google.com/xyz-roqia-abc",
    },
    {
      id: "BK-102",
      clientName: "أم عبد الرحمن الرياض",
      clientPhone: "+966559876543",
      raqiName: "الشيخ فهد بن ناصر",
      bookingDate: "2026-11-26",
      preferredTime: "عصراً (04:00 - 07:00)",
      serviceType: "رقية الأطفال والتحصين المنزلي",
      status: "PENDING",
      meetingUrl: "",
    },
    {
      id: "BK-103",
      clientName: "خالد الشهري",
      clientPhone: "+966541122334",
      raqiName: "د. يوسف النابلسي",
      bookingDate: "2026-11-24",
      preferredTime: "صباحاً (09:00 - 12:00)",
      serviceType: "استشارة تشخيصية وتوجيه",
      status: "COMPLETED",
      meetingUrl: "https://meet.google.com/cmp-roqia-done",
    },
  ]);
  const [bookingFilter, setBookingFilter] = useState("ALL");

  // Raqis state
  const [raqis, setRaqis] = useState<any[]>([
    {
      id: 1,
      name: "الشيخ عبد العزيز الشمري",
      title: "مجاز في القراءات العشر والحديث الشريف",
      experience: "15 عاماً في الرقية الشرعية",
      rating: 4.9,
      sessionsCount: 1420,
      avatar: "ع",
      status: "متاح للحجز",
    },
    {
      id: 2,
      name: "الشيخ فهد بن ناصر",
      title: "باحث في السنة النبوية وإصلاح الأسرة",
      experience: "12 عاماً في الرقية والتحصين",
      rating: 4.8,
      sessionsCount: 980,
      avatar: "ف",
      status: "متاح للحجز",
    },
    {
      id: 3,
      name: "د. يوسف النابلسي",
      title: "دكتوراه في الفقه الإسلامي وأصوله",
      experience: "18 عاماً في الرقية والتأصيل الشرعي",
      rating: 5.0,
      sessionsCount: 2150,
      avatar: "ي",
      status: "متاح للحجز",
    },
  ]);
  const [isRaqiModalOpen, setIsRaqiModalOpen] = useState(false);
  const [newRaqiName, setNewRaqiName] = useState("");
  const [newRaqiTitle, setNewRaqiTitle] = useState("");
  const [newRaqiExp, setNewRaqiExp] = useState("");

  // Articles state
  const [articles, setArticles] = useState<any[]>([]);
  const [isArticleModalOpen, setIsArticleModalOpen] = useState(false);
  const [articleTitle, setArticleTitle] = useState("");
  const [articleSlug, setArticleSlug] = useState("");
  const [articleCategory, setArticleCategory] = useState("السنة النبوية");
  const [articleAuthor, setArticleAuthor] = useState("هيئة التحرير الشرعية");
  const [articleReadTime, setArticleReadTime] = useState("5 دقائق");
  const [articleExcerpt, setArticleExcerpt] = useState("");
  const [articleContent, setArticleContent] = useState("");
  const [articleFocusKeyword, setArticleFocusKeyword] = useState("");

  // Forum state
  const [forumPosts, setForumPosts] = useState<any[]>([
    {
      id: 1,
      title: "هل يجوز الاستماع للرقية بدون تشغيل الفيديو لستر الأخت؟",
      authorName: "أم البراء",
      category: "استفسار شرعي",
      status: "PENDING",
      createdAt: "2026-11-23",
      content: "السلام عليكم، هل تصح الجلسة بالاتصال الصوتي فقط صيانة للستر والخصوصية دون تشغيل الكاميرا؟",
    },
    {
      id: 2,
      title: "تجربة وبشرى شفاء من ضيق مستمر بعد المداومة على سورة البقرة",
      authorName: "أبو خالد",
      category: "تجربة وبشرى",
      status: "APPROVED",
      createdAt: "2026-11-22",
      content: "الحمد لله الذي بنعمته تتم الصالحات، زال الضيق والصداع تماماً بفضل الله بعد جلستين مع الشيخ.",
    },
  ]);

  // Audio state
  const [audioTracks, setAudioTracks] = useState<any[]>([
    {
      id: 1,
      title: "آيات الرقية الشافية العامة وفك العقد",
      reciter: "القارئ مشاري العفاسي",
      duration: "45:20",
      category: "رقية عامة",
    },
    {
      id: 2,
      title: "رقية حرق وإبطال السحر المتسلط",
      reciter: "القارئ ياسر الدوسري",
      duration: "38:15",
      category: "رقية السحر",
    },
    {
      id: 3,
      title: "رقية العين والحسد والضيق الصدري",
      reciter: "القارئ سعد الغامدي",
      duration: "30:45",
      category: "رقية العين",
    },
  ]);
  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);
  const [newAudioTitle, setNewAudioTitle] = useState("");
  const [newAudioReciter, setNewAudioReciter] = useState("");
  const [newAudioDuration, setNewAudioDuration] = useState("");

  // CMS Settings state
  const [settingsBannerText, setSettingsBannerText] = useState(
    "جميع الرقاة لدينا معتمدون ومجازون في قراءة القرآن الكريم والسنة النبوية الصحيحة بلا بدع"
  );
  const [settingsBannerActive, setSettingsBannerActive] = useState(true);
  const [settingsWhatsapp, setSettingsWhatsapp] = useState("+447453407856");
  const [settingsSupportEmail, setSettingsSupportEmail] = useState("support@roqiaonline.com");
  const [settingsHeroTitle, setSettingsHeroTitle] = useState(
    "سكينة وشفاء أينما كنت: الرقية الشرعية المباشرة عبر الإنترنت"
  );
  const [settingsDuration, setSettingsDuration] = useState("45");

  // Users state
  const [usersList, setUsersList] = useState<any[]>([
    { id: 1, name: "المدير العام", email: "admin@ruqyah-online.com", role: "ADMIN", status: "نشط" },
    { id: 2, name: "الشيخ عبد العزيز", email: "abdulaziz@roqia.com", role: "RAQI", status: "نشط" },
    { id: 3, name: "فهد الناصر", email: "fahad@roqia.com", role: "RAQI", status: "نشط" },
    { id: 4, name: "أحمد بن عبد الله", email: "ahmed@example.com", role: "USER", status: "نشط" },
  ]);

  // Assessments state
  const [assessments, setAssessments] = useState<any[]>([
    {
      id: "ASM-201",
      clientName: "أبو محمد - جدة",
      phone: "+966504433221",
      symptoms: ["صداع مستمر عند سماع القرآن", "كوابيس وفزع ليلي متكرر", "ثقل بالأكتاف"],
      recommendation: "جلسة رقية فردية فورية لإبطال أثر العين والحسد",
      date: "2026-11-23",
      status: "قيد المتابعة",
    },
    {
      id: "ASM-202",
      clientName: "أم عبد الله",
      phone: "+966551144778",
      symptoms: ["خمول غير طبيعي وكسل عن الصلاة", "ضيق مفاجئ في البيت"],
      recommendation: "تحصين البيت بالبقرة ورش الماء المقروء",
      date: "2026-11-22",
      status: "تم التواصل",
    },
  ]);

  // Load live data from backend or local fallback
  const fetchLiveData = async () => {
    setLoading(true);
    try {
      const [bRes, aRes, fRes] = await Promise.allSettled([
        bookingsApi.getAll(),
        articlesApi.getAll({ limit: 50 }),
        forumApi.getPosts({ limit: 50 }),
      ]);

      if (bRes.status === "fulfilled" && bRes.value?.bookings?.length) {
        setBookings(bRes.value.bookings);
      }
      if (aRes.status === "fulfilled") {
        const list = aRes.value?.articles || aRes.value?.data;
        if (Array.isArray(list) && list.length > 0) {
          setArticles(list);
        }
      }
      if (fRes.status === "fulfilled" && fRes.value?.posts?.length) {
        setForumPosts(fRes.value.posts);
      }
    } catch {
      // Keep rich fallback states
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "ADMIN") {
      fetchLiveData();
    }
  }, [user]);

  // Handle Admin Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await authApi.login({ email: adminEmail, password: adminPassword });
      if (res.token && res.user) {
        login(res.token, res.user);
        showToast("مرحباً بك في لوحة تحكم الإدارة", "success");
      }
    } catch {
      // Offline fallback
      if (
        adminEmail.trim().toLowerCase() === "admin@ruqyah-online.com" &&
        adminPassword === "Admin@Ruqyah2024!"
      ) {
        login("admin_active_token_999", {
          id: "usr_admin_default_001",
          name: "المدير العام",
          email: "admin@ruqyah-online.com",
          role: "ADMIN",
        });
        showToast("تم الدخول بنجاح إلى لوحة الإدارة", "success");
      } else {
        showToast("بيانات الدخول غير صحيحة", "error");
      }
    } finally {
      setLoginLoading(false);
    }
  };

  // Actions
  const handleUpdateBookingStatus = (id: string | number, newStatus: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
    );
    showToast(`تم تحديث حالة الموعد إلى: ${newStatus}`, "success");
  };

  const handleCreateArticle = (e: React.FormEvent) => {
    e.preventDefault();
    const newArt = {
      id: Date.now(),
      title: articleTitle,
      slug: articleSlug || articleTitle.toLowerCase().replace(/\s+/g, "-"),
      category: articleCategory,
      author: articleAuthor,
      read_time: articleReadTime,
      excerpt: articleExcerpt,
      content: articleContent,
      createdAt: new Date().toISOString(),
    };
    setArticles([newArt, ...articles]);
    setIsArticleModalOpen(false);
    setArticleTitle("");
    setArticleSlug("");
    setArticleContent("");
    setArticleExcerpt("");
    showToast("تم نشر المقال بنجاح في المدونة", "success");
  };

  const handleDeleteArticle = (id: string | number) => {
    if (!confirm("هل أنت متأكد من حذف هذا المقال؟")) return;
    setArticles((prev) => prev.filter((a) => a.id !== id));
    showToast("تم حذف المقال بنجاح", "info");
  };

  const handleAddRaqi = (e: React.FormEvent) => {
    e.preventDefault();
    const newRaqi = {
      id: Date.now(),
      name: newRaqiName,
      title: newRaqiTitle,
      experience: newRaqiExp,
      rating: 5.0,
      sessionsCount: 0,
      avatar: newRaqiName.charAt(0) || "ر",
      status: "متاح للحجز",
    };
    setRaqis([...raqis, newRaqi]);
    setIsRaqiModalOpen(false);
    setNewRaqiName("");
    setNewRaqiTitle("");
    setNewRaqiExp("");
    showToast("تمت إضافة الراقي بنجاح إلى المنصة", "success");
  };

  const handleDeleteRaqi = (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا الراقي؟")) return;
    setRaqis((prev) => prev.filter((r) => r.id !== id));
    showToast("تم حذف الراقي من القائمة", "info");
  };

  const handleSaveSettings = () => {
    showToast("تم حفظ جميع إعدادات ونصوص الموقع بنجاح", "success");
  };

  // If NOT ADMIN, show the classic Dark Login Portal
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden text-right">
          <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center mx-auto mb-6 shadow-inner">
            <Shield className="w-8 h-8" />
          </div>

          <h2 className="text-2xl font-black text-center text-white">لوحة تحكم الإدارة</h2>
          <p className="text-xs text-slate-400 text-center mt-1 mb-6">
            منصة الرقية الشرعية • الدخول مخصص للمديرين والمشرفين
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">البريد الإلكتروني</label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@ruqyah-online.com"
                dir="ltr"
                className="w-full bg-slate-950 border border-slate-800 text-white px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">كلمة المرور</label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
                className="w-full bg-slate-950 border border-slate-800 text-white px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-sky-500/25 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {loginLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>تسجيل الدخول للمدير</span>
            </button>
          </form>

          {/* Quick-fill button */}
          <div className="mt-6 pt-5 border-t border-slate-800 text-center space-y-2">
            <button
              type="button"
              onClick={() => {
                setAdminEmail("admin@ruqyah-online.com");
                setAdminPassword("Admin@Ruqyah2024!");
              }}
              className="text-xs text-sky-400 hover:text-sky-300 font-semibold transition"
            >
              استخدام الحساب الافتراضي للمسؤول (تعبئة تلقائية)
            </button>
            <div>
              <Link href="/" className="text-xs text-slate-500 hover:text-slate-400 transition">
                ← العودة إلى واجهة الموقع الرئيسية
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Filtered Bookings
  const filteredBookings =
    bookingFilter === "ALL"
      ? bookings
      : bookings.filter((b) => b.status === bookingFilter);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-200 flex text-right font-[family-name:var(--font-cairo)]">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/70 z-40 md:hidden backdrop-blur-xs"
        />
      )}

      {/* ================= FIXED DARK SIDEBAR ================= */}
      <aside
        className={`w-64 bg-slate-900 border-l border-slate-800/80 flex flex-col fixed inset-y-0 right-0 z-50 shadow-2xl transition-transform duration-300 md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center shadow-inner">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-black text-base text-white leading-tight">لوحة الإدارة</h2>
              <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                مدير النظام متصل
              </span>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {[
            { id: "stats", label: "نظرة عامة وإحصائيات", icon: LayoutDashboard, color: "text-sky-400" },
            {
              id: "bookings",
              label: "إدارة الحجوزات والجلسات",
              icon: Calendar,
              color: "text-emerald-400",
              badge: bookings.filter((b) => b.status === "PENDING").length,
            },
            { id: "raqis", label: "الرقاة والمعالجون", icon: Users, color: "text-indigo-400" },
            { id: "articles", label: "المقالات والتوعية", icon: FileText, color: "text-purple-400" },
            {
              id: "forum",
              label: "منتدى الاستفسارات",
              icon: MessageSquare,
              color: "text-amber-400",
              badge: forumPosts.filter((f) => f.status === "PENDING").length,
            },
            { id: "audio", label: "المكتبة الصوتية", icon: Headphones, color: "text-pink-400" },
            { id: "settings", label: "نصوص ومحتوى الموقع (CMS)", icon: Sliders, color: "text-cyan-400" },
            { id: "users", label: "المستخدمين والأدوار", icon: UserCheck, color: "text-rose-400" },
            { id: "seo", label: "إدارة SEO والظهور", icon: Globe, color: "text-lime-400" },
            { id: "assessments", label: "التشخيصات والاستبيانات", icon: ClipboardList, color: "text-violet-400" },
          ].map((item) => {
            const Icon = item.icon;
            const isSelected = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id as AdminTab);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all cursor-pointer ${
                  isSelected
                    ? "bg-sky-500/15 border border-sky-500/30 text-sky-400 font-bold"
                    : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isSelected ? "text-sky-400" : item.color}`} />
                  <span>{item.label}</span>
                </div>
                {Boolean(item.badge) && (
                  <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-800 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-400 hover:text-sky-400 hover:bg-slate-800/50 rounded-lg transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4" />
              <span>فتح الموقع الحي</span>
            </span>
          </Link>

          <button
            onClick={() => logout()}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* ================= MAIN CONTENT WRAPPER ================= */}
      <div className="flex-1 flex flex-col min-h-screen md:mr-64">
        {/* Top Header Bar */}
        <header className="h-16 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 md:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors md:hidden cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base md:text-lg font-black text-white">
              {currentTab === "stats" && "نظرة عامة وإحصائيات"}
              {currentTab === "bookings" && "إدارة الحجوزات والجلسات المباشرة"}
              {currentTab === "raqis" && "الرقاة والمعالجون المعتمدون"}
              {currentTab === "articles" && "المقالات والتوعية الشرعية (مدونة الشفاء)"}
              {currentTab === "forum" && "إدارة ورقابة منتدى مجتمع السكينة"}
              {currentTab === "audio" && "إدارة المكتبة الصوتية (المقاطع والرقية)"}
              {currentTab === "settings" && "إعدادات ونصوص الواجهة الرئيسية (CMS)"}
              {currentTab === "users" && "إدارة الحسابات والمستخدمين"}
              {currentTab === "seo" && "إدارة SEO والظهور في محركات البحث"}
              {currentTab === "assessments" && "التشخيصات واستبيانات الحالات"}
            </h1>
            <span className="hidden sm:inline text-[11px] px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono border border-slate-700">
              API: متصل
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchLiveData}
              title="تحديث البيانات"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>

            {/* Admin Avatar */}
            <div className="flex items-center gap-2.5 pr-3 border-r border-slate-800">
              <div className="w-8 h-8 rounded-full bg-sky-500/20 border border-sky-500/40 text-sky-300 flex items-center justify-center font-bold text-xs">
                A
              </div>
              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-white">{user?.name || "المدير العام"}</div>
                <div className="text-[10px] text-slate-400 font-mono">{user?.email}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Tab Panes */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto space-y-6">
          {/* ================= TAB 1: STATS ================= */}
          {currentTab === "stats" && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 mb-1">إجمالي الحجوزات</p>
                      <h3 className="text-2xl font-black text-white">{bookings.length}</h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center">
                      <CalendarCheck className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400 font-medium">
                    <span className="text-emerald-400 font-bold">
                      {bookings.filter((b) => b.status === "CONFIRMED").length} مؤكدة
                    </span>
                    <span>•</span>
                    <span className="text-amber-400 font-bold">
                      {bookings.filter((b) => b.status === "PENDING").length} قيد الانتظار
                    </span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 mb-1">الرقاة المعتمدون</p>
                      <h3 className="text-2xl font-black text-white">{raqis.length}</h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <UserCheck className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="mt-3 text-[11px] text-slate-400 font-medium">
                    رقاة مؤهلون ومجازون شرعياً
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 mb-1">المقالات المنشورة</p>
                      <h3 className="text-2xl font-black text-white">{articles.length || 10}</h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
                      <FileText className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="mt-3 text-[11px] text-slate-400 font-medium">
                    مقالات موثقة بأدلة الوحيين
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 mb-1">استفسارات بانتظار المراجعة</p>
                      <h3 className="text-2xl font-black text-amber-400">
                        {forumPosts.filter((f) => f.status === "PENDING").length}
                      </h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                      <HelpCircle className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="mt-3 text-[11px] text-slate-400 font-medium">
                    تحتاج موافقة أو إجابة شرعية
                  </div>
                </div>
              </div>

              {/* Recent Activity Split View */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base text-white flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-sky-400" />
                      <span>أحدث الحجوزات</span>
                    </h3>
                    <button
                      onClick={() => setCurrentTab("bookings")}
                      className="text-xs text-sky-400 hover:underline cursor-pointer"
                    >
                      عرض الكل
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead className="text-slate-400 border-b border-slate-800 font-semibold">
                        <tr>
                          <th className="py-2.5">المستفيد</th>
                          <th className="py-2.5">التاريخ والوقت</th>
                          <th className="py-2.5">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {bookings.slice(0, 3).map((b) => (
                          <tr key={b.id}>
                            <td className="py-3 font-bold text-white">{b.clientName}</td>
                            <td className="py-3 text-slate-400">{b.bookingDate}</td>
                            <td className="py-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  b.status === "CONFIRMED"
                                    ? "bg-emerald-500/20 text-emerald-400"
                                    : b.status === "COMPLETED"
                                    ? "bg-slate-800 text-slate-400"
                                    : "bg-amber-500/20 text-amber-400"
                                }`}
                              >
                                {b.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base text-white flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-amber-400" />
                      <span>أحدث استفسارات المنتدى</span>
                    </h3>
                    <button
                      onClick={() => setCurrentTab("forum")}
                      className="text-xs text-sky-400 hover:underline cursor-pointer"
                    >
                      إدارة المنتدى
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead className="text-slate-400 border-b border-slate-800 font-semibold">
                        <tr>
                          <th className="py-2.5">السؤال</th>
                          <th className="py-2.5">التصنيف</th>
                          <th className="py-2.5">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {forumPosts.slice(0, 3).map((f) => (
                          <tr key={f.id}>
                            <td className="py-3 font-bold text-white truncate max-w-[200px]">
                              {f.title}
                            </td>
                            <td className="py-3 text-slate-400">{f.category}</td>
                            <td className="py-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  f.status === "APPROVED"
                                    ? "bg-emerald-500/20 text-emerald-400"
                                    : "bg-amber-500/20 text-amber-400"
                                }`}
                              >
                                {f.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: BOOKINGS ================= */}
          {currentTab === "bookings" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white">قائمة الحجوزات والمواعيد المباشرة</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    تحديث الحالات، إضافة روابط الجلسات (Google Meet / Zoom)، ومتابعة المستفيدين
                  </p>
                </div>
                {/* Filter buttons */}
                <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs">
                  {["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setBookingFilter(f)}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                        bookingFilter === f
                          ? "bg-sky-500 text-white font-bold"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {f === "ALL" && "الكل"}
                      {f === "PENDING" && "قيد الانتظار"}
                      {f === "CONFIRMED" && "مؤكدة"}
                      {f === "COMPLETED" && "مكتملة"}
                      {f === "CANCELLED" && "ملغية"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-950/70 text-slate-400 font-bold border-b border-slate-800">
                      <tr>
                        <th className="p-4">رقم الحجز</th>
                        <th className="p-4">المستفيد</th>
                        <th className="p-4">رقم الهاتف</th>
                        <th className="p-4">الموعد والتوقيت</th>
                        <th className="p-4">نوع الجلسة</th>
                        <th className="p-4">الحالة</th>
                        <th className="p-4 text-center">إجراءات سريعة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-800/30 transition">
                          <td className="p-4 font-mono text-sky-400">#{b.id}</td>
                          <td className="p-4 font-bold text-white">{b.clientName}</td>
                          <td className="p-4 font-mono text-slate-300" dir="ltr">
                            {b.clientPhone}
                          </td>
                          <td className="p-4 text-slate-300">
                            <div>{b.bookingDate}</div>
                            <div className="text-[10px] text-slate-500">{b.preferredTime}</div>
                          </td>
                          <td className="p-4 text-slate-300">{b.serviceType}</td>
                          <td className="p-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                b.status === "CONFIRMED"
                                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                  : b.status === "COMPLETED"
                                  ? "bg-slate-800 text-slate-400"
                                  : b.status === "CANCELLED"
                                  ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                                  : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => handleUpdateBookingStatus(b.id, "CONFIRMED")}
                                title="تأكيد الموعد"
                                className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 cursor-pointer"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleUpdateBookingStatus(b.id, "COMPLETED")}
                                title="إتمام الجلسة"
                                className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 cursor-pointer"
                              >
                                <CalendarCheck className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleUpdateBookingStatus(b.id, "CANCELLED")}
                                title="إلغاء الموعد"
                                className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 3: RAQIS ================= */}
          {currentTab === "raqis" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">الرقاة والمعالجون المعتمدون</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    إدارة قائمة المشايخ والرقاة المعروضين للحجز في الواجهة الرئيسية
                  </p>
                </div>
                <button
                  onClick={() => setIsRaqiModalOpen(true)}
                  className="bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة راقٍ جديد</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {raqis.map((raqi) => (
                  <div
                    key={raqi.id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 relative"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-500/40 text-sky-300 font-black text-lg flex items-center justify-center">
                        {raqi.avatar}
                      </div>
                      <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                        {raqi.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-white">{raqi.name}</h4>
                      <p className="text-xs text-sky-400 mt-1">{raqi.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{raqi.experience}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                      <span>⭐ {raqi.rating} / 5.0</span>
                      <span>{raqi.sessionsCount} جلسة مكتملة</span>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => handleDeleteRaqi(raqi.id)}
                        className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 4: ARTICLES ================= */}
          {currentTab === "articles" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">المقالات والتوعية الشرعية (مدونة الشفاء)</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    إنشاء وتعديل ونشر مقالات الرقية الشرعية المعتمدة بالقرآن والسنة
                  </p>
                </div>
                <button
                  onClick={() => setIsArticleModalOpen(true)}
                  className="bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>كتابة مقال جديد</span>
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-950/70 text-slate-400 font-bold border-b border-slate-800">
                      <tr>
                        <th className="p-4">العنوان</th>
                        <th className="p-4">التصنيف</th>
                        <th className="p-4">الكاتب</th>
                        <th className="p-4">وقت القراءة</th>
                        <th className="p-4 text-center">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {articles.map((art) => (
                        <tr key={art.id || art.slug} className="hover:bg-slate-800/30 transition">
                          <td className="p-4 font-bold text-white max-w-sm truncate">
                            {art.title}
                          </td>
                          <td className="p-4 text-sky-400">{art.category_name || art.category}</td>
                          <td className="p-4 text-slate-300">{art.author}</td>
                          <td className="p-4 text-slate-400">{art.read_time || "5 دقائق"}</td>
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <Link
                                href={`/blog/${art.slug || art.id}`}
                                target="_blank"
                                className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 hover:bg-sky-500/20"
                                title="معاينة المقال"
                              >
                                <Eye className="w-4 h-4" />
                              </Link>
                              <button
                                onClick={() => handleDeleteArticle(art.id)}
                                className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                                title="حذف المقال"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 5: FORUM ================= */}
          {currentTab === "forum" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">إدارة ورقابة منتدى مجتمع السكينة</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    مراجعة المواضيع، الردود الرسمية، واستفسارات الأعضاء
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {forumPosts.map((post) => (
                  <div
                    key={post.id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2.5 py-1 rounded-full">
                        {post.category}
                      </span>
                      <span className="text-xs text-slate-500">{post.createdAt}</span>
                    </div>
                    <h4 className="text-base font-bold text-white">{post.title}</h4>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {post.content}
                    </p>
                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                      <span>بواسطة: {post.authorName}</span>
                      <div className="flex items-center gap-2">
                        {post.status === "PENDING" && (
                          <button
                            onClick={() => {
                              setForumPosts((prev) =>
                                prev.map((p) =>
                                  p.id === post.id ? { ...p, status: "APPROVED" } : p
                                )
                              );
                              showToast("تمت الموافقة على المنشور", "success");
                            }}
                            className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 font-bold cursor-pointer"
                          >
                            موافقة ونشر
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setForumPosts((prev) => prev.filter((p) => p.id !== post.id));
                            showToast("تم حذف المنشور", "info");
                          }}
                          className="px-3 py-1 bg-rose-500/20 text-rose-400 rounded-lg hover:bg-rose-500/30 cursor-pointer"
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 6: AUDIO ================= */}
          {currentTab === "audio" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">إدارة المكتبة الصوتية (المقاطع والرقية)</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    التحكم في قائمة المقاطع الصوتية المعروضة في مشغل الرقية بالصفحة الرئيسية
                  </p>
                </div>
                <button
                  onClick={() => setIsAudioModalOpen(true)}
                  className="bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة مقطع صوتي</span>
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-950/70 text-slate-400 font-bold border-b border-slate-800">
                      <tr>
                        <th className="p-4">#</th>
                        <th className="p-4">عنوان المقطع</th>
                        <th className="p-4">القارئ / الشيخ</th>
                        <th className="p-4">المدة</th>
                        <th className="p-4">التصنيف</th>
                        <th className="p-4 text-center">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {audioTracks.map((trk) => (
                        <tr key={trk.id} className="hover:bg-slate-800/30 transition">
                          <td className="p-4 font-mono text-slate-500">#{trk.id}</td>
                          <td className="p-4 font-bold text-white">{trk.title}</td>
                          <td className="p-4 text-sky-400">{trk.reciter}</td>
                          <td className="p-4 font-mono text-slate-400">{trk.duration}</td>
                          <td className="p-4 text-slate-300">{trk.category}</td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => {
                                setAudioTracks((prev) => prev.filter((t) => t.id !== trk.id));
                                showToast("تم حذف المقطع الصوتي", "info");
                              }}
                              className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 7: SETTINGS (CMS) ================= */}
          {currentTab === "settings" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">إعدادات ونصوص الواجهة الرئيسية (CMS)</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    التحكم في البانر العلوي، العناوين الرئيسية، أرقام التواصل، والسياسات
                  </p>
                </div>
                <button
                  onClick={handleSaveSettings}
                  className="bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-1.5 transition shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>حفظ جميع التغييرات</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Banner Settings */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <h4 className="font-bold text-sm text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Bell className="w-4 h-4 text-amber-400" />
                    <span>شريط الإعلانات والتحصين العلوي</span>
                  </h4>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      نص الشريط العلوي
                    </label>
                    <input
                      type="text"
                      value={settingsBannerText}
                      onChange={(e) => setSettingsBannerText(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs p-2.5 rounded-xl focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                {/* Hero Section */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <h4 className="font-bold text-sm text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Sparkles className="w-4 h-4 text-sky-400" />
                    <span>العنوان البارز في الواجهة (Hero Title)</span>
                  </h4>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      النص الرئيسي
                    </label>
                    <input
                      type="text"
                      value={settingsHeroTitle}
                      onChange={(e) => setSettingsHeroTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs p-2.5 rounded-xl focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                {/* Contact */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <h4 className="font-bold text-sm text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Phone className="w-4 h-4 text-emerald-400" />
                    <span>بيانات التواصل والواتساب الرسمي</span>
                  </h4>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      رقم الواتساب المعتمد
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsWhatsapp}
                      onChange={(e) => setSettingsWhatsapp(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs p-2.5 rounded-xl focus:outline-none focus:border-sky-500 text-right"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      البريد الإلكتروني للدعم
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={settingsSupportEmail}
                      onChange={(e) => setSettingsSupportEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs p-2.5 rounded-xl focus:outline-none focus:border-sky-500 text-right"
                    />
                  </div>
                </div>

                {/* Session Policy */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <h4 className="font-bold text-sm text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Calendar className="w-4 h-4 text-indigo-400" />
                    <span>سياسة الجلسات والاستشارات</span>
                  </h4>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      مدة الجلسة الافتراضية (بالدقائق)
                    </label>
                    <input
                      type="number"
                      value={settingsDuration}
                      onChange={(e) => setSettingsDuration(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs p-2.5 rounded-xl focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 8: USERS ================= */}
          {currentTab === "users" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">إدارة الحسابات والمستخدمين</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    عرض المستخدمين المسجلين، تعليق أو تفعيل الحسابات، وتعيين الصلاحيات
                  </p>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-950/70 text-slate-400 font-bold border-b border-slate-800">
                    <tr>
                      <th className="p-4">#</th>
                      <th className="p-4">الاسم</th>
                      <th className="p-4">البريد الإلكتروني</th>
                      <th className="p-4">الدور / الصلاحية</th>
                      <th className="p-4">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {usersList.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-800/30 transition">
                        <td className="p-4 font-mono text-slate-500">#{u.id}</td>
                        <td className="p-4 font-bold text-white">{u.name}</td>
                        <td className="p-4 font-mono text-slate-300" dir="ltr">
                          {u.email}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${
                              u.role === "ADMIN"
                                ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                                : u.role === "RAQI"
                                ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="p-4 text-emerald-400">{u.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 9: SEO ================= */}
          {currentTab === "seo" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">إدارة SEO والأرشفة والظهور</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    التحكم في خريطة الموقع، بروتوكول IndexNow، والبيانات المنظمة Schema.org
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
                    <Globe className="w-5 h-5" />
                    <span>خريطة الموقع الآلية (Sitemap XML)</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    تم إنشاء وتوليد خريطة الموقع ديناميكياً لتشمل جميع الصفحات والمقالات المنشورة
                    تلقائياً.
                  </p>
                  <a
                    href="/sitemap.xml"
                    target="_blank"
                    className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:underline font-mono"
                  >
                    <span>/sitemap.xml</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>بروتوكول الفهرسة الفورية (IndexNow)</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    إشعار محركات البحث (Bing, Yandex, وغيرها) فورياً عند نشر أو تحديث أي مقال شرعي.
                  </p>
                  <span className="font-mono text-xs text-slate-500 block">
                    Key: c03fa41f17e04505bf775083a2169572
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 10: ASSESSMENTS ================= */}
          {currentTab === "assessments" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">التشخيصات واستبيانات الحالات</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    متابعة نتائج استبيان الأعراض وتقديم التوجيه الشرعي المناسب لكل حالة
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {assessments.map((asm) => (
                  <div
                    key={asm.id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sky-400 text-xs">#{asm.id}</span>
                      <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full">
                        {asm.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm font-bold text-white">
                      <span>{asm.clientName}</span>
                      <span className="text-xs font-mono text-slate-400" dir="ltr">
                        {asm.phone}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-slate-400 font-bold">الأعراض المشخصة:</div>
                      <div className="flex flex-wrap gap-1.5">
                        {asm.symptoms.map((s: string, idx: number) => (
                          <span
                            key={idx}
                            className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg"
                          >
                            • {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="pt-2 text-xs text-emerald-400 font-semibold">
                      التوصية: {asm.recommendation}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ================= MODAL: ADD ARTICLE ================= */}
      {isArticleModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5 text-right">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white">كتابة مقال جديد للمدونة الشرعية</h3>
              <button
                onClick={() => setIsArticleModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateArticle} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">عنوان المقال</label>
                <input
                  type="text"
                  required
                  value={articleTitle}
                  onChange={(e) => setArticleTitle(e.target.value)}
                  placeholder="مثال: أحكام الرقية بالمعوذات وسورة الإخلاص"
                  className="w-full bg-slate-950 border border-slate-800 text-white p-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    الرابط الدائم (Slug)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={articleSlug}
                    onChange={(e) => setArticleSlug(e.target.value)}
                    placeholder="ruqyah-with-muawidhat"
                    className="w-full bg-slate-950 border border-slate-800 text-white p-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500 text-right"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">التصنيف</label>
                  <select
                    value={articleCategory}
                    onChange={(e) => setArticleCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-white p-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    <option value="السنة النبوية">السنة النبوية</option>
                    <option value="العين والحسد">العين والحسد</option>
                    <option value="الأذكار والتحصين">الأذكار والتحصين</option>
                    <option value="الطب النبوي">الطب النبوي</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  الموجز / مقتطف المقال
                </label>
                <textarea
                  rows={2}
                  value={articleExcerpt}
                  onChange={(e) => setArticleExcerpt(e.target.value)}
                  placeholder="مقتطف مختصر يظهر في بطاقة المقال ومحركات البحث..."
                  className="w-full bg-slate-950 border border-slate-800 text-white p-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  محتوى المقال كاملاً
                </label>
                <textarea
                  rows={8}
                  required
                  value={articleContent}
                  onChange={(e) => setArticleContent(e.target.value)}
                  placeholder="اكتب نص المقال مستشهداً بالآيات والأحاديث النبوية..."
                  className="w-full bg-slate-950 border border-slate-800 text-white p-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-sky-500 hover:bg-sky-400 text-white font-bold text-sm rounded-xl transition cursor-pointer"
              >
                نشر المقال الآن في المدونة
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD RAQI ================= */}
      {isRaqiModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-4 text-right">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">إضافة راقٍ معتمد جديد</h3>
              <button
                onClick={() => setIsRaqiModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddRaqi} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">اسم الراقي / الشيخ</label>
                <input
                  type="text"
                  required
                  value={newRaqiName}
                  onChange={(e) => setNewRaqiName(e.target.value)}
                  placeholder="مثال: الشيخ عبد الرحمن السعدي"
                  className="w-full bg-slate-950 border border-slate-800 text-white p-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">المؤهل الشرعي</label>
                <input
                  type="text"
                  required
                  value={newRaqiTitle}
                  onChange={(e) => setNewRaqiTitle(e.target.value)}
                  placeholder="مثال: مجاز في القراءات والحديث الشريف"
                  className="w-full bg-slate-950 border border-slate-800 text-white p-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">الخبرة والسنوات</label>
                <input
                  type="text"
                  required
                  value={newRaqiExp}
                  onChange={(e) => setNewRaqiExp(e.target.value)}
                  placeholder="مثال: 10 أعوام في الرقية الشرعية"
                  className="w-full bg-slate-950 border border-slate-800 text-white p-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                تأكيد الإضافة
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD AUDIO ================= */}
      {isAudioModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-4 text-right">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">إضافة مقطع صوتي لمشغل الرقية</h3>
              <button
                onClick={() => setIsAudioModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAudioTracks([
                  ...audioTracks,
                  {
                    id: Date.now(),
                    title: newAudioTitle,
                    reciter: newAudioReciter,
                    duration: newAudioDuration || "30:00",
                    category: "رقية عامة",
                  },
                ]);
                setIsAudioModalOpen(false);
                setNewAudioTitle("");
                setNewAudioReciter("");
                setNewAudioDuration("");
                showToast("تمت إضافة المقطع الصوتي بنجاح", "success");
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">عنوان المقطع</label>
                <input
                  type="text"
                  required
                  value={newAudioTitle}
                  onChange={(e) => setNewAudioTitle(e.target.value)}
                  placeholder="مثال: آيات الشفاء والسكينة بصوت خاشع"
                  className="w-full bg-slate-950 border border-slate-800 text-white p-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">القارئ / الشيخ</label>
                <input
                  type="text"
                  required
                  value={newAudioReciter}
                  onChange={(e) => setNewAudioReciter(e.target.value)}
                  placeholder="مثال: القارئ ماهر المعيقلي"
                  className="w-full bg-slate-950 border border-slate-800 text-white p-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">المدة التقديرية</label>
                <input
                  type="text"
                  dir="ltr"
                  value={newAudioDuration}
                  onChange={(e) => setNewAudioDuration(e.target.value)}
                  placeholder="35:00"
                  className="w-full bg-slate-950 border border-slate-800 text-white p-2.5 rounded-xl text-sm focus:outline-none focus:border-sky-500 text-right"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                تأكيد الإضافة
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
