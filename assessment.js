/**
 * assessment.js — Hybrid Initial Assessment & Consultation Funnel
 * للرقية الشرعية أونلاين — التشخيص الأولي والاستبيان التفصيلي
 *
 * Light & Sky Blue Design (مطابق تماماً لهوية الموقع الرسمية: أبيض وسماوي)
 * Centered medium-size popup (نافذة متوسطة الحجم في منتصف الموقع)
 * Mandatory contact & WhatsApp ONLY (التواصل إلزامي وحصري عبر الواتساب)
 */

(function () {
  'use strict';

  // ── Config ────────────────────────────────────────────────────────────────
  const API = '/api/assessment';
  const INVITATION_DELAY_MS = 6000;    // 6 seconds delay before showing invitation
  const LS_KEY_DISMISSED = 'roa_assessment_dismissed';
  const LS_KEY_COMPLETED = 'roa_assessment_completed';
  const LS_KEY_TOKEN = 'roa_assessment_token';
  const DEFAULT_WHATSAPP_NUMBER = '447453407856'; // Official Platform WhatsApp
  const DISPLAY_WHATSAPP_NUMBER = '+44 7453 407856';

  // ── State ─────────────────────────────────────────────────────────────────
  let sessionToken = null;
  let quickAnswers = {};
  let currentStep = 0;
  let recommendation = null;

  // ── Questions ─────────────────────────────────────────────────────────────
  const QUESTIONS = [
    {
      id: 'q1',
      text: 'ما الذي دفعك إلى زيارة موقعنا اليوم؟',
      options: [
        'أبحث عن الرقية الشرعية المباشرة.',
        'أبحث عن استشارة وتوجيه شرعي.',
        'أعاني من القلق أو الضيق أو الوسواس.',
        'أعاني من مشاكل واضطرابات في النوم.',
        'أبحث عن السكينة والطمأنينة والأذكار.',
        'أريد التعرف على خدمات ورقاة الموقع.',
      ],
    },
    {
      id: 'q2',
      text: 'ما نوع الصعوبات التي ترغب في مناقشتها؟',
      options: [
        'القلق والتوتر المستمر.',
        'صعوبات النوم والكوابيس.',
        'الخوف والانزعاج غير المبرر.',
        'الإرهاق والتعب وثقل الجسد.',
        'صعوبات أسرية أو شخصية أخرى.',
        'لا توجد صعوبات محددة، أبحث عن التوجيه العام.',
      ],
    },
    {
      id: 'q3',
      text: 'منذ متى تواجه هذه الصعوبات؟',
      options: [
        'منذ أيام قليلة.',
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
        'يومياً وبشكل متواصل.',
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
        'جلسة رقية شرعية فردية ومباشرة.',
        'استشارة أولية مع راقٍ معتمد.',
        'برنامج متابعة وتحصين منزلي.',
        'معلومات وإرشادات وأذكار.',
        'أريد معرفة المزيد قبل اتخاذ القرار.',
      ],
    },
  ];

  // ── Recommendation config ─────────────────────────────────────────────────
  const RECOMMENDATIONS = {
    ruqyah: {
      icon: '🌙',
      title: 'جلسة رقية شرعية فردية ومباشرة',
      desc: 'بناءً على إجاباتك الكريمة، الخيار الأنسب لك هو حجز جلسة رقية فردية ومباشرة (صوت أو فيديو) مع أحد الرقاة المجازين والمعتمدين لدينا.',
      cta: 'حجز موعد الجلسة الآن',
      ctaAction: 'booking',
    },
    consultation: {
      icon: '💬',
      title: 'استشارة وتوجيه شرعي',
      desc: 'يبدو أنك تبحث عن التوجيه والنصح. يسعدنا تقديم استشارة شرعية وتوجيه مخصص لمساعدتك في فهم حالتك واختيار الخطوات الصحيحة.',
      cta: 'طلب استشارة موجهة',
      ctaAction: 'consultation',
    },
    program: {
      icon: '📋',
      title: 'برنامج متابعة وتحصين شامل',
      desc: 'حالتك تتناسب مع برنامج متابعة دوري يتضمن أدعية وأذكار التحصين النبوي وجلسات استماع موجهة لترسيخ السكينة والطمأنينة.',
      cta: 'التعرف على برامج المتابعة',
      ctaAction: 'program',
    },
    information: {
      icon: '📚',
      title: 'إرشادات عامة ومكتبة السكينة',
      desc: 'يسعدنا مساعدتك في التعرف على خدماتنا ومكتبة الرقية الصوتية المعتمدة ومقالات التوعية الشرعية لمساعدتك في اتخاذ القرار الأمثل.',
      cta: 'استكشف خدمات المنصة',
      ctaAction: 'explore',
    },
  };

  // ── Utilities ─────────────────────────────────────────────────────────────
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

  // ── Build & Inject HTML ────────────────────────────────────────────────────
  function buildHTML() {
    const html = `
<!-- ═══════════════════════════════════════ ASSESSMENT FUNNEL (WHITE & SKY BLUE) ═══ -->

<!-- 1. Centered Invitation Modal (Medium size, white & sky blue) -->
<div id="assessmentInvitationWrap" dir="rtl"
     style="display:none;position:fixed;inset:0;z-index:9000;
            background:rgba(15,23,42,0.55);backdrop-filter:blur(5px);
            font-family:'Cairo',sans-serif;align-items:center;justify-content:center;padding:1rem;">
  <div id="assessmentInvitationCard"
       style="background:#ffffff;border:1px solid #bae6fd;border-radius:1.5rem;
              box-shadow:0 25px 50px -12px rgba(2,132,199,0.25),0 10px 30px -5px rgba(0,0,0,0.1);
              width:100%;max-width:440px;padding:1.75rem;position:relative;
              transform:scale(0.95);opacity:0;transition:transform 0.3s cubic-bezier(.34,1.56,.64,1),opacity 0.25s ease;">

    <!-- Close button -->
    <button id="assessmentDismiss" aria-label="إغلاق"
      style="position:absolute;top:1rem;left:1rem;width:2rem;height:2rem;border-radius:50%;
             background:#f8fafc;border:1px solid #e2e8f0;color:#64748b;font-size:1rem;
             display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.15s;">
      ✕
    </button>

    <!-- Header & Icon -->
    <div style="text-align:center;margin-bottom:1.25rem;">
      <div style="width:3.25rem;height:3.25rem;border-radius:1rem;background:#e0f2fe;
                  color:#0284c7;display:inline-flex;align-items:center;justify-content:center;
                  font-size:1.5rem;margin-bottom:0.75rem;box-shadow:0 4px 12px rgba(14,165,233,0.15);">
        🌙
      </div>
      <h3 style="font-size:1.15rem;font-weight:800;color:#0c4a6e;margin:0 0 0.35rem;line-height:1.4;">
        هل ترغب في إجراء التشخيص الأولي؟
      </h3>
      <p style="font-size:0.82rem;color:#475569;margin:0;line-height:1.6;">
        أجب عن 5 أسئلة بسيطة لمساعدتنا على فهم احتياجاتك بدقة وتوجيهك إلى الخدمة الشرعية الأنسب لحالتك.
      </p>
    </div>

    <!-- Feature badges -->
    <div style="display:flex;justify-content:center;gap:0.4rem;margin-bottom:1.25rem;flex-wrap:wrap;">
      <span style="font-size:0.7rem;font-weight:700;color:#0369a1;background:#f0f9ff;
                   border:1px solid #bae6fd;padding:0.25rem 0.65rem;border-radius:9999px;">
        ⏱️ دقيقة واحدة
      </span>
      <span style="font-size:0.7rem;font-weight:700;color:#047857;background:#ecfdf5;
                   border:1px solid #a7f3d0;padding:0.25rem 0.65rem;border-radius:9999px;">
        🔒 سرية تامة
      </span>
      <span style="font-size:0.7rem;font-weight:700;color:#0284c7;background:#f0f9ff;
                   border:1px solid #bae6fd;padding:0.25rem 0.65rem;border-radius:9999px;">
        ✨ بدون تسجيل مسبق
      </span>
    </div>

    <!-- Actions -->
    <div style="display:flex;flex-direction:column;gap:0.5rem;">
      <button id="assessmentInviteStart"
        style="width:100%;padding:0.75rem;border-radius:0.875rem;
               background:#0284c7;color:#ffffff;font-weight:800;font-size:0.875rem;
               border:none;cursor:pointer;box-shadow:0 4px 14px rgba(2,132,199,0.3);
               transition:all 0.2s;font-family:'Cairo',sans-serif;">
        ابدأ التشخيص الآن
      </button>
      <button id="assessmentInviteLater"
        style="width:100%;padding:0.65rem;border-radius:0.875rem;
               background:#f8fafc;color:#64748b;font-weight:600;font-size:0.8rem;
               border:1px solid #e2e8f0;cursor:pointer;transition:all 0.15s;
               font-family:'Cairo',sans-serif;">
        لاحقاً
      </button>
    </div>

  </div>
</div>

<!-- 2. Main 5-Step Assessment Modal (White & Sky Blue, Medium size) -->
<div id="assessmentModal" dir="rtl"
     style="display:none;position:fixed;inset:0;z-index:9100;
            background:rgba(15,23,42,0.55);backdrop-filter:blur(6px);
            font-family:'Cairo',sans-serif;overflow-y:auto;padding:1rem;
            align-items:center;justify-content:center;">
  <div id="assessmentPanel"
       style="width:100%;max-width:540px;margin:auto;background:#ffffff;
              border:1px solid #e0f2fe;border-radius:1.5rem;
              box-shadow:0 25px 60px -15px rgba(2,132,199,0.25);overflow:hidden;">

    <!-- Header -->
    <div style="padding:1.25rem 1.5rem 1rem;border-bottom:1px solid #f1f5f9;
                display:flex;align-items:center;justify-content:space-between;">
      <div style="display:flex;align-items:center;gap:0.6rem;">
        <span style="display:inline-flex;padding:0.4rem;background:#e0f2fe;color:#0284c7;
                     border-radius:0.75rem;font-size:1.1rem;">🌙</span>
        <div>
          <div style="font-size:1.05rem;font-weight:800;color:#0c4a6e;">التشخيص الأولي</div>
          <div style="font-size:0.75rem;color:#64748b;">نرغب في فهم احتياجاتك لتوجيهك نحو الخدمة المناسبة</div>
        </div>
      </div>
      <button id="assessmentClose"
        style="color:#64748b;background:#f8fafc;border:1px solid #e2e8f0;
               cursor:pointer;border-radius:50%;width:2.1rem;height:2.1rem;
               display:flex;align-items:center;justify-content:center;font-size:0.9rem;">✕</button>
    </div>

    <!-- Progress bar -->
    <div id="assessmentProgressWrap" style="height:4px;background:#f0f9ff;">
      <div id="assessmentProgressBar"
           style="height:100%;background:linear-gradient(90deg,#38bdf8,#0284c7);
                  width:0%;transition:width 0.4s ease;"></div>
    </div>

    <!-- Step indicator label -->
    <div id="assessmentStepLabel"
         style="padding:0.75rem 1.5rem 0;font-size:0.75rem;color:#0284c7;font-weight:700;"></div>

    <!-- Content area -->
    <div id="assessmentContent" style="padding:1.25rem 1.5rem 1.5rem;min-height:280px;">
    </div>

  </div>
</div>

<!-- 3. Stage 2 Detailed Form (Mandatory WhatsApp & Contact) -->
<div id="detailedModal" dir="rtl"
     style="display:none;position:fixed;inset:0;z-index:9200;
            background:rgba(15,23,42,0.6);backdrop-filter:blur(6px);
            font-family:'Cairo',sans-serif;overflow-y:auto;padding:1rem;
            align-items:center;justify-content:center;">
  <div style="width:100%;max-width:560px;margin:auto;background:#ffffff;
              border:1px solid #bae6fd;border-radius:1.5rem;
              box-shadow:0 25px 60px -15px rgba(2,132,199,0.3);overflow:hidden;">

    <div style="padding:1.25rem 1.5rem 1rem;border-bottom:1px solid #f1f5f9;
                display:flex;align-items:center;justify-content:space-between;">
      <div style="display:flex;align-items:center;gap:0.6rem;">
        <span style="display:inline-flex;padding:0.4rem;background:#ecfdf5;color:#059669;
                     border-radius:0.75rem;font-size:1.1rem;">📱</span>
        <div>
          <div style="font-size:1.05rem;font-weight:800;color:#0c4a6e;">تأكيد الطلب والتواصل عبر واتساب</div>
          <div style="font-size:0.75rem;color:#64748b;">بياناتك مشفرة ومحفوظة بسرية تامة لمتابعة طلبك</div>
        </div>
      </div>
      <button onclick="closeDetailedModal()"
        style="color:#64748b;background:#f8fafc;border:1px solid #e2e8f0;
               cursor:pointer;border-radius:50%;width:2.1rem;height:2.1rem;
               display:flex;align-items:center;justify-content:center;font-size:0.9rem;">✕</button>
    </div>

    <form id="detailedForm" style="padding:1.25rem 1.5rem 1.5rem;" onsubmit="submitDetailed(event)">

      <!-- WhatsApp Notice Banner with Official Number -->
      <div style="background:#ecfdf5;border:1.5px solid #a7f3d0;border-radius:1rem;
                  padding:0.9rem 1.1rem;margin-bottom:1.25rem;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:0.5rem;">
            <span style="font-size:1.4rem;">💬</span>
            <div>
              <div style="font-size:0.82rem;font-weight:800;color:#065f46;">واتساب المنصة الرسمي المعتمد:</div>
              <div style="font-size:0.72rem;color:#047857;">للتواصل والمتابعة المباشرة مع الرقاة</div>
            </div>
          </div>
          <a href="https://wa.me/447453407856" target="_blank" dir="ltr"
             style="font-size:0.88rem;font-weight:800;color:#047857;background:#ffffff;
                    border:1px solid #6ee7b7;padding:0.3rem 0.75rem;border-radius:0.6rem;
                    text-decoration:none;display:inline-flex;align-items:center;gap:0.35rem;box-shadow:0 2px 6px rgba(16,185,129,0.15);">
            <span>+44 7453 407856</span>
          </a>
        </div>
      </div>

      <!-- Mandatory Contact Fields -->
      <div style="margin-bottom:1.25rem;">
        <label style="display:block;font-size:0.78rem;font-weight:700;color:#0c4a6e;margin-bottom:0.35rem;">
          الاسم الكريم <span style="color:#e11d48;">*</span>
        </label>
        <input id="da_name" type="text" required placeholder="مثال: عبد الله أحمد"
          style="width:100%;background:#ffffff;border:1.5px solid #cbd5e1;
                 border-radius:0.75rem;padding:0.65rem 0.85rem;color:#0f172a;font-size:0.85rem;
                 font-family:'Cairo',sans-serif;outline:none;box-sizing:border-box;transition:border-color 0.2s;"
          onfocus="this.style.borderColor='#0284c7'" onblur="this.style.borderColor='#cbd5e1'">
      </div>

      <div style="margin-bottom:1.25rem;">
        <label style="display:block;font-size:0.78rem;font-weight:700;color:#0c4a6e;margin-bottom:0.35rem;display:flex;justify-content:space-between;align-items:center;">
          <span>رقم الواتساب الخاص بك للتواصل وتأكيد الطلب <span style="color:#e11d48;">*</span></span>
          <span style="font-size:0.7rem;color:#059669;font-weight:600;">(مطلوب لإتمام الطلب)</span>
        </label>
        <input id="da_phone" type="tel" required dir="ltr" placeholder="+44 7453 407856 أو رقم هاتفك مع رمز الدولة"
          style="width:100%;background:#ffffff;border:1.5px solid #cbd5e1;
                 border-radius:0.75rem;padding:0.65rem 0.85rem;color:#0f172a;font-size:0.85rem;text-align:left;
                 font-family:'Cairo',sans-serif;outline:none;box-sizing:border-box;transition:border-color 0.2s;"
          onfocus="this.style.borderColor='#0284c7'" onblur="this.style.borderColor='#cbd5e1'">
        <p style="font-size:0.7rem;color:#64748b;margin:0.3rem 0 0;">
          سنقوم بمراسلتك وتأكيد حجزك عبر الواتساب من الرقم الرسمي <strong dir="ltr" style="color:#0284c7;">+44 7453 407856</strong>.
        </p>
      </div>

      <!-- Schedule Preferences -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;margin-bottom:1.25rem;">
        <div>
          <label style="display:block;font-size:0.75rem;font-weight:700;color:#0c4a6e;margin-bottom:0.35rem;">
            اليوم المفضل
          </label>
          <select id="da_day"
            style="width:100%;background:#ffffff;border:1.5px solid #cbd5e1;
                   border-radius:0.75rem;padding:0.6rem 0.75rem;color:#0f172a;font-size:0.8rem;
                   font-family:'Cairo',sans-serif;outline:none;box-sizing:border-box;">
            <option value="">أي يوم متاح</option>
            <option>اليوم أو غداً (عاجل)</option>
            <option>السبت</option><option>الأحد</option><option>الاثنين</option>
            <option>الثلاثاء</option><option>الأربعاء</option><option>الخميس</option><option>الجمعة</option>
          </select>
        </div>
        <div>
          <label style="display:block;font-size:0.75rem;font-weight:700;color:#0c4a6e;margin-bottom:0.35rem;">
            الوقت المفضل للتواصل
          </label>
          <select id="da_time"
            style="width:100%;background:#ffffff;border:1.5px solid #cbd5e1;
                   border-radius:0.75rem;padding:0.6rem 0.75rem;color:#0f172a;font-size:0.8rem;
                   font-family:'Cairo',sans-serif;outline:none;box-sizing:border-box;">
            <option value="">أي وقت مناسب</option>
            <option>صباحاً (8 ص - 12 م)</option>
            <option>ظهراً (12 م - 4 م)</option>
            <option>مساءً (4 م - 8 م)</option>
            <option>ليلاً (8 م - 11 م)</option>
          </select>
        </div>
      </div>

      <!-- Preferred Language -->
      <div style="margin-bottom:1.25rem;">
        <label style="display:block;font-size:0.75rem;font-weight:700;color:#0c4a6e;margin-bottom:0.4rem;">
          لغة التواصل المفضلة
        </label>
        <div style="display:flex;gap:0.5rem;">
          <label style="cursor:pointer;display:flex;align-items:center;gap:0.4rem;padding:0.4rem 0.8rem;
                        border-radius:9999px;border:1px solid #bae6fd;background:#f0f9ff;font-size:0.78rem;color:#0369a1;font-weight:700;">
            <input type="radio" name="da_lang" value="ar" checked style="accent-color:#0284c7;"> العربية
          </label>
          <label style="cursor:pointer;display:flex;align-items:center;gap:0.4rem;padding:0.4rem 0.8rem;
                        border-radius:9999px;border:1px solid #e2e8f0;background:#ffffff;font-size:0.78rem;color:#475569;">
            <input type="radio" name="da_lang" value="fr" style="accent-color:#0284c7;"> الفرنسية
          </label>
          <label style="cursor:pointer;display:flex;align-items:center;gap:0.4rem;padding:0.4rem 0.8rem;
                        border-radius:9999px;border:1px solid #e2e8f0;background:#ffffff;font-size:0.78rem;color:#475569;">
            <input type="radio" name="da_lang" value="en" style="accent-color:#0284c7;"> الإنجليزية
          </label>
        </div>
      </div>

      <!-- Consent Checkbox -->
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:0.75rem;
                  padding:0.85rem 1rem;margin-bottom:1.25rem;">
        <label style="display:flex;align-items:flex-start;gap:0.6rem;cursor:pointer;">
          <input id="da_consent" type="checkbox" required
                 style="accent-color:#0284c7;margin-top:0.15rem;width:1.1rem;height:1.1rem;flex-shrink:0;">
          <span style="font-size:0.74rem;color:#475569;line-height:1.6;">
            أوافق على سياسة الخصوصية وأفهم أن رقم الواتساب يُستخدم حصرياً للتواصل معي وتأكيد الجلسة في سرية تامة دون مشاركته مع أي طرف.
          </span>
        </label>
      </div>

      <div id="detailedError" style="color:#e11d48;font-size:0.78rem;font-weight:700;margin-bottom:0.85rem;display:none;"></div>

      <button type="submit" id="detailedSubmitBtn"
        style="width:100%;padding:0.8rem;border-radius:0.875rem;
               background:#0284c7;color:#ffffff;font-weight:800;font-size:0.9rem;
               border:none;cursor:pointer;box-shadow:0 6px 18px rgba(2,132,199,0.3);
               transition:all 0.2s;font-family:'Cairo',sans-serif;display:flex;align-items:center;justify-content:center;gap:0.5rem;">
        <span>📱 تأكيد وإرسال الطلب عبر واتساب</span>
      </button>

    </form>
  </div>
</div>
<!-- ═══════════════════════════════════════ END HTML ═══ -->
`;
    document.body.insertAdjacentHTML('beforeend', html);
  }

  // ── Render Question Step (White & Sky Blue Options) ────────────────────────
  function renderStep(step) {
    const q = QUESTIONS[step];
    const content = document.getElementById('assessmentContent');
    const bar = document.getElementById('assessmentProgressBar');
    const label = document.getElementById('assessmentStepLabel');

    const pct = Math.round(((step + 1) / QUESTIONS.length) * 100);
    bar.style.width = pct + '%';
    label.textContent = `السؤال ${step + 1} من ${QUESTIONS.length}`;

    content.style.opacity = '0';
    content.style.transform = 'translateX(12px)';

    setTimeout(() => {
      content.innerHTML = `
        <div style="margin-bottom:1.5rem;">
          <div style="font-size:1.05rem;font-weight:800;color:#0c4a6e;line-height:1.5;margin-bottom:1.1rem;">
            ${q.text}
          </div>
          <div style="display:flex;flex-direction:column;gap:0.55rem;" id="optionsWrap">
            ${q.options.map((opt, i) => {
              const isSelected = quickAnswers[q.id] === opt;
              return `
              <button class="qa-opt" data-idx="${i}" data-val="${opt}"
                onclick="window._assessmentSelectOption(this,'${q.id}')"
                style="text-align:right;padding:0.75rem 1rem;border-radius:0.875rem;
                       background:${isSelected ? '#e0f2fe' : '#f8fafc'};
                       border:${isSelected ? '2px solid #0284c7' : '1.5px solid #e2e8f0'};
                       color:${isSelected ? '#0369a1' : '#334155'};
                       font-weight:${isSelected ? '700' : '500'};
                       font-size:0.85rem;cursor:pointer;transition:all 0.15s;
                       font-family:'Cairo',sans-serif;width:100%;display:flex;align-items:center;justify-content:space-between;">
                <span>${opt}</span>
                <span class="qa-indicator" style="width:1.2rem;height:1.2rem;border-radius:50%;
                            border:${isSelected ? 'none' : '1.5px solid #cbd5e1'};
                            background:${isSelected ? '#0284c7' : '#ffffff'};
                            display:inline-flex;align-items:center;justify-content:center;
                            color:#ffffff;font-size:0.75rem;shrink:0;">
                  ${isSelected ? '✓' : ''}
                </span>
              </button>
            `;}).join('')}
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:1.25rem;gap:0.6rem;">
          <button onclick="window._assessmentBack()"
            style="padding:0.6rem 1.25rem;border-radius:0.75rem;
                   background:#f1f5f9;color:#475569;font-weight:600;
                   border:1px solid #e2e8f0;cursor:pointer;font-size:0.8rem;
                   font-family:'Cairo',sans-serif;display:${step === 0 ? 'none' : 'block'};">
            → السابق
          </button>
          <button id="qaNextBtn" onclick="window._assessmentNext()"
            style="flex:1;padding:0.65rem 1.25rem;border-radius:0.75rem;
                   background:#0284c7;color:#ffffff;font-weight:800;font-size:0.85rem;
                   border:none;cursor:pointer;box-shadow:0 4px 12px rgba(2,132,199,0.25);
                   opacity:${quickAnswers[q.id] ? '1' : '0.45'};
                   pointer-events:${quickAnswers[q.id] ? 'auto' : 'none'};
                   transition:all 0.2s;font-family:'Cairo',sans-serif;">
            ${step === QUESTIONS.length - 1 ? 'إنهاء وعرض التوجيه المناسب ←' : 'التالي ←'}
          </button>
        </div>
      `;

      content.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      content.style.opacity = '1';
      content.style.transform = 'translateX(0)';
    }, 120);
  }

  window._assessmentSelectOption = function (btn, qId) {
    const val = btn.dataset.val;
    quickAnswers[qId] = val;

    const opts = btn.closest('#optionsWrap').querySelectorAll('.qa-opt');
    opts.forEach(o => {
      const sel = o.dataset.val === val;
      o.style.background = sel ? '#e0f2fe' : '#f8fafc';
      o.style.border = sel ? '2px solid #0284c7' : '1.5px solid #e2e8f0';
      o.style.color = sel ? '#0369a1' : '#334155';
      o.style.fontWeight = sel ? '700' : '500';
      const ind = o.querySelector('.qa-indicator');
      if (ind) {
        ind.style.background = sel ? '#0284c7' : '#ffffff';
        ind.style.border = sel ? 'none' : '1.5px solid #cbd5e1';
        ind.textContent = sel ? '✓' : '';
      }
    });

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
      await finishQuickAssessment();
    }
  };

  window._assessmentBack = function () {
    if (currentStep > 0) {
      currentStep--;
      renderStep(currentStep);
    }
  };

  // ── Finish Stage 1 & Show Recommendation ──────────────────────────────────
  async function finishQuickAssessment() {
    const content = document.getElementById('assessmentContent');
    content.innerHTML = `
      <div style="text-align:center;padding:3rem 1rem;">
        <div style="font-size:2.5rem;margin-bottom:0.75rem;animation:pulse 1s infinite;">⏳</div>
        <div style="font-size:1rem;font-weight:800;color:#0c4a6e;margin-bottom:0.35rem;">جارٍ تحليل إجاباتك...</div>
        <div style="color:#64748b;font-size:0.8rem;">نحدد الخدمة والتوجيه الشرعي الأنسب لك</div>
      </div>`;

    try {
      if (!sessionToken) {
        const r = await fetch(`${API}/start`, { method: 'POST', headers: { 'Content-Type': 'application/json' } });
        const d = await r.json();
        sessionToken = d.sessionToken;
        safeLocalSet(LS_KEY_TOKEN, sessionToken);
      }
      const resp = await apiPost('/quick', { sessionToken, answers: quickAnswers });
      recommendation = resp.recommendation || 'ruqyah';
    } catch (_) {
      recommendation = 'ruqyah';
    }

    safeLocalSet(LS_KEY_COMPLETED, '1');
    renderRecommendation();
  }

  // ── Render Recommendation Screen (White & Sky Blue) ──────────────────────
  function renderRecommendation() {
    const rec = RECOMMENDATIONS[recommendation] || RECOMMENDATIONS.ruqyah;
    const bar = document.getElementById('assessmentProgressBar');
    bar.style.width = '100%';
    document.getElementById('assessmentStepLabel').textContent = 'النتيجة والتوجيه المقترح';

    const waText = encodeURIComponent(`السلام عليكم ورحمة الله، قمت بإجراء التشخيص الأولي على الموقع وأرغب في المتابعة بخصوص: ${rec.title}`);
    const directWaUrl = `https://wa.me/${DEFAULT_WHATSAPP_NUMBER}?text=${waText}`;

    document.getElementById('assessmentContent').innerHTML = `
      <div style="text-align:center;padding:0.5rem 0;">
        <div style="width:3.5rem;height:3.5rem;border-radius:1rem;background:#e0f2fe;color:#0284c7;
                    display:inline-flex;align-items:center;justify-content:center;font-size:1.75rem;margin-bottom:0.75rem;">
          ${rec.icon}
        </div>
        <h4 style="font-size:1.15rem;font-weight:900;color:#0c4a6e;margin:0 0 0.65rem;">
          ${rec.title}
        </h4>

        <!-- Recommendation description card -->
        <div style="background:#f0f9ff;border:1.5px solid #bae6fd;border-radius:1rem;
                    padding:1rem 1.25rem;margin-bottom:1rem;text-align:right;">
          <p style="font-size:0.85rem;color:#0369a1;line-height:1.7;margin:0;">
            ${rec.desc}
          </p>
        </div>

        <!-- Disclaimer -->
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:0.75rem;
                    padding:0.65rem 0.85rem;margin-bottom:1.25rem;text-align:right;">
          <p style="font-size:0.72rem;color:#92400e;margin:0;line-height:1.5;">
            ⚠️ <strong>تنبيه شرعي وطبي:</strong> هذا التوجيه مبني على تفضيلاتك ورغبتك الشخصية، وليس تشخيصاً طبياً أو نفسياً أو جزماً بأمر غيبي.
          </p>
        </div>

        <!-- Actions -->
        <div style="display:flex;flex-direction:column;gap:0.6rem;">
          <!-- Primary CTA (Direct Booking Modal or action) -->
          <button onclick="window._assessmentCTA('${rec.ctaAction}')"
            style="width:100%;padding:0.75rem;border-radius:0.875rem;
                   background:#0284c7;color:#ffffff;font-weight:800;font-size:0.9rem;
                   border:none;cursor:pointer;box-shadow:0 4px 14px rgba(2,132,199,0.3);
                   transition:all 0.2s;font-family:'Cairo',sans-serif;">
            ${rec.cta}
          </button>

          <!-- Direct WhatsApp Button -->
          <a href="${directWaUrl}" target="_blank"
            style="width:100%;padding:0.75rem;border-radius:0.875rem;
                   background:#10b981;color:#ffffff;font-weight:800;font-size:0.85rem;
                   text-decoration:none;display:flex;align-items:center;justify-content:center;gap:0.5rem;
                   box-shadow:0 4px 12px rgba(16,185,129,0.25);box-sizing:border-box;">
            <span>💬 تواصل مباشرة عبر واتساب (+44 7453 407856)</span>
          </a>

          <!-- Stage 2 detailed form CTA -->
          <button onclick="window._openDetailedModal()"
            style="width:100%;padding:0.65rem;border-radius:0.875rem;
                   background:#f0f9ff;color:#0369a1;font-weight:700;font-size:0.8rem;
                   border:1px solid #bae6fd;cursor:pointer;font-family:'Cairo',sans-serif;">
            تأكيد موعدك بالتفصيل وإرسال رقم الواتساب
          </button>

          <button onclick="closeAssessmentModal()"
            style="width:100%;padding:0.45rem;border:none;background:transparent;
                   color:#64748b;font-size:0.75rem;cursor:pointer;font-family:'Cairo',sans-serif;">
            إغلاق
          </button>
        </div>
      </div>
    `;
  }

  window._assessmentCTA = function (action) {
    closeAssessmentModal();
    if (action === 'booking' || action === 'consultation' || action === 'program') {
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
    const det = document.getElementById('detailedModal');
    det.style.display = 'flex';
  };

  window.closeDetailedModal = function () {
    document.getElementById('detailedModal').style.display = 'none';
  };

  // ── Stage 2: Detailed Submit (Mandatory Contact & WhatsApp) ────────────────
  window.submitDetailed = async function (evt) {
    evt.preventDefault();
    const errEl = document.getElementById('detailedError');
    const submitBtn = document.getElementById('detailedSubmitBtn');
    errEl.style.display = 'none';

    const consent = document.getElementById('da_consent').checked;
    if (!consent) {
      errEl.textContent = 'يرجى الموافقة على استخدام رقم الواتساب للتواصل للمتابعة.';
      errEl.style.display = 'block';
      return;
    }

    const contactName = document.getElementById('da_name').value.trim();
    const contactPhone = document.getElementById('da_phone').value.trim();

    if (!contactName) {
      errEl.textContent = 'الاسم الكريم مطلوب لإتمام الطلب.';
      errEl.style.display = 'block';
      document.getElementById('da_name').focus();
      return;
    }

    if (!contactPhone) {
      errEl.textContent = 'رقم الواتساب مطلوب للتواصل وتأكيد الموعد.';
      errEl.style.display = 'block';
      document.getElementById('da_phone').focus();
      return;
    }

    submitBtn.textContent = 'جارٍ إرسال وتأكيد الطلب...';
    submitBtn.disabled = true;

    if (!sessionToken) {
      sessionToken = safeLocalGet(LS_KEY_TOKEN);
    }
    if (!sessionToken) {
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
      contactName,
      contactPhone,
      preferredContact: 'whatsapp', // Strictly WhatsApp only
      preferredLanguage: (document.querySelector('input[name="da_lang"]:checked') || {}).value || 'ar',
      preferredDay: document.getElementById('da_day').value || null,
      preferredTime: document.getElementById('da_time').value || null,
    };

    try {
      const resp = await apiPost('/detailed', body);
      if (resp.success) {
        const waMsg = encodeURIComponent(`السلام عليكم، أنا ${contactName}، قمت بملء استبيان التشخيص الأولي على المنصة ورقمي للتواصل هو ${contactPhone}. أرغب في تأكيد الموعد.`);
        const directWaLink = `https://wa.me/${DEFAULT_WHATSAPP_NUMBER}?text=${waMsg}`;

        document.getElementById('detailedForm').innerHTML = `
          <div style="text-align:center;padding:2rem 0.5rem;">
            <div style="width:4rem;height:4rem;border-radius:50%;background:#ecfdf5;color:#059669;
                        display:inline-flex;align-items:center;justify-content:center;font-size:2rem;margin-bottom:1rem;">
              ✓
            </div>
            <h4 style="font-size:1.2rem;font-weight:900;color:#0c4a6e;margin:0 0 0.5rem;">
              تم استلام طلبك بنجاح!
            </h4>
            <p style="font-size:0.85rem;color:#475569;line-height:1.7;margin:0 0 1.5rem;">
              شكراً لك أخي / أختي الكريمة <strong>${contactName}</strong>.<br>
              سيقوم أحد الرقاة أو المشرفين بالتواصل معك عبر الواتساب على رقمك <strong>${contactPhone}</strong> من رقم المنصة الرسمي: <strong dir="ltr" style="color:#059669;">+44 7453 407856</strong> في أقرب وقت.
            </p>

            <a href="${directWaLink}" target="_blank"
              style="display:inline-flex;align-items:center;justify-content:center;gap:0.5rem;
                     width:100%;padding:0.8rem;border-radius:0.875rem;
                     background:#10b981;color:#ffffff;font-weight:800;font-size:0.9rem;
                     text-decoration:none;box-shadow:0 4px 14px rgba(16,185,129,0.3);box-sizing:border-box;">
              <span>💬 فتح محادثة الواتساب (+44 7453 407856) فوراً</span>
            </a>

            <button onclick="closeDetailedModal()"
              style="margin-top:0.75rem;width:100%;padding:0.6rem;border-radius:0.875rem;
                     background:#f1f5f9;color:#64748b;border:1px solid #e2e8f0;
                     cursor:pointer;font-family:'Cairo',sans-serif;font-size:0.8rem;font-weight:600;">
              إغلاق
            </button>
          </div>`;
      } else {
        errEl.textContent = resp.message || 'حدث خطأ أثناء الإرسال. يرجى المحاولة ثانية.';
        errEl.style.display = 'block';
        submitBtn.textContent = '📱 تأكيد وإرسال الطلب عبر واتساب';
        submitBtn.disabled = false;
      }
    } catch (_) {
      errEl.textContent = 'تعذر الاتصال بالخادم. يرجى المحاولة لاحقاً.';
      errEl.style.display = 'block';
      submitBtn.textContent = '📱 تأكيد وإرسال الطلب عبر واتساب';
      submitBtn.disabled = false;
    }
  };

  // ── Open / Close Modals ───────────────────────────────────────────────────
  function openAssessmentModal() {
    hideInvitation();
    currentStep = 0;
    quickAnswers = {};
    const m = document.getElementById('assessmentModal');
    m.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    startSessionInBackground();
    renderStep(0);
  }

  window.closeAssessmentModal = function () {
    const m = document.getElementById('assessmentModal');
    m.style.display = 'none';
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

  // ── Centered Invitation Logic ─────────────────────────────────────────────
  function showInvitation() {
    const wrap = document.getElementById('assessmentInvitationWrap');
    const card = document.getElementById('assessmentInvitationCard');
    if (!wrap || !card) return;

    wrap.style.display = 'flex';
    requestAnimationFrame(() => {
      card.style.transform = 'scale(1)';
      card.style.opacity = '1';
    });
  }

  function hideInvitation() {
    const wrap = document.getElementById('assessmentInvitationWrap');
    const card = document.getElementById('assessmentInvitationCard');
    if (!wrap || !card) return;

    card.style.transform = 'scale(0.95)';
    card.style.opacity = '0';
    setTimeout(() => {
      wrap.style.display = 'none';
    }, 250);
  }

  function setupInvitation() {
    if (safeLocalGet(LS_KEY_DISMISSED) || safeLocalGet(LS_KEY_COMPLETED)) return;

    setTimeout(showInvitation, INVITATION_DELAY_MS);

    document.getElementById('assessmentDismiss').addEventListener('click', () => {
      hideInvitation();
      safeLocalSet(LS_KEY_DISMISSED, '1');
    });
    document.getElementById('assessmentInviteLater').addEventListener('click', () => {
      hideInvitation();
    });
    document.getElementById('assessmentInviteStart').addEventListener('click', () => {
      openAssessmentModal();
    });
  }

  function setupModalClose() {
    // Backdrop clicks
    document.getElementById('assessmentInvitationWrap').addEventListener('click', (e) => {
      if (e.target === document.getElementById('assessmentInvitationWrap')) {
        hideInvitation();
      }
    });

    document.getElementById('assessmentModal').addEventListener('click', (e) => {
      if (e.target === document.getElementById('assessmentModal')) {
        closeAssessmentModal();
      }
    });

    document.getElementById('detailedModal').addEventListener('click', (e) => {
      if (e.target === document.getElementById('detailedModal')) {
        closeDetailedModal();
      }
    });

    document.getElementById('assessmentClose').addEventListener('click', () => {
      closeAssessmentModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        hideInvitation();
        closeAssessmentModal();
        closeDetailedModal();
      }
    });
  }

  // ── Public Global API ─────────────────────────────────────────────────────
  window.openAssessmentModal = openAssessmentModal;

  // ── Init ──────────────────────────────────────────────────────────────────
  function init() {
    buildHTML();
    setupInvitation();
    setupModalClose();
    sessionToken = safeLocalGet(LS_KEY_TOKEN);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
