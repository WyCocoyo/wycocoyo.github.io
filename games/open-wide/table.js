const canvas=document.querySelector("canvas"),statusText=document.querySelector("#status");
canvas.addEventListener("contextmenu",e=>e.preventDefault());
const english = new URLSearchParams(location.search).get("lang") === "en";
if (english) {
  document.documentElement.lang = "en";
  document.title = "Open Wide!";
  canvas.setAttribute("aria-label", document.title);
  statusText.textContent = "Loading…";
  const back = document.querySelector("header a");
  back.href = "../../en/games/index.html";
  back.textContent = "‹ Back to games";
}
// SDL's web mouse backend takes its press position from the last motion event.
canvas.addEventListener("mousedown",e=>{
 if(e.button===0)canvas.dispatchEvent(new MouseEvent("mousemove",{
  bubbles:true,clientX:e.clientX,clientY:e.clientY,buttons:0
 }));
},true);
canvas.addEventListener("pointerdown",()=>canvas.focus({preventScroll:true}));
canvas.addEventListener("keydown",e=>{if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault()});
function showError(message) {
  statusText.hidden = false;
  statusText.textContent = (english ? "Could not load Open Wide! Reload to retry. " : "加载失败，请刷新重试。") + message;
}
async function loadGameAssets() {
  if (location.protocol !== "file:") {
    const response = await fetch("game.love?v=cloth2");
    if (!response.ok) throw Error("game.love (HTTP " + response.status + ")");
    return {game: new Uint8Array(await response.arrayBuffer())};
  }

  // Chrome permits local classic scripts but blocks fetches of sibling binaries.
  const script = document.createElement("script");
  script.src = "offline-data.js?v=cloth2";
  try {
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = () => reject(Error("offline-data.js"));
      document.head.append(script);
    });
    const decode = value => Uint8Array.from(atob(value), char => char.charCodeAt(0));
    return {game: decode(window.openWideOffline.game), wasm: decode(window.openWideOffline.wasm)};
  } finally {
    script.remove();
    delete window.openWideOffline;
  }
}
async function launch() {
  try {
    const assets = await loadGameAssets();
    const config = {
      canvas, wasmBinary: assets.wasm, arguments: english ? ["./game.love", "--english"] : ["./game.love"], INITIAL_MEMORY: 134217728,
      preRun: [() => config.FS_createDataFile("/", "game.love", assets.game, true, false)],
      onRuntimeInitialized() {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          canvas.style.visibility = "visible";
          statusText.hidden = true;
        }));
      },
      onAbort: showError,
      printErr: console.error.bind(console)
    };
    await Love(config);
  } catch (error) {
    showError(error);
  }
}
launch();
