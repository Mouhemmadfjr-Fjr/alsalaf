(() => {
  const app = window.libraryApp;
  async function init() {
    const detail = document.querySelector("#book-detail");
    const id = new URL(location.href).searchParams.get("id");
    try {
      const [categories, books] = await Promise.all([app.loadJson("data/categories.json"), app.loadJson("data/books.json")]);
      const book = books.find(item => item.id === id);
      if (!book) { detail.innerHTML = app.emptyState("تعذر العثور على الكتاب المطلوب."); return; }
      const category = categories.find(item => item.id === book.category);
      document.title = `${book.title} | مكتبة أبي الخطاب`;
      document.querySelector("#book-page-title").textContent = book.title;
      const cover = book.cover ? `${app.root}/${book.cover}` : "";
      detail.innerHTML = `
        ${cover ? `<img class="cover" src="${app.esc(cover)}" alt="غلاف ${app.esc(book.title)}">` : `<div class="cover"></div>`}
        <div>
          <p class="eyebrow">${app.esc(category?.name || "مجلد غير محدد")}</p>
          <h1>${app.esc(book.title)}</h1>
          ${book.description ? `<p>${app.esc(book.description)}</p>` : ""}
          <div class="metadata">
            ${book.author ? `<p><strong>المؤلف:</strong> ${app.esc(book.author)}</p>` : ""}
            ${book.format ? `<p><strong>صيغة الملف:</strong> ${app.esc(book.format)}</p>` : ""}
            ${book.size ? `<p><strong>الحجم:</strong> ${app.esc(book.size)}</p>` : ""}
            ${book.source ? `<p><strong>المصدر:</strong> ${app.esc(book.source)}</p>` : ""}
          </div>
          ${book.file ? `<p><a class="button" href="${app.esc(app.root + "/" + book.file)}" download>تحميل الملف</a></p>` : `<p><span class="button button-outline">الملف غير متوفر حاليًا</span></p>`}
        </div>`;
    } catch (error) { console.error(error); detail.innerHTML = app.emptyState("تعذر تحميل بيانات الكتاب."); }
  }
  init();
})();
