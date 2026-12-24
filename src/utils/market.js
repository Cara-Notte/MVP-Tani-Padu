export function joinCart(cart, products) {
  return cart
    .map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean);
}

/** Lowercases a product name for running text, keeping the place name Rajeg capitalised. */
export function casualName(name) {
  return String(name)
    .toLowerCase()
    .replace(/\brajeg\b/g, "Rajeg");
}

export function stockStatus(stock) {
  if (stock <= 70) return "Kritis";
  if (stock <= 120) return "Menipis";
  return "Aman";
}

export function stockVariant(status) {
  if (status === "Kritis") return "danger";
  if (status === "Menipis") return "warning";
  return "success";
}

/** "up", "down" or "flat". Changes smaller than the threshold count as sideways. */
export function directionOf(value, threshold = 0) {
  if (Math.abs(value) <= threshold) return "flat";
  return value > 0 ? "up" : "down";
}

export function formatPercent(value) {
  const rounded = Math.abs(value).toFixed(1).replace(".", ",");
  if (rounded === "0,0") return "0%";
  return `${value > 0 ? "+" : "−"}${rounded}%`;
}
