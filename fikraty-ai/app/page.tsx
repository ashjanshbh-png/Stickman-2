"use client";

import { useEffect, useState } from "react";

type Language = "ar" | "en";
type Workspace = "content" | "ad";

const copy = {
  ar: {
    tagline: "أفكارك تستحق أن تُرى",
    navContent: "إنشاء محتوى",
    navAd: "إنشاء إعلان",
    library: "مكتبتي",
    help: "مركز المساعدة",
    badge: "مساحة الإبداع الذكي",
    title: "حوّل فكرتك إلى محتوى يلفت الانتباه",
    subtitle: "ابدأ بفكرة بسيطة. جهّز صورة جذابة وعناوين تساعدك على الوصول لجمهورك.",
    contentTitle: "ماذا تريد أن تنشئ اليوم؟",
    contentDesc: "اختر المسار المناسب، وسنساعدك في ترتيب فكرتك.",
    ideaLabel: "اكتب فكرتك",
    ideaPlaceholder: "مثال: لقطة مدهشة لحيوان ينجو من مطاردة...",
    platform: "اختر المنصة",
    instagram: "إنستغرام",
    facebook: "فيسبوك",
    youtube: "يوتيوب",
    x: "منصة X",
    style: "طابع المحتوى",
    cinematic: "سينمائي",
    energetic: "حماسي",
    elegant: "أنيق",
    funny: "مرح",
    generate: "جهّز أفكاري",
    safeNote: "هذه نسخة تجريبية للواجهة. لا يتم إرسال فكرتك إلى أي خدمة ذكاء اصطناعي حالياً.",
    validationIdea: "اكتب فكرتك أولاً قبل المتابعة.",
    validationProduct: "اكتب اسم المنتج أو المشروع أولاً.",
    adTitle: "أنشئ إعلاناً لمنتجك أو مشروعك",
    adDesc: "جهّز صورة إعلانية ورسالة واضحة تساعد الناس على التواصل معك.",
    productName: "اسم المنتج أو المشروع",
    productPlaceholder: "مثال: متجر لمسة للهدايا",
    category: "نوع النشاط",
    product: "منتج",
    service: "خدمة",
    digital: "منتج رقمي",
    business: "نشاط تجاري",
    contact: "وسيلة التواصل",
    whatsapp: "واتساب",
    phone: "هاتف",
    website: "موقع إلكتروني",
    adGenerate: "جهّز الإعلان",
    resultTitle: "مساحة النتيجة",
    resultEmpty: "ستظهر هنا معاينة أفكارك بعد تجهيزها.",
    resultReady: "تم تجهيز نموذج مبدئي",
    resultText: "هذه معاينة شكلية فقط. سنربط محركات التوليد بعد اعتماد التكلفة والشروط.",
    hook1: "فكرتك تستحق فرصة للظهور!",
    hook2: "اكتشف ما يجعل هذا الاختيار مختلفاً.",
    hook3: "ابدأ بخطوة صغيرة نحو شيء مميز.",
    footer: "نبني الإبداع خطوة بخطوة",
    language: "English",
    comingSoon: "قريباً",
    imagePlaceholder: "مساحة الصورة الإبداعية"
  },
  en: {
    tagline: "Your ideas deserve to be seen",
    navContent: "Create content",
    navAd: "Create an ad",
    library: "My library",
    help: "Help center",
    badge: "Your creative workspace",
    title: "Turn your idea into content that gets noticed",
    subtitle: "Start with a simple thought. Shape a visual and headlines that help you reach your audience.",
    contentTitle: "What would you like to create today?",
    contentDesc: "Choose a path and we'll help you shape your idea.",
    ideaLabel: "Describe your idea",
    ideaPlaceholder: "Example: An incredible animal escape moment...",
    platform: "Choose a platform",
    instagram: "Instagram",
    facebook: "Facebook",
    youtube: "YouTube",
    x: "X",
    style: "Creative tone",
    cinematic: "Cinematic",
    energetic: "Energetic",
    elegant: "Elegant",
    funny: "Playful",
    generate: "Prepare my ideas",
    safeNote: "Interface preview only. Your idea is not sent to any AI service yet.",
    validationIdea: "Please describe your idea before continuing.",
    validationProduct: "Please enter a product or business name first.",
    adTitle: "Create an ad for your product or business",
    adDesc: "Prepare an ad visual and a clear message that helps people contact you.",
    productName: "Product or business name",
    productPlaceholder: "Example: Lamsa Gifts Store",
    category: "Business type",
    product: "Physical product",
    service: "Service",
    digital: "Digital product",
    business: "Local business",
    contact: "Contact method",
    whatsapp: "WhatsApp",
    phone: "Phone",
    website: "Website",
    adGenerate: "Prepare my ad",
    resultTitle: "Your result space",
    resultEmpty: "Your creative preview will appear here.",
    resultReady: "Your sample is ready",
    resultText: "This is a visual mock preview. Generation providers will be connected only after cost and terms approval.",
    hook1: "Your idea deserves its moment!",
    hook2: "Discover what makes this choice different.",
    hook3: "Take one small step toward something special.",
    footer: "Building creativity, one step at a time",
    language: "العربية",
    comingSoon: "Coming soon",
    imagePlaceholder: "Creative image space"
  }
};

