const main = document.querySelector("#main");
const footer = document.querySelector(".site-footer");
const splash = document.querySelector(".site-splash");
const chapterIds = ["top", "games", "studio"];
const chapters = [document.querySelector(".hero"), ...chapterIds.slice(1).map(id => document.getElementById(id))];
const navigation = document.querySelectorAll(".site-header a");
const headings = chapters.map(chapter => document.getElementById(chapter.getAttribute("aria-labelledby")));
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let current = -1;
let requested = -1;
let requestedFocus = false;
let transitioning = false;
let wheelTotal = 0;
let wheelTimer;
let wheelTurned = false;
let touchStart;

function showChapter(index, moveFocus = false) {
  const focusWasInPrevious = chapters[current]?.contains(document.activeElement);

  chapters.forEach((chapter, chapterIndex) => {
    chapter.hidden = chapterIndex !== index;
  });

  footer.hidden = index !== chapterIds.length - 1;

  navigation.forEach(link => {
    if (link.hash === "#" + chapterIds[index]) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  current = index;
  document.body.dataset.chapter = chapterIds[index];
  main.scrollTop = 0;

  if (moveFocus || focusWasInPrevious) headings[index].focus({ preventScroll: true });
}

async function transitionTo(index, moveFocus = false) {
  requested = index;
  requestedFocus = moveFocus;
  if (transitioning || index === current) return;

  if (reducedMotion.matches || !document.startViewTransition) {
    showChapter(index, moveFocus);
    return;
  }

  transitioning = true;
  const root = document.documentElement;
  root.dataset.turn = index > current ? "forward" : "back";
  try {
    const turn = document.startViewTransition(() => showChapter(index, moveFocus));
    await turn.finished;
  } finally {
    delete root.dataset.turn;
    transitioning = false;
    if (requested !== current) transitionTo(requested, requestedFocus);
  }
}

function syncLocation() {
  const index = chapterIds.indexOf(location.hash.slice(1));
  if (index === -1 && location.hash) return;
  transitionTo(Math.max(0, index));
}

function goTo(index, moveFocus = false) {
  if (index < 0 || index >= chapters.length || index === requested) return false;

  history.pushState(null, "", "#" + chapterIds[index]);
  transitionTo(index, moveFocus);
  return true;
}

function canScroll(direction) {
  if (direction < 0) return main.scrollTop > 1;
  return main.scrollTop + main.clientHeight < main.scrollHeight - 1;
}

document.body.classList.add("has-chapters");
headings.forEach(heading => { heading.tabIndex = -1; });
requested = Math.max(0, chapterIds.indexOf(location.hash.slice(1)));
showChapter(requested);

window.addEventListener("popstate", syncLocation);
window.addEventListener("hashchange", syncLocation);

document.addEventListener("click", event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;

  const index = chapterIds.indexOf(link.hash.slice(1));
  if (index === -1) return;

  event.preventDefault();
  if (!goTo(index, true) && !transitioning) {
    main.scrollTop = 0;
    headings[index].focus({ preventScroll: true });
  }
});

window.addEventListener("wheel", event => {
  if (splash?.open || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => {
    wheelTotal = 0;
    wheelTurned = false;
  }, 155);

  if (wheelTurned) {
    event.preventDefault();
    return;
  }

  const direction = Math.sign(event.deltaY);
  if (!transitioning && canScroll(direction)) {
    wheelTotal = 0;
    return;
  }

  const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? main.clientHeight : 1;
  if (Math.sign(wheelTotal) !== direction) wheelTotal = 0;
  wheelTotal += event.deltaY * scale;

  if (Math.abs(wheelTotal) >= 28 && goTo(requested + direction)) {
    wheelTurned = true;
    event.preventDefault();
  }
}, { passive: false });

window.addEventListener("keydown", event => {
  if (splash?.open || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target.closest("button, input, textarea, select, [contenteditable]")) return;

  const down = event.key === "ArrowDown" || event.key === "PageDown";
  const up = event.key === "ArrowUp" || event.key === "PageUp";
  const space = event.key === " " && !event.target.closest("a");
  if (!down && !up && !space) return;
  const direction = down || (space && !event.shiftKey) ? 1 : -1;
  if (!transitioning && canScroll(direction)) {
    const arrow = event.key === "ArrowDown" || event.key === "ArrowUp";
    const distance = arrow ? 44 : main.clientHeight * .9;
    main.scrollTop += direction * distance;
    event.preventDefault();
  } else if (!event.repeat && goTo(requested + direction, true)) {
    event.preventDefault();
  }
});

main.addEventListener("touchstart", event => {
  touchStart = undefined;
  if (event.touches.length !== 1) return;
  const { clientX, clientY } = event.touches[0];
  touchStart = { clientX, clientY, canGoUp: !canScroll(-1), canGoDown: !canScroll(1) };
}, { passive: true });

main.addEventListener("touchend", event => {
  if (!touchStart || event.touches.length || transitioning) return;
  const start = touchStart;
  touchStart = undefined;
  const { clientX, clientY } = event.changedTouches[0];
  const distance = start.clientY - clientY;
  if (Math.abs(distance) < 48 || Math.abs(distance) <= Math.abs(start.clientX - clientX)) return;

  const direction = Math.sign(distance);
  if (direction > 0 ? start.canGoDown : start.canGoUp) goTo(current + direction);
}, { passive: true });

main.addEventListener("touchcancel", () => { touchStart = undefined; }, { passive: true });
