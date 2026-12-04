(() => {
  const form = document.querySelector("#global-search");
  if (!form) return;

  const input = document.querySelector("#search-input");
  const button = form.querySelector(".search-submit");
  const clearButton = form.querySelector(".search-clear");
  const panel = document.querySelector("#filter-panel");
  const suggestions = document.querySelector("#search-suggestions");
  const liveStatus = document.querySelector("#search-status");
  const categoriesBox = document.querySelector("#filter-categories");
  const authorSelect = document.querySelector("#filter-author");
  const selectedCategories = new Set();
  let books = [];
  let categories = [];
  let composing = false;

  const normalize = value => String(value || "").normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/[ى]/g, "ي").replace(/[ة]/g, "ه")
    .toLocaleLowerCase("ar");
  const searchUrl = () => {
    const url = new URL("./pages/library.html", location.href);
    const term = input.value.trim();
    if (term) url.searchParams.set("q", term);
    selectedCategories.forEach(category => url.searchParams.append("category", category));
    const author = document.querySelector("#filter-author").value;
    const type = document.querySelector("#filter-type").value;
    const sort = document.querySelector("#filter-sort").value;
    if (author) url.searchParams.set("author", author);
    if (type) url.searchParams.set("type", type);
    if (sort && sort !== "date") url.searchParams.set("sort", sort);
    return url.href;
  };

  function renderMode() {
    const hasQuery = Boolean(input.value.trim());
    form.dataset.mode = hasQuery ? "search" : "filter";
    if (hasQuery) {
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
    }
    button.setAttribute("aria-label", hasQuery ? "البحث في المكتبة" : "فتح خيارات الفلترة");
    button.querySelector(".search-button-text").textContent = hasQuery ? "بحث" : "فلترة";
    button.querySelector(".search-button-icon").innerHTML = hasQuery
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.2"/><path d="m15.4 15.4 4.2 4.2"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16l-6.2 7.1v5.1l-3.6 1.8v-6.9z"/></svg>';
    clearButton.hidden = !hasQuery;
  }

  function renderFilterCount() {
    const total = selectedCategories.size +
      Number(Boolean(document.querySelector("#filter-type").value)) +
      Number(Boolean(authorSelect.value));
    const badge = button.querySelector(".filter-count");
    badge.textContent = String(total);
    badge.hidden = total === 0;
  }

  function renderCategories() {
    categoriesBox.replaceChildren();
    categories.forEach(category => {
      const label = document.createElement("label");
      label.className = "filter-chip";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = category.id;
      checkbox.checked = selectedCategories.has(category.id);
      checkbox.addEventListener("change", () => {
        checkbox.checked ? selectedCategories.add(category.id) : selectedCategories.delete(category.id);
        renderFilterCount();
      });
      label.append(checkbox, document.createTextNode(category.name));
      categoriesBox.append(label);
    });
  }

  function renderSuggestions() {
    const term = normalize(input.value.trim());
    if (!term || !books.length) {
      suggestions.hidden = true;
      input.setAttribute("aria-expanded", "false");
      suggestions.replaceChildren();
      return;
    }
    const results = books.filter(book => normalize(`${book.title} ${book.author || ""}`).includes(term)).slice(0, 5);
    suggestions.replaceChildren();
    results.forEach(book => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "suggestion-option";
      option.setAttribute("role", "option");
      option.dataset.query = book.title;
      const title = document.createElement("strong");
      title.innerHTML = highlightMatch(book.title, input.value.trim());
      const author = document.createElement("small");
      author.innerHTML = book.author
        ? highlightMatch(book.author, input.value.trim())
        : "مؤلف غير محدد";
      option.append(title, author);
      suggestions.append(option);
    });
    suggestions.hidden = results.length === 0;
    input.setAttribute("aria-expanded", String(results.length > 0));
    liveStatus.textContent = results.length ? `${results.length} اقتراحات متاحة.` : "لا توجد اقتراحات مطابقة.";
  }

  function escapeHtml(text) {
    return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  }

  function highlightMatch(text, query) {
    const source = Array.from(String(text));
    const normalizedSource = [];
    const sourceMap = [];
    source.forEach((character, index) => {
      const normalizedCharacter = normalize(character);
      for (const unit of normalizedCharacter) {
        normalizedSource.push(unit);
        sourceMap.push(index);
      }
    });
    const normalizedQuery = Array.from(normalize(query));
    const start = normalizedSource.findIndex((_, index) =>
      normalizedQuery.every((unit, offset) => normalizedSource[index + offset] === unit)
    );
    if (start < 0 || !normalizedQuery.length) return escapeHtml(text);
    const first = sourceMap[start];
    const last = sourceMap[start + normalizedQuery.length - 1] + 1;
    return `${escapeHtml(source.slice(0, first).join(""))}<mark>${escapeHtml(source.slice(first, last).join(""))}</mark>${escapeHtml(source.slice(last).join(""))}`;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (composing) return;
    if (!input.value.trim()) {
      panel.hidden = !panel.hidden;
      button.setAttribute("aria-expanded", String(!panel.hidden));
      suggestions.hidden = true;
      return;
    }
    location.href = searchUrl();
  });
  input.addEventListener("compositionstart", () => { composing = true; });
  input.addEventListener("compositionend", () => { composing = false; renderMode(); renderSuggestions(); });
  input.addEventListener("input", () => {
    renderMode();
    if (!composing) renderSuggestions();
  });
  input.addEventListener("change", () => {
    renderMode();
    if (!composing) renderSuggestions();
  });
  clearButton.addEventListener("click", () => {
    input.value = "";
    renderMode();
    renderSuggestions();
    input.focus();
  });
  form.addEventListener("click", event => {
    const option = event.target.closest(".suggestion-option");
    if (option) {
      input.value = option.dataset.query;
      renderMode();
      suggestions.hidden = true;
      location.href = searchUrl();
    }
  });
  document.querySelector("#clear-filters").addEventListener("click", () => {
    selectedCategories.clear();
    renderCategories();
    document.querySelector("#filter-type").value = "";
    document.querySelector("#filter-author").value = "";
    document.querySelector("#filter-sort").value = "date";
    renderFilterCount();
  });
  document.querySelector("#apply-filters").addEventListener("click", () => {
    location.href = searchUrl();
  });
  document.querySelector("#apply-filters").addEventListener("click", () => {
    location.href = searchUrl();
  });
  ["#filter-type", "#filter-author", "#filter-sort"].forEach(selector => {
    document.querySelector(selector).addEventListener("change", renderFilterCount);
  });
  document.addEventListener("pointerdown", event => {
    if (!form.contains(event.target)) {
      panel.hidden = true;
      suggestions.hidden = true;
      button.setAttribute("aria-expanded", "false");
      input.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      panel.hidden = true;
      suggestions.hidden = true;
      button.setAttribute("aria-expanded", "false");
      input.setAttribute("aria-expanded", "false");
    }
  });

  Promise.all([fetch("./data/books.json").then(response => {
    if (!response.ok) throw new Error("تعذر تحميل بيانات الكتب.");
    return response.json();
  }), fetch("./data/categories.json").then(response => {
    if (!response.ok) throw new Error("تعذر تحميل التصنيفات.");
    return response.json();
  })]).then(([bookData, categoryData]) => {
    books = bookData;
    categories = categoryData;
    renderCategories();
    [...new Set(books.map(book => book.author).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ar"))
      .forEach(author => authorSelect.add(new Option(author, author)));
    renderFilterCount();
  }).catch(error => {
    console.error(error);
    liveStatus.textContent = "تعذر تحميل خيارات البحث والفلترة.";
  });
  renderMode();
})();
