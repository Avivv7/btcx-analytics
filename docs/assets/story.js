/* Scroll story, shared by all pages with a 3D model. */
// ---- story: the stage stays put while the page scrolls through the steps
(function () {
  const story = $("story"), steps = [...story.querySelectorAll(".step")], n = steps.length - 1;
  const length = () => parseFloat(getComputedStyle(story).height) - story.querySelector(".stage").offsetHeight - innerHeight * 0.3; // the last step stays a little
  const start = () => story.offsetTop - document.querySelector(".nav").offsetHeight; // where the stage begins to stick
  let now = -1, tops = null;
  const measure = () => { story.style.setProperty("--above", `${Math.round(story.offsetTop)}px`); tops = matchMedia("(max-width: 860px) and (min-height: 501px)").matches ? steps.map((s) => s.offsetTop - 16) : null; };
  // on phones the text stands below the model: how many pixels are free above it, sliding from step to step. 0 when text and model stand side by side
  window.storyRoom = (at) => { if (!tops) return 0; const i = Math.min(n, Math.floor(at)), t = Math.min(1, Math.max(0, (at - i - 0.2) / 0.6)); return tops[i] + (tops[Math.min(n, i + 1)] - tops[i]) * t * t * (3 - 2 * t); };
  // fits a camera to that free space while the canvas fills the whole stage
  window.storyCamera = (camera, w, h, at) => { const room = window.storyRoom(at) || h; camera.aspect = w / room; if (room === h) { camera.clearViewOffset(); camera.updateProjectionMatrix(); } else camera.setViewOffset(w, room, 0, 0, w, h); };
  function update() {
    const at = Math.min(n, Math.max(0, (scrollY - start()) / Math.max(1, length()) * n)), i = Math.round(at);
    window.storyAt = at; dispatchEvent(new CustomEvent("story", { detail: at }));
    if (i === now) return;
    now = i;
    steps.forEach((s, k) => { s.classList.toggle("on", k === i); s.classList.toggle("past", k < i); });
  }
  // links to a step, such as comparison.html#energy, scroll to where it is on stage
  const jump = () => { const i = steps.findIndex((s) => s.id && s.id === location.hash.slice(1)); if (i >= 0 && !story.classList.contains("flat")) scrollTo({ top: start() + length() * Math.min(1, (i + (i ? 0.25 : 0)) / n), behavior: "instant" }); };
  addEventListener("load", () => setTimeout(jump)); addEventListener("hashchange", jump);
  // if the 3D library cannot load, show the steps as a plain list
  setTimeout(() => { if (!document.querySelector("#drive3d.ready") && scrollY < 50) story.classList.add("flat"); }, 8000);
  addEventListener("scroll", update, { passive: true }); addEventListener("resize", () => { measure(); update(); }); measure(); update();
  if (document.fonts) document.fonts.ready.then(measure);
})();
