(() => {
  const app = window.libraryApp;
  const explanationKinds = {
    ayah: "آية",
    hadith: "حديث",
    fiqhRule: "قاعدة فقهية",
    other: "شرح"
  };

  function getYouTubeId(value) {
    if (!value) return "";
    try {
      const url = new URL(value);
      if (url.hostname === "youtu.be") return url.pathname.slice(1).split("/")[0] || "";
      if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(url.hostname)) {
        if (url.pathname.startsWith("/embed/")) return url.pathname.split("/")[2] || "";
        return url.searchParams.get("v") || "";
      }
      return "";
    } catch {
      return "";
    }
  }

  function directVideoUrl(value) {
    if (!value) return "";
    try {
      const url = new URL(value, location.href);
      if (!["https:", "http:"].includes(url.protocol)) return "";
      if (!/\.(mp4|webm|ogg)(?:$|[?#])/i.test(url.pathname)) return "";
      return url.href;
    } catch {
      return "";
    }
  }

  function safeDownloadUrl(value) {
    if (!value) return "";
    try {
      const url = new URL(value, location.href);
      return ["https:", "http:"].includes(url.protocol) ? url.href : "";
    } catch {
      return "";
    }
  }

  function videoSection(item) {
    const youTubeId = getYouTubeId(item.videoUrl);
    const directUrl = directVideoUrl(item.videoUrl);
    const downloadUrl = safeDownloadUrl(item.downloadUrl || (directUrl ? item.videoUrl : ""));
    if (!youTubeId && !directUrl) return "";

    let player = "";
    if (youTubeId) {
      player = `<div class="knowledge-video-player" data-youtube-id="${app.esc(youTubeId)}">
        <button class="knowledge-video-lazy" type="button" aria-label="تشغيل ${app.esc(item.videoTitle || "الفيديو")}">
          <span class="knowledge-video-play" aria-hidden="true"></span>
          <span>${app.esc(item.videoTitle || "تشغيل الفيديو")}</span>
        </button>
      </div>`;
    } else {
      player = `<div class="knowledge-video-player">
        <video class="knowledge-video" controls preload="none" playsinline>
          <source src="${app.esc(directUrl)}">
          متصفحك لا يدعم تشغيل الفيديو.
        </video>
      </div>`;
    }

    return `<div class="knowledge-videos">
      ${player}
      ${downloadUrl ? `<a class="knowledge-download" href="${app.esc(downloadUrl)}" ${downloadUrl === directUrl ? 'download' : 'target="_blank" rel="noopener noreferrer"'}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 21h14"/></svg>
        <span>تحميل الفيديو</span>
      </a>` : ""}
    </div>`;
  }

  function setTab(tabId) {
    document.querySelectorAll(".category-tab-button").forEach(button => {
      const selected = button.id === tabId;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    document.querySelectorAll(".category-tab-panel").forEach(panel => {
      panel.hidden = panel.id !== document.querySelector(`#${tabId}`).getAttribute("aria-controls");
    });
  }

  function questionCard(item) {
    return `<article class="knowledge-card question-card">
      <div class="knowledge-card-heading"><span class="knowledge-badge">سؤال</span><h2>${app.esc(item.question)}</h2></div>
      <div class="knowledge-card-content"><h3>الجواب</h3><p>${app.esc(item.answer)}</p></div>
      ${item.source ? `<p class="knowledge-source">المصدر: ${app.esc(item.source)}</p>` : ""}
      ${videoSection(item)}
    </article>`;
  }

  function explanationCard(item) {
    const kind = explanationKinds[item.kind] || explanationKinds.other;
    const title = item.title || `شرح ${kind}`;
    return `<article class="knowledge-card explanation-card">
      <div class="knowledge-card-heading"><span class="knowledge-badge">${kind}</span><h2>${app.esc(title)}</h2></div>
      ${item.text ? `<blockquote class="explanation-text">${app.esc(item.text)}</blockquote>` : ""}
      ${item.source ? `<p class="knowledge-source">المصدر: ${app.esc(item.source)}</p>` : ""}
      <div class="knowledge-card-content"><h3>الشرح</h3><p>${app.esc(item.explanation)}</p></div>
      ${videoSection(item)}
    </article>`;
  }

  async function init() {
    const id = new URL(location.href).searchParams.get("id");
    document.querySelector(".category-content").addEventListener("click", event => {
      const lazyButton = event.target.closest(".knowledge-video-lazy");
      if (!lazyButton) return;
      const player = lazyButton.closest("[data-youtube-id]");
      const videoId = player?.dataset.youtubeId;
      if (!videoId) return;
      const iframe = document.createElement("iframe");
      iframe.className = "knowledge-video-frame";
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
      iframe.title = lazyButton.getAttribute("aria-label") || "تشغيل الفيديو";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.loading = "lazy";
      player.replaceChildren(iframe);
    });
    document.querySelector(".category-tabs").addEventListener("click", event => {
      const button = event.target.closest(".category-tab-button");
      if (button) setTab(button.id);
    });
    document.querySelector(".category-tabs").addEventListener("keydown", event => {
      const tabs = [...document.querySelectorAll(".category-tab-button")];
      const currentIndex = tabs.indexOf(event.target);
      if (currentIndex < 0) return;
      let nextIndex;
      if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const nextOnLeft = document.documentElement.dir === "rtl";
        const direction = (event.key === "ArrowLeft") === nextOnLeft ? 1 : -1;
        nextIndex = (currentIndex + direction + tabs.length) % tabs.length;
      } else return;
      event.preventDefault();
      tabs[nextIndex].focus();
      setTab(tabs[nextIndex].id);
    });
    try {
      const [categories, books, questions, explanations] = await Promise.all([
        app.loadJson("data/categories.json"),
        app.loadJson("data/books.json"),
        app.loadJson("data/questions.json"),
        app.loadJson("data/explanations.json")
      ]);
      const category = categories.find(item => item.id === id);
      if (!category) {
        document.querySelector("#category-title").textContent = "المجلد غير موجود";
        document.querySelector("#category-books").innerHTML = app.emptyState("تعذر العثور على المجلد المطلوب.");
        return;
      }
      document.title = `${category.name} | مكتبة أبي الخطاب`;
      document.querySelector("#category-title").textContent = category.name;
      document.querySelector("#category-description").textContent = category.description || "";
      const categoryBooks = books.filter(book => book.category === id);
      const categoryQuestions = questions.filter(item => item.category === id);
      const categoryExplanations = explanations.filter(item => item.category === id);

      document.querySelector("#books-tab-count").textContent = categoryBooks.length;
      document.querySelector("#questions-tab-count").textContent = categoryQuestions.length;
      document.querySelector("#explanations-tab-count").textContent = categoryExplanations.length;
      document.querySelector("#category-books").innerHTML = categoryBooks.length
        ? `<div class="library-shelf"><div class="shelf-row">${categoryBooks.map(book => app.bookCard(book, true)).join("")}</div></div>`
        : app.emptyState("لا توجد كتب مضافة في هذا المجلد بعد.");
      document.querySelector("#category-questions").innerHTML = categoryQuestions.length
        ? categoryQuestions.map(questionCard).join("")
        : app.emptyState("لا توجد أسئلة مضافة في هذا المجلد بعد.");
      document.querySelector("#category-explanations").innerHTML = categoryExplanations.length
        ? categoryExplanations.map(explanationCard).join("")
        : app.emptyState("لا توجد شروح مضافة في هذا المجلد بعد.");
    } catch (error) {
      console.error(error);
      document.querySelectorAll(".category-tab-panel").forEach(panel => {
        panel.innerHTML = app.emptyState("تعذر تحميل بيانات المجلد.");
      });
    }
  }
  init();
})();
