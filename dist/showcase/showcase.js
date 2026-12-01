const hero = document.querySelector(".showcase-hero");
const video = document.querySelector(".showcase-video");
const gallery = document.querySelector(".showcase-copy");
const track = document.querySelector(".gallery-track");
const playButton = document.querySelector(".intro-play");
const dialog = document.querySelector(".work-dialog");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const arrivalDuration = parseFloat(getComputedStyle(gallery).animationDuration);

const works = [
  {
    "image": "../assets/works/annotation-workspace.jpg",
    "title": "标注页面",
    "alt": "T2I 评测工作台的完整页面截图，包含图片评分与标注区域",
    "width": 1280,
    "height": 1384
  },
  {
    "image": "../assets/works/procreate-portrait.jpg",
    "title": "Procreate 作品 1",
    "alt": "棕色短发、黑衣女性的人像绘画",
    "width": 1280,
    "height": 1976
  },
  {
    "image": "../assets/works/procreate-cat.jpg",
    "title": "Procreate 作品 2",
    "alt": "佩戴绿色围巾、碧绿眼睛的白猫绘画",
    "width": 1280,
    "height": 1875
  },
  {
    "image": "../assets/works/procreate-classical-portrait.jpg",
    "title": "Procreate 作品 3",
    "alt": "青绿色衣饰、长发古风人物的肖像绘画",
    "width": 960,
    "height": 1440
  },
  {
    "image": "../assets/works/ai-armored-beast.jpg",
    "title": "AI 辅助作品 1",
    "alt": "赤金色铠甲幻兽与古代建筑的幻想场景",
    "width": 1672,
    "height": 941
  },
  {
    "image": "../assets/works/ai-celestial-character.jpg",
    "title": "AI 辅助作品 2",
    "alt": "紫色星环与绚丽光带环绕的幻想角色",
    "width": 1672,
    "height": 941
  },
  {
    "image": "../assets/works/ai-deep-sea-character.jpg",
    "title": "AI 辅助作品 3",
    "alt": "青绿色深海中身披铠甲的幻想角色",
    "width": 1402,
    "height": 1122
  }
];

const group = document.createElement("div");
group.className = "gallery-group";
for (const work of works) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "work-card";
  card.setAttribute("aria-label", "查看" + work.title);
  const image = document.createElement("img");
  image.src = work.image;
  image.alt = work.alt;
  image.width = work.width;
  image.height = work.height;
  image.decoding = "async";
  card.append(image);
  group.append(card);
}
const duplicate = group.cloneNode(true);
duplicate.setAttribute("aria-hidden", "true");
for (const card of duplicate.querySelectorAll("button")) card.tabIndex = -1;
track.append(group, duplicate);

function revealGallery(useStill = false) {
  if (useStill) {
    video.pause();
    hero.setAttribute("data-still", "");
  }
  if (!useStill && gallery.hidden && Number.isFinite(video.duration)) {
    const elapsed = Math.max(0, video.currentTime - (video.duration - arrivalDuration));
    gallery.style.animationDelay = `-${Math.min(elapsed, arrivalDuration)}s`;
  }
  playButton.hidden = true;
  gallery.hidden = false;
}

function revealAtVideoFinish() {
  if (gallery.hidden && Number.isFinite(video.duration) &&
      video.currentTime >= video.duration - arrivalDuration) {
    revealGallery();
  }
}

// Start the entrance early enough to finish with the background video.
function watchVideoFrame() {
  revealAtVideoFinish();
  if (gallery.hidden) video.requestVideoFrameCallback(watchVideoFrame);
}

if ("requestVideoFrameCallback" in video) video.requestVideoFrameCallback(watchVideoFrame);
else video.addEventListener("timeupdate", revealAtVideoFinish);

video.addEventListener("ended", () => revealGallery(), { once: true });
video.addEventListener("error", () => revealGallery(true), { once: true });
playButton.addEventListener("click", () => {
  playButton.hidden = true;
  video.play().catch(() => { playButton.hidden = false; });
});
let selectedCard;
track.addEventListener("click", (event) => {
  const card = event.target.closest(".work-card");
  if (!card) return;
  selectedCard = card;
  const image = card.querySelector("img");
  document.querySelector(".dialog-image").src = image.src;
  document.querySelector(".dialog-image").alt = image.alt;
  document.querySelector(".work-original").href = image.src;
  dialog.showModal();
});
document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  }
});
dialog.addEventListener("close", () => {
  selectedCard?.focus({ preventScroll: true });
});
motion.addEventListener("change", (event) => {
  if (event.matches) revealGallery(true);
});

if (motion.matches) revealGallery(true);
else video.play().catch(() => { playButton.hidden = false; });
