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
    Object.assign(light.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 26 });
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
      const c = document.createElement("canvas"), k = 400; c.width = w * k; c.height = h * k;
      const x = c.getContext("2d"), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; x.scale(k, k);
      const draw = () => { x.clearRect(0, 0, w, h); paint(x, w, h); t.needsUpdate = true; };
      draw(); redraw.push(draw); return t;
    }
    const font = (size, weight = 600) => `${weight} ${size}px "Titillium Web", Arial, sans-serif`;
    document.fonts?.load(font(40)).then(() => redraw.forEach((d) => d()));

    // writing is ordinary page text laid over the model, so it stays level and sharp
    const board = mount.appendChild(document.createElement("div")), labels = [], notes = []; board.className = "notes";
    const text = (cls, words) => { const e = board.appendChild(document.createElement("div")); e.className = cls; e.appendChild(document.createElement("span")).textContent = words; return e; };
    function label(parent, words, x, y, z, small) { // floats at a point of the model
      const o = new THREE.Object3D(); o.position.set(x, y, z); o.material = { opacity: 1 }; parent.add(o); labels.push({ o, e: text(small ? "mark small" : "mark", words) }); return o;
    }
    function note(target, words, side, strong) { // stands beside the model, a thin line leads to the part
      const { width: w, depth: d } = target.geometry.parameters.box, o = new THREE.Object3D(); o.position.set(side * w / 2, 0, -side * d / 2); o.material = { opacity: 1 }; target.add(o);
      notes.push({ o, side, e: text(`note ${side < 0 ? "left" : "right"}${strong ? " strong" : ""}`, words) }); return o;
    }
    // a slab of anodised metal
    function layer(parent, w, color, { h = 0.48, d = 1.7 } = {}) { const m = add(parent, box(w, h, d, 0.045, 4), mat(color)); m.geometry.parameters.box = { width: w, depth: d }; return m; }
    // shadow on the ground a group stands on
    function ground(parent, y) { const g = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: dark ? 0.4 : 0.13 })); g.rotation.x = -Math.PI / 2; g.position.y = y; g.receiveShadow = true; parent.add(g); return g; }

    const spot = new THREE.Vector3(), scale = new THREE.Vector3();
    function place(o) { // where a point is on screen, and how visible the part it belongs to is
      for (let p = o; p; p = p.parent) if (!p.visible) return null;
      const s = o.getWorldScale(scale), a = clamp((Math.min(s.x, s.y) - 0.7) / 0.3); if (!a) return null;
      o.getWorldPosition(spot).project(camera); return { x: (spot.x + 1) / 2 * width, y: (1 - spot.y) / 2 * height, a };
    }
    function write() {
      for (const { o, e } of labels) { const p = place(o), a = p ? p.a * clamp(o.material.opacity) : 0; e.style.opacity = a; if (a) e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%)`; }
      const reach = width < 560 ? 9 : 34;
      for (const side of [-1, 1]) {
        const mine = notes.filter((n) => n.side === side); let edge = -Infinity;
        for (const n of mine) { n.p = place(n.o); if (n.p) n.p.a *= clamp(n.o.material.opacity) * clamp(Math.min(n.p.y, height - n.p.y) / 24); if (n.p) edge = Math.max(edge, n.p.x * side); }
        for (const { p, e } of mine) { e.style.opacity = p ? p.a : 0; if (!p) continue; const x = edge * side + side * reach; e.style.transform = `translate(${x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; e.style.setProperty("--line", `${Math.abs(x - p.x).toFixed(1)}px`); }
      }
    }

    // scrolling drives everything; dragging turns the model
    let at = window.storyAt || 0, scrolled = at, speed = 0, yaw = 0, drag = null, visible = true, time = 0, width = 1, height = 1;
    addEventListener("story", (ev) => { scrolled = ev.detail; });
    mount.addEventListener("pointerdown", (ev) => { if (ev.pointerType === "touch") return; drag = ev.clientX; mount.setPointerCapture(ev.pointerId); });
    mount.addEventListener("pointermove", (ev) => { if (drag !== null) { yaw += (ev.clientX - drag) * 0.008; drag = ev.clientX; } });
    for (const n of ["pointerup", "pointercancel"]) mount.addEventListener(n, () => { drag = null; });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(mount);
    function resize() {
      const r = mount.getBoundingClientRect(); if (!r.width) return;
      width = r.width; height = r.height; renderer.setSize(width, height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(mount); resize();

    const between = (a, b) => ease((at - a) / (b - a)); // scroll from step a to step b, eased
    const frame = build({ THREE, scene, colors, dark, still, clamp, ease, mix, between, mat, box, add, group, picture, font, label, note, layer, ground });
    const ticker = new THREE.Clock(), lean = new THREE.Matrix4();
    renderer.setAnimationLoop(() => {
      const dt = Math.min(ticker.getDelta(), 0.05); if (!visible) return;
      // a damped spring: picks up and slows down softly, however coarse the steps of the mouse wheel are
      if (still || Math.abs(scrolled - at) > 2.5) { at = scrolled; speed = 0; }
      else { const k = 9, f = Math.exp(-k * dt), off = at - scrolled, c = speed + k * off; at = scrolled + (off + c * dt) * f; speed = (speed - k * c * dt) * f; }
      if (!still) time += dt;
      if (drag === null) yaw *= Math.exp(-dt * 5); // let go, and it turns back
      // the front is seen straight on, so its edges stay level; depth is drawn by leaning everything behind it to the right and up
      const { y, right = 0.42, up = 0.26, size = 7.7, shift = 0 } = frame({ at, dt, time }), r = size / 2 / Math.tan(LENS * Math.PI / 360) * Math.max(1, 1.12 / camera.aspect);
      camera.position.set(Math.sin(yaw) * r, y, Math.cos(yaw) * r); camera.lookAt(0, y, 0);
      camera.setViewOffset(width, height, shift * width, 0, width, height); // shift: makes room for notes on the right
      camera.projectionMatrix.multiply(lean.set(1, 0, -right, -right * r, 0, 1, -up, -up * r, 0, 0, 1, 0, 0, 0, 0, 1)); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      light.position.set(-1.1, y + 11, 5.5); light.target.position.set(0, y - 2, 0);
      renderer.render(scene, camera); write();
    });
    mount.classList.add("ready");
  }
}
