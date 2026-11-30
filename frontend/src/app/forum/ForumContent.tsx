"use client";

import React, { useState, useEffect } from "react";
import { forumApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  MessageSquare,
  Edit3,
  Search,
  MessageCircle,
  User,
  Info,
  Send,
  X,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export default function ForumContent() {
  const { user, showToast } = useAuth();

  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");

  // New post modal state
  const [isNewPostOpen, setIsNewPostOpen] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postCategory, setPostCategory] = useState("استفسار شرعي");
  const [postAuthor, setPostAuthor] = useState("");
  const [postContent, setPostContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Active reply state
  const [activeReplyPostId, setActiveReplyPostId] = useState<string | number | null>(null);
  const [replyAuthor, setReplyAuthor] = useState("");
  const [replyContent, setReplyContent] = useState("");
  const [replying, setReplying] = useState(false);

  const fetchPosts = () => {
    setLoading(true);
    forumApi
      .getPosts({
        category: selectedCategory || undefined,
        search: search || undefined,
      })
      .then((res) => {
        if (res && res.posts) {
          setPosts(res.posts);
        } else {
          setPosts([]);
        }
      })
      .catch(() => {
        setPosts([
          {
            id: 1,
            title: "تجربة وبشرى شفاء من ضيق مستمر بعد المداومة على الرقية",
            authorName: "أم أحمد - الرياض",
            category: "تجربة شفاء",
            createdAt: "2026-11-14",
            content:
              "الحمد لله الذي بنعمته تتم الصالحات، بعد جلستين مع الشيخ وملازمة سورة البقرة وأذكار الصباح والمساء، زال الضيق والصداع نهائياً بفضل الله ورحمته.",
            replies: [
              {
                id: "r1",
                authorName: "الشيخ المشرف",
                content: "ما شاء الله لا قوة إلا بالله، الحمد لله على سلامتك وعافيتك، واحرصي على إدامة الأوراد والاستغفار.",
                createdAt: "2026-11-14",
              },
            ],
          },
          {
            id: 2,
            title: "هل يجوز للمرأة الاستماع للرقية بدون تشغيل كاميرا الفيديو؟",
            authorName: "أخت مسلمة",
            category: "استفسار شرعي",
            createdAt: "2026-11-12",
            content:
              "السلام عليكم ورحمة الله، هل يمكن حجز جلسة بالاتصال الصوتي فقط صيانة للستر والخصوصية؟ جزاكم الله خيراً.",
            replies: [
              {
                id: "r2",
                authorName: "الراقي المعتمد",
                content: "وعليكم السلام ورحمة الله، نعم بكل تأكيد يجوز ذلك، فالأصل حفظ عورات وخصوصية الأخوات ويكفي الاتصال الصوتي مع حضور محرم إن أمكن.",
                createdAt: "2026-11-12",
              },
            ],
          },
        ]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPosts();
  }, [selectedCategory]);

  useEffect(() => {
    if (user?.name) {
      setPostAuthor(user.name);
      setReplyAuthor(user.name);
    }
  }, [user]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await forumApi.createPost({
        authorName: postAuthor || "فاعل خير",
        category: postCategory,
        title: postTitle,
        content: postContent,
      });
      showToast("تم نشر مشاركتك في المنتدى بنجاح", "success");
      setIsNewPostOpen(false);
      setPostTitle("");
      setPostContent("");
      fetchPosts();
    } catch (err: any) {
      showToast(err.message || "تعذر نشر المشاركة", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async (postId: string | number) => {
    if (!replyContent.trim()) return;
    setReplying(true);
    try {
      await forumApi.addReply(postId, {
        authorName: replyAuthor || "مستفيد",
        content: replyContent,
      });
      showToast("تم إضافة تعقيبك بنجاح", "success");
      setReplyContent("");
      setActiveReplyPostId(null);
      fetchPosts();
    } catch (err: any) {
      showToast(err.message || "تعذر إرسال التعقيب", "error");
    } finally {
      setReplying(false);
    }
  };

  return (
    <div className="space-y-12 pb-16">
      {/* HERO */}
      <section className="pattern-bg py-14 border-b border-sky-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl text-right">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-sky-100 text-sky-800 text-xs font-bold rounded-full mb-3 border border-sky-200">
                <MessageSquare className="w-3.5 h-3.5 text-sky-600" />
                منتدى مجتمع السكينة
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-sky-950 mb-2">
                تجارب، استفسارات، وتواص بالحق
              </h1>
              <p className="text-slate-600 text-sm leading-relaxed">
                مساحة أخوية مباركة للمساندة، وطرح الأسئلة الشرعية المتعلقة بالرقية والتحصين، بإشراف
                نخبة المشايخ.
              </p>
            </div>

            <button
              onClick={() => setIsNewPostOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold shadow-lg shadow-sky-600/25 active:scale-95 transition cursor-pointer self-start md:self-auto"
            >
              <Edit3 className="w-4 h-4" />
              <span>أضف سؤالك / شارك تجربتك</span>
            </button>
          </div>

          {/* Filters */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {[
              { id: "", label: "جميع الأقسام" },
              { id: "استفسار شرعي", label: "استفسار شرعي" },
              { id: "تجربة شفاء", label: "تجارب وبشائر شفاء" },
              { id: "نصيحة وأذكار", label: "أوراد وأذكار" },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-sky-600 text-white shadow-sm"
                    : "bg-white text-slate-600 hover:bg-sky-50 border border-slate-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* MAIN CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="p-6 bg-white rounded-3xl border border-slate-100 animate-pulse space-y-3"
                  >
                    <div className="h-4 bg-slate-200 rounded-full w-1/4"></div>
                    <div className="h-6 bg-slate-200 rounded-full w-3/4"></div>
                    <div className="h-12 bg-slate-100 rounded-2xl"></div>
                  </div>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="p-12 bg-white rounded-3xl border border-sky-100 text-center text-slate-500">
                <MessageCircle className="w-12 h-12 text-sky-300 mx-auto mb-3" />
                <h3 className="font-bold text-sky-950 text-base">لا توجد مشاركات في هذا القسم حالياً</h3>
                <p className="text-xs text-slate-400 mt-1">كن أول من يشارك بسؤال أو تجربة مباركة</p>
              </div>
            ) : (
              posts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white rounded-3xl p-6 border border-sky-100 shadow-sm hover:border-sky-300 transition duration-200 space-y-4 text-right"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="bg-sky-50 text-sky-700 font-bold px-3 py-1 rounded-full border border-sky-100">
                      {post.category || "استفسار شرعي"}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      {post.authorName || "مستفيد"}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-sky-950">
                    {post.title || post.content?.slice(0, 60)}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {post.content}
                  </p>

                  {/* Existing Replies */}
                  {post.replies && post.replies.length > 0 && (
                    <div className="space-y-2.5 pt-3 border-t border-slate-100">
                      <div className="text-[11px] font-bold text-slate-400">التعقيبات والردود:</div>
                      {post.replies.map((rep: any, i: number) => (
                        <div
                          key={rep.id || i}
                          className="p-3 bg-sky-50/70 rounded-2xl border border-sky-100 text-xs space-y-1"
                        >
                          <div className="font-bold text-sky-900 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-600"></span>
                            {rep.authorName || "الراقي المشرف"}
                          </div>
                          <p className="text-slate-600 leading-relaxed">{rep.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply button or inline reply form */}
                  <div className="pt-3 border-t border-slate-100">
                    {activeReplyPostId === post.id ? (
                      <div className="space-y-2.5 animate-in fade-in">
                        <textarea
                          rows={2}
                          value={replyContent}
                          onChange={(e) => setReplyContent(e.target.value)}
                          placeholder="اكتب تعقيبك أو توجيهك هنا بكل أدب واحترام..."
                          className="w-full px-3.5 py-2 rounded-xl border border-sky-200 text-xs focus:outline-none focus:border-sky-500"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setActiveReplyPostId(null)}
                            className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                          >
                            إلغاء
                          </button>
                          <button
                            onClick={() => handleSendReply(post.id)}
                            disabled={replying}
                            className="px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1 cursor-pointer"
                          >
                            {replying ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Send className="w-3.5 h-3.5" />
                            )}
                            <span>إرسال الرد</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setActiveReplyPostId(post.id);
                          setReplyContent("");
                        }}
                        className="text-xs font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1 cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>أضف تعقيباً</span>
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-sky-100 shadow-sm text-right space-y-4">
              <h4 className="font-bold text-sky-950 text-base flex items-center gap-2">
                <Info className="w-4 h-4 text-sky-600" />
                <span>ضوابط النشر في المنتدى</span>
              </h4>
              <ul className="text-xs text-slate-600 space-y-2.5 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="text-sky-500 font-bold">•</span>
                  <span>الالتزام التام بالأدب الإسلامي وعدم إشاعة الأوهام والوساوس.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-sky-500 font-bold">•</span>
                  <span>عدم ذكر أسماء أشخاص أو اتهام أحد بالسحر أو الحسد.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-sky-500 font-bold">•</span>
                  <span>يتم تدقيق المشاركات ومراجعة الإجابات الشرعية من قبل الرقاة المجازين.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: ADD POST */}
      {isNewPostOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-sky-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-sky-100">
              <h3 className="text-lg font-bold text-sky-950">مشاركة سؤال أو تجربة في المنتدى</h3>
              <button
                onClick={() => setIsNewPostOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="mt-4 space-y-4 text-right">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  الاسم أو اللقب
                </label>
                <input
                  type="text"
                  required
                  value={postAuthor}
                  onChange={(e) => setPostAuthor(e.target.value)}
                  placeholder="مثال: فاعل خير / أم أحمد"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">عنوان المشاركة</label>
                <input
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="عنوان مختصر وموضح للموضوع..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">القسم</label>
                <select
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-sky-500"
                >
                  <option value="استفسار شرعي">استفسار شرعي عن الرقية</option>
                  <option value="تجربة شفاء">تجربة وبشرى شفاء</option>
                  <option value="نصيحة وأذكار">ورد وأذكار تحصين</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  نص المشاركة أو الاستفسار
                </label>
                <textarea
                  required
                  rows={4}
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="اكتب مشاركتك هنا بكل وضوح وسيقوم أحد الرقاة أو الإخوة بالتعقيب عليها..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>نشر في المنتدى الآن</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