export default function Home() {
  const [language, setLanguage] = useState<Language>("ar");
  const [workspace, setWorkspace] = useState<Workspace>("content");
  const [platform, setPlatform] = useState("instagram");
  const [tone, setTone] = useState("cinematic");
  const [idea, setIdea] = useState("");
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("product");
  const [contact, setContact] = useState("whatsapp");
  const [generated, setGenerated] = useState(false);
  const [validationMessage, setValidationMessage] = useState("");
  const t = copy[language];
  const isArabic = language === "ar";

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
  }, [language, isArabic]);

  function switchWorkspace(next: Workspace) {
    setWorkspace(next);
    setGenerated(false);
  }

  function prepare() {
    const value = workspace === "content" ? idea.trim() : productName.trim();
    if (!value) {
      setGenerated(false);
      setValidationMessage(workspace === "content" ? t.validationIdea : t.validationProduct);
      return;
    }
    setValidationMessage("");
    setGenerated(true);
  }

  return (
    <main className="app-shell mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
      <header className="flex items-center justify-between gap-3 py-5">
        <a href="#" className="flex items-center gap-3 no-underline">
          <span className="brand-mark">ف</span>
          <span className="block">
            <span className="block text-lg font-black tracking-tight text-[#211b3a]">Fikraty <span className="text-[#7558e8]">AI</span></span>
            <span className="block text-[11px] text-[#8a879a]">{t.tagline}</span>
          </span>
        </a>
        <div className="flex items-center gap-2">
          <button className="secondary-button text-xs sm:text-sm" onClick={() => setLanguage(isArabic ? "en" : "ar")}>{t.language}</button>
          <button className="hidden rounded-xl border border-[#eceaf3] bg-white px-3 py-2 text-sm text-[#77738b] sm:block">{t.help}</button>
          <div className="grid h-10 w-10 place-items-center rounded-full bg-[#eee9ff] text-sm font-bold text-[#694bd8]">F</div>
        </div>
      </header>

      <section className="relative mt-3 overflow-hidden rounded-[28px] bg-[#21183f] px-6 py-9 text-white shadow-[0_18px_50px_rgba(39,25,83,.14)] sm:px-10 sm:py-12">
        <div className="soft-grid absolute inset-0 opacity-50" />
        <div className="absolute -end-12 -top-24 h-64 w-64 rounded-full bg-[#795ce8]/30 blur-3xl" />
        <div className="relative max-w-2xl">
          <span className="mb-4 inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-[#d8ceff]">{t.badge}</span>
          <h1 className="max-w-xl text-3xl font-black leading-[1.35] tracking-tight sm:text-5xl">{t.title}</h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#d1cbe1] sm:text-base">{t.subtitle}</p>
          <div className="mt-7 flex flex-wrap gap-2 text-xs text-[#e7e1ff]">
            <span className="rounded-full bg-white/10 px-3 py-2">✦ {isArabic ? "صور إبداعية" : "Creative visuals"}</span>
            <span className="rounded-full bg-white/10 px-3 py-2">✦ {isArabic ? "هوكات وعناوين" : "Hooks & headlines"}</span>
            <span className="rounded-full bg-white/10 px-3 py-2">✦ {isArabic ? "إعلانات ذكية" : "Smart ads"}</span>
          </div>
        </div>
        <div className="absolute bottom-5 end-8 hidden h-36 w-36 items-center justify-center rounded-[32px] border border-white/10 bg-white/[.07] text-6xl text-[#c5b7ff] md:flex">✧</div>
      </section>

      <nav className="mt-7 flex flex-wrap gap-2" aria-label="Main navigation">
        <button onClick={() => switchWorkspace("content")} aria-pressed={workspace === "content"} className="choice flex items-center gap-2 px-5 py-3 font-semibold">✦ {t.navContent}</button>
        <button onClick={() => switchWorkspace("ad")} aria-pressed={workspace === "ad"} className="choice flex items-center gap-2 px-5 py-3 font-semibold">▧ {t.navAd}</button>
        <button className="choice flex items-center gap-2 opacity-60" disabled>▤ {t.library} · {t.comingSoon}</button>
      </nav>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.12fr)_minmax(320px,.88fr)]">
        <section className="panel p-5 sm:p-7">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[.14em] text-[#8c79d8]">{isArabic ? "مساحة العمل" : "WORKSPACE"}</p>
            <h2 className="mt-2 text-xl font-extrabold">{workspace === "content" ? t.contentTitle : t.adTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-[#817d91]">{workspace === "content" ? t.contentDesc : t.adDesc}</p>
          </div>

          {workspace === "content" ? (
            <div className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-bold">{t.ideaLabel}</span>
                <textarea className="field min-h-32 resize-y" value={idea} onChange={e => { setIdea(e.target.value); setGenerated(false); }} placeholder={t.ideaPlaceholder} />
              </label>
              <div>
                <span className="mb-2 block text-sm font-bold">{t.platform}</span>
                <div className="flex flex-wrap gap-2">
                  {["instagram", "facebook", "youtube", "x"].map(value => (
                    <button key={value} className="choice" aria-pressed={platform === value} onClick={() => setPlatform(value)}>{t[value as keyof typeof t]}</button>
                  ))}
                </div>
              </div>
              <div>
                <span className="mb-2 block text-sm font-bold">{t.style}</span>
                <div className="flex flex-wrap gap-2">
                  {["cinematic", "energetic", "elegant", "funny"].map(value => (
                    <button key={value} className="choice" aria-pressed={tone === value} onClick={() => setTone(value)}>{t[value as keyof typeof t]}</button>
                  ))}
                </div>
              </div>
              <button className="primary-button w-full sm:w-auto" onClick={prepare}>✦ {t.generate}</button>
            </div>
          ) : (
            <div className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-bold">{t.productName}</span>
                <input className="field" value={productName} onChange={e => { setProductName(e.target.value); setGenerated(false); }} placeholder={t.productPlaceholder} />
              </label>
              <div>
                <span className="mb-2 block text-sm font-bold">{t.category}</span>
                <div className="flex flex-wrap gap-2">
                  {["product", "service", "digital", "business"].map(value => (
                    <button key={value} className="choice" aria-pressed={category === value} onClick={() => setCategory(value)}>{t[value as keyof typeof t]}</button>
                  ))}
                </div>
              </div>
              <div>
                <span className="mb-2 block text-sm font-bold">{t.contact}</span>
                <div className="flex flex-wrap gap-2">
                  {["whatsapp", "phone", "website"].map(value => (
                    <button key={value} className="choice" aria-pressed={contact === value} onClick={() => setContact(value)}>{t[value as keyof typeof t]}</button>
                  ))}
                </div>
              </div>
              <button className="primary-button w-full sm:w-auto" onClick={prepare}>✦ {t.adGenerate}</button>
            </div>
          )}
          {validationMessage && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{validationMessage}</p>}\n          <p className="mt-5 rounded-xl bg-[#f8f6ff] px-4 py-3 text-xs leading-6 text-[#77718f]">ⓘ {t.safeNote}</p>
        </section>

        <aside className="panel flex min-h-[420px] flex-col p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.14em] text-[#8c79d8]">{isArabic ? "معاينة مباشرة" : "LIVE PREVIEW"}</p>
              <h2 className="mt-2 text-xl font-extrabold">{t.resultTitle}</h2>
            </div>
            <span className="rounded-full bg-[#f1edff] px-3 py-1.5 text-[11px] font-bold text-[#6d50d8]">{t.comingSoon}</span>
          </div>
          <div className="soft-grid mt-5 flex min-h-48 flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#dcd5f2] bg-[#faf9ff] p-5 text-center">
            <div className="mb-3 grid h-16 w-16 place-items-center rounded-2xl bg-white text-3xl text-[#886cf0] shadow-sm">✧</div>
            {generated ? (
              <div className="w-full">
                <h3 className="font-bold text-[#4f3a9f]">{t.resultReady}</h3>
                <p className="mx-auto mt-2 max-w-xs text-xs leading-6 text-[#817d91]">{t.resultText}</p>
              </div>
            ) : (
              <>
                <p className="max-w-xs text-sm font-semibold text-[#69647e]">{t.imagePlaceholder}</p>
                <p className="mt-2 max-w-xs text-xs leading-6 text-[#9995a8]">{t.resultEmpty}</p>
              </>
            )}
          </div>
          {generated && (
            <div className="mt-4 space-y-2">
              {[t.hook1, t.hook2, t.hook3].map((hook, index) => (
                <div key={hook} className="result-card flex items-center gap-3 p-3 text-sm">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#eee9ff] text-xs font-bold text-[#6d50d8]">{index + 1}</span>
                  <span className="text-[#55516b]">{hook}</span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-5 border-t border-[#efedf4] pt-4 text-xs text-[#a09cad]">{t.footer}</div>
        </aside>
      </div>

      <footer className="py-8 text-center text-xs text-[#aaa6b6]">© 2026 Fikraty AI · {t.footer}</footer>
    </main>
  );
}