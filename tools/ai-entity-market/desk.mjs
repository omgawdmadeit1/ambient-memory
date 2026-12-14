import { planCheapestPath } from "./lib/research-desk.mjs";

const jobEl = document.getElementById("job");
const resultsEl = document.getElementById("results");
const hintEl = document.getElementById("empty-hint");
const planBtn = document.getElementById("plan-btn");

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cite(href, label) {
  if (href === "estimated") return `<span class="src estimated">${label}: estimated</span>`;
  return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}

function renderSlot(slot) {
  const { item, label, match, score } = slot;
  const est = item.estimated ? ` <span class="badge">estimated</span>` : "";
  const matchLine =
    match === "keyword"
      ? `Matched ${score} keyword${score === 1 ? "" : "s"} in your brief.`
      : "No strong keyword match — showing default cited row for this slot.";
  const note = item.cheaper_note
    ? `<p class="note">${esc(item.cheaper_note)}</p>`
    : "";

  return `
    <article class="path-card">
      <div class="role">${esc(label)}${est}</div>
      <h3>${esc(item.title)}</h3>
      <p class="desc">${esc(item.description)}</p>
      <div class="cheaper-line">Cheaper route: ${esc(item.cheaper.label)}</div>
      <div class="typical-line">Typical shop: ${esc(item.typical.label)}</div>
      <div class="cites">
        ${cite(item.cheaper_source, "Cheaper cite")}
        ${cite(item.typical_source, "List price")}
      </div>
      <p class="match">${matchLine}</p>
      ${note}
    </article>`;
}

function renderPlan(plan) {
  if (!plan.job) {
    hintEl.textContent = "Paste a job brief above, then click Find cheapest cited path.";
    resultsEl.innerHTML = "";
    return;
  }
  hintEl.textContent = plan.note;
  resultsEl.innerHTML = `
    <section>
      <h2 style="margin:0 0 12px;font-size:1.1rem;color:var(--navy);">Cited stack</h2>
      <div style="display:grid;gap:12px;">
        ${plan.slots.map(renderSlot).join("")}
      </div>
    </section>`;
}

async function runPlan() {
  const res = await fetch(new URL("./lib/items.json", import.meta.url));
  const catalog = await res.json();
  const plan = planCheapestPath(catalog, jobEl?.value || "");
  renderPlan(plan);
}

planBtn?.addEventListener("click", () => {
  runPlan().catch((err) => {
    hintEl.textContent = `Could not load catalog: ${err.message}`;
  });
});

if (jobEl) {
  jobEl.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      planBtn?.click();
    }
  });
}

hintEl.textContent = "Tip: Ctrl+Enter / Cmd+Enter runs the desk.";