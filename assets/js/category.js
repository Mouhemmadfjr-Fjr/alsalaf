(() => {
  const app = window.libraryApp;
  async function init() {
    const grid = document.querySelector("#category-books");
    const id = new URL(location.href).searchParams.get("id");
    try {
      const [categories, books] = await Promise.all([app.loadJson("data/categories.json"), app.loadJson("data/books.json")]);
      const category = categories.find(item => item.id === id);
      if (!category) {
        document.querySelector("#category-title").textContent = "المجلد غير موجود";
        grid.innerHTML = app.emptyState("تعذر العثور على المجلد المطلوب.");
        return;
      }
      document.title = `${category.name} | مكتبة أبي الخطاب`;
      document.querySelector("#category-title").textContent = category.name;
      document.querySelector("#category-description").textContent = category.description || "";
      const categoryBooks = books.filter(book => book.category === id);
      grid.innerHTML = categoryBooks.length
        ? `<div class="library-shelf"><div class="shelf-row">${categoryBooks.map(book => app.bookCard(book, true)).join("")}</div></div>`
        : app.emptyState("هذا المجلد قيد الإعداد حاليًا.");
    } catch (error) { console.error(error); grid.innerHTML = app.emptyState("تعذر تحميل بيانات المجلد."); }
  }
  init();
})();
