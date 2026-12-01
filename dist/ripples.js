const rippleMotion = matchMedia("(prefers-reduced-motion: reduce)");
document.addEventListener("click", (event) => {
  if (rippleMotion.matches || event.detail === 0) return;
  const ripple = document.createElement("span");
  ripple.className = "flower-ripple";
  ripple.setAttribute("aria-hidden", "true");
  ripple.style.left = `${event.clientX}px`;
  ripple.style.top = `${event.clientY}px`;
  document.body.append(ripple);
  const activeRipples = document.querySelectorAll(".flower-ripple");
  if (activeRipples.length > 12) activeRipples[0].remove();
  ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  setTimeout(() => ripple.remove(), 1600);
}, { capture: true });
