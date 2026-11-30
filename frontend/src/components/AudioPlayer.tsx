"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Headphones,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

interface Track {
  id: string | number;
  title: string;
  reciter: string;
  url: string;
  ayahText?: string;
  ayahRef?: string;
}

const QURAN_VERSES: Track[] = [
  {
    id: "q1",
    title: "سورة الفاتحة وآية الكرسي",
    reciter: "تلاوة خاشعة مكررة للشفاء والسكينة",
    url: "https://server8.mp3quran.net/afs/001.mp3",
    ayahText: "«وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ»",
    ayahRef: "[سورة الإسراء: 82]",
  },
  {
    id: "q2",
    title: "آية الكرسي مكررة للتحصين",
    reciter: "الشيخ عبد الباسط عبد الصمد",
    url: "https://server7.mp3quran.net/basit/002.mp3",
    ayahText: "«اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ»",
    ayahRef: "[سورة البقرة: 255]",
  },
  {
    id: "q3",
    title: "أواخر سورة البقرة المباركة",
    reciter: "الشيخ سعد الغامدي",
    url: "https://server7.mp3quran.net/s_gmd/002.mp3",
    ayahText: "«آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ»",
    ayahRef: "[سورة البقرة: 285-286]",
  },
  {
    id: "q4",
    title: "سورة الإخلاص والمعوذتين",
    reciter: "الشيخ ماهر المعيقلي",
    url: "https://server12.mp3quran.net/maher/112.mp3",
    ayahText: "«قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ • مِن شَرِّ مَا خَلَقَ»",
    ayahRef: "[سورة الفلق / سورة الناس]",
  },
  {
    id: "q5",
    title: "آيات إبطال السحر والعين",
    reciter: "الشيخ أحمد العجمي",
    url: "https://server10.mp3quran.net/ajm/020.mp3",
    ayahText: "«مَا جِئْتُم بِهِ السِّحْرُ ۖ إِنَّ اللَّهَ سَيُبْطِلُهُ»",
    ayahRef: "[سورة يونس: 81]",
  },
];

