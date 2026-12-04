(() => {
  const root = document.body.dataset.root || "";
  const normalized = text => (text || "").normalize("NFKC").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[إأآٱ]/g, "ا").replace(/[ى]/g, "ي").replace(/[ة]/g, "ه").toLocaleLowerCase("ar");

  function esc(value) {
    const div = document.createElement("div");
    div.textContent = value == null ? "" : String(value);
    return div.innerHTML;
  }

  function pageUrl(path) {
    return root ? `${root}/${path}` : `./${path}`;
  }

  async function loadJson(path) {
    const response = await fetch(`${root || "."}/${path}?v=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`تعذر تحميل ${path}`);
    return response.json();
  }

  function emptyState(message) {
    return `<div class="empty-state">${esc(message)}</div>`;
  }

  const menuButton = document.querySelector(".menu-button");
  const nav = document.querySelector(".main-nav");
  document.querySelectorAll(".brand").forEach(brand => {
    if (brand.querySelector(".brand-emblem")) return;
    brand.title = "الصفحة الرئيسية";
    brand.setAttribute("aria-label", "الصفحة الرئيسية: مكتبة أبي الخطاب");
    brand.innerHTML = `<span class="brand-emblem" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="23"/><circle cx="26" cy="26" r="19"/><path d="M12 19c5-2 10-1 14 2v15c-4-3-9-4-14-2zm28 0c-5-2-10-1-14 2v15c4-3 9-4 14-2zM26 21v15"/></svg></span><span class="brand-copy"><strong>أبو الخطاب</strong><small>للعلوم الشرعية</small></span>`;
  });
  if (menuButton && nav) {
    menuButton.innerHTML = '<span aria-hidden="true"></span>';
    menuButton.setAttribute("aria-label", "فتح القائمة");
    menuButton.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
      document.body.classList.toggle("nav-open", open);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open"); menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "فتح القائمة"); document.body.classList.remove("nav-open");
        menuButton.focus();
      }
    });
    document.addEventListener("click", event => {
      if (nav.classList.contains("open") && !nav.contains(event.target) && !menuButton.contains(event.target)) {
        nav.classList.remove("open"); menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "فتح القائمة"); document.body.classList.remove("nav-open");
      }
    });
  }

  const whatsappIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.52 3.48A11.82 11.82 0 0 0 12.1 0C5.55 0 .22 5.33.22 11.88c0 2.1.55 4.15 1.6 5.96L.12 24l6.3-1.65a11.87 11.87 0 0 0 5.68 1.45h.01c6.55 0 11.88-5.33 11.89-11.88a11.8 11.8 0 0 0-3.48-8.44ZM12.1 21.78a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.52-5.27c0-5.46 4.45-9.9 9.91-9.9a9.83 9.83 0 0 1 7.01 2.9 9.83 9.83 0 0 1 2.9 7c0 5.47-4.45 9.9-9.92 9.9Zm5.44-7.42c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.95 1.17-.18.2-.35.23-.65.08-.3-.15-1.26-.46-2.4-1.47-.89-.8-1.49-1.78-1.67-2.08-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.08-.15-.68-1.63-.93-2.23-.25-.58-.5-.5-.68-.51h-.58c-.2 0-.53.08-.8.38-.28.3-1.06 1.02-1.06 2.48 0 1.46 1.09 2.87 1.24 3.07.15.2 2.14 3.27 5.18 4.58.72.31 1.28.5 1.72.64.73.23 1.39.2 1.91.12.58-.09 1.77-.73 2.02-1.43.25-.7.25-1.3.18-1.43-.08-.13-.28-.2-.58-.35Z"/></svg>';
  const telegramIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.94 3.06a1.5 1.5 0 0 0-1.57-.26L2.1 9.9a1.5 1.5 0 0 0 .15 2.83l4.68 1.55 1.55 4.68a1.5 1.5 0 0 0 2.83.15l7.1-18.27a1.5 1.5 0 0 0-.47-1.78ZM9.1 13.57l7.02-6.1-5.82 7.39a.5.5 0 0 0-.1.22l-.53 2.22-1.1-3.3 8.19-9.01-9.01 8.19-3.3-1.1 2.22-.53a.5.5 0 0 0 .22-.1Z"/></svg>';
  const contactLinks = [
    { name:"واتساب", detail:"+963 984 072 927", href:"https://wa.me/963984072927", icon:whatsappIcon, className:"whatsapp" },
    { name:"تلغرام", detail:"@Alkhattab0984072927", href:"https://t.me/Alkhattab0984072927", icon:telegramIcon, className:"telegram" }
  ];
  const contactStyles = document.createElement("link");
  contactStyles.rel = "stylesheet";
  contactStyles.href = pageUrl("assets/css/social-contact.css");
  document.head.append(contactStyles);
  const contactMarkup = contactLinks.map(({ name, detail, href, icon, className }) =>
    `<a class="contact-card ${className}" href="${href}" target="_blank" rel="noopener noreferrer">
      <span class="contact-icon">${icon}</span><span><strong>${name}</strong><br><span dir="ltr">${detail}</span></span>
    </a>`
  ).join("");
  const contactMethods = document.querySelector("#contact-methods");
  if (contactMethods) contactMethods.innerHTML = contactMarkup;
  document.querySelectorAll(".site-footer").forEach(footer => {
    let footerNav = footer.querySelector("nav");
    if (!footerNav) {
      footerNav = document.createElement("nav");
      footerNav.setAttribute("aria-label", "روابط التذييل");
      footer.append(footerNav);
    }

    if (!footerNav.querySelector('a[href*="contact.html"]')) {
      const contactPageLink = document.createElement("a");
      contactPageLink.href = pageUrl("pages/contact.html");
      contactPageLink.textContent = "تواصل معنا";
      footerNav.append(contactPageLink);
    }

    const footerContactIcons = document.createElement("span");
    footerContactIcons.className = "footer-contact-icons";
    footerContactIcons.setAttribute("aria-label", "تواصل مباشرة");
    footerContactIcons.innerHTML = contactLinks.map(({ name, href, icon, className }) =>
      `<a class="${className}" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="التواصل عبر ${name}" title="التواصل عبر ${name}">${icon}</a>`
    ).join("");
    footerNav.append(footerContactIcons);
  });

  const progress = document.createElement("div");
  progress.className = "reading-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.prepend(progress);
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${scrollable > 0 ? Math.min(100, window.scrollY / scrollable * 100) : 100}%`;
  };
  const header = document.querySelector(".site-header");
  const updateHeader = () => {
    const scrolled = window.scrollY > 24;
    header?.classList.toggle("scrolled", scrolled);
    if (!scrolled && window.innerWidth > 768 && nav?.classList.contains("open")) {
      nav.classList.remove("open");
      menuButton?.setAttribute("aria-expanded", "false");
      menuButton?.setAttribute("aria-label", "فتح القائمة");
      document.body.classList.remove("nav-open");
    }
  };
  window.addEventListener("scroll", () => { updateProgress(); updateHeader(); }, { passive:true });
  updateProgress(); updateHeader();

  document.querySelectorAll(".section, .category-card, .book-card, .tweet-card, .contact-card").forEach(el => el.classList.add("reveal"));
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold:.12 });
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  async function initHome() {
    if (!document.querySelector("#category-grid")) return;
    try {
      const [categories, books, tweets] = await Promise.all([
        loadJson("data/categories.json"),
        loadJson("data/books.json"),
        loadJson("data/tweets.json")
      ]);
      document.querySelector("#category-grid").innerHTML = categories.map(category => {
        const count = books.filter(book => book.category === category.id).length;
        return `<a class="category-card" href="${pageUrl("pages/category.html")}?id=${encodeURIComponent(category.id)}">
          <h3>${esc(category.name)}</h3>
          <p>${esc(category.description || "")}</p>
          ${count ? `<p>${count} مؤلف أو كتاب</p>` : `<p>قيد الإعداد</p>`}
        </a>`;
      }).join("");
      document.querySelector("#book-count")?.replaceChildren(String(books.length));
      document.querySelector("#tweet-count")?.replaceChildren(String(tweets.length));
      document.querySelector("#category-count")?.replaceChildren(String(categories.length));
      const arabicCount = value => ["صفر","واحد","اثنان","ثلاثة","أربعة","خمسة","ستة","سبعة","ثمانية","تسعة","عشرة"][value] || String(value);
      document.querySelector("#library-countline")?.replaceChildren(`${arabicCount(books.length)} كتب ومجلدات في ${arabicCount(categories.length)} أقسام`);

      const latestBooks = [...books].sort((a, b) => String(b.dateAdded || "").localeCompare(String(a.dateAdded || ""))).slice(0, 8);
      document.querySelector("#latest-books").innerHTML = latestBooks.length
        ? `<div class="library-shelf"><div class="shelf-row">${latestBooks.map(book => bookCard(book, true)).join("")}</div></div>`
        : `<div class="library-shelf"><div class="shelf-row">${emptyState("سيتم عرض الكتب المضافة من لوحة التحكم قريبًا.")}</div></div>`;

      document.querySelector("#latest-tweets").innerHTML = tweets.length
        ? tweets.slice(0, 6).map(tweetCard).join("")
        : emptyState("لا توجد فوائد منشورة حاليًا.");
    } catch (error) {
      console.error(error);
      document.querySelector("#category-grid").innerHTML = emptyState("تعذر تحميل بيانات الأقسام.");
    }
  }

  function bookCard(book, useSharedCover = false) {
    const cover = book.cover ? pageUrl(book.cover) : "";
    const coverHtml = useSharedCover
      ? `<div class="book-card-custom-cover" aria-hidden="true"></div>`
      : cover
      ? `<img class="cover" src="${esc(cover)}" alt="غلاف ${esc(book.title)}" loading="lazy" width="140" height="210">`
      : `<div class="book-card-fallback" aria-label="غلاف مولّد للكتاب">${esc(book.title)}</div>`;
    return `<article class="book-card">
      <a href="${pageUrl("pages/book.html")}?id=${encodeURIComponent(book.id)}">
        ${coverHtml}
        <div class="book-card-body">
          <h3>${esc(book.title)}</h3>
          ${book.author ? `<p>${esc(book.author)}</p>` : ""}
        </div>
      </a>
    </article>`;
  }

  function tweetCard(tweet) {
    const text = esc(tweet.text);
    return `<article class="tweet-card" id="${esc(tweet.id)}">
      <blockquote>${text}</blockquote>
      ${tweet.author ? `<p><strong>${esc(tweet.author)}</strong></p>` : ""}
      ${tweet.source ? `<p><small>المصدر: ${esc(tweet.source)}</small></p>` : ""}
      <div class="tweet-actions">
        <button class="tweet-action-icon-button" type="button" data-copy="${esc(tweet.text)}" aria-label="نسخ النص" title="نسخ النص">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>
        </button>
        <a class="tweet-action-icon-button" href="${pageUrl("pages/tweet.html")}?id=${encodeURIComponent(tweet.id)}" aria-label="رابط التغريدة" title="رابط التغريدة">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l3-3A5 5 0 0 0 13 2.93l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3A5 5 0 0 0 11 21.07l1.71-1.72"/></svg>
        </a>
        <button class="tweet-action-icon-button" type="button" data-export="${esc(tweet.id)}" aria-label="تصدير صورة" title="تصدير صورة">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3"/></svg>
        </button>
        ${tweet.text ? `<button class="tweet-action-icon-button" type="button" data-share="${esc(tweet.text)}" data-share-id="${esc(tweet.id)}" aria-label="مشاركة" title="مشاركة">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.7 6.8-4.4m-6.8 7 6.8 4.4"/></svg>
        </button>` : ""}
      </div>
    </article>`;
  }

  function showActionFeedback(button, message) {
    const label = button.getAttribute("aria-label");
    button.title = message;
    button.setAttribute("aria-label", message);
    window.setTimeout(() => {
      button.title = label;
      button.setAttribute("aria-label", label);
    }, 1600);
  }

  document.addEventListener("click", async event => {
    const copyButton = event.target.closest("[data-copy]");
    if (copyButton) {
      try { await navigator.clipboard.writeText(copyButton.dataset.copy); showActionFeedback(copyButton, "تم النسخ"); }
      catch { showActionFeedback(copyButton, "تعذر النسخ"); }
    }
    const shareButton = event.target.closest("[data-share]");
    if (shareButton) {
      const url = new URL(pageUrl("pages/tweet.html"), location.href);
      url.searchParams.set("id", shareButton.dataset.shareId);
      if (navigator.share) {
        try { await navigator.share({ title: "مكتبة أبي الخطاب", text: shareButton.dataset.share, url: url.href }); } catch {}
      } else {
        try { await navigator.clipboard.writeText(url.href); showActionFeedback(shareButton, "تم نسخ الرابط"); } catch {}
      }
    }
  });

  document.addEventListener("error", event => {
    if (event.target instanceof HTMLImageElement && event.target.classList.contains("cover")) {
      const fallback = document.createElement("div");
      fallback.className = "book-card-fallback";
      fallback.setAttribute("aria-label", "غلاف بديل للكتاب");
      fallback.textContent = event.target.alt.replace(/^غلاف\s*/, "") || "المكتبة";
      event.target.replaceWith(fallback);
    }
  }, true);

  async function initDynamicContent() {
    try {
      const settings = await loadJson("data/settings.json");
      if (settings.siteName) {
        document.title = document.title.includes("|") ? document.title : settings.siteName;
      }
      if (settings.heroEyebrow) document.querySelector("#hero-eyebrow")?.replaceChildren(settings.heroEyebrow);
      if (settings.heroTitle && settings.heroTitle !== "العلم نورٌ، والكتاب بابٌ إليه") document.querySelector(".hero h1")?.replaceChildren(settings.heroTitle);
      if (settings.heroDescription) document.querySelector(".hero-description")?.replaceChildren(settings.heroDescription);
      if (settings.aboutTitle) document.querySelector("#about-heading")?.replaceChildren(settings.aboutTitle);
      if (settings.aboutText) document.querySelector(".about-grid .plain-content")?.replaceChildren(settings.aboutText);
      if (settings.contactText && location.pathname.endsWith("/contact.html")) {
        document.querySelector(".plain-content")?.replaceChildren(settings.contactText);
      }
    } catch (error) { console.warn("تعذر تحميل إعدادات الموقع.", error); }

    try {
      const dailyItems = await loadJson("data/daily.json");
      const dailyText = document.querySelector("#daily-text");
      const dailySource = document.querySelector("#daily-source");
      if (dailyItems.length && dailyText && dailySource) {
        const interval = 2 * 60 * 60 * 1000;
        const updateDailyQuote = () => {
          const slot = Math.floor(Date.now() / interval);
          const daily = dailyItems[slot % dailyItems.length];
          dailyText.replaceChildren(daily.text);
          dailySource.replaceChildren(daily.source);
        };
        updateDailyQuote();
        window.setInterval(updateDailyQuote, interval);
      }
    } catch (error) { console.warn("تعذر تحميل نص اليوم.", error); }
  }

  window.libraryApp = { root, normalized, esc, loadJson, emptyState, bookCard, tweetCard };
  initHome();
  initDynamicContent();
})();
