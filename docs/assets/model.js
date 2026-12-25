/* 3D stage shared by Comparison and History. The page's own module passes in three.js and a function that builds
   the model and returns what to do per frame. A classic script, so the site also opens straight from disk. */
function stageModel(THREE, { RoomEnvironment, RoundedBoxGeometry }, build) {
  const mount = document.getElementById("drive3d"), story = document.getElementById("story"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try { init(); } catch (e) { console.error(e); mount.remove(); story.classList.add("flat"); } // without WebGL the steps become a plain list

  function init() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    mount.prepend(renderer.domElement);
    const scene = new THREE.Scene(), LENS = 9, camera = new THREE.PerspectiveCamera(LENS, 1, 5, 140); // a long lens keeps parallel lines parallel
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), 0.04).texture;
    const light = new THREE.DirectionalLight(0xffffff, 1.7); light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048); light.shadow.bias = -0.0004; light.shadow.normalBias = 0.02; light.shadow.radius = 5;
    Object.assign(light.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 6.5, far: 26 }); // near: parts far above the picture cast no shadow into it
    scene.add(light, light.target, new THREE.AmbientLight(0xffffff, 0.35));

    const clamp = (t) => Math.min(1, Math.max(0, t)), ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
    const dark = matchMedia("(prefers-color-scheme: dark)").matches;
    const colors = { hot: 0xff8a0a, ...(dark ? { base: 0x474747, grey: 0x9a9a98, pale: 0x3c3c3c, strong: 0xa8a8a6 } : { base: 0x2b2b2b, grey: 0xa3a3a0, pale: 0xb0b0ac, strong: 0x242424 }) };
    const mat = (color, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.12, envMapIntensity: 0.85, ...more });
    const box = (w, h, d, r = 0, soft = 2) => r ? new RoundedBoxGeometry(w, h, d, soft, r) : new THREE.BoxGeometry(w, h, d); // r: rounded edges
    const add = (parent, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
    const group = (parent = scene) => { const g = new THREE.Group(); parent.add(g); return g; };

    // drawn textures, painted again once the site's font has loaded
    const redraw = [];
    function picture(w, h, paint) {
      const c = document.createElement("canvas"), k = 260; c.width = w * k; c.height = h * k;
      const x = c.getContext("2d"), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); x.scale(k, k);
      const draw = () => { x.clearRect(0, 0, w, h); paint(x, w, h); t.needsUpdate = true; };
      draw(); redraw.push(draw); return t;
    }
    const font = (size, weight = 400) => `${weight} ${size}px Jost, "Century Gothic", Arial, sans-serif`;
    if (document.fonts) Promise.all([document.fonts.load(font(40)), document.fonts.load(font(40, 500))]).then(() => { redraw.forEach((d) => d()); resize(); });

    // names beside the model are ordinary page text; what a slab stands for is engraved into its front, see note
    const board = mount.appendChild(document.createElement("div")), labels = [], spans = []; board.className = "notes";
    const text = (cls, words) => { const e = board.appendChild(document.createElement("div")); e.className = cls; e.appendChild(document.createElement("span")).textContent = words; return e; };
    function label(parent, words, x, y, z, small) { // floats at a point of the model
      const o = new THREE.Object3D(); o.position.set(x, y, z); o.material = { opacity: 1 }; parent.add(o); labels.push({ o, e: text(small ? "mark small" : "mark", words) }); return o;
    }
    let small = false; // lettering is cut a little larger on phones
    function note(slab, words) {
      const { width: w, height: h, depth: d } = slab.geometry.parameters.box, c = slab.material.color, onLight = c.r + c.g + c.b > 0.4, edge = 0.008;
      const map = picture(w, h, (x) => {
        x.textAlign = "center"; x.textBaseline = "middle"; x.font = font((small ? 0.25 : 0.215) * (h > 0.6 ? 1.35 : 1), onLight ? 500 : 400); if ("letterSpacing" in x) x.letterSpacing = "0.004px";
        const cut = (color, dy) => { x.fillStyle = color; x.fillText(words, w / 2, h * 0.53 + dy); };
        cut(onLight ? "rgba(255,255,255,.55)" : "rgba(0,0,0,.6)", onLight ? edge : -edge); cut(onLight ? "#1d1a17" : "#f1f1ef", 0); // the lit rim of the cut, then the cut
      });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true })); face.position.z = d / 2 + 0.002; slab.add(face);
    }
    function bracket(parent, words) { // spans several slabs on their right side and says what they have in common
      const ends = [group(parent), group(parent)], s = { opacity: 1, ends, e: text("bracket", words), set(x, top, bottom, z) { ends[0].position.set(x, top, z); ends[1].position.set(x, bottom, z); } }; spans.push(s); return s;
    }
    // a slab of anodised metal
    function layer(parent, w, color, { h = 0.48, d = 1.7 } = {}) { const m = add(parent, box(w, h, d, 0.045, 4), mat(color)); m.geometry.parameters.box = { width: w, height: h, depth: d }; return m; }
    // shadow on the ground a group stands on
    function ground(parent, y) { const g = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: dark ? 0.4 : 0.13, depthWrite: false })); g.rotation.x = -Math.PI / 2; g.position.y = y; g.receiveShadow = true; parent.add(g); return g; }

    const spot = new THREE.Vector3(), scale = new THREE.Vector3();
    function place(o) { // where a point is on screen, and how visible the part it belongs to is
      for (let p = o; p; p = p.parent) if (!p.visible) return null;
      const s = o.getWorldScale(scale), a = clamp((Math.min(s.x, s.y) - 0.7) / 0.3); if (!a) return null;
      o.getWorldPosition(spot).project(camera); return { x: (spot.x + 1) / 2 * width, y: (1 - spot.y) / 2 * height, a };
    }
    function write() {
      for (const { o, e } of labels) { const p = place(o), a = p ? p.a * clamp(o.material.opacity) * clamp(Math.min(p.y, height - p.y) / 10) : 0; e.style.opacity = a; if (a) e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%)`; }
      for (const s of spans) { const p = place(s.ends[0]), q = place(s.ends[1]), a = p && q ? p.a * clamp(s.opacity) : 0; s.e.style.opacity = a; if (a) { s.e.style.transform = `translate(${(p.x + 10).toFixed(1)}px, ${p.y.toFixed(1)}px)`; s.e.style.height = `${(q.y - p.y).toFixed(1)}px`; } }
    }

    // scrolling drives everything; dragging turns the model
    let at = window.storyAt || 0, scrolled = at, speed = 0, yaw = 0, pull = 0, drag = null, visible = true, time = 0, width = 1, height = 1;
    const room = { left: 0, spans: 0 }; // pixels taken by the text beside the model on the left, and by the brackets on the right
    addEventListener("story", (ev) => { scrolled = ev.detail; });
    mount.addEventListener("pointerdown", (ev) => { if (ev.pointerType === "touch") return; drag = ev.clientX; mount.setPointerCapture(ev.pointerId); });
    mount.addEventListener("pointermove", (ev) => { if (drag !== null) { pull += (ev.clientX - drag) * 0.006; drag = ev.clientX; yaw = 0.4 * Math.tanh(pull / 0.4); /* never so far that the front is lost */ } });
    for (const n of ["pointerup", "pointercancel"]) mount.addEventListener(n, () => { drag = null; });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(mount);
    function resize() {
      const r = mount.getBoundingClientRect(); if (!r.width) return;
      width = r.width; height = r.height; renderer.setSize(width, height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
      const words = story.querySelector(".step").getBoundingClientRect(), beside = r.width < story.clientWidth - 1; // on phones the text is below
      if (small !== r.width < 560) { small = !small; redraw.forEach((d) => d()); }
      room.left = beside ? Math.max(8, words.right - r.left + 20) : 8;
      room.spans = Math.max(0, ...spans.map((s) => s.e.firstChild.offsetWidth + 32));
    }

    const between = (a, b) => ease((at - a) / (b - a)); // scroll from step a to step b, eased
    const frame = build({ THREE, scene, colors, dark, still, clamp, ease, mix, between, mat, box, add, group, picture, font, label, note, bracket, layer, ground });
    new ResizeObserver(resize).observe(mount); resize();
    const ticker = new THREE.Clock(), lean = new THREE.Matrix4();
    renderer.setAnimationLoop(() => {
      const dt = Math.min(ticker.getDelta(), 0.05); if (!visible) return;
      // a damped spring: picks up and slows down softly, however coarse the steps of the mouse wheel are
      if (still || Math.abs(scrolled - at) > 2.5) { at = scrolled; speed = 0; }
      else { const k = 9, f = Math.exp(-k * dt), off = at - scrolled, c = speed + k * off; at = scrolled + (off + c * dt) * f; speed = (speed - k * c * dt) * f; }
      if (!still) time += dt;
      if (drag === null) { yaw *= Math.exp(-dt * 5); pull = yaw; } // let go, and it turns back
      // the front is seen straight on, so its edges stay level; depth is drawn by leaning everything behind it to the right and up
      // wide: width of the model in its own units; noted: 1 while brackets stand beside it. It grows until it fills the room between text and edge
      const { y, right = 0.42, up = 0.26, size = 7.7, wide = 6.6, noted = 0 } = frame({ at, dt, time }), before = room.left, free = width - 8 - room.spans * noted - before;
      const unit = Math.min(height / size, free / wide), r = height / unit / 2 / Math.tan(LENS * Math.PI / 360);
      camera.position.set(Math.sin(yaw) * r, y, Math.cos(yaw) * r); camera.lookAt(0, y, 0);
      camera.setViewOffset(width, height, width / 2 - before - free / 2, 0, width, height);
      camera.projectionMatrix.multiply(lean.set(1, 0, -right, -right * r, 0, 1, -up, -up * r, 0, 0, 1, 0, 0, 0, 0, 1)); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      light.position.set(-1.1, y + 11, 5.5); light.target.position.set(0, y - 2, 0);
      renderer.render(scene, camera); write();
    });
    mount.classList.add("ready");
  }
}
