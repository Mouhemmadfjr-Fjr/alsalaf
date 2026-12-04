(() => {
  const app = window.libraryApp;
  let tweets = [];
  async function init() {
    const grid = document.querySelector("#tweets-grid");
    const filter = document.querySelector("#tweet-category");
    try {
      tweets = await app.loadJson("data/tweets.json");
      function render() {
        const results = filter.value ? tweets.filter(tweet => tweet.category === filter.value) : tweets;
        grid.innerHTML = results.length
          ? results.map((tweet, index) => {
              const card = app.tweetCard(tweet);
              return index === 0 ? card.replace('<article class="tweet-card"', '<article class="tweet-card featured"') : card;
            }).join("")
          : app.emptyState("لا توجد فوائد منشورة حاليًا.");
      }
      filter.addEventListener("change", render); render();
    } catch (error) { console.error(error); grid.innerHTML = app.emptyState("تعذر تحميل التغريدات."); }
  }
  init();
})();
