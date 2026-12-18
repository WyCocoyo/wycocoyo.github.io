const panel = document.querySelector(".observatory");
const phase = document.querySelector("#phase");
const display = document.querySelector("#seconds");
const controls = document.querySelector("#controls");
const toggle = document.querySelector("#toggle");
const reset = document.querySelector("#reset");
const steps = document.querySelectorAll(".timeline span");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const duration = 5000;
const states = document.documentElement.lang === "en" ? {
  ready: { status: "Ready", action: "Start" },
  running: { status: "Observing", action: "Pause" },
  paused: { status: "Paused", action: "Resume" },
  finished: { status: "Five seconds are up", action: "Try again" },
} : {
  ready: { status: "等待启动", action: "开始观测" },
  running: { status: "观测中", action: "暂停" },
  paused: { status: "已暂停", action: "继续观测" },
  finished: { status: "五秒已到", action: "再观测一次" },
};

let elapsed = 0;
let startedAt = 0;
let frameId = 0;

function setState(state) {
  panel.dataset.state = state;
  phase.textContent = states[state].status;
  toggle.textContent = states[state].action;
}

function render() {
  const remaining = Math.max(0, duration - elapsed);
  const progress = reduceMotion.matches ? Math.floor(elapsed / 1000) / 5 : elapsed / duration;
  display.textContent = reduceMotion.matches ? String(Math.ceil(remaining / 1000)) : (remaining / 1000).toFixed(2);
  panel.style.setProperty("--progress", progress + "turn");

  steps.forEach((step, index) => {
    const passed = elapsed >= (index + 1) * 1000;
    step.toggleAttribute("data-passed", passed);
  });
}

function tick(now) {
  elapsed = Math.min(duration, Math.max(0, now - startedAt));
  render();

  if (elapsed === duration) {
    setState("finished");
    return;
  }

  frameId = requestAnimationFrame(tick);
}

toggle.addEventListener("click", () => {
  if (panel.dataset.state === "running") {
    cancelAnimationFrame(frameId);
    setState("paused");
    return;
  }

  if (panel.dataset.state === "finished") elapsed = 0;
  startedAt = performance.now() - elapsed;
  setState("running");
  render();
  frameId = requestAnimationFrame(tick);
});

reset.addEventListener("click", () => {
  cancelAnimationFrame(frameId);
  elapsed = 0;
  setState("ready");
  render();
});

render();
controls.hidden = false;
