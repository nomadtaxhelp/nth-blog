/* Every film on these pages fails visibly and can be tried again (15 Dec 2026; the same guard, words and rules as the
   main site's src/lib/filmGuard.ts in FranSprenger/nomad-zero-tax, without its problem rows, and as the homepage repo's
   copy; client folder reports/2026-12-15-thank-you-video/IPHONE-FILM-FAULT.md).

   Installed by the guide film (src/components/post/GuideVideo.astro) on the pages that have one. It listens on the document in the capture phase, so it sees every <video>
   without each page wiring it in:
   - a film that failed to load gets a plain message over it, a "Try again" button that loads it again inside the tap
     (an iPhone counts the tap only while it is being handled, so nothing is awaited before play()) and a link to open
     the film on its own;
   - a film the visitor asked to play that has not moved for STALL_SECONDS while the tab is in view gets the same box
     ("stopped loading"); it goes away by itself if the film moves again.
   A film marked data-film-guard="off", or hidden from assistive technology (aria-hidden), is left alone. */

export const FILM_GUARD_WORDS = {
  failed: "This video did not load.",
  stalled: "This video stopped loading.",
  retry: "Try again",
  openDirect: "Open the video on its own",
} as const;
export const STALL_SECONDS = 20;
export const FILM_TICK_MS = 2000;

type Kind = "failed" | "stalled";
type State = { wantsPlay: boolean; lastTime: number; lastMove: number; src: string; box: HTMLElement | null; boxKind: Kind | null };

const isVideo = (node: unknown): node is HTMLVideoElement =>
  typeof node === "object" && node !== null && (node as Element).tagName === "VIDEO";

/** The address the film is meant to play from: its current one, its attribute, or its first <source>. */
export const filmSrc = (video: HTMLVideoElement) =>
  video.currentSrc || video.getAttribute("src") || video.querySelector("source")?.getAttribute("src") || "";

const skipped = (video: HTMLVideoElement) =>
  video.getAttribute("data-film-guard") === "off" || video.getAttribute("aria-hidden") === "true";

/** Pure: has this film stalled? Asked to play, not paused or ended, no error, in view, and still for the stall time. */
export const isStalled = (s: { wantsPlay: boolean; paused: boolean; ended: boolean; error: boolean; visible: boolean; stillForMs: number }) =>
  s.wantsPlay && !s.paused && !s.ended && !s.error && s.visible && s.stillForMs >= STALL_SECONDS * 1000;

