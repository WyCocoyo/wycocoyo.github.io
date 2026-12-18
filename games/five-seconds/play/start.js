const canvas = document.querySelector("canvas");
const progress = document.querySelector("progress");
const statusText = document.querySelector("p");
const english = new URLSearchParams(location.search).get("lang") === "en";
if (english) {
  document.documentElement.lang = "en";
  document.title = "Five More Seconds · WyCocoyo";
  const [back, about] = document.querySelectorAll("header a");
  back.href = "../../../en/games/index.html";
  back.textContent = "‹ Back to games";
  about.href = "../../../en/games/five-seconds/index.html";
  about.textContent = "About the game";
  document.querySelector("h1").textContent = "Five More Seconds";
  canvas.setAttribute("aria-label", "Five More Seconds · Keyboard and mouse");
  statusText.textContent = "Loading Chinese demo · Keyboard and mouse required";
}
async function launch() {
  try {
    await createUnityInstance(canvas, {
      dataUrl: "Build/WebGL.data",
      frameworkUrl: "Build/WebGL.framework.js",
      codeUrl: "Build/WebGL.wasm",
      streamingAssetsUrl: "StreamingAssets",
      companyName: "DefaultCompany", productName: "请再等五秒", productVersion: "1.0",
      devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2)
    }, value => { progress.value = value; });
    document.querySelector("main").hidden = true;
    canvas.focus();
  } catch (error) {
    progress.hidden = true;
    statusText.textContent = location.protocol === "file:" ? "请通过网站打开游戏，无法直接从文件启动。" : "加载失败，请刷新页面或使用支持 WebGL 2 的桌面浏览器。";
    if (english) statusText.textContent = location.protocol === "file:" ? "Open the demo over HTTP or HTTPS." : "Reload or try a desktop browser with WebGL 2.";
    console.error(error);
  }
}
if (location.protocol === "file:") {
  progress.hidden = true;
  statusText.textContent = english ? "Open the demo over HTTP or HTTPS." : "请通过网站或本地 HTTP 服务打开试玩，无法直接从文件启动。";
} else {
  launch();
}
