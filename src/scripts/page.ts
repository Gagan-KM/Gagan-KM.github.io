const poseFor = (section: HTMLElement) => section.dataset.pose ?? section.id;

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const mascot = document.querySelector<HTMLElement>("[data-mascot]");
const navLinks = [
  ...document.querySelectorAll<HTMLAnchorElement>("[data-nav]"),
];
const sections = [...document.querySelectorAll<HTMLElement>("[data-observe]")];
const menuButton =
  document.querySelector<HTMLButtonElement>("[data-menu-button]");
const menuPanel = document.querySelector<HTMLElement>("[data-menu-panel]");

const setSection = (section: HTMLElement) => {
  document.documentElement.dataset.section = poseFor(section);
  for (const link of navLinks) {
    const current = link.getAttribute("href") === `#${section.id}`;
    if (current) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
};

const observer = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible?.target instanceof HTMLElement) setSection(visible.target);
  },
  { rootMargin: "-20% 0px -55% 0px", threshold: [0.15, 0.4, 0.7] },
);

for (const section of sections) observer.observe(section);

let frame = 0;

const wideEnough = () => window.matchMedia("(min-width: 1280px)").matches;

const updatePosition = () => {
  frame = 0;
  if (!mascot || reduceMotion.matches || !wideEnough()) {
    if (mascot && !wideEnough()) mascot.style.transform = "";
    return;
  }
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  const travel = Math.max(
    0,
    window.innerHeight - 96 - mascot.offsetHeight - 32,
  );
  mascot.style.transform = `translate3d(0, ${Math.round(progress * travel)}px, 0)`;
};

const onScroll = () => {
  if (reduceMotion.matches || !wideEnough()) return;
  if (!frame) frame = requestAnimationFrame(updatePosition);
};

const bindScroll = () => {
  window.addEventListener("scroll", onScroll, { passive: true });
  updatePosition();
};

const unbindScroll = () => {
  window.removeEventListener("scroll", onScroll);
  if (mascot) mascot.style.transform = "";
};

if (!reduceMotion.matches) bindScroll();

reduceMotion.addEventListener("change", () => {
  if (reduceMotion.matches) unbindScroll();
  else bindScroll();
});

window.addEventListener("resize", () => {
  if (reduceMotion.matches || !wideEnough()) unbindScroll();
  else updatePosition();
});

const setMenu = (open: boolean) => {
  if (!menuButton || !menuPanel) return;
  menuButton.setAttribute("aria-expanded", String(open));
  menuPanel.hidden = !open;
  document.documentElement.dataset.menu = open ? "open" : "closed";
};

menuButton?.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") !== "true");
});

menuPanel?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) setMenu(false);
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuButton?.getAttribute("aria-expanded") === "true"
  ) {
    setMenu(false);
    menuButton.focus();
  }
});

window.addEventListener("pagehide", () => observer.disconnect());
