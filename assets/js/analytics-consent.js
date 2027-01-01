/* Capital: page-view analytics only, on expressly allowlisted public reading pages.
 * No quiz, individual result/type, legal, query/hash, or off-origin route can load GTM.
 * No storage/transmission of assessment answers, scores, user identifiers or PII here.
 */
(() => {
  "use strict";
  const GTM = "GTM-WVS8Q28Z";
  const GA4 = "G-HM3R7HK297";
  const KEY = "capital-analytics-consent-v1";
  const DISABLE = "ga-disable-" + GA4;
  const SAFE_ORIGIN = "https://cog-tech.github.io";
  const SAFE_ROUTE = /^\/Capital\/(en|es|fr|ar|hi|bn|pt|ru|id|zh-hans|zh-hant|fil)\/(theory|resources|types)\.html$/;
  const COPY = {
    en: ["Analytics preferences","Optional Google Analytics measures page visits on public information pages only. It may use cookies and technical browser information. We never send assessment answers or results to Google.","Allow analytics","No thanks","Withdraw consent","Analytics blocked by your privacy preference."],
    es: ["Preferencias de analítica","Google Analytics, de forma opcional, mide visitas solo en páginas informativas públicas. Puede usar cookies e información técnica del navegador. Nunca enviamos a Google tus respuestas ni resultados.","Permitir analítica","No, gracias","Retirar consentimiento","Tu preferencia de privacidad bloquea la analítica."],
    fr: ["Préférences d’analyse","Google Analytics, facultatif, mesure les visites sur les pages publiques d’information uniquement. Il peut utiliser des cookies et des informations techniques du navigateur. Nous n’envoyons jamais vos réponses ni vos résultats à Google.","Autoriser les statistiques","Non merci","Retirer le consentement","Votre préférence de confidentialité bloque les statistiques."],
    ar: ["تفضيلات التحليلات","يقيس Google Analytics الزيارات اختيارياً على صفحات المعلومات العامة فقط. قد يستخدم ملفات تعريف الارتباط ومعلومات المتصفح التقنية. لا نرسل إجابات تقييمك أو نتائجك إلى Google أبداً.","السماح بالتحليلات","لا، شكراً","سحب الموافقة","تفضيل الخصوصية يمنع التحليلات."],
    hi: ["विश्लेषण प्राथमिकताएँ","वैकल्पिक Google Analytics केवल सार्वजनिक जानकारी वाले पृष्ठों की विज़िट मापता है। यह कुकी और ब्राउज़र की तकनीकी जानकारी इस्तेमाल कर सकता है। हम आपके आकलन के उत्तर या परिणाम Google को कभी नहीं भेजते।","विश्लेषण की अनुमति दें","नहीं, धन्यवाद","सहमति वापस लें","आपकी गोपनीयता प्राथमिकता विश्लेषण को रोकती है।"],
    bn: ["বিশ্লেষণ পছন্দ","ঐচ্ছিক Google Analytics শুধু জনসাধারণের তথ্য পৃষ্ঠার ভিজিট পরিমাপ করে। এটি কুকি ও ব্রাউজারের প্রযুক্তিগত তথ্য ব্যবহার করতে পারে। আপনার মূল্যায়নের উত্তর বা ফলাফল আমরা কখনও Google-এ পাঠাই না।","বিশ্লেষণের অনুমতি দিন","না, ধন্যবাদ","সম্মতি প্রত্যাহার করুন","আপনার গোপনীয়তা পছন্দ বিশ্লেষণ বন্ধ রেখেছে।"],
    pt: ["Preferências de análise","O Google Analytics opcional mede visitas apenas nas páginas públicas de informação. Pode usar cookies e informações técnicas do navegador. Nunca enviamos as respostas da sua avaliação nem os seus resultados à Google.","Permitir análise","Não, obrigado","Retirar consentimento","A sua preferência de privacidade bloqueia a análise."],
    ru: ["Настройки аналитики","Необязательная служба Google Analytics измеряет посещения только публичных информационных страниц. Она может использовать cookie и технические сведения браузера. Мы никогда не отправляем в Google ответы или результаты вашей оценки.","Разрешить аналитику","Нет, спасибо","Отозвать согласие","Ваши настройки конфиденциальности блокируют аналитику."],
    id: ["Preferensi analitik","Google Analytics opsional mengukur kunjungan hanya pada halaman informasi publik. Layanan ini dapat menggunakan cookie dan informasi teknis browser. Kami tidak pernah mengirimkan jawaban atau hasil penilaian Anda ke Google.","Izinkan analitik","Tidak, terima kasih","Tarik persetujuan","Preferensi privasi Anda memblokir analitik."],
    "zh-hans": ["分析偏好","可选的 Google Analytics 仅统计公共信息页面的访问，可能使用 Cookie 和浏览器技术信息。我们绝不会向 Google 发送您的测评答案或结果。","允许分析","不用，谢谢","撤回同意","您的隐私偏好已阻止分析。"],
    "zh-hant": ["分析偏好","可選的 Google Analytics 僅統計公開資訊頁面的瀏覽，可能使用 Cookie 與瀏覽器技術資訊。我們絕不向 Google 傳送您的評估答案或結果。","允許分析","不用，謝謝","撤回同意","您的隱私偏好已阻擋分析。"],
    fil: ["Mga kagustuhan sa analytics","Sinusukat ng opsyonal na Google Analytics ang mga pagbisita sa mga pampublikong pahina ng impormasyon lamang. Maaari itong gumamit ng cookies at teknikal na impormasyon ng browser. Hindi namin ipinapadala sa Google ang iyong mga sagot o resulta sa pagsusuri.","Payagan ang analytics","Hindi, salamat","Bawiin ang pahintulot","Hinarang ng iyong kagustuhan sa privacy ang analytics."]
  };
  const text = COPY[String(document.documentElement.lang || "en").toLowerCase()] || COPY.en;
  let loaded = false;
  let script = null;
  window[DISABLE] = true;

  const privacyBlocked = () =>
    navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack]
      .some(v => v === "1" || String(v || "").toLowerCase() === "yes");

  function safeReferrer() {
    if (!document.referrer) return true;
    try {
      const ref = new URL(document.referrer);
      if (ref.search || ref.hash || ref.username || ref.password) return false;
      if (ref.origin === SAFE_ORIGIN) return SAFE_ROUTE.test(ref.pathname);
      // Do not allow a full external referrer path to be sent to the container.
      return (ref.protocol === "https:" || ref.protocol === "http:") && ref.pathname === "/";
    } catch { return false; }
  }

  function safePage() {
    return location.origin === SAFE_ORIGIN && SAFE_ROUTE.test(location.pathname) &&
      !location.search && !location.hash && safeReferrer();
  }

  function preference() {
    try { return localStorage.getItem(KEY); } catch { return null; }
  }

  function storeChoice(value) {
    try {
      localStorage.setItem(KEY, value);
      return localStorage.getItem(KEY) === value;
    } catch { return false; }
  }

  function start() {
    if (loaded || privacyBlocked() || !safePage() || preference() !== "granted") return;
    if (document.querySelector('script[src*="googletagmanager.com/gtm.js"]')) return;
    const canonicalPage = SAFE_ORIGIN + location.pathname;
    // Queue Consent Mode exclusively in local memory before loading the one container.
    // Analytics permitted; advertising/personalization always denied.
    window.dataLayer = window.dataLayer || [];
    function gtag(){ window.dataLayer.push(arguments); }
    gtag("consent", "default", {
      analytics_storage: "granted", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied"
    });
    gtag("set", {
      page_location: canonicalPage, page_referrer: "",
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_prefix: "capital", cookie_path: "/Capital/"
    });
    window.dataLayer.push({"gtm.start": Date.now(), event: "gtm.js"});
    window[DISABLE] = false;
    script = document.createElement("script");
    script.async = true;
    script.id = "capital-analytics-gtm";
    script.referrerPolicy = "no-referrer";
    script.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM;
    loaded = true;
    document.head.appendChild(script);
  }

  function stopAndReload() {
    window[DISABLE] = true;
    if (!loaded) return;
    if (script) script.remove();
    // Removing the loader alone cannot unload downloaded JS. Reload after the
    // persisted denial, with no Google request on the new page.
    location.reload();
  }

  function make(tag, label) {
    const el = document.createElement(tag);
    if (label) el.textContent = label;
    return el;
  }

  const footer = document.querySelector(".site-footer .container");
  if (!footer) return;
  const wrapper = make("div");
  wrapper.className = "capital-analytics-control";
  const toggle = make("button", text[0]);
  toggle.type = "button";
  toggle.className = "capital-analytics-settings";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "capital-analytics-panel");
  const panel = make("section");
  panel.id = "capital-analytics-panel";
  panel.className = "capital-analytics-panel";
  panel.setAttribute("aria-label", text[0]);
  panel.hidden = true;
  const intro = make("p", text[1]);
  const state = make("p");
  state.setAttribute("role", "status");
  const allow = make("button", text[2]);
  const deny = make("button", text[3]);
  const withdraw = make("button", text[4]);
  for (const button of [allow, deny, withdraw]) button.type = "button";
  allow.className = "capital-analytics-allow";
  deny.className = withdraw.className = "capital-analytics-deny";
  panel.append(intro, state, allow, deny, withdraw);
  wrapper.append(toggle, panel);
  footer.appendChild(wrapper);

  function render(open) {
    const blocked = privacyBlocked();
    const granted = preference() === "granted";
    state.textContent = blocked ? text[5] : "";
    allow.hidden = blocked || granted;
    deny.hidden = blocked || granted;
    withdraw.hidden = !granted;
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.addEventListener("click", () => render(panel.hidden));
  allow.addEventListener("click", () => {
    if (privacyBlocked() || !storeChoice("granted")) return;
    render(false);
    start();
  });
  function denyChoice() {
    // Fail closed even if storage is unavailable. Remove an existing grant
    // if possible; only reload if the persisted choice is definitely denied.
    const denied = storeChoice("denied");
    window[DISABLE] = true;
    if (loaded && !denied) {
      try { localStorage.removeItem(KEY); } catch { /* do not regrant */ }
      return; // cannot guarantee persistence; disable current GA without reloading
    }
    stopAndReload();
    render(false);
  }
  deny.addEventListener("click", denyChoice);
  withdraw.addEventListener("click", denyChoice);
  window.addEventListener("storage", e => {
    if (e.key !== KEY && e.key !== null) return;
    if (preference() !== "granted" || privacyBlocked()) stopAndReload();
    else start();
    render(false);
  });
  // If a tab becomes visible again with a new blocked browser preference,
  // disable any loaded tag and do not start on the return visit.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && (privacyBlocked() || preference() !== "granted")) stopAndReload();
  });
  render(safePage() && !privacyBlocked() && !["granted", "denied"].includes(preference()));
  start();
})();
