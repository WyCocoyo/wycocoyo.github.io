let art = document.querySelector("#splash-art");
const replay = document.querySelector("#replay");
let runs = 0;

replay.addEventListener("click", () => {
  const next = art.cloneNode(true);
  const source = new URL(art.data, location.href);
  source.searchParams.set("replay", String(++runs));
  next.data = source.href;
  art.replaceWith(next);
  art = next;
});

replay.hidden = false;
