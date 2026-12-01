const gate = document.querySelector(".cover-gate");
const coverPanels = document.querySelectorAll("[data-gate-panel]");
const gatePage = document.body;
const gateSubject = gate.dataset.subject || "导航";
let gateTimer;

function cancelGateDwell() {
  clearTimeout(gateTimer);
  gate.removeAttribute("data-dwelling");
}

function setCoverOpen(open) {
  cancelGateDwell();
  gatePage.toggleAttribute("data-cover-open", open);
  gate.setAttribute("aria-expanded", String(open));
  gate.setAttribute("aria-label", open ? `收起${gateSubject}` : `展开${gateSubject}，悬停两秒或点击`);
  for (const panel of coverPanels) panel.inert = !open;
}

gate.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "mouse" || gatePage.hasAttribute("data-cover-open")) return;
  gate.setAttribute("data-dwelling", "");
  gateTimer = setTimeout(() => setCoverOpen(true), 2000);
});
gate.addEventListener("pointerleave", cancelGateDwell);
gate.addEventListener("click", () => setCoverOpen(!gatePage.hasAttribute("data-cover-open")));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && gatePage.hasAttribute("data-cover-open")) {
    setCoverOpen(false);
    gate.focus();
  }
});
window.addEventListener("blur", cancelGateDwell);
