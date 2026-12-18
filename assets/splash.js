(() => {
  const animationUrl = new URL("../experiments/splash/wycocoyo-splash.svg?v=hand-painted", document.currentScript.src);
  const dialog = document.querySelector(".site-splash");
  const stage = dialog.querySelector(".site-splash-art");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const storageKey = "wycocoyo-studio-splash";
  const playbackMs = 2250;
  let playbackTimer;
  let fallbackTimer;
  let exitTimer;

  if (typeof dialog.showModal !== "function") return;

  function playedThisSession() {
    try {
      return sessionStorage.getItem(storageKey) === "played";
    } catch {
      return false;
    }
  }

  function rememberPlayback() {
    try {
      sessionStorage.setItem(storageKey, "played");
    } catch {
      // The splash still works when local-file storage is unavailable.
    }
  }

  function dismiss() {
    if (!dialog.open || dialog.hasAttribute("data-leaving")) return;
    clearTimeout(playbackTimer);
    clearTimeout(fallbackTimer);

    if (motionPreference.matches) {
      dialog.close();
      return;
    }

    dialog.dataset.leaving = "";
    exitTimer = setTimeout(() => dialog.close(), 160);
  }

  function play() {
    if (dialog.open) return;
    const image = document.createElement("img");
    image.alt = "";
    image.draggable = false;
    image.width = 2100;
    image.height = 1190;

    image.addEventListener("load", () => {
      if (!dialog.open || stage.firstChild !== image || dialog.hasAttribute("data-leaving")) return;
      playbackTimer = setTimeout(dismiss, playbackMs);
    }, { once: true });
    image.addEventListener("error", dismiss, { once: true });

    stage.replaceChildren(image);
    dialog.showModal();
    fallbackTimer = setTimeout(dismiss, 3500);
    image.src = animationUrl.href;
    rememberPlayback();
  }

  dialog.addEventListener("cancel", event => {
    event.preventDefault();
  });
  dialog.addEventListener("close", () => {
    clearTimeout(playbackTimer);
    clearTimeout(fallbackTimer);
    clearTimeout(exitTimer);
    delete dialog.dataset.leaving;
    stage.replaceChildren();
  });
  window.addEventListener("pagehide", () => {
    if (dialog.open) dialog.close();
  });

  if ((!location.hash || location.hash === "#top") && !motionPreference.matches && !playedThisSession()) {
    play();
  }
})();
