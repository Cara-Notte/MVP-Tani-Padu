/** Tosses the product photo into whichever cart icon is on screen. */
export function flyToCart(source) {
  if (!source || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const target = [...document.querySelectorAll(".cart-icon")].find((icon) => icon.getClientRects().length);
  if (!target) return;

  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const size = 72;
  const startX = from.left + from.width / 2 - size / 2;
  const startY = Math.max(0, Math.min(window.innerHeight - size, from.top + from.height / 2 - size / 2));
  const x = to.left + to.width / 2 - size / 2 - startX;
  const y = to.top + to.height / 2 - size / 2 - startY;
  const peak = Math.min(0, y) - 70;

  const ghost = source.cloneNode(true);
  ghost.className = "flying-photo";
  ghost.setAttribute("aria-hidden", "true");
  ghost.style.left = `${startX}px`;
  ghost.style.top = `${startY}px`;
  document.body.append(ghost);

  ghost
    .animate(
      [
        { transform: "scale(1.15)", opacity: 1, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
        {
          transform: `translate(${x * 0.45}px, ${y > 0 ? -70 : peak * 0.75}px) scale(0.95) rotate(8deg)`,
          opacity: 1,
          offset: 0.42,
          easing: "cubic-bezier(0.6, 0, 0.9, 0.6)"
        },
        { transform: `translate(${x}px, ${y}px) scale(0.28) rotate(20deg)`, opacity: 0.9 }
      ],
      { duration: 520 }
    )
    .finished.catch(() => {})
    .then(() => ghost.remove());
}
