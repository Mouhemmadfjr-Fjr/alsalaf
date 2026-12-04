(() => {
  const app = window.libraryApp;
  async function init() {
    const container = document.querySelector("#tweet-single");
    const id = new URL(location.href).searchParams.get("id");
    try {
      const tweets = await app.loadJson("data/tweets.json");
      const tweet = tweets.find(item => item.id === id);
      if (!tweet) { container.innerHTML = app.emptyState("تعذر العثور على التغريدة المطلوبة."); return; }
      document.title = `${tweet.author || "الفائدة"} | مكتبة أبي الخطاب`;
      document.querySelector("#tweet-page-title").textContent = tweet.author || "الفائدة";
      container.innerHTML = `<blockquote style="font-size:24px">${app.esc(tweet.text)}</blockquote>
        ${tweet.author ? `<p><strong>${app.esc(tweet.author)}</strong></p>` : ""}
        ${tweet.source ? `<p>المصدر: ${app.esc(tweet.source)}</p>` : ""}
        <div class="tweet-actions"><button class="tweet-action-icon-button" type="button" data-copy="${app.esc(tweet.text)}" aria-label="نسخ النص" title="نسخ النص">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>
        </button></div>`;
    } catch (error) { console.error(error); container.innerHTML = app.emptyState("تعذر تحميل التغريدة."); }
  }
  init();
})();
