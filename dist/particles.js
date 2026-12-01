const particleCanvas = document.querySelector(".crystal-particles, .flower-particles");
const flowerParticles = particleCanvas.classList.contains("flower-particles");
const particleContext = particleCanvas.getContext("2d");
const particleHero = flowerParticles ? document.documentElement : document.querySelector(".hero");
const particleVideo = document.querySelector(flowerParticles ? ".flower-scene video" : ".scene-video");
const particleMotion = matchMedia("(prefers-reduced-motion: reduce)");
const particlePointer = matchMedia("(hover: hover) and (pointer: fine)");
const particleColors = flowerParticles
  ? ["#ffe3f2", "#aeeaff", "#dcbdff", "#ffda9d", "#b5ffe6"]
  : ["#edf5ff", "#afe9ff", "#e5b9ff", "#eeffc9"];
let particles = [];
let particleFrame = 0;
let particleLastTime = 0;
let particleDwell;
let particleActive = false;
let particleWidth = 0;
let particleHeight = 0;
const particleTarget = { x: 0, y: 0 };

function sizeParticleCanvas() {
  const bounds = particleHero.getBoundingClientRect();
  particleWidth = flowerParticles ? innerWidth : bounds.width;
  particleHeight = flowerParticles ? innerHeight : bounds.height;
  const scale = Math.min(devicePixelRatio || 1, 2);
  particleCanvas.width = Math.round(particleWidth * scale);
  particleCanvas.height = Math.round(particleHeight * scale);
  particleContext?.setTransform(scale, 0, 0, scale, 0, 0);
}

// Account for contain on the flower page and cover on the crystal page.
function overCrystal(event) {
  const bounds = particleVideo.getBoundingClientRect();
  const scale = flowerParticles
    ? Math.min(bounds.width / 1600, bounds.height / 900)
    : Math.max(bounds.width / 1600, bounds.height / 900);
  const radiusX = (flowerParticles ? 280 : 160) * scale;
  const radiusY = (flowerParticles ? 240 : 210) * scale;
  return Math.hypot(
    (event.clientX - bounds.left - bounds.width * .5) / radiusX,
    (event.clientY - bounds.top - bounds.height * .48) / radiusY
  ) < 1;
}

function releaseParticles() {
  clearTimeout(particleDwell);
  particleDwell = undefined;
  particleActive = false;
}

function animateParticles(time) {
  const step = Math.min((time - particleLastTime) / 16.667 || 1, 2);
  particleLastTime = time;
  particleContext.clearRect(0, 0, particleWidth, particleHeight);
  particleContext.globalCompositeOperation = "lighter";
  for (const particle of particles) {
    particle.angle += particle.spin * step;
    const radius = particleActive ? particle.radius : particle.radius + 95;
    const targetX = particleTarget.x + Math.cos(particle.angle) * radius;
    const targetY = particleTarget.y + Math.sin(particle.angle) * radius * .65;
    particle.vx = (particle.vx + (targetX - particle.x) * .009 * step) * .88;
    particle.vy = (particle.vy + (targetY - particle.y) * .009 * step) * .88;
    const previousX = particle.x;
    const previousY = particle.y;
    particle.x += particle.vx * step;
    particle.y += particle.vy * step;
    particle.alpha += ((particleActive ? .85 : 0) - particle.alpha) * .035 * step;
    particleContext.globalAlpha = particle.alpha;
    particleContext.strokeStyle = particle.color;
    particleContext.lineWidth = particle.size * .55;
    particleContext.beginPath();
    particleContext.moveTo(previousX, previousY);
    particleContext.lineTo(particle.x, particle.y);
    particleContext.stroke();
    particleContext.fillStyle = particle.color;
    particleContext.beginPath();
    particleContext.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    particleContext.fill();
  }
  particles = particles.filter(particle => particleActive || particle.alpha > .008);
  if (particles.length) particleFrame = requestAnimationFrame(animateParticles);
  else {
    particleFrame = 0;
    particleContext.clearRect(0, 0, particleWidth, particleHeight);
  }
}

function gatherParticles() {
  particleActive = true;
  if (!particleContext) return;
  if (!particles.length) {
    particles = Array.from({ length: 130 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const spread = 60 + Math.random() * 150;
      return {
        x: particleTarget.x + Math.cos(angle) * spread,
        y: particleTarget.y + Math.sin(angle) * spread,
        vx: 0, vy: 0, angle,
        radius: 12 + Math.random() * 45,
        spin: (.004 + Math.random() * .008) * (Math.random() < .5 ? -1 : 1),
        alpha: .01,
        size: .7 + Math.random() * 1.5,
        color: particleColors[Math.floor(Math.random() * particleColors.length)]
      };
    });
  }
  if (!particleFrame) {
    particleLastTime = 0;
    particleFrame = requestAnimationFrame(animateParticles);
  }
}

particleHero.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse" || !particlePointer.matches || particleMotion.matches) return;
  if (!overCrystal(event)) {
    releaseParticles();
    return;
  }
  const bounds = particleHero.getBoundingClientRect();
  particleTarget.x = event.clientX - (flowerParticles ? 0 : bounds.left);
  particleTarget.y = event.clientY - (flowerParticles ? 0 : bounds.top);
  if (!particleActive && particleDwell === undefined) {
    particleDwell = setTimeout(gatherParticles, 450);
  }
});
particleHero.addEventListener("pointerleave", releaseParticles);
window.addEventListener("blur", releaseParticles);
window.addEventListener("resize", sizeParticleCanvas);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) releaseParticles();
});
particleMotion.addEventListener("change", releaseParticles);
particlePointer.addEventListener("change", releaseParticles);
sizeParticleCanvas();

if (flowerParticles) window.addEventListener("scroll", releaseParticles, { passive: true });
