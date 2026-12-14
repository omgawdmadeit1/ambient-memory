/** @type {import('./lib/items.json')} */
let data;

const state = {
  category: "all",
  query: "",
};

const els = {
  grid: document.getElementById("grid"),
  count: document.getElementById("result-count"),
  search: document.getElementById("search"),
  filters: document.getElementById("category-filters"),
  banner: document.getElementById("disclaimer"),
};

function pct(item) {
  const t = item.typical?.amount;
  const c = item.cheaper?.amount;
  if (typeof t !== "number" || typeof c !== "number" || t <= 0) return null;
  const save = Math.round(((t - c) / t) * 100);
  return save > 0 ? save : null;
}

function linkSource(href, label = "source") {
  if (href === "estimated") return `<span class="src estimated">estimated</span>`;
  const safe = href.replace(/"/g, "&quot;");
  return `<a class="src" href="${safe}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}

function card(item) {
  const save = pct(item);
  const est = item.estimated ? `<span class="badge">some prices estimated</span>` : "";
  const note = item.cheaper_note
    ? `<p class="note">${escapeHtml(item.cheaper_note)}</p>`
    : "";
  return `
    <article class="card" data-category="${item.category}">
      <header>
        <span class="cat">${categoryLabel(item.category)}</span>
        ${est}
      </header>
      <h3>${escapeHtml(item.title)}</h3>
      <p class="desc">${escapeHtml(item.description)}</p>
      <div class="prices">
        <div class="col typical">
          <span class="label">Typical shop</span>
          <span class="amount">${escapeHtml(item.typical.label)}</span>
          <span class="unit">${escapeHtml(item.typical.unit || "")}</span>
          ${linkSource(item.typical_source, "list price")}
        </div>
        <div class="col cheaper">
          <span class="label">Cheaper route</span>
          <span class="amount">${escapeHtml(item.cheaper.label)}</span>
          <span class="unit">${escapeHtml(item.cheaper.unit || "")}</span>
          ${save != null ? `<span class="save">~${save}% less vs typical</span>` : ""}
          ${linkSource(item.cheaper_source, "cheaper cite")}
        </div>
      </div>
      ${note}
    </article>`;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function categoryLabel(id) {
  const row = data.categories.find((c) => c.id === id);
  return row ? `${row.icon} ${row.label}` : id;
}

function matches(item) {
  if (state.category !== "all" && item.category !== state.category) return false;
  const q = state.query.trim().toLowerCase();
  if (!q) return true;
  const hay = [item.title, item.description, item.category, item.cheaper_note || ""]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

function render() {
  const list = data.items.filter(matches);
  els.grid.innerHTML = list.map(card).join("");
  els.count.textContent = `${list.length} of ${data.items.length} shelves`;
}

function buildFilters() {
  const buttons = [
    `<button type="button" class="filter active" data-cat="all">All</button>`,
    ...data.categories.map(
      (c) =>
        `<button type="button" class="filter" data-cat="${c.id}">${c.icon} ${escapeHtml(c.label)}</button>`,
    ),
  ];
  els.filters.innerHTML = buttons.join("");
  els.filters.querySelectorAll(".filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      els.filters.querySelectorAll(".filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.category = btn.getAttribute("data-cat") || "all";
      render();
    });
  });
}

async function main() {
  const res = await fetch(new URL("./lib/items.json", import.meta.url));
  data = await res.json();
  if (els.banner && data.disclaimer) {
    els.banner.textContent = data.disclaimer;
  }
  els.search?.addEventListener("input", (e) => {
    state.query = /** @type {HTMLInputElement} */ (e.target).value;
    render();
  });
  buildFilters();
  render();
}

main().catch((err) => {
  console.error(err);
  if (els.grid) {
    els.grid.innerHTML = `<p class="error">Could not load catalog (${escapeHtml(String(err))}). Serve over HTTP, not file://.</p>`;
  }
});