"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  Sparkles,
  ShieldCheck,
  User,
  Calendar,
  LogOut,
  Menu,
  X,
  Compass,
  FileText,
  MessageSquare,
  Headphones,
  Sliders,
  ChevronDown,
} from "lucide-react";

export function Header() {
  const { user, logout, openAuthModal, openBookingModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleMobileMenu = () => setMobileMenuOpen((prev) => !prev);
  const closeMobileMenu = () => setMobileMenuOpen(false);

  // Close user dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <>
      {/* Top Trust Ribbon */}
      <div className="bg-gradient-to-r from-sky-600 via-sky-500 to-sky-600 text-white text-xs sm:text-sm py-2 px-4 text-center font-medium shadow-xs flex items-center justify-center gap-2 select-none">
        <span className="inline-flex items-center justify-center p-1 bg-white/20 rounded-full">
          <ShieldCheck className="w-3.5 h-3.5 text-white" />
        </span>
        <span className="hidden sm:inline truncate">
          جميع الرقاة لدينا معتمدون ومجازون في قراءة القرآن الكريم والسنة النبوية الصحيحة بلا بدع
        </span>
        <span className="sm:hidden">رقاة معتمدون على منهج القرآن والسنة</span>
        <Link
          href="/ruqyah-online"
          className="underline decoration-white/60 hover:text-sky-100 font-semibold mr-1 transition-colors shrink-0 hidden sm:inline"
        >
          تعرّف على الضوابط
        </Link>
      </div>

      {/* Main Glass Header */}
      <header className="sticky top-0 z-40 sky-glass border-b border-sky-100/80 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-1 sm:gap-4">
            {/* 1. Brand Logo (Fixed Dimensions) */}
            <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 group select-none">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white flex items-center justify-center p-1 shadow-md shadow-sky-500/10 border border-sky-100 group-hover:scale-105 transition-transform duration-300 shrink-0 overflow-hidden">
                <img
                  src="/images/logo.png"
                  alt="شعار منصة الرقية الشرعية أونلاين"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <span className="text-base sm:text-xl font-extrabold text-sky-950 tracking-tight block leading-tight whitespace-nowrap">
                  الرقية الشرعية
                </span>
                <span className="text-[10px] sm:text-xs font-semibold text-sky-600 tracking-wider flex items-center gap-1.5 leading-normal whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  أونلاين المعتمدة
                </span>
              </div>
            </Link>

            {/* 2. Desktop Navigation Links (Centered, Non-wrapping) */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2 shrink-0">
              <Link
                href="/"
                className="px-3 py-2 text-sm font-medium text-sky-950 hover:text-sky-600 rounded-xl hover:bg-sky-50 transition-colors whitespace-nowrap"
              >
                الرئيسية
              </Link>
              <Link
                href="/ruqyah-online"
                className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-sky-600 rounded-xl hover:bg-sky-50 transition-colors whitespace-nowrap"
              >
                كيف تعمل الرقية؟
              </Link>
              <Link
                href="/sessions"
                className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-sky-600 rounded-xl hover:bg-sky-50 transition-colors whitespace-nowrap"
              >
                الجلسات المباشرة
              </Link>
              <Link
                href="/#audio-player"
                className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-sky-600 rounded-xl hover:bg-sky-50 transition-colors whitespace-nowrap"
              >
                استماع للرقية
              </Link>
              <Link
                href="/blog"
                className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-sky-600 rounded-xl hover:bg-sky-50 transition-colors whitespace-nowrap"
              >
                المدونة
              </Link>
              <Link
                href="/forum"
                className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-sky-600 rounded-xl hover:bg-sky-50 transition-colors whitespace-nowrap"
              >
                المنتدى والمجتمع
              </Link>
            </nav>

            {/* 3. Actions / CTA (Consistent Fixed Height & Strict Width Limits) */}
            <div className="flex items-center gap-1 sm:gap-3 shrink-0">
              {user ? (
                /* Logged-In User Menu (Compact Fixed-Width Pill + Dropdown) */
                <div className="relative shrink-0" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen((prev) => !prev)}
                    className="inline-flex items-center justify-center gap-2 h-10 w-10 sm:w-auto px-2.5 sm:px-3 rounded-xl text-xs font-bold text-sky-950 bg-sky-50 hover:bg-sky-100 border border-sky-200/90 transition-all cursor-pointer shadow-2xs max-w-[140px] sm:max-w-[170px]"
                    title={user.name}
                  >
                    <div className="w-6 h-6 rounded-lg bg-sky-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                      <span>{user.name?.trim().charAt(0) || "م"}</span>
                    </div>
                    <span className="hidden sm:block truncate text-right flex-1 font-medium">{user.name}</span>
                    <ChevronDown
                      className={`hidden sm:block w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
                        userDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <div className="absolute left-0 mt-2 w-56 rounded-2xl bg-white shadow-xl border border-sky-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="px-3.5 py-2.5 border-b border-slate-100 mb-1">
                        <p className="text-xs font-bold text-sky-950 truncate">{user.name}</p>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">{user.email}</p>
                        {user.role === "ADMIN" && (
                          <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                            مشرف النظام
                          </span>
                        )}
                      </div>

                      <Link
                        href="/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-sky-600 hover:bg-sky-50 transition-colors"
                      >
                        <User className="w-4 h-4 text-sky-500" />
                        <span>بوابة المستفيد ومواعيدي</span>
                      </Link>

                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-sky-600 hover:bg-sky-50 transition-colors"
                        >
                          <Sliders className="w-4 h-4 text-indigo-500" />
                          <span>لوحة الإدارة الشاملة</span>
                        </Link>
                      )}

                      <div className="border-t border-slate-100 mt-1 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setUserDropdownOpen(false);
                            logout();
                          }}
                          className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-right cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 text-rose-500" />
                          <span>تسجيل الخروج</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Logged-Out Login Button (Identical Height & Clean Width) */
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="hidden sm:inline-flex items-center justify-center gap-1.5 h-10 px-3.5 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-all duration-200 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <User className="w-4 h-4" />
                  <span>تسجيل الدخول</span>
                </button>
              )}

              {/* Booking CTA Button (Strict Height & Shrink-0) */}
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="inline-flex items-center justify-center gap-1 sm:gap-2 h-10 px-2.5 sm:px-5 rounded-xl text-xs sm:text-sm font-bold text-white bg-sky-600 hover:bg-sky-500 shadow-md shadow-sky-600/20 active:scale-95 transition-all duration-200 shrink-0 cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">حجز جلسة خاصة</span>
                <span className="sm:hidden">حجز</span>
              </button>

              {/* Mobile Hamburger Toggle */}
              <button
                type="button"
                onClick={toggleMobileMenu}
                aria-label="القائمة"
                className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-sky-50 focus:outline-none shrink-0 cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-sky-100 px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-3">
            {user ? (
              <div className="p-3.5 mb-3 rounded-2xl bg-gradient-to-l from-sky-50 via-sky-50/70 to-blue-50/50 border border-sky-200">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                      {user.name?.trim().charAt(0) || "م"}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-sky-950 truncate max-w-[180px]">
                        {user.name}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                        {user.email}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      closeMobileMenu();
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg text-xs flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    خروج
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-sky-200/50">
                  <Link
                    href="/dashboard"
                    onClick={closeMobileMenu}
                    className="py-1.5 text-center text-xs font-bold text-sky-700 bg-white rounded-lg border border-sky-100 shadow-2xs"
                  >
                    بوابة المستفيد
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={closeMobileMenu}
                      className="py-1.5 text-center text-xs font-bold text-indigo-700 bg-white rounded-lg border border-sky-100 shadow-2xs"
                    >
                      لوحة الإدارة
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-3.5 mb-3 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-sky-950">مرحباً بك في المنصة</div>
                  <div className="text-[11px] text-slate-500">سجل دخولك لمتابعة مواعيدك</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    openAuthModal("login");
                    closeMobileMenu();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer"
                >
                  تسجيل الدخول
                </button>
              </div>
            )}

            <Link
              href="/"
              onClick={closeMobileMenu}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-600 transition-colors"
            >
              <Compass className="w-4 h-4 text-sky-500" />
              <span>الرئيسية</span>
            </Link>
            <Link
              href="/ruqyah-online"
              onClick={closeMobileMenu}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-600 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-sky-500" />
              <span>كيف تعمل الرقية؟</span>
            </Link>
            <Link
              href="/sessions"
              onClick={closeMobileMenu}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-600 transition-colors"
            >
              <Calendar className="w-4 h-4 text-sky-500" />
              <span>الجلسات المباشرة</span>
            </Link>
            <Link
              href="/#audio-player"
              onClick={closeMobileMenu}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-600 transition-colors"
            >
              <Headphones className="w-4 h-4 text-sky-500" />
              <span>استماع للرقية</span>
            </Link>
            <Link
              href="/blog"
              onClick={closeMobileMenu}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-600 transition-colors"
            >
              <FileText className="w-4 h-4 text-sky-500" />
              <span>المدونة</span>
            </Link>
            <Link
              href="/forum"
              onClick={closeMobileMenu}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-600 transition-colors"
            >
              <MessageSquare className="w-4 h-4 text-sky-500" />
              <span>المنتدى والمجتمع</span>
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