export function AudioPlayer() {
  const [activeTab, setActiveTab] = useState<"quran" | "tracks">("quran");
  const [tracks, setTracks] = useState<Track[]>(QURAN_VERSES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(270); // default 04:30

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load custom tracks from backend
  useEffect(() => {
    fetch("/api/audio")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.success && Array.isArray(data.tracks) && data.tracks.length > 0) {
          const custom: Track[] = data.tracks.map((t: any) => ({
            id: t.id,
            title: t.title,
            reciter: t.reciter || "تسجيل المنصة المعتمد",
            url: t.audioUrl || t.url,
            ayahText: "«أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ»",
            ayahRef: "[سورة الرعد: 28]",
          }));
          setTracks([...QURAN_VERSES, ...custom]);
        }
      })
      .catch(() => {});
  }, []);

  const currentTrack = tracks[currentIndex] || QURAN_VERSES[0];

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleSelect = (idx: number) => {
    setCurrentIndex(idx);
    setIsPlaying(true);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      }
    }, 150);
  };

  const prevTrack = () => {
    const nextIdx = (currentIndex - 1 + tracks.length) % tracks.length;
    handleSelect(nextIdx);
  };

  const nextTrack = () => {
    const nextIdx = (currentIndex + 1) % tracks.length;
    handleSelect(nextIdx);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      if (audioRef.current.duration && !isNaN(audioRef.current.duration)) {
        setDuration(audioRef.current.duration);
      }
    }
  };

  const seekAudio = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const target = pos * duration;
    audioRef.current.currentTime = target;
    setCurrentTime(target);
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs)) return "00:00";
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-2xl shadow-sky-200/50 border border-sky-100 relative">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleTimeUpdate}
        onEnded={nextTrack}
      />

      {/* Card Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-400 inline-block"></span>
          <span className="w-3 h-3 rounded-full bg-amber-400 inline-block"></span>
          <span className="w-3 h-3 rounded-full bg-emerald-400 inline-block"></span>
          <h2 className="text-xs sm:text-sm font-bold text-sky-950 mr-1.5 flex items-center gap-1.5">
            <span>مشغل الرقية الشرعية المباشر</span>
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          استماع مباشر عالي النقاء
        </span>
      </div>

      {/* Screen Player Box */}
      <div className="mt-4 rounded-2xl bg-gradient-to-b from-sky-900 via-sky-950 to-slate-950 p-4 sm:p-5 text-white relative overflow-hidden shadow-inner flex flex-col justify-between min-h-[290px]">
        {/* Top: Track Reciter & Quality Badge */}
        <div className="flex justify-between items-start z-10 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-sky-700/80 border border-sky-500/30 flex items-center justify-center text-sky-200 shadow-sm shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div className="min-w-0 text-right">
              <span className="text-[10px] text-sky-300 font-medium block">
                المقطع المشغّل حالياً:
              </span>
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                {currentTrack.title}
              </h3>
              <p className="text-[11px] text-sky-200/80 truncate">{currentTrack.reciter}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-200 border border-sky-400/20">
              320kbps
            </span>
            <span className="text-[10px] font-medium text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
              مكتمل الشروط
            </span>
          </div>
        </div>

        {/* Center: Animated Quranic Recitation Visualizer */}
        <div className="my-4 py-3 text-center z-10 bg-white/5 rounded-xl border border-white/10 px-3 backdrop-blur-xs">
          <div className="flex items-center justify-center gap-1 mb-2">
            <span
              className={`w-1 bg-sky-400 rounded-full ${
                isPlaying ? "h-3 animate-pulse" : "h-1"
              }`}
            ></span>
            <span
              className={`w-1 bg-sky-300 rounded-full ${
                isPlaying ? "h-5 animate-pulse delay-75" : "h-1.5"
              }`}
            ></span>
            <span
              className={`w-1 bg-sky-200 rounded-full ${
                isPlaying ? "h-6 animate-pulse delay-150" : "h-2"
              }`}
            ></span>
            <span
              className={`w-1 bg-sky-400 rounded-full ${
                isPlaying ? "h-4 animate-pulse delay-100" : "h-1.5"
              }`}
            ></span>
            <span
              className={`w-1 bg-sky-300 rounded-full ${
                isPlaying ? "h-6 animate-pulse delay-200" : "h-2"
              }`}
            ></span>
            <span
              className={`w-1 bg-sky-400 rounded-full ${
                isPlaying ? "h-3 animate-pulse" : "h-1"
              }`}
            ></span>
          </div>
          <p className="text-xs text-sky-100/95 font-serif leading-relaxed line-clamp-3">
            {currentTrack.ayahText ||
              "«وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ»"}
          </p>
          <p className="text-[10px] text-sky-300/80 mt-1">
            {currentTrack.ayahRef || "[سورة الإسراء: 82]"}
          </p>
        </div>

        {/* Progress Bar & Timers */}
        <div className="z-10">
          <div
            onClick={seekAudio}
            className="w-full bg-white/20 hover:bg-white/30 rounded-full h-2 mb-1.5 cursor-pointer relative transition-colors"
            title="انقر للتنقل في التلاوة"
          >
            <div
              className="bg-gradient-to-l from-sky-400 to-sky-300 h-2 rounded-full transition-all"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-[11px] text-sky-300 font-mono" dir="ltr">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controls buttons */}
        <div className="flex items-center justify-center gap-4 z-10 pt-2 border-t border-white/10 mt-2">
          <button
            onClick={prevTrack}
            className="p-2 text-sky-200 hover:text-white hover:bg-white/10 rounded-full transition active:scale-95 cursor-pointer"
            title="المقطع السابق"
          >
            <SkipBack className="w-5 h-5" />
          </button>
          <button
            onClick={toggleAudio}
            className="w-12 h-12 rounded-full bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center shadow-lg shadow-sky-500/40 transition transform active:scale-95 cursor-pointer"
            title={isPlaying ? "إيقاف مؤقت" : "تشغيل"}
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 mr-0.5" />}
          </button>
          <button
            onClick={nextTrack}
            className="p-2 text-sky-200 hover:text-white hover:bg-white/10 rounded-full transition active:scale-95 cursor-pointer"
            title="المقطع التالي"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        {/* Soft background Islamic Geometry Accent */}
        <div className="absolute inset-0 opacity-10 flex items-center justify-center pointer-events-none">
          <svg className="w-64 h-64 text-sky-200" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14.4 7.6L20.5 8L16 12.3L17.2 18.4L12 15.3L6.8 18.4L8 12.3L3.5 8L9.6 7.6L12 2Z" />
          </svg>
        </div>
      </div>

      {/* Playlist quick selection & Mode Switcher */}
      <div className="mt-3.5 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="inline-flex p-0.5 bg-slate-100 rounded-xl text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setActiveTab("quran")}
              className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1 cursor-pointer ${
                activeTab === "quran"
                  ? "bg-white text-sky-900 shadow-xs"
                  : "text-slate-600 hover:text-sky-700"
              }`}
            >
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>آيات الرقية الشافية</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("tracks")}
              className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                activeTab === "tracks"
                  ? "bg-white text-sky-900 shadow-xs"
                  : "text-slate-600 hover:text-sky-700"
              }`}
            >
              المقاطع المسجلة
            </button>
          </div>
          <span className="text-[10px] text-slate-400 hidden sm:inline">انقر للاستماع الفوري</span>
        </div>

        {/* Quran Verses List */}
        <div className="flex flex-wrap gap-1.5 max-h-[145px] overflow-y-auto pr-0.5">
          {tracks.map((t, idx) => {
            const isSelected = idx === currentIndex;
            return (
              <button
                key={t.id}
                onClick={() => handleSelect(idx)}
                className={`text-xs px-3 py-1.5 rounded-xl border transition cursor-pointer font-medium ${
                  isSelected
                    ? "bg-sky-600 text-white border-sky-600 font-bold shadow-xs"
                    : "bg-slate-50 hover:bg-sky-50 text-slate-700 border-slate-200"
                }`}
              >
                {t.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom helper card */}
      <div className="mt-3.5 p-3 bg-sky-50 rounded-xl border border-sky-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-sky-500 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="text-right">
            <div className="text-xs font-bold text-sky-900">تلاوات شرعية مأذونة ومراجعة</div>
            <div className="text-[10px] text-slate-500">
              خالية من أي طلاسم أو مؤثرات، وموافقة لمنهج أهل السنة والجماعة
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
