type VideoState = {
  visible: boolean;
  pausedByUs: boolean;
  lastTime: number;
  lastProgressAt: number;
  recoveries: number[];
  resumeTimer: number;
};

const STALL_MS = 4500;
const HEALTH_INTERVAL_MS = 2500;
const MAX_RECOVERIES_PER_MINUTE = 4;

/**
 * Keeps decorative background videos playing for the lifetime of the page.
 * Browsers can pause or drop media on their own (tab switches, decoder resets
 * under GPU pressure, network stalls, bfcache restores), so playback is
 * supervised instead of being started once.
 */
export const superviseBackgroundVideos = (
  videos: readonly HTMLVideoElement[],
  reduceMotion: MediaQueryList,
) => {
  if (videos.length === 0) return;
  const states = new Map<HTMLVideoElement, VideoState>();
  let waitingForGesture = false;

  const shouldPlay = (video: HTMLVideoElement) =>
    !reduceMotion.matches &&
    document.visibilityState === "visible" &&
    (states.get(video)?.visible ?? false);

  const markProgress = (video: HTMLVideoElement) => {
    const state = states.get(video);
    if (!state) return;
    state.lastTime = video.currentTime;
    state.lastProgressAt = performance.now();
  };

  const requestGestureRetry = () => {
    if (waitingForGesture) return;
    waitingForGesture = true;
    const retry = () => {
      waitingForGesture = false;
      window.removeEventListener("pointerdown", retry, true);
      window.removeEventListener("keydown", retry, true);
      window.removeEventListener("touchend", retry, true);
      syncAll();
    };
    window.addEventListener("pointerdown", retry, true);
    window.addEventListener("keydown", retry, true);
    window.addEventListener("touchend", retry, true);
  };

  const play = (video: HTMLVideoElement) => {
    video.muted = true;
    video.defaultMuted = true;
    markProgress(video);
    void video.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        requestGestureRetry();
      } else if (!(
        error instanceof DOMException && error.name === "AbortError"
      )) {
        console.warn("Background video playback failed; retrying.", error);
        scheduleResume(video, 1200);
      }
    });
  };

  const pause = (video: HTMLVideoElement) => {
    const state = states.get(video);
    if (!state || video.paused) return;
    state.pausedByUs = true;
    video.pause();
  };

  const sync = (video: HTMLVideoElement) => {
    if (shouldPlay(video)) {
      if (video.paused || video.ended) play(video);
    } else {
      pause(video);
    }
  };

  const syncAll = () => videos.forEach(sync);

  function scheduleResume(video: HTMLVideoElement, delay: number) {
    const state = states.get(video);
    if (!state) return;
    window.clearTimeout(state.resumeTimer);
    state.resumeTimer = window.setTimeout(() => sync(video), delay);
  }

  const recover = (video: HTMLVideoElement) => {
    const state = states.get(video);
    if (!state || !shouldPlay(video)) return;
    const now = performance.now();
    state.recoveries = state.recoveries.filter((at) => now - at < 60_000);
    if (state.recoveries.length >= MAX_RECOVERIES_PER_MINUTE) return;
    state.recoveries.push(now);

    const resumeAt = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    const restore = () => {
      if (resumeAt > 0 && resumeAt < video.duration) {
        video.currentTime = resumeAt;
      }
      sync(video);
    };
    video.addEventListener("loadedmetadata", restore, { once: true });
    video.load();
  };

  videos.forEach((video) => {
    states.set(video, {
      visible: false,
      pausedByUs: false,
      lastTime: 0,
      lastProgressAt: performance.now(),
      recoveries: [],
      resumeTimer: 0,
    });
    video.disablePictureInPicture = true;
    video.setAttribute("disableremoteplayback", "");

    video.addEventListener("timeupdate", () => markProgress(video));
    video.addEventListener("playing", () => markProgress(video));
    video.addEventListener("pause", () => {
      const state = states.get(video);
      if (!state) return;
      if (state.pausedByUs) {
        state.pausedByUs = false;
        return;
      }
      if (shouldPlay(video)) scheduleResume(video, 300);
    });
    video.addEventListener("ended", () => {
      if (!shouldPlay(video)) return;
      video.currentTime = 0;
      play(video);
    });
    video.addEventListener("error", () => recover(video));
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target as HTMLVideoElement;
          const state = states.get(video);
          if (!state) continue;
          state.visible = entry.isIntersecting;
          sync(video);
        }
      },
      { rootMargin: "200px 0px" },
    );
    videos.forEach((video) => observer.observe(video));
  } else {
    states.forEach((state) => (state.visible = true));
  }

  window.setInterval(() => {
    const now = performance.now();
    for (const video of videos) {
      const state = states.get(video);
      if (!state || !shouldPlay(video)) continue;
      if (video.paused) {
        sync(video);
        continue;
      }
      if (video.currentTime !== state.lastTime) {
        markProgress(video);
      } else if (now - state.lastProgressAt > STALL_MS) {
        markProgress(video);
        const stillBuffering =
          video.networkState === HTMLMediaElement.NETWORK_LOADING &&
          video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA;
        if (!stillBuffering) recover(video);
      }
    }
  }, HEALTH_INTERVAL_MS);

  document.addEventListener("visibilitychange", () => {
    videos.forEach(markProgress);
    syncAll();
  });
  window.addEventListener("pageshow", syncAll);
  window.addEventListener("online", syncAll);
  reduceMotion.addEventListener("change", syncAll);
  syncAll();
};
