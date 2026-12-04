(() => {
  const app = window.libraryApp;

  async function init() {
    const grid = document.querySelector("#library-grid");
    const search = document.querySelector("#library-search");
    const categoriesBox = document.querySelector("#library-category-chips");
    const authorFilter = document.querySelector("#author-filter");
    const typeFilter = document.querySelector("#type-filter");
    const sort = document.querySelector("#sort-books");
    const count = document.querySelector("#library-results-count");
    const params = new URL(location.href).searchParams;

    try {
      const [categories, books] = await Promise.all([
        app.loadJson("data/categories.json"),
        app.loadJson("data/books.json")
      ]);
      const chosenCategories = new Set(params.getAll("category"));
      search.value = params.get("q") || "";
      typeFilter.value = params.get("type") || "";
      sort.value = params.get("sort") || "date";

      categories.forEach(category => {
        const label = document.createElement("label");
        label.className = "filter-chip";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = category.id;
        checkbox.checked = chosenCategories.has(category.id);
        checkbox.addEventListener("change", () => {
          checkbox.checked ? chosenCategories.add(category.id) : chosenCategories.delete(category.id);
          render();
        });
        label.append(checkbox, document.createTextNode(category.name));
        categoriesBox.append(label);
      });

      [...new Set(books.map(book => book.author).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, "ar"))
        .forEach(author => authorFilter.add(new Option(author, author)));
      authorFilter.value = params.get("author") || "";

      function render() {
        const term = app.normalized(search.value);
        let results = books.filter(book => {
          const matchesQuery = !term || app.normalized(`${book.title} ${book.author || ""}`).includes(term);
          const matchesCategory = chosenCategories.size === 0 || chosenCategories.has(book.category);
          const matchesAuthor = !authorFilter.value || book.author === authorFilter.value;
          const matchesType = !typeFilter.value || (book.type || "book") === typeFilter.value;
          return matchesQuery && matchesCategory && matchesAuthor && matchesType;
        });
        results.sort((a, b) => sort.value === "title"
          ? String(a.title || "").localeCompare(String(b.title || ""), "ar")
          : String(b.dateAdded || "").localeCompare(String(a.dateAdded || "")));
        count.textContent = `عدد النتائج: ${results.length}`;
        grid.innerHTML = results.length
          ? `<div class="library-shelf"><div class="shelf-row">${results.map(app.bookCard).join("")}</div></div>`
          : `<p class="search-empty">لا توجد كتب مطابقة لهذه الكلمات أو الفلاتر.</p>`;
      }

      [search, authorFilter, typeFilter, sort].forEach(control => {
        control.addEventListener(control === search ? "input" : "change", render);
      });
      render();
      if (params.has("q") || params.has("category") || params.has("author") || params.has("type")) {
        document.querySelector("#library-grid").scrollIntoView({ behavior:"smooth", block:"center" });
      }
    } catch (error) {
      console.error(error);
      grid.innerHTML = app.emptyState("تعذر تحميل بيانات المكتبة.");
    }
  }
  init();
})();