export const installFilmGuard = (doc: Document, now: () => number = Date.now) => {
  const view = doc.defaultView;
  const flag = doc as Document & { __filmGuard?: boolean };
  if (!view || flag.__filmGuard) return { stop: () => undefined, check: () => undefined };
  flag.__filmGuard = true;
  const states = new Map<HTMLVideoElement, State>();
  const visible = () => doc.visibilityState !== "hidden";

  const stateOf = (video: HTMLVideoElement) => {
    let state = states.get(video);
    if (!state) states.set(video, (state = { wantsPlay: false, lastTime: video.currentTime || 0, lastMove: now(), src: filmSrc(video), box: null, boxKind: null }));
    return state;
  };

  const hideBox = (state: State) => {
    state.box?.remove();
    state.box = null;
    state.boxKind = null;
  };

  const showBox = (video: HTMLVideoElement, state: State, kind: Kind) => {
    if (state.boxKind === kind) return;
    hideBox(state);
    const parent = video.parentElement;
    if (!parent) return;
    if (view.getComputedStyle(parent).position === "static") parent.style.position = "relative";
    const film = video.getBoundingClientRect(), around = parent.getBoundingClientRect();
    const box = doc.createElement("div");
    box.setAttribute("data-film-problem", kind);
    box.setAttribute("role", "alert");
    Object.assign(box.style, {
      position: "absolute",
      left: film.width ? `${film.left - around.left - parent.clientLeft}px` : "0px",
      top: film.height ? `${film.top - around.top - parent.clientTop}px` : "0px",
      width: film.width ? `${film.width}px` : "100%", height: film.height ? `${film.height}px` : "100%",
      zIndex: "30", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px",
      padding: "16px", boxSizing: "border-box", textAlign: "center", color: "#ffffff",
      font: "600 15px/1.4 system-ui, -apple-system, sans-serif", background: "rgba(7, 18, 12, 0.86)", borderRadius: "inherit",
    });
    const line = doc.createElement("p");
    line.style.margin = "0";
    line.textContent = kind === "stalled" ? FILM_GUARD_WORDS.stalled : FILM_GUARD_WORDS.failed;
    const button = doc.createElement("button");
    button.type = "button";
    button.textContent = FILM_GUARD_WORDS.retry;
    Object.assign(button.style, {
      minHeight: "44px", padding: "10px 20px", borderRadius: "999px", border: "2px solid #ffffff", background: "transparent",
      color: "#ffffff", font: "700 15px/1 system-ui, -apple-system, sans-serif", cursor: "pointer",
    });
    button.addEventListener("click", () => {
      const at = video.currentTime || 0;
      const src = state.src || filmSrc(video);
      hideBox(state);
      state.wantsPlay = true;
      state.lastMove = now();
      // A film frozen part-way is paused and played again (WebKit bug 323022: iOS 26 can leave a film "playing" with its
      // time stuck). A film that failed, or never got past its start, is loaded again from its address and played at
      // once, from the same second.
      const frozenPartWay = kind === "stalled" && at > 0 && !video.error;
      if (frozenPartWay) video.pause();
      else {
        if (src) video.src = src;
        video.load();
        if (at > 0) video.addEventListener("loadedmetadata", () => { video.currentTime = at; }, { once: true });
      }
      void video.play()?.catch(() => undefined);
    });
    const link = doc.createElement("a");
    link.href = state.src || filmSrc(video);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = FILM_GUARD_WORDS.openDirect;
    Object.assign(link.style, { color: "#ffffff", textDecoration: "underline", fontWeight: "500", fontSize: "14px" });
    box.append(line, button, link);
    parent.append(box);
    state.box = box;
    state.boxKind = kind;
  };

  const moved = (video: HTMLVideoElement) => {
    const state = stateOf(video);
    if (Math.abs((video.currentTime || 0) - state.lastTime) > 0.01) {
      state.lastTime = video.currentTime || 0;
      state.lastMove = now();
      if (state.boxKind === "stalled") hideBox(state);
    }
  };

  const listeners: Array<[string, (event: Event) => void]> = [
    ["loadstart", (event) => { if (isVideo(event.target)) { const src = filmSrc(event.target); if (src) stateOf(event.target).src = src; } }],
    ["play", (event) => {
      if (!isVideo(event.target)) return;
      const state = stateOf(event.target);
      state.wantsPlay = true;
      state.lastTime = event.target.currentTime || 0;
      state.lastMove = now();
    }],
    ["pause", (event) => { if (isVideo(event.target)) { const state = stateOf(event.target); state.wantsPlay = false; if (state.boxKind === "stalled") hideBox(state); } }],
    ["ended", (event) => { if (isVideo(event.target)) stateOf(event.target).wantsPlay = false; }],
    ["timeupdate", (event) => { if (isVideo(event.target)) moved(event.target); }],
    ["playing", (event) => { if (isVideo(event.target)) { const state = stateOf(event.target); state.lastMove = now(); if (state.boxKind) hideBox(state); } }],
    ["error", (event) => {
      const target = event.target as Element | null;
      // A <source> that failed: the film has failed only when no source is left (networkState NETWORK_NO_SOURCE).
      const fromSource = Boolean(target && target.tagName === "SOURCE");
      const video = fromSource ? target!.parentElement : target;
      if (!isVideo(video) || skipped(video)) return;
      if (fromSource && video.networkState !== 3) return;
      const state = stateOf(video);
      state.wantsPlay = false;
      showBox(video, state, "failed");
    }],
  ];
  for (const [type, fn] of listeners) doc.addEventListener(type, fn, true);

  const tick = () => {
    for (const video of Array.from(doc.querySelectorAll("video"))) stateOf(video);
    for (const [video, state] of states) {
      if (!video.isConnected) { hideBox(state); states.delete(video); continue; }
      if (skipped(video)) continue;
      moved(video);
      // A hidden tab may hold a film back on purpose: the stall clock starts again when the tab is back in view.
      if (!visible()) { state.lastMove = now(); continue; }
      if (isStalled({ wantsPlay: state.wantsPlay, paused: video.paused, ended: video.ended, error: Boolean(video.error), visible: visible(), stillForMs: now() - state.lastMove })) {
        showBox(video, state, "stalled");
      }
    }
  };
  const timer = view.setInterval(tick, FILM_TICK_MS);
  const stop = () => {
    view.clearInterval(timer);
    for (const [type, fn] of listeners) doc.removeEventListener(type, fn, true);
    for (const state of states.values()) hideBox(state);
    states.clear();
    flag.__filmGuard = false;
  };
  return { stop, check: tick };
};
