type Waypoint = {
  pose: string;
  x: number;
  vy: number;
  trigger: number;
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const mascot = document.querySelector<HTMLElement>("[data-mascot]");
const navLinks = [
  ...document.querySelectorAll<HTMLAnchorElement>("[data-nav]"),
];
const menuButton =
  document.querySelector<HTMLButtonElement>("[data-menu-button]");
const menuPanel = document.querySelector<HTMLElement>("[data-menu-panel]");
const experienceRoot = document.querySelector<HTMLElement>("[data-experience]");

let waypoints: Waypoint[] = [];
let lastY = 0;
let frame = 0;
let settleTimer = 0;

const screenY = (vy: number) => {
  if (!mascot) return 0;
  const min = 84;
  const max = Math.max(min, window.innerHeight - mascot.offsetHeight - 12);
  return min + (max - min) * vy;
};

const measure = () => {
  if (!mascot) return;
  const shell = document.querySelector<HTMLElement>(".shell");
  const shellRight = shell
    ? shell.getBoundingClientRect().right
    : window.innerWidth;
  const width = mascot.offsetWidth;
  const maxX = window.innerWidth - width - 8;
  const minX = Math.max(8, maxX - 18);
  const baseX = Math.min(maxX, Math.max(minX, shellRight - width - 4));
  const stops = [...document.querySelectorAll<HTMLElement>("[data-stop]")];
  waypoints = stops.map((stop, index) => {
    const top = stop.getBoundingClientRect().top + window.scrollY;
    const shift = [0, -6, 8, -4, 10, -2, 6, -8, 0][index] ?? 0;
    return {
      pose: stop.dataset.pose ?? "stand",
      x: Math.min(maxX, Math.max(minX, baseX + shift)),
      vy: Number(stop.dataset.anchor ?? "0.5"),
      trigger: Math.max(0, top - window.innerHeight * 0.45),
    };
  });
};

const place = (
  x: number,
  y: number,
  pose: string,
  moving: boolean,
  direction: "up" | "down",
) => {
  if (!mascot) return;
  mascot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  mascot.dataset.moving = moving ? "true" : "false";
  mascot.dataset.dir = direction;
  mascot.dataset.pose = moving ? "stand" : pose;
};

const update = () => {
  if (!mascot || waypoints.length === 0) return;
  const scrollY = window.scrollY;
  let index = 0;
  for (let i = 0; i < waypoints.length - 1; i += 1) {
    if (scrollY >= waypoints[i].trigger) index = i;
  }
  const current = waypoints[index];
  const next = waypoints[Math.min(index + 1, waypoints.length - 1)];
  const span = Math.max(1, next.trigger - current.trigger);
  const t =
    reduceMotion.matches || current === next
      ? scrollY >= next.trigger
        ? 1
        : 0
      : Math.min(1, Math.max(0, (scrollY - current.trigger) / span));
  const x = current.x + (next.x - current.x) * t;
  const y = screenY(current.vy + (next.vy - current.vy) * t);
  const pose = t < 0.62 ? current.pose : next.pose;
  const delta = y - lastY;
  const moving = !reduceMotion.matches && Math.abs(delta) > 0.35;
  place(x, y, pose, moving, delta < 0 ? "up" : "down");
  lastY = y;
  window.clearTimeout(settleTimer);
  if (moving) {
    settleTimer = window.setTimeout(() => {
      if (!mascot) return;
      mascot.dataset.moving = "false";
      mascot.dataset.pose = pose;
    }, 90);
  }
};

const onScroll = () => {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    update();
  });
};

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("scrollend", () => {
  lastY = Number.NaN;
  update();
});
window.addEventListener("resize", () => {
  measure();
  update();
});
reduceMotion.addEventListener("change", () => {
  measure();
  update();
});

const markNav = (id: string) => {
  for (const link of navLinks) {
    if (link.getAttribute("href") === `#${id}`)
      link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
};

const observed = [
  ...document.querySelectorAll<HTMLElement>("main [id]"),
].filter((section) =>
  navLinks.some((link) => link.getAttribute("href") === `#${section.id}`),
);
const observer = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible?.target instanceof HTMLElement && visible.target.id) {
      markNav(visible.target.id);
    }
  },
  { rootMargin: "-30% 0px -55% 0px", threshold: [0.15, 0.4] },
);
for (const section of observed) observer.observe(section);

const setMenu = (open: boolean) => {
  if (!menuButton || !menuPanel) return;
  menuButton.setAttribute("aria-expanded", String(open));
  menuPanel.hidden = !open;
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

if (experienceRoot) {
  experienceRoot.classList.add("is-enhanced");
  const buttons = [
    ...experienceRoot.querySelectorAll<HTMLButtonElement>("[data-role]"),
  ];
  const panels = [
    ...experienceRoot.querySelectorAll<HTMLElement>("[data-panel]"),
  ];
  const openRole = (index: number) => {
    buttons.forEach((button, buttonIndex) => {
      button.setAttribute("aria-expanded", String(buttonIndex === index));
    });
    panels.forEach((panel, panelIndex) => {
      panel.classList.toggle("is-open", panelIndex === index);
    });
  };
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
      openRole(index);
      measure();
      update();
    });
  });
}

measure();
update();

window.addEventListener("pagehide", () => observer.disconnect());
