const cursorCanvas = document.querySelector(".cursor-particles");
const cursorContext = cursorCanvas.getContext("2d");
const cursorMotion = matchMedia("(prefers-reduced-motion: reduce)");
const cursorFine = matchMedia("(hover: hover) and (pointer: fine)");
const cursorPalette = ["#f4dcff", "#d0efff", "#fff1c7", "#ceffe8"];
const cursorPosition = { x: 0, y: 0 };
let cursorVisible = false;
let cursorDots = [];
let cursorFrame = 0;
let cursorLastTime = 0;
let cursorSpawnTime = 0;

function resizeCursorCanvas() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  cursorCanvas.width = Math.round(innerWidth * ratio);
  cursorCanvas.height = Math.round(innerHeight * ratio);
  cursorContext?.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function animateCursor(time) {
  const elapsed = Math.min(time - cursorLastTime || 16, 40);
  cursorLastTime = time;
  cursorContext.clearRect(0, 0, innerWidth, innerHeight);
  if (cursorVisible && time - cursorSpawnTime > 35) {
    cursorSpawnTime = time;
    for (let index = 0; index < 3; index++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 7 + Math.random() * 28;
      cursorDots.push({
        x: cursorPosition.x + Math.cos(angle) * radius,
        y: cursorPosition.y + Math.sin(angle) * radius,
        vx: Math.cos(angle) * .014,
        vy: Math.sin(angle) * .014 - .012,
        age: 0,
        life: 650 + Math.random() * 450,
        size: .5 + Math.random() * 1.15,
        color: cursorPalette[Math.floor(Math.random() * cursorPalette.length)]
      });
    }
    cursorDots = cursorDots.slice(-90);
  }
  cursorContext.globalCompositeOperation = "lighter";
  for (const dot of cursorDots) {
    dot.age += elapsed;
    dot.x += dot.vx * elapsed;
    dot.y += dot.vy * elapsed;
    cursorContext.globalAlpha = Math.sin(Math.min(dot.age / dot.life, 1) * Math.PI) * .7;
    cursorContext.fillStyle = dot.color;
    cursorContext.beginPath();
    cursorContext.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
    cursorContext.fill();
  }
  cursorDots = cursorDots.filter(dot => dot.age < dot.life);
  if (cursorVisible || cursorDots.length) cursorFrame = requestAnimationFrame(animateCursor);
  else cursorFrame = 0;
}

function stopCursor() {
  cursorVisible = false;
}

document.addEventListener("pointermove", (event) => {
  if (document.body.classList.contains("crystal-cover") && !document.body.hasAttribute("data-ready")) return;
  if (!cursorContext || event.pointerType !== "mouse" || cursorMotion.matches || !cursorFine.matches) return;
  cursorPosition.x = event.clientX;
  cursorPosition.y = event.clientY;
  cursorVisible = true;
  if (!cursorFrame) {
    cursorLastTime = 0;
    cursorFrame = requestAnimationFrame(animateCursor);
  }
});
document.documentElement.addEventListener("pointerleave", stopCursor);
window.addEventListener("blur", stopCursor);
window.addEventListener("resize", resizeCursorCanvas);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopCursor();
});
cursorMotion.addEventListener("change", () => {
  stopCursor();
  cursorDots = [];
});
cursorFine.addEventListener("change", stopCursor);
resizeCursorCanvas();
