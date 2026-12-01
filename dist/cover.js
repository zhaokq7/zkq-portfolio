const hero = document.querySelector(".hero");
const scene = document.querySelector(".scene");
const crystalMedia = scene.querySelector(".crystal-media");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
function resetInteraction() {
  scene.style.removeProperty("--x");
  scene.style.removeProperty("--y");
  scene.style.removeProperty("--strength");
  scene.style.removeProperty("--zoom");
  scene.style.removeProperty("--crystal-brightness");
}

function updateInteraction() {
  const interactive = document.body.hasAttribute("data-ready") && finePointer.matches && !reducedMotion.matches;
  document.body.toggleAttribute("data-interactive", interactive);
  if (!interactive) resetInteraction();
}

function crystalDistance(event) {
  const media = crystalMedia.getBoundingClientRect();
  const width = Math.max(media.width, media.height * 16 / 9);
  const height = width * 9 / 16;
  return Math.hypot(
    (event.clientX - media.left - media.width / 2) / (width * .25),
    (event.clientY - media.top - media.height / 2) / (height * .46)
  );
}

hero.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse" || !document.body.hasAttribute("data-interactive")) return;
  const bounds = scene.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;
  const distance = crystalMedia ? crystalDistance(event) : Math.hypot((x - .5) / .37, (y - .48) / .51);
  const strength = Math.max(0, 1 - distance);
  const centerX = crystalMedia ? (crystalMedia.offsetLeft + crystalMedia.offsetWidth / 2) / bounds.width : .5;
  const xSensitivity = crystalMedia ? 95 : 42;
  const ySensitivity = crystalMedia ? 82 : 38;
  scene.style.setProperty("--x", `${(x - centerX) * xSensitivity * strength}px`);
  scene.style.setProperty("--y", `${(y - .5) * ySensitivity * strength}px`);
  scene.style.setProperty("--light-x", `${x * 100}%`);
  scene.style.setProperty("--light-y", `${y * 100}%`);
  scene.style.setProperty("--strength", strength.toFixed(3));
  if (crystalMedia) {
    scene.style.setProperty("--zoom", 1.035 + strength * .072);
    scene.style.setProperty("--crystal-brightness", 1 + strength * .15);
  }
});
hero.addEventListener("pointerleave", resetInteraction);
window.addEventListener("blur", resetInteraction);
finePointer.addEventListener("change", updateInteraction);
reducedMotion.addEventListener("change", updateInteraction);
updateInteraction();

const launchButton = document.querySelector(".cover-launch");
const introBlur = document.querySelector(".intro-blur");
const launchWave = document.querySelector(".launch-wave");
const launchContent = document.querySelectorAll("[data-launch-content]");

launchButton.addEventListener("click", (event) => {
  if (launchButton.disabled) return;
  launchButton.disabled = true;
  const bounds = hero.getBoundingClientRect();
  const buttonBounds = launchButton.getBoundingClientRect();
  const origin = {
    x: (buttonBounds.left + buttonBounds.width / 2 - bounds.left) / bounds.width,
    y: (buttonBounds.top + buttonBounds.height / 2 - bounds.top) / bounds.height
  };
  const keyboardLaunch = event.detail === 0;
  const startedAt = performance.now();
  const duration = reducedMotion.matches ? 180 : 1400;
  document.body.setAttribute("data-launching", "");
  hero.style.setProperty("--reveal-radius", "0px");
  launchWave.hidden = false;

  function expandReveal(now) {
    const progress = Math.min((now - startedAt) / duration, 1);
    const eased = progress * progress * (3 - 2 * progress);
    const x = hero.clientWidth * origin.x;
    const y = hero.clientHeight * origin.y;
    const radius = Math.hypot(Math.max(x, hero.clientWidth - x), Math.max(y, hero.clientHeight - y)) + 60;
    hero.style.setProperty("--reveal-x", `${x}px`);
    hero.style.setProperty("--reveal-y", `${y}px`);
    hero.style.setProperty("--reveal-radius", `${radius * eased}px`);
    launchWave.style.opacity = String(1 - eased);

    if (progress < 1) {
      requestAnimationFrame(expandReveal);
      return;
    }

    introBlur.hidden = true;
    launchWave.hidden = true;
    launchButton.hidden = true;
    launchButton.setAttribute("aria-expanded", "true");
    document.body.removeAttribute("data-launching");
    document.body.setAttribute("data-ready", "");
    for (const panel of launchContent) panel.inert = false;
    updateInteraction();
    if (keyboardLaunch) {
      requestAnimationFrame(() => document.querySelector(".cover-title h1").focus({ preventScroll: true }));
    }
  }

  requestAnimationFrame(expandReveal);
}, { once: true });

if (crystalMedia) {
  const video = crystalMedia.querySelector("video");
  const halo = crystalMedia.querySelector(".crystal-halo");
  let pulse;

  video.play().catch(() => {
    document.addEventListener("pointerdown", () => {
      video.play().catch(() => {});
    }, { once: true });
  });

  hero.addEventListener("click", (event) => {
    if (!document.body.hasAttribute("data-ready") || reducedMotion.matches || event.detail === 0 ||
        event.target.closest("a, button") || crystalDistance(event) >= 1) return;
    pulse?.cancel();
    pulse = halo.animate([
      { opacity: 0, transform: "scale(.8)" },
      { opacity: .95, offset: .22 },
      { opacity: 0, transform: "scale(1.28)" }
    ], { duration: 650, easing: "ease-out" });
  });
}

