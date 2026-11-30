"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

export function Toast() {
  const { toast } = useAuth();

  if (!toast) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-4 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-auto z-50 mx-auto sm:mx-0 w-auto max-w-sm flex items-center gap-3 bg-slate-900/95 text-white px-4 sm:px-5 py-3.5 rounded-2xl shadow-2xl border border-sky-600/30 backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-bottom-5"
    >
      <div className="shrink-0 p-1 rounded-xl bg-sky-500/20 text-sky-400">
        {toast.type === "success" && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
        {toast.type === "error" && <AlertCircle className="w-5 h-5 text-rose-400" />}
        {toast.type === "info" && <Info className="w-5 h-5 text-sky-400" />}
      </div>
      <p className="text-sm font-medium leading-relaxed">{toast.message}</p>
    </div>
  );
}
