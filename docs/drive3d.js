// Exploding 3D hard drive for the hero. three.js r160, no external models.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const mount = document.getElementById("drive3d");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function fail() { mount.classList.add("fallback"); }

try { init(); } catch (e) { console.error(e); fail(); }

function init() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  mount.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(7.0, 7.2, 9.6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false; controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.autoRotate = !reduceMotion; controls.autoRotateSpeed = 1.1;
  controls.minPolarAngle = 0.25; controls.maxPolarAngle = 1.45;
  controls.target.set(-0.3, 1.0, 0);

  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(4, 9, 5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
  scene.add(key, new THREE.AmbientLight(0xffffff, 0.25));

  const ground = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -1.75; ground.receiveShadow = true; scene.add(ground);

  // ---- materials (brand palette)
  const ORANGE = 0xe8822a, INK = 0x1e1e1c, AMBER = 0xf2b33d, MAROON = 0x7a1f2b;
  const M = {
    orange: new THREE.MeshStandardMaterial({ color: ORANGE, roughness: 0.55, metalness: 0.05 }),
    ink: new THREE.MeshStandardMaterial({ color: 0x262623, roughness: 0.7, metalness: 0.2 }),
    floor: new THREE.MeshStandardMaterial({ color: 0x34322e, roughness: 0.85, metalness: 0.1 }),
    platter: new THREE.MeshStandardMaterial({ color: 0xe9e9ee, roughness: 0.12, metalness: 1 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xbfc2c7, roughness: 0.3, metalness: 1 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x55575c, roughness: 0.35, metalness: 0.9 }),
    pcb: new THREE.MeshStandardMaterial({ color: 0x1f3b2c, roughness: 0.6, metalness: 0.1 }),
    chip: new THREE.MeshStandardMaterial({ color: 0x151514, roughness: 0.5, metalness: 0.2 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.3, metalness: 1 }),
    magnet: new THREE.MeshStandardMaterial({ color: MAROON, roughness: 0.45, metalness: 0.3 }),
  };

  const W = 3.0, D = 4.2, R = 0.22; // drive footprint (x, z)
  function rrect(w, d, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function slab(shape, h, mat, bevel = 0.02) {
    const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 16 });
    g.rotateX(-Math.PI / 2); // lie flat, extrude upwards (y)
    const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
  }
  const cyl = (r, h, mat, seg = 48) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const box = (w, h, d, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.castShadow = true; m.receiveShadow = true; return m; };

  const drive = new THREE.Group(); scene.add(drive);
  const parts = []; // { obj, home: Vector3, off: Vector3, rot: Euler offset }
  function part(obj, off, rot = [0, 0, 0]) {
    drive.add(obj);
    parts.push({ obj, home: obj.position.clone(), homeRot: obj.rotation.clone(), off: new THREE.Vector3(...off), rot: new THREE.Euler(...rot) });
    return obj;
  }

  // base: floor plate + orange walls with a cavity
  const floor = slab(rrect(W, D, R), 0.12, M.floor, 0.01); part(floor, [0, 0, 0]);
  const wallShape = rrect(W, D, R); wallShape.holes.push(rrect(W - 0.26, D - 0.26, R * 0.7));
  const walls = slab(wallShape, 0.5, M.orange, 0.02); walls.position.y = 0.12; part(walls, [0, 0, 0]);

  // platters + spacer, centred toward the back
  const PZ = -0.45, PR = 1.22;
  const platterA = cyl(PR, 0.05, M.platter, 96); platterA.position.set(0, 0.34, PZ); part(platterA, [0, 1.15, 0], [0.18, 0, 0]);
  const platterB = cyl(PR, 0.05, M.platter, 96); platterB.position.set(0, 0.52, PZ); part(platterB, [0, 1.75, 0], [-0.14, 0, 0.08]);
  const hub = new THREE.Group(); hub.position.set(0, 0.62, PZ);
  hub.add(cyl(0.36, 0.14, M.orange)); const cap = cyl(0.2, 0.06, M.darkSteel); cap.position.y = 0.09; hub.add(cap);
  for (let i = 0; i < 6; i++) { const s = cyl(0.035, 0.05, M.steel, 12); const a = i / 6 * Math.PI * 2; s.position.set(Math.cos(a) * 0.27, 0.08, Math.sin(a) * 0.27); hub.add(s); }
  part(hub, [0, 2.3, 0]);

  // actuator arm (pivot front-right, tip over the platter)
  const arm = new THREE.Group(); arm.position.set(1.0, 0.46, 1.32);
  const armShape = new THREE.Shape(); armShape.moveTo(-0.17, 0); armShape.lineTo(-0.06, 1.95); armShape.lineTo(0.06, 1.95); armShape.lineTo(0.17, 0); armShape.lineTo(-0.17, 0);
  const armBlade = slab(armShape, 0.05, M.steel, 0.01); armBlade.position.y = 0.06;
  const blade = new THREE.Group(); blade.add(armBlade); blade.rotation.y = 0.51; arm.add(blade);
  const slider = box(0.14, 0.05, 0.18, M.darkSteel); slider.position.set(0, 0.06, -1.9); blade.add(slider);
  const pivot = cyl(0.2, 0.36, M.darkSteel); pivot.position.y = 0.08; arm.add(pivot);
  const pivotCap = cyl(0.11, 0.06, M.orange); pivotCap.position.y = 0.28; arm.add(pivotCap);
  part(arm, [1.45, 0.9, 0.55], [0, 0.35, 0]);

  // voice-coil magnet
  const magShape = new THREE.Shape(); magShape.absarc(0, 0, 0.62, 0.15 * Math.PI, 0.85 * Math.PI, false); magShape.absarc(0, 0, 0.28, 0.85 * Math.PI, 0.15 * Math.PI, true);
  const magnet = slab(magShape, 0.16, M.magnet, 0.015); magnet.position.set(1.0, 0.14, 1.32); magnet.rotation.y = -0.9; part(magnet, [1.9, 0.45, 0.9], [0, -0.4, 0]);

  // PCB underneath
  const pcb = new THREE.Group(); pcb.position.y = -0.05;
  const board = slab(rrect(W - 0.2, D - 0.3, 0.1), 0.05, M.pcb, 0.005); board.position.y = -0.03; pcb.add(board);
  [[0.5, -0.6, 0.55, 0.55], [-0.6, 0.3, 0.7, 0.4], [0.7, 0.9, 0.35, 0.35], [-0.5, -1.2, 0.4, 0.3]].forEach(([x, z, w, d]) => { const c = box(w, 0.06, d, M.chip); c.position.set(x, 0.04, z); pcb.add(c); });
  const conn = box(2.0, 0.07, 0.12, M.gold); conn.position.set(0, 0.04, D / 2 - 0.3); pcb.add(conn);
  pcb.rotation.x = Math.PI; // components face down
  part(pcb, [0, -1.25, 0], [0.1, 0, 0]);

  // lid with label
  const lid = new THREE.Group(); lid.position.y = 0.66;
  lid.add(slab(rrect(W, D, R), 0.05, M.steel, 0.012));
  const labelCanvas = document.createElement("canvas"); labelCanvas.width = 1024; labelCanvas.height = 640;
  const labelTex = new THREE.CanvasTexture(labelCanvas); labelTex.colorSpace = THREE.SRGBColorSpace; labelTex.anisotropy = 8;
  function drawLabel() {
    const c = labelCanvas.getContext("2d");
    c.fillStyle = "#e8822a"; c.fillRect(0, 0, 1024, 640);
    c.fillStyle = "#1e1e1c"; c.fillRect(0, 520, 1024, 120);
    c.fillStyle = "#1e1e1c"; c.font = '600 230px "Titillium Web", Arial, sans-serif'; c.textBaseline = "alphabetic"; c.fillText("BTCX", 64, 300);
    c.font = '400 72px "Titillium Web", Arial, sans-serif'; c.fillText("Proof of Capacity", 70, 420);
    c.fillStyle = "#f6f6f2"; c.font = '600 50px "Titillium Web", Arial, sans-serif'; c.fillText("PoCX · X1 · 18 TB", 70, 598);
    const bits = [["#7a1f2b", 840, 70, 70], ["#f2b33d", 920, 150, 56], ["#7a1f2b", 930, 40, 44], ["#1e1e1c", 760, 160, 50]];
    bits.forEach(([col, x, y, s]) => { c.fillStyle = col; c.fillRect(x, y, s, s); });
    labelTex.needsUpdate = true;
  }
  drawLabel(); document.fonts && document.fonts.ready.then(drawLabel);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.44), new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.6 }));
  label.rotation.x = -Math.PI / 2; label.position.set(0, 0.075, 0.95); lid.add(label);
  for (const [x, z] of [[-1.3, -1.9], [1.3, -1.9], [-1.3, 1.9], [1.3, 1.9], [-1.3, 0], [1.3, 0]]) { const s = cyl(0.07, 0.05, M.darkSteel, 16); s.position.set(x, 0.08, z); lid.add(s); }
  part(lid, [-2.3, 1.9, -1.2], [0.25, 0.1, 0.55]);

  // data bits that fly off the platter when exploded
  const bitGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  const bitMats = [AMBER, ORANGE, MAROON].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }));
  const bits = [];
  for (let i = 0; i < 70; i++) {
    const m = new THREE.Mesh(bitGeo, bitMats[i % 3]); m.castShadow = true;
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * PR * 0.9;
    const start = new THREE.Vector3(Math.cos(a) * r, 0.55, PZ + Math.sin(a) * r);
    const t = Math.random();
    const end = new THREE.Vector3(0.6 + t * 2.4 + (Math.random() - 0.5) * 0.9, 1.2 + t * 2.0 + Math.random() * 0.6, -0.6 - t * 1.6 + (Math.random() - 0.5) * 1.0);
    m.userData = { start, end, delay: Math.random() * 0.45, spin: new THREE.Vector3(Math.random(), Math.random(), Math.random()).multiplyScalar(3) };
    m.scale.setScalar(0.001); drive.add(m); bits.push(m);
  }

  drive.rotation.set(0, -0.35, 0);
  drive.position.y = 0.2;

  // ---- explode state
  let target = 0, e = 0, auto = !reduceMotion, lastSwitch = performance.now();
  const btn = document.getElementById("drive-toggle");
  const setTarget = (v) => { target = v; btn.textContent = v ? "Assemble" : "Explode"; btn.setAttribute("aria-pressed", v ? "true" : "false"); };
  btn.addEventListener("click", () => { auto = false; setTarget(target ? 0 : 1); });
  controls.addEventListener("start", () => { mount.classList.add("touched"); });
  setTarget(reduceMotion ? 1 : 0);
  if (reduceMotion) e = 1;

  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(mount);

  function resize() {
    const r = mount.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(mount); resize();

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05), now = performance.now();
    if (auto && now - lastSwitch > (target ? 4200 : 3200)) { setTarget(target ? 0 : 1); lastSwitch = now; }
    e += (target - e) * (1 - Math.exp(-dt * 3.2));
    const k = ease(Math.min(1, Math.max(0, e)));
    for (const p of parts) {
      p.obj.position.copy(p.home).addScaledVector(p.off, k);
      p.obj.rotation.set(p.homeRot.x + p.rot.x * k, p.homeRot.y + p.rot.y * k, p.homeRot.z + p.rot.z * k);
    }
    const spin = reduceMotion ? 0 : dt * (6 - 4.5 * k);
    platterA.rotation.y += spin; platterB.rotation.y += spin; hub.rotation.y += spin;
    blade.rotation.y = 0.51 + Math.sin(now / 700) * 0.12 * (1 - k);
    for (const b of bits) {
      const u = b.userData, t = Math.min(1, Math.max(0, (k - u.delay) / (1 - u.delay)));
      b.position.lerpVectors(u.start, u.end, ease(t));
      b.scale.setScalar(Math.max(0.001, t < 0.08 ? t / 0.08 : 1));
      b.rotation.set(u.spin.x * t, u.spin.y * t, u.spin.z * t);
      b.visible = t > 0.001;
    }
    controls.update();
    renderer.render(scene, camera);
  });
  mount.classList.add("ready");
}
