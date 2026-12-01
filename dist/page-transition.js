(() => {
  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const prefetched = new Set();

  function pageLink(event) {
    const link = event.target.closest?.("a[href]");
    if (!link || link.hasAttribute("download") ||
        link.target && link.target !== "_self") return null;

    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !/\.(?:html)$|\/$/.test(url.pathname)) return null;
    if (url.pathname === location.pathname && url.search === location.search) return null;
    return url;
  }

  function prefetchPage(event) {
    const url = pageLink(event);
    if (!url || prefetched.has(url.pathname + url.search)) return;
    prefetched.add(url.pathname + url.search);
    const hint = document.createElement("link");
    hint.rel = "prefetch";
    hint.href = url.origin + url.pathname + url.search;
    document.head.append(hint);
  }

  document.addEventListener("pointerover", prefetchPage, { passive: true });
  document.addEventListener("focusin", prefetchPage);

  // Browsers with cross-document transitions animate navigation and history in CSS.
  if ("onpagereveal" in window) {
    root.classList.add("page-transition-native");
    return;
  }
  if (motion.matches) return;

  root.classList.add("page-transition-fallback");
  root.setAttribute("data-page-transition", "enter");
  let leaving = false;
  let navigationTimer;
  let recoveryTimer;

  function restorePage() {
    window.clearTimeout(navigationTimer);
    window.clearTimeout(recoveryTimer);
    leaving = false;
    root.removeAttribute("data-page-transition");
  }

  function enterPage() {
    restorePage();
    root.setAttribute("data-page-transition", "enter");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!leaving) root.removeAttribute("data-page-transition");
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enterPage, { once: true });
  } else {
    enterPage();
  }

  // Keep the document usable if a resource or navigation is interrupted.
  window.setTimeout(() => {
    if (!leaving) root.removeAttribute("data-page-transition");
  }, 1200);

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || motion.matches) return;
    const url = pageLink(event);
    if (!url) return;
    event.preventDefault();
    if (leaving) return;
    leaving = true;
    root.setAttribute("data-page-transition", "leave");
    navigationTimer = window.setTimeout(() => location.assign(url.href), 260);
    recoveryTimer = window.setTimeout(restorePage, 2000);
  });

  window.addEventListener("pagehide", restorePage);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) enterPage();
  });
})();
