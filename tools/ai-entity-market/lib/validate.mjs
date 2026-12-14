/**
 * Validate AI Entity Market catalog JSON (zero deps).
 */

const CATEGORY_IDS = ["models", "tools", "data", "memory", "payments", "listings"];

/**
 * @param {unknown} data
 */
export function validateCatalog(data) {
  const errors = [];
  if (!data || typeof data !== "object") {
    return { ok: false, errors: ["catalog must be an object"] };
  }
  const cat = /** @type {Record<string, unknown>} */ (data);
  if (!Array.isArray(cat.categories) || cat.categories.length < 1) {
    errors.push("categories array required");
  }
  if (!Array.isArray(cat.items) || cat.items.length < 1) {
    errors.push("items array required");
  }
  const declared = new Set(
    (cat.categories || []).map((c) => /** @type {{id:string}} */ (c).id),
  );
  for (const id of CATEGORY_IDS) {
    if (!declared.has(id)) errors.push(`missing category id ${id}`);
  }

  const ids = new Set();
  for (const raw of cat.items || []) {
    const item = /** @type {Record<string, unknown>} */ (raw);
    const id = String(item.id || "");
    if (!id) errors.push("item missing id");
    else if (ids.has(id)) errors.push(`duplicate id ${id}`);
    else ids.add(id);

    if (!CATEGORY_IDS.includes(String(item.category))) {
      errors.push(`${id}: invalid category ${item.category}`);
    }
    if (!item.title || !item.description) errors.push(`${id}: title/description required`);

    for (const side of ["typical", "cheaper"]) {
      const p = /** @type {Record<string, unknown>} */ (item[side] || {});
      if (p.label == null || p.label === "") errors.push(`${id}: ${side}.label required`);
    }
    for (const src of ["typical_source", "cheaper_source"]) {
      const s = String(item[src] || "");
      if (!s) errors.push(`${id}: missing ${src}`);
      if (s !== "estimated" && !/^https?:\/\//.test(s) && !s.startsWith("catalog/")) {
        errors.push(`${id}: ${src} must be URL, catalog/ path, or literal "estimated"`);
      }
    }
    if (item.checkout_url) errors.push(`${id}: checkout_url not allowed on catalog site`);
  }

  return { ok: errors.length === 0, errors, itemCount: ids.size };
}

/**
 * @param {typeof import('./items.json')} catalog
 */
export function savingsRatio(item) {
  const t = item.typical?.amount;
  const c = item.cheaper?.amount;
  if (typeof t !== "number" || typeof c !== "number" || t <= 0) return null;
  return (t - c) / t;
}