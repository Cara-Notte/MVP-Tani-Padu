import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";

function getHashRoute() {
  const hash = window.location.hash.replace(/^#/, "");
  return hash || "/";
}

function cardPhoto(route) {
  const link = [...document.querySelectorAll(".product-card a")].find((item) => item.hash === `#${route}`);
  return link?.querySelector(".photo") || null;
}

export function useHashRoute() {
  const [route, setRoute] = useState(getHashRoute);

  useEffect(() => {
    let current = getHashRoute();
    let list = null;
    let marked = null;

    // Positions are restored below; the browser's own attempt runs before the page has its content.
    window.history.scrollRestoration = "manual";

    const mark = (photo) => {
      marked?.style.removeProperty("view-transition-name");
      marked = photo;
      marked?.style.setProperty("view-transition-name", "product-photo");
    };

    const handleHashChange = () => {
      const previous = current;
      const next = getHashRoute();
      const opensProduct = next.startsWith("/produk/");
      const returnsToList = previous.startsWith("/produk/") && list?.route === next;
      const scrollTop = returnsToList ? list.scrollY : 0;
      current = next;

      if (opensProduct) list = { route: previous, scrollY: window.scrollY };

      const show = () => {
        // A transition prepares its page a moment later; by then the user may have moved on.
        if (current !== next) return;
        flushSync(() => setRoute(next));
        window.scrollTo(0, scrollTop);
      };

      // The product photo travels between its card and its own page, so it reads as the same item.
      mark(null);
      const canMorph =
        document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const leaving = opensProduct ? cardPhoto(next) : null;
      if (!canMorph || !(leaving || returnsToList)) {
        show();
        return;
      }

      mark(leaving);
      const transition = document.startViewTransition(() => {
        mark(null);
        show();
        if (returnsToList && current === next) mark(cardPhoto(previous));
      });
      // Both promises reject when a newer navigation cuts this one short, which is fine.
      transition.ready.catch(() => {});
      transition.finished.catch(() => {}).then(() => current === next && mark(null));
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const navigate = useCallback((path) => {
    const nextPath = path.startsWith("/") ? path : `/${path}`;

    if (getHashRoute() === nextPath) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    window.location.hash = nextPath;
  }, []);

  return { route, navigate };
}
