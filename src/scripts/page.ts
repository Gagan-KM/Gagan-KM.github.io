type Waypoint = {
  pose: string;
  x: number;
  y: number;
  face: "left" | "right";
  top: number;
  bridgeStart: number;
  bridgeEnd: number;
  scene: boolean;
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const backgroundVideos = [
  ...document.querySelectorAll<HTMLVideoElement>("[data-background-video]"),
];
const mascot = document.querySelector<HTMLElement>("[data-mascot]");
const navLinks = [
  ...document.querySelectorAll<HTMLAnchorElement>("[data-nav]"),
];
const menuButton =
  document.querySelector<HTMLButtonElement>("[data-menu-button]");
const menuPanel = document.querySelector<HTMLElement>("[data-menu-panel]");
const experienceRoot = document.querySelector<HTMLElement>("[data-experience]");

let waypoints: Waypoint[] = [];
let frame = 0;
let settleTimer = 0;

const syncBackgroundVideos = () => {
  for (const video of backgroundVideos) {
    if (reduceMotion.matches) {
      video.pause();
    } else if (video.paused) {
      void video.play().catch((error: unknown) => {
        console.warn(
          "Background video playback failed; showing its poster.",
          error,
        );
      });
    }
  }
};

const pointFor = (nx: number, ny: number) => {
  if (!mascot) return { x: 0, y: 0 };
  const width = mascot.offsetWidth;
  const height = mascot.offsetHeight;
  const shell = document.querySelector<HTMLElement>(".shell");
  const rect = shell?.getBoundingClientRect();
  const padLeft = shell ? parseFloat(getComputedStyle(shell).paddingLeft) : 20;
  const padRight = shell
    ? parseFloat(getComputedStyle(shell).paddingRight)
    : 20;
  const contentLeft = (rect?.left ?? 0) + padLeft;
  const contentRight = (rect?.right ?? window.innerWidth) - padRight;
  const mobile = window.innerWidth < 760;
  const rawX = mobile
    ? window.innerWidth - width - 12
    : nx < 0.5
      ? contentLeft - width - 16
      : contentRight + 16;
  const rawY = ny * (window.innerHeight - height);
  return {
    x: Math.min(window.innerWidth - width - 8, Math.max(8, rawX)),
    y: Math.min(window.innerHeight - height - 12, Math.max(84, rawY)),
  };
};

const measure = () => {
  const stops = [...document.querySelectorAll<HTMLElement>("[data-stop]")];
  waypoints = stops.map((stop) => {
    const top = stop.getBoundingClientRect().top + window.scrollY;
    const bridge = stop.previousElementSibling;
    const hasBridge =
      bridge instanceof HTMLElement && bridge.hasAttribute("data-bridge");
    const bridgeStart = hasBridge
      ? bridge.getBoundingClientRect().top + window.scrollY
      : top;
    const bridgeEnd = hasBridge ? bridgeStart + bridge.offsetHeight : top;
    return {
      pose: stop.dataset.pose ?? "stand",
      x: Number(stop.dataset.x ?? "0.8"),
      y: Number(stop.dataset.y ?? "0.6"),
      face:
        stop.dataset.face === "left" || stop.dataset.face === "right"
          ? stop.dataset.face
          : Number(stop.dataset.x ?? "0.8") < 0.5
            ? "right"
            : "left",
      top,
      bridgeStart,
      bridgeEnd,
      scene: stop.dataset.traveler === "scene",
    };
  });
};

const place = (
  x: number,
  y: number,
  pose: string,
  moving: boolean,
  facing: "left" | "right",
) => {
  if (!mascot) return;
  mascot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  mascot.dataset.moving = moving ? "true" : "false";
  mascot.dataset.facing = facing;
  mascot.dataset.pose = moving ? "stand" : pose;
};

const update = () => {
  if (!mascot || waypoints.length === 0) return;
  const scrollY = window.scrollY;
  const height = mascot.offsetHeight;
  let index = 0;
  for (let i = 1; i < waypoints.length; i += 1) {
    if (scrollY >= waypoints[i].bridgeStart - window.innerHeight * 0.2)
      index = i;
  }
  const current = waypoints[index];
  const previous = waypoints[Math.max(0, index - 1)];
  const from = pointFor(previous.x, previous.y);
  const to = pointFor(current.x, current.y);
  const span = Math.max(1, current.bridgeEnd - current.bridgeStart);
  const crossing =
    !reduceMotion.matches &&
    current.bridgeEnd > current.bridgeStart &&
    scrollY >= current.bridgeStart - window.innerHeight * 0.2 &&
    scrollY <= current.bridgeEnd;
  const t = crossing
    ? Math.min(
        1,
        Math.max(
          0,
          (scrollY - (current.bridgeStart - window.innerHeight * 0.2)) /
            (span + window.innerHeight * 0.2),
        ),
      )
    : 1;
  const x = from.x + (to.x - from.x) * t;
  let y = from.y + (to.y - from.y) * t;
  if (crossing) {
    const bridgeTop = current.bridgeStart - scrollY;
    const ground =
      bridgeTop + (current.bridgeEnd - current.bridgeStart) - height + 8;
    y = ground + (to.y - ground) * Math.max(0, (t - 0.75) / 0.25);
    y = Math.min(
      window.innerHeight - height - 8,
      Math.max(window.innerHeight * 0.42, y),
    );
  }
  const moving = crossing && t < 0.98;
  const facing = moving ? (to.x < from.x ? "left" : "right") : current.face;
  place(x, y, current.pose, moving, facing);
  mascot.dataset.hidden = index === 0 || current.scene ? "true" : "false";
  window.clearTimeout(settleTimer);
  if (moving) {
    settleTimer = window.setTimeout(() => {
      if (!mascot) return;
      mascot.dataset.moving = "false";
      mascot.dataset.pose = current.pose;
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
  update();
});
window.addEventListener("resize", () => {
  measure();
  update();
});
reduceMotion.addEventListener("change", () => {
  syncBackgroundVideos();
  measure();
  update();
});

const markNav = (id: string | undefined) => {
  for (const link of navLinks) {
    if (id && link.getAttribute("href") === `#${id}`)
      link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
};

const observed = [
  ...document.querySelectorAll<HTMLElement>("main [id]"),
].filter((section) =>
  navLinks.some((link) => link.getAttribute("href") === `#${section.id}`),
);
const updateActiveNav = () => {
  const activationLine = window.innerHeight * 0.4;
  let activeSection: HTMLElement | undefined;
  for (const section of observed) {
    if (section.getBoundingClientRect().top <= activationLine)
      activeSection = section;
    else break;
  }
  markNav(activeSection?.id);
};

window.addEventListener("scroll", updateActiveNav, { passive: true });
window.addEventListener("resize", updateActiveNav);
updateActiveNav();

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
syncBackgroundVideos();
