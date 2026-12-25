/* 3D stage shared by Comparison and History. The page's own module passes in three.js and a function that builds
   the model and returns what to do per frame. A classic script, so the site also opens straight from disk. */
function stageModel(THREE, RoomEnvironment, build) {
  const mount = document.getElementById("drive3d"), story = document.getElementById("story"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try { init(); } catch (e) { console.error(e); mount.remove(); story.classList.add("flat"); } // without WebGL the steps become a plain list

  function init() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.prepend(renderer.domElement);
    const scene = new THREE.Scene(), LENS = 9, camera = new THREE.PerspectiveCamera(LENS, 1, 5, 140); // a long lens: upright edges stay upright, parallel lines stay parallel
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), 0.04).texture;
    const light = new THREE.DirectionalLight(0xffffff, 1.3); light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048); light.shadow.bias = -0.0004; light.shadow.normalBias = 0.02;
    Object.assign(light.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 26 });
    scene.add(light, light.target);

    const clamp = (t) => Math.min(1, Math.max(0, t)), ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
    const dark = matchMedia("(prefers-color-scheme: dark)").matches, ink = dark ? "#ffffff" : "#111111";
    const colors = { hot: 0xff8a0a, ...(dark ? { base: 0x4a4a4a, grey: 0x8a8a8a, pale: 0x3c3c3c, strong: 0xe8e8e8 } : { base: 0x343434, grey: 0x8c8c89, pale: 0xb2b2ae, strong: 0x222222 }) };
    const mat = (color, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.08, ...more });
    const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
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
    const writing = (text, { w, h, size, color }) => picture(w, h, (x) => { x.fillStyle = color; x.font = font(size); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, w / 2, h * 0.54); });
    document.fonts?.load(font(40)).then(() => redraw.forEach((d) => d()));
    function label(parent, text, x, y, z, w = 2.6, size = 0.27) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: writing(text, { w, h: 0.45, size, color: ink }), transparent: true, depthTest: false })); s.scale.set(w, 0.45, 1); s.position.set(x, y, z); parent.add(s); return s;
    }
    // a slab with its name on the front
    function layer(parent, text, w, color, textColor, { h = 0.46, d = 1.7, size = 0.215 } = {}) {
      const m = mat(color), front = mat(0xffffff, { map: picture(w, h, (x) => { x.fillStyle = "#" + color.toString(16).padStart(6, "0"); x.fillRect(0, 0, w, h); x.fillStyle = textColor; x.font = font(size, size > 0.3 || textColor === "#ffffff" ? 400 : 600); /* white on dark looks bolder than it is */ x.textBaseline = "middle"; x.fillText(text, 0.2, h * 0.53); }), roughness: 1, metalness: 0 });
      return add(parent, box(w, h, d), [m, m, m, m, front, m]);
    }

    // scrolling drives everything; dragging turns the model
    let at = window.storyAt || 0, scrolled = at, speed = 0, yaw = 0, drag = null, visible = true, time = 0;
    addEventListener("story", (ev) => { scrolled = ev.detail; });
    mount.addEventListener("pointerdown", (ev) => { if (ev.pointerType === "touch") return; drag = ev.clientX; mount.setPointerCapture(ev.pointerId); });
    mount.addEventListener("pointermove", (ev) => { if (drag !== null) { yaw += (ev.clientX - drag) * 0.008; drag = ev.clientX; } });
    for (const n of ["pointerup", "pointercancel"]) mount.addEventListener(n, () => { drag = null; });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(mount);
    function resize() {
      const r = mount.getBoundingClientRect(); if (!r.width) return;
      renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(mount); resize();

    const between = (a, b) => ease((at - a) / (b - a)); // scroll from step a to step b, eased
    const frame = build({ THREE, scene, colors, ink, dark, still, clamp, ease, mix, between, mat, box, add, group, picture, font, label, layer });
    const ticker = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      const dt = Math.min(ticker.getDelta(), 0.05); if (!visible) return;
      // a damped spring: picks up and slows down softly, however coarse the steps of the mouse wheel are
      if (still || Math.abs(scrolled - at) > 2.5) { at = scrolled; speed = 0; }
      else { const k = 9, f = Math.exp(-k * dt), off = at - scrolled, c = speed + k * off; at = scrolled + (off + c * dt) * f; speed = (speed - k * c * dt) * f; }
      if (!still) time += dt;
      const { az, pol, y, size = 7.2 } = frame({ at, dt, time }), a = az + yaw + Math.sin(time * 0.3) * 0.03, r = size / 2 / Math.tan(LENS * Math.PI / 360) * Math.max(1, 1.12 / camera.aspect); // size: height of the picture
      camera.position.set(Math.sin(a) * Math.sin(pol) * r, y + Math.cos(pol) * r, Math.cos(a) * Math.sin(pol) * r); camera.lookAt(0, y, 0);
      light.position.set(4, y + 7, 7); light.target.position.set(0, y - 2, 0);
      renderer.render(scene, camera);
    });
    mount.classList.add("ready");
  }
}
