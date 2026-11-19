/**
 * assessment.js — Hybrid Initial Assessment & Consultation Funnel
 * للرقية الشرعية أونلاين — التشخيص الأولي والاستبيان التفصيلي
 *
 * Completely self-contained. Inject via <script src="/assessment.js"></script>
 * on any public page (index.html etc.)
 *
 * No external dependencies (vanilla JS + Tailwind CDN already on page).
 * All user-facing text is in Arabic, RTL.
 */

(function () {
  'use strict';

  // ── Config ────────────────────────────────────────────────────────────────
  const API = '/api/assessment';
  const INVITATION_DELAY_MS = 8000;    // 8 s before showing invitation
  const LS_KEY_DISMISSED = 'roa_assessment_dismissed';
  const LS_KEY_COMPLETED = 'roa_assessment_completed';
  const LS_KEY_TOKEN = 'roa_assessment_token';
  const CONSENT_VERSION = '1.0';

  // ── State ─────────────────────────────────────────────────────────────────
  let sessionToken = null;
  let quickAnswers = {};
  let currentStep = 0;
  let recommendation = null;
  let detailedAnswers = {};

  // ── Questions ─────────────────────────────────────────────────────────────
  const QUESTIONS = [
    {
      id: 'q1',
      text: 'ما الذي دفعك إلى زيارة موقعنا اليوم؟',
      options: [
        'أبحث عن الرقية الشرعية.',
        'أبحث عن استشارة وتوجيه.',
        'أعاني من القلق أو الضيق.',
        'أعاني من مشاكل في النوم.',
        'أبحث عن السكينة والطمأنينة.',
        'أريد التعرف على خدمات الموقع.',
      ],
    },
    {
      id: 'q2',
      text: 'ما نوع الصعوبات التي ترغب في مناقشتها؟',
      options: [
        'القلق والتوتر.',
        'صعوبات النوم.',
        'الخوف والانزعاج.',
        'الإرهاق والتعب.',
        'صعوبات أخرى.',
        'لا توجد لدي صعوبات محددة، أبحث عن التوجيه فقط.',
      ],
    },
    {
      id: 'q3',
      text: 'منذ متى تواجه هذه الصعوبات؟',
      options: [
        'منذ أيام.',
        'منذ عدة أسابيع.',
        'منذ عدة أشهر.',
        'منذ سنوات.',
        'لا أعرف بالتحديد.',
        'لا ينطبق.',
      ],
    },
    {
      id: 'q4',
      text: 'ما مدى تكرار هذه الصعوبات؟',
      options: [
        'يومياً.',
        'عدة مرات في الأسبوع.',
        'من حين لآخر.',
        'بشكل نادر.',
        'لا ينطبق.',
      ],
    },
    {
      id: 'q5',
      text: 'ما نوع المساعدة التي تبحث عنها؟',
      options: [
        'جلسة رقية شرعية.',
        'استشارة أولية.',
        'برنامج متابعة.',
        'معلومات وإرشادات.',
        'أريد معرفة المزيد قبل اتخاذ القرار.',
      ],
    },
  ];

  // ── Recommendation config ─────────────────────────────────────────────────
  const RECOMMENDATIONS = {
    ruqyah: {
      icon: '🌙',
      title: 'جلسة رقية شرعية',
      desc: 'بناءً على إجاباتك، يبدو أن جلسة رقية شرعية قد تكون الأنسب لاحتياجاتك. يمكننا توجيهك نحو أحد الرقاة المعتمدين لدينا.',
      cta: 'احجز جلسة الآن',
      ctaAction: 'booking',
      color: 'sky',
    },
    consultation: {
      icon: '💬',
      title: 'استشارة وتوجيه',
      desc: 'يبدو أنك تبحث عن توجيه ومشورة. يمكننا توصيلك بأحد المختصين للتحدث معك وفهم احتياجاتك بشكل أعمق.',
      cta: 'طلب استشارة',
      ctaAction: 'consultation',
      color: 'emerald',
    },
    program: {
      icon: '📋',
      title: 'برنامج متابعة',
      desc: 'يبدو أنك تحتاج إلى برنامج متابعة مستمر. سنقوم بتوجيهك نحو الخيار الأنسب لوضعك.',
      cta: 'اعرف المزيد',
      ctaAction: 'program',
      color: 'purple',
    },
    information: {
      icon: '📚',
      title: 'معلومات وإرشادات',
      desc: 'يسعدنا مساعدتك في التعرف على خدماتنا. استكشف موقعنا أو تواصل معنا لمزيد من المعلومات.',
      cta: 'استكشف خدماتنا',
      ctaAction: 'explore',
      color: 'amber',
    },
  };

  // ── Utilities ─────────────────────────────────────────────────────────────
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  function safeLocalGet(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function safeLocalSet(key, val) {
    try { localStorage.setItem(key, val); } catch (_) {}
  }

  async function apiPost(endpoint, body) {
    const res = await fetch(`${API}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return res.json();
  }

  // ── Build & inject HTML ────────────────────────────────────────────────────
  function buildHTML() {
    const html = `
<!-- ═══════════════════════════════════════ ASSESSMENT SYSTEM ═══ -->

<!-- Invitation card (bottom-right corner, dismissible) -->
<div id="assessmentInvitation" dir="rtl"
     style="position:fixed;bottom:1.5rem;left:1.5rem;z-index:9000;width:min(340px,calc(100vw - 2rem));
            background:linear-gradient(135deg,#0c1428 0%,#0f172a 100%);
            border:1px solid rgba(14,165,233,0.3);border-radius:1.25rem;
            box-shadow:0 25px 50px rgba(0,0,0,0.6),0 0 0 1px rgba(14,165,233,0.1);
            padding:1.25rem;font-family:'Cairo',sans-serif;
            transform:translateY(120px);opacity:0;transition:transform 0.5s cubic-bezier(.34,1.56,.64,1),opacity 0.4s ease;
            pointer-events:none;">
  <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:0.75rem;">
    <div style="display:flex;align-items:center;gap:0.6rem;">
      <div style="width:2.5rem;height:2.5rem;border-radius:50%;
                  background:linear-gradient(135deg,#0ea5e9,#6366f1);
                  display:flex;align-items:center;justify-content:center;
                  font-size:1.1rem;flex-shrink:0;">🌙</div>
      <div>
        <div style="font-size:0.8rem;font-weight:700;color:#e2e8f0;line-height:1.3;">
          هل ترغب في إجراء التشخيص الأولي؟
        </div>
        <div style="font-size:0.7rem;color:#94a3b8;margin-top:0.15rem;line-height:1.4;">
          ساعدنا على فهم احتياجاتك من خلال مجموعة من الأسئلة البسيطة.
        </div>
      </div>
    </div>
    <button id="assessmentDismiss" aria-label="إغلاق"
      style="color:#64748b;background:none;border:none;cursor:pointer;
             font-size:1.1rem;padding:0.1rem;line-height:1;flex-shrink:0;margin-top:-0.15rem;">✕</button>
  </div>
  <div style="display:flex;gap:0.5rem;margin-top:0.9rem;">
    <button id="assessmentInviteStart"
      style="flex:1;padding:0.5rem 0.75rem;border-radius:0.75rem;
             background:linear-gradient(135deg,#0ea5e9,#0284c7);
             color:#fff;font-weight:700;font-size:0.78rem;border:none;cursor:pointer;
             box-shadow:0 4px 12px rgba(14,165,233,0.35);transition:opacity 0.2s;">
      ابدأ الآن
    </button>
    <button id="assessmentInviteLater"
      style="padding:0.5rem 0.75rem;border-radius:0.75rem;
             background:rgba(255,255,255,0.05);color:#94a3b8;
             font-size:0.78rem;border:1px solid rgba(255,255,255,0.08);
             cursor:pointer;transition:opacity 0.2s;">
      لاحقاً
    </button>
  </div>
</div>

<!-- Main Assessment Modal -->
<div id="assessmentModal" dir="rtl"
     style="display:none;position:fixed;inset:0;z-index:9100;
            background:rgba(2,8,23,0.85);backdrop-filter:blur(8px);
            font-family:'Cairo',sans-serif;overflow-y:auto;padding:1rem;">
  <div id="assessmentPanel"
       style="max-width:560px;margin:auto;background:#0f172a;
              border:1px solid rgba(14,165,233,0.2);border-radius:1.5rem;
              box-shadow:0 32px 64px rgba(0,0,0,0.7);overflow:hidden;">

    <!-- Header -->
    <div style="padding:1.25rem 1.5rem 1rem;border-bottom:1px solid rgba(255,255,255,0.06);
                display:flex;align-items:center;justify-content:space-between;">
      <div>
        <div style="font-size:1rem;font-weight:800;color:#e2e8f0;">التشخيص الأولي</div>
        <div style="font-size:0.72rem;color:#64748b;margin-top:0.1rem;">
          نرغب في فهم احتياجاتك بشكل أفضل
        </div>
      </div>
      <button id="assessmentClose"
        style="color:#64748b;background:rgba(255,255,255,0.05);border:none;
               cursor:pointer;border-radius:50%;width:2rem;height:2rem;
               display:flex;align-items:center;justify-content:center;font-size:1rem;">✕</button>
    </div>

    <!-- Progress bar -->
    <div id="assessmentProgressWrap"
         style="height:3px;background:rgba(255,255,255,0.06);">
      <div id="assessmentProgressBar"
           style="height:100%;background:linear-gradient(90deg,#0ea5e9,#6366f1);
                  width:0%;transition:width 0.5s ease;border-radius:0 2px 2px 0;"></div>
    </div>

    <!-- Step indicator -->
    <div id="assessmentStepLabel"
         style="padding:0.75rem 1.5rem 0;font-size:0.7rem;color:#64748b;text-align:center;"></div>

    <!-- Content area -->
    <div id="assessmentContent" style="padding:1.25rem 1.5rem 1.5rem;min-height:260px;">
    </div>

  </div>
</div>

<!-- ═══ Detailed Assessment Modal ═══ -->
<div id="detailedModal" dir="rtl"
     style="display:none;position:fixed;inset:0;z-index:9200;
            background:rgba(2,8,23,0.85);backdrop-filter:blur(8px);
            font-family:'Cairo',sans-serif;overflow-y:auto;padding:1rem;">
  <div style="max-width:620px;margin:auto;background:#0f172a;
              border:1px solid rgba(16,185,129,0.2);border-radius:1.5rem;
              box-shadow:0 32px 64px rgba(0,0,0,0.7);overflow:hidden;">

    <div style="padding:1.25rem 1.5rem 1rem;border-bottom:1px solid rgba(255,255,255,0.06);
                display:flex;align-items:center;justify-content:space-between;">
      <div>
        <div style="font-size:1rem;font-weight:800;color:#e2e8f0;">الاستبيان التفصيلي</div>
        <div style="font-size:0.72rem;color:#64748b;margin-top:0.1rem;">
          سيمكّننا ذلك من تقديم أفضل توجيه ممكن لك
        </div>
      </div>
      <button onclick="closeDetailedModal()"
        style="color:#64748b;background:rgba(255,255,255,0.05);border:none;
               cursor:pointer;border-radius:50%;width:2rem;height:2rem;
               display:flex;align-items:center;justify-content:center;font-size:1rem;">✕</button>
    </div>

    <form id="detailedForm" style="padding:1.25rem 1.5rem 1.5rem;" onsubmit="submitDetailed(event)">

      <!-- Section A: Contact info -->
      <div style="margin-bottom:1.25rem;">
        <div style="font-size:0.8rem;font-weight:700;color:#94a3b8;margin-bottom:0.75rem;
                    padding-bottom:0.4rem;border-bottom:1px solid rgba(255,255,255,0.06);">
          أ — معلومات التواصل (اختياري)
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.6rem;">
          <div>
            <label style="display:block;font-size:0.72rem;color:#64748b;margin-bottom:0.3rem;">الاسم</label>
            <input id="da_name" type="text" placeholder="اسمك (اختياري)"
              style="width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);
                     border-radius:0.6rem;padding:0.5rem 0.75rem;color:#e2e8f0;font-size:0.78rem;
                     font-family:'Cairo',sans-serif;outline:none;box-sizing:border-box;">
          </div>
          <div>
            <label style="display:block;font-size:0.72rem;color:#64748b;margin-bottom:0.3rem;">رقم الهاتف</label>
            <input id="da_phone" type="tel" placeholder="رقم التواصل (اختياري)"
              style="width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);
                     border-radius:0.6rem;padding:0.5rem 0.75rem;color:#e2e8f0;font-size:0.78rem;
                     font-family:'Cairo',sans-serif;outline:none;box-sizing:border-box;">
          </div>
        </div>
        <div style="margin-top:0.6rem;">
          <label style="display:block;font-size:0.72rem;color:#64748b;margin-bottom:0.3rem;">البريد الإلكتروني</label>
          <input id="da_email" type="email" placeholder="بريدك الإلكتروني (اختياري)"
            style="width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);
                   border-radius:0.6rem;padding:0.5rem 0.75rem;color:#e2e8f0;font-size:0.78rem;
                   font-family:'Cairo',sans-serif;outline:none;box-sizing:border-box;">
        </div>
      </div>

      <!-- Section B: Preferred contact -->
      <div style="margin-bottom:1.25rem;">
        <div style="font-size:0.8rem;font-weight:700;color:#94a3b8;margin-bottom:0.75rem;
                    padding-bottom:0.4rem;border-bottom:1px solid rgba(255,255,255,0.06);">
          ب — طريقة التواصل المفضلة
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          ${['whatsapp:واتساب','email:بريد إلكتروني','phone:اتصال هاتفي'].map(o => {
            const [val,label]=o.split(':');
            return `<label style="cursor:pointer;display:flex;align-items:center;gap:0.4rem;
                                  padding:0.4rem 0.75rem;border-radius:2rem;
                                  border:1px solid rgba(255,255,255,0.1);
                                  background:rgba(255,255,255,0.03);font-size:0.75rem;color:#94a3b8;">
                      <input type="radio" name="da_contact" value="${val}"
                             style="accent-color:#0ea5e9;"> ${label}
                    </label>`;
          }).join('')}
        </div>
      </div>

      <!-- Section C: Preferred time -->
      <div style="margin-bottom:1.25rem;">
        <div style="font-size:0.8rem;font-weight:700;color:#94a3b8;margin-bottom:0.75rem;
                    padding-bottom:0.4rem;border-bottom:1px solid rgba(255,255,255,0.06);">
          ج — الوقت المفضل للتواصل
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.6rem;">
          <div>
            <label style="display:block;font-size:0.72rem;color:#64748b;margin-bottom:0.3rem;">اليوم المفضل</label>
            <select id="da_day"
              style="width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);
                     border-radius:0.6rem;padding:0.5rem 0.75rem;color:#e2e8f0;font-size:0.78rem;
                     font-family:'Cairo',sans-serif;outline:none;box-sizing:border-box;">
              <option value="">أي يوم</option>
              <option>الاثنين</option><option>الثلاثاء</option><option>الأربعاء</option>
              <option>الخميس</option><option>الجمعة</option><option>السبت</option><option>الأحد</option>
            </select>
          </div>
          <div>
            <label style="display:block;font-size:0.72rem;color:#64748b;margin-bottom:0.3rem;">الوقت المفضل</label>
            <select id="da_time"
              style="width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);
                     border-radius:0.6rem;padding:0.5rem 0.75rem;color:#e2e8f0;font-size:0.78rem;
                     font-family:'Cairo',sans-serif;outline:none;box-sizing:border-box;">
              <option value="">أي وقت</option>
              <option>الصباح (8 - 12)</option><option>الظهر (12 - 16)</option>
              <option>المساء (16 - 20)</option><option>الليل (20 - 23)</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Section D: Language -->
      <div style="margin-bottom:1.25rem;">
        <div style="font-size:0.8rem;font-weight:700;color:#94a3b8;margin-bottom:0.75rem;
                    padding-bottom:0.4rem;border-bottom:1px solid rgba(255,255,255,0.06);">
          د — اللغة المفضلة
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          ${['ar:العربية','fr:الفرنسية','en:الإنجليزية'].map(o => {
            const [val,label]=o.split(':');
            return `<label style="cursor:pointer;display:flex;align-items:center;gap:0.4rem;
                                  padding:0.4rem 0.75rem;border-radius:2rem;
                                  border:1px solid rgba(255,255,255,0.1);
                                  background:rgba(255,255,255,0.03);font-size:0.75rem;color:#94a3b8;">
                      <input type="radio" name="da_lang" value="${val}"
                             style="accent-color:#0ea5e9;"> ${label}
                    </label>`;
          }).join('')}
        </div>
      </div>

      <!-- Consent -->
      <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);
                  border-radius:0.75rem;padding:0.9rem 1rem;margin-bottom:1.1rem;">
        <label style="display:flex;align-items:flex-start;gap:0.6rem;cursor:pointer;">
          <input id="da_consent" type="checkbox" required
                 style="accent-color:#0ea5e9;margin-top:0.15rem;flex-shrink:0;">
          <span style="font-size:0.72rem;color:#94a3b8;line-height:1.6;">
            أوافق على <a href="/privacy" style="color:#0ea5e9;text-decoration:underline;">سياسة الخصوصية</a>.
            أفهم أن معلوماتي الواردة أعلاه تُستخدم حصرياً للتواصل معي وتقديم الخدمة المطلوبة،
            ولن تُشارك مع أي طرف ثالث.
          </span>
        </label>
      </div>

      <div id="detailedError" style="color:#f87171;font-size:0.75rem;margin-bottom:0.75rem;display:none;"></div>

      <button type="submit" id="detailedSubmitBtn"
        style="width:100%;padding:0.75rem;border-radius:0.9rem;
               background:linear-gradient(135deg,#10b981,#059669);color:#fff;
               font-weight:700;font-size:0.85rem;border:none;cursor:pointer;
               box-shadow:0 6px 16px rgba(16,185,129,0.3);transition:opacity 0.2s;
               font-family:'Cairo',sans-serif;">
        إرسال الاستبيان
      </button>
    </form>
  </div>
</div>

<!-- ═══════════════════════════════════════ END ASSESSMENT ═══ -->
`;
    document.body.insertAdjacentHTML('beforeend', html);
  }

  // ── Render question step ───────────────────────────────────────────────────
  function renderStep(step) {
    const q = QUESTIONS[step];
    const content = document.getElementById('assessmentContent');
    const bar = document.getElementById('assessmentProgressBar');
    const label = document.getElementById('assessmentStepLabel');

    const pct = Math.round(((step) / QUESTIONS.length) * 100);
    bar.style.width = pct + '%';
    label.textContent = `السؤال ${step + 1} من ${QUESTIONS.length}`;

    // Animate out
    content.style.opacity = '0';
    content.style.transform = 'translateX(16px)';

    setTimeout(() => {
      content.innerHTML = `
        <div style="margin-bottom:1.25rem;">
          <div style="font-size:1rem;font-weight:700;color:#e2e8f0;line-height:1.5;margin-bottom:1rem;">
            ${q.text}
          </div>
          <div style="display:flex;flex-direction:column;gap:0.5rem;" id="optionsWrap">
            ${q.options.map((opt, i) => `
              <button class="qa-opt" data-idx="${i}" data-val="${opt}"
                onclick="window._assessmentSelectOption(this,'${q.id}')"
                style="text-align:right;padding:0.65rem 0.9rem;border-radius:0.75rem;
                       background:${quickAnswers[q.id] === opt ? 'rgba(14,165,233,0.15)' : 'rgba(255,255,255,0.03)'};
                       border:1px solid ${quickAnswers[q.id] === opt ? 'rgba(14,165,233,0.5)' : 'rgba(255,255,255,0.08)'};
                       color:${quickAnswers[q.id] === opt ? '#7dd3fc' : '#94a3b8'};
                       font-size:0.82rem;cursor:pointer;transition:all 0.15s;
                       font-family:'Cairo',sans-serif;width:100%;">
                ${opt}
              </button>
            `).join('')}
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:1rem;gap:0.5rem;">
          <button onclick="window._assessmentBack()"
            style="padding:0.55rem 1.25rem;border-radius:0.75rem;
                   background:rgba(255,255,255,0.05);color:#64748b;
                   border:1px solid rgba(255,255,255,0.08);cursor:pointer;
                   font-size:0.78rem;font-family:'Cairo',sans-serif;
                   display:${step === 0 ? 'none' : 'block'};">
            → السابق
          </button>
          <button id="qaNextBtn" onclick="window._assessmentNext()"
            style="flex:1;padding:0.6rem 1.25rem;border-radius:0.75rem;
                   background:linear-gradient(135deg,#0ea5e9,#0284c7);
                   color:#fff;font-weight:700;font-size:0.82rem;border:none;cursor:pointer;
                   opacity:${quickAnswers[q.id] ? '1' : '0.4'};
                   pointer-events:${quickAnswers[q.id] ? 'auto' : 'none'};
                   transition:opacity 0.2s;font-family:'Cairo',sans-serif;">
            ${step === QUESTIONS.length - 1 ? 'إنهاء وعرض التوصية ←' : 'التالي ←'}
          </button>
        </div>
      `;

      content.style.transition = 'none';
      content.style.transform = 'translateX(-16px)';
      requestAnimationFrame(() => {
        content.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        content.style.opacity = '1';
        content.style.transform = 'translateX(0)';
      });
    }, 180);
  }

  window._assessmentSelectOption = function (btn, qId) {
    const val = btn.dataset.val;
    quickAnswers[qId] = val;
    // Update styling for all options in this group
    const opts = btn.closest('#optionsWrap').querySelectorAll('.qa-opt');
    opts.forEach(o => {
      const sel = o.dataset.val === val;
      o.style.background = sel ? 'rgba(14,165,233,0.15)' : 'rgba(255,255,255,0.03)';
      o.style.border = `1px solid ${sel ? 'rgba(14,165,233,0.5)' : 'rgba(255,255,255,0.08)'}`;
      o.style.color = sel ? '#7dd3fc' : '#94a3b8';
    });
    // Enable next button
    const nextBtn = document.getElementById('qaNextBtn');
    if (nextBtn) {
      nextBtn.style.opacity = '1';
      nextBtn.style.pointerEvents = 'auto';
    }
  };

  window._assessmentNext = async function () {
    const q = QUESTIONS[currentStep];
    if (!quickAnswers[q.id]) return;

    if (currentStep < QUESTIONS.length - 1) {
      currentStep++;
      renderStep(currentStep);
    } else {
      // All answered — submit Stage 1
      await finishQuickAssessment();
    }
  };

  window._assessmentBack = function () {
    if (currentStep > 0) {
      currentStep--;
      renderStep(currentStep);
    }
  };

  // ── Finish quick assessment & show recommendation ──────────────────────────
  async function finishQuickAssessment() {
    const content = document.getElementById('assessmentContent');
    content.innerHTML = `
      <div style="text-align:center;padding:2rem 0;">
        <div style="font-size:2rem;margin-bottom:0.75rem;">⏳</div>
        <div style="color:#94a3b8;font-size:0.85rem;">جارٍ تحليل إجاباتك...</div>
      </div>`;

    // POST to backend
    try {
      if (!sessionToken) {
        const r = await fetch(`${API}/start`, { method: 'POST', headers: { 'Content-Type': 'application/json' } });
        const d = await r.json();
        sessionToken = d.sessionToken;
        safeLocalSet(LS_KEY_TOKEN, sessionToken);
      }
      const resp = await apiPost('/quick', { sessionToken, answers: quickAnswers });
      recommendation = resp.recommendation || 'information';
    } catch (_) {
      recommendation = 'information';
    }

    safeLocalSet(LS_KEY_COMPLETED, '1');
    renderRecommendation();
  }

  // ── Recommendation screen ─────────────────────────────────────────────────
  function renderRecommendation() {
    const rec = RECOMMENDATIONS[recommendation] || RECOMMENDATIONS.information;
    const bar = document.getElementById('assessmentProgressBar');
    bar.style.width = '100%';
    document.getElementById('assessmentStepLabel').textContent = 'النتيجة';

    const colorMap = {
      sky: { bg: 'rgba(14,165,233,0.12)', border: 'rgba(14,165,233,0.3)', text: '#7dd3fc', btn: 'linear-gradient(135deg,#0ea5e9,#0284c7)' },
      emerald: { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)', text: '#6ee7b7', btn: 'linear-gradient(135deg,#10b981,#059669)' },
      purple: { bg: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.3)', text: '#c4b5fd', btn: 'linear-gradient(135deg,#8b5cf6,#7c3aed)' },
      amber: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', text: '#fcd34d', btn: 'linear-gradient(135deg,#f59e0b,#d97706)' },
    };
    const c = colorMap[rec.color] || colorMap.sky;

    document.getElementById('assessmentContent').innerHTML = `
      <div style="text-align:center;padding:0.5rem 0 0.75rem;">
        <div style="font-size:2.5rem;margin-bottom:0.75rem;">${rec.icon}</div>
        <div style="font-size:1.1rem;font-weight:800;color:#e2e8f0;margin-bottom:0.6rem;">${rec.title}</div>
        <div style="background:${c.bg};border:1px solid ${c.border};border-radius:0.9rem;
                    padding:0.9rem 1.1rem;margin-bottom:1.1rem;">
          <p style="font-size:0.82rem;color:${c.text};line-height:1.7;margin:0;">${rec.desc}</p>
        </div>
        <div style="background:rgba(255,193,7,0.08);border:1px solid rgba(255,193,7,0.2);
                    border-radius:0.75rem;padding:0.7rem;margin-bottom:1.1rem;">
          <p style="font-size:0.72rem;color:#fbbf24;margin:0;line-height:1.6;">
            ⚠️ هذه التوصية مبنية على تفضيلاتك وليست تشخيصاً طبياً أو دينياً.
          </p>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.5rem;">
          <button onclick="window._assessmentCTA('${rec.ctaAction}')"
            style="width:100%;padding:0.7rem;border-radius:0.9rem;
                   background:${c.btn};color:#fff;font-weight:700;
                   font-size:0.85rem;border:none;cursor:pointer;
                   box-shadow:0 6px 16px rgba(0,0,0,0.3);font-family:'Cairo',sans-serif;">
            ${rec.cta}
          </button>
          <button onclick="window._openDetailedModal()"
            style="width:100%;padding:0.65rem;border-radius:0.9rem;
                   background:rgba(255,255,255,0.05);color:#94a3b8;
                   font-size:0.78rem;border:1px solid rgba(255,255,255,0.08);
                   cursor:pointer;font-family:'Cairo',sans-serif;">
            إكمال الاستبيان التفصيلي للحصول على خدمة مخصصة
          </button>
          <button onclick="closeAssessmentModal()"
            style="width:100%;padding:0.55rem;border-radius:0.9rem;
                   background:transparent;color:#475569;
                   font-size:0.75rem;border:none;cursor:pointer;font-family:'Cairo',sans-serif;">
            إغلاق
          </button>
        </div>
      </div>
    `;
  }

  window._assessmentCTA = function (action) {
    closeAssessmentModal();
    if (action === 'booking' || action === 'consultation' || action === 'program') {
      // Try to open existing booking modal
      if (typeof openBookingModal === 'function') {
        openBookingModal();
      } else {
        window.location.href = '/#booking';
      }
    } else {
      window.location.href = '/#services';
    }
  };

  window._openDetailedModal = function () {
    document.getElementById('assessmentModal').style.display = 'none';
    document.getElementById('detailedModal').style.display = 'block';
  };

  window.closeDetailedModal = function () {
    document.getElementById('detailedModal').style.display = 'none';
  };

  // ── Detailed form submit ───────────────────────────────────────────────────
  window.submitDetailed = async function (evt) {
    evt.preventDefault();
    const errEl = document.getElementById('detailedError');
    const submitBtn = document.getElementById('detailedSubmitBtn');
    errEl.style.display = 'none';

    const consent = document.getElementById('da_consent').checked;
    if (!consent) {
      errEl.textContent = 'يرجى الموافقة على سياسة الخصوصية للمتابعة.';
      errEl.style.display = 'block';
      return;
    }

    const contactEmail = document.getElementById('da_email').value.trim();
    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      errEl.textContent = 'البريد الإلكتروني غير صالح.';
      errEl.style.display = 'block';
      return;
    }

    submitBtn.textContent = 'جارٍ الإرسال...';
    submitBtn.disabled = true;

    if (!sessionToken) {
      sessionToken = safeLocalGet(LS_KEY_TOKEN);
    }
    if (!sessionToken) {
      // Start a new session if none
      try {
        const r = await fetch(`${API}/start`, { method: 'POST', headers: { 'Content-Type': 'application/json' } });
        const d = await r.json();
        sessionToken = d.sessionToken;
        safeLocalSet(LS_KEY_TOKEN, sessionToken);
      } catch (_) {}
    }

    const body = {
      sessionToken,
      consent: true,
      contactName: document.getElementById('da_name').value.trim() || null,
      contactEmail: contactEmail || null,
      contactPhone: document.getElementById('da_phone').value.trim() || null,
      preferredContact: (document.querySelector('input[name="da_contact"]:checked') || {}).value || null,
      preferredLanguage: (document.querySelector('input[name="da_lang"]:checked') || {}).value || null,
      preferredDay: document.getElementById('da_day').value || null,
      preferredTime: document.getElementById('da_time').value || null,
    };

    try {
      const resp = await apiPost('/detailed', body);
      if (resp.success) {
        document.getElementById('detailedForm').innerHTML = `
          <div style="text-align:center;padding:2rem 0;">
            <div style="font-size:3rem;margin-bottom:1rem;">✅</div>
            <div style="font-size:1rem;font-weight:700;color:#e2e8f0;margin-bottom:0.5rem;">
              شكراً لك!
            </div>
            <div style="font-size:0.82rem;color:#64748b;line-height:1.6;">
              ${resp.message}
            </div>
            <button onclick="closeDetailedModal()"
              style="margin-top:1.5rem;padding:0.6rem 1.5rem;border-radius:0.75rem;
                     background:rgba(255,255,255,0.05);color:#94a3b8;border:none;
                     cursor:pointer;font-family:'Cairo',sans-serif;font-size:0.82rem;">
              إغلاق
            </button>
          </div>`;
      } else {
        errEl.textContent = resp.message || 'حدث خطأ. الرجاء المحاولة مجدداً.';
        errEl.style.display = 'block';
        submitBtn.textContent = 'إرسال الاستبيان';
        submitBtn.disabled = false;
      }
    } catch (_) {
      errEl.textContent = 'تعذر الاتصال بالخادم. الرجاء المحاولة لاحقاً.';
      errEl.style.display = 'block';
      submitBtn.textContent = 'إرسال الاستبيان';
      submitBtn.disabled = false;
    }
  };

  // ── Modal open/close ───────────────────────────────────────────────────────
  function openAssessmentModal() {
    hideInvitation();
    currentStep = 0;
    quickAnswers = {};
    document.getElementById('assessmentModal').style.display = 'block';
    document.body.style.overflow = 'hidden';

    // Start session in background
    startSessionInBackground();
    renderStep(0);
  }

  window.closeAssessmentModal = function () {
    document.getElementById('assessmentModal').style.display = 'none';
    document.body.style.overflow = '';
  };

  async function startSessionInBackground() {
    if (sessionToken) return;
    try {
      const r = await fetch(`${API}/start`, { method: 'POST', headers: { 'Content-Type': 'application/json' } });
      const d = await r.json();
      sessionToken = d.sessionToken;
      safeLocalSet(LS_KEY_TOKEN, sessionToken);
    } catch (_) {}
  }

  // ── Invitation logic ───────────────────────────────────────────────────────
  function showInvitation() {
    const inv = document.getElementById('assessmentInvitation');
    if (!inv) return;
    inv.style.pointerEvents = 'auto';
    requestAnimationFrame(() => {
      inv.style.transform = 'translateY(0)';
      inv.style.opacity = '1';
    });
  }

  function hideInvitation() {
    const inv = document.getElementById('assessmentInvitation');
    if (!inv) return;
    inv.style.transform = 'translateY(120px)';
    inv.style.opacity = '0';
    inv.style.pointerEvents = 'none';
  }

  function setupInvitation() {
    // Don't show if already dismissed or completed
    if (safeLocalGet(LS_KEY_DISMISSED) || safeLocalGet(LS_KEY_COMPLETED)) return;

    setTimeout(showInvitation, INVITATION_DELAY_MS);

    document.getElementById('assessmentDismiss').addEventListener('click', () => {
      hideInvitation();
      safeLocalSet(LS_KEY_DISMISSED, '1');
    });
    document.getElementById('assessmentInviteLater').addEventListener('click', () => {
      hideInvitation();
      // Don't set dismissed — show again next session
    });
    document.getElementById('assessmentInviteStart').addEventListener('click', () => {
      openAssessmentModal();
    });
  }

  // Close modal on outside click
  function setupModalClose() {
    document.getElementById('assessmentModal').addEventListener('click', (e) => {
      if (e.target === document.getElementById('assessmentModal')) {
        closeAssessmentModal();
      }
    });
    document.getElementById('assessmentClose').addEventListener('click', () => {
      closeAssessmentModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAssessmentModal();
        closeDetailedModal();
      }
    });
  }

  // ── Expose public API ──────────────────────────────────────────────────────
  window.openAssessmentModal = openAssessmentModal;

  // ── Init ───────────────────────────────────────────────────────────────────
  function init() {
    buildHTML();
    setupInvitation();
    setupModalClose();
    // Load existing token if any
    sessionToken = safeLocalGet(LS_KEY_TOKEN);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
