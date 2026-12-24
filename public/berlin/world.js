// Berlin game: the 3D world (Three.js). Areas, assets, walking, people, interactables.
// main.js owns the story; this file only knows places, positions and ids.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";

const A = "./assets/";
export const isTouch = matchMedia("(pointer: coarse)").matches;
const lowGfx = () => (localStorage.getItem("berlin:gfx") || (isTouch ? "low" : "high")) === "low";

let renderer, scene, camera, pmrem, clock;
const loadState = { total: 0, done: 0, onProgress: null };
const manager = new THREE.LoadingManager();
manager.onStart = (_u, done, total) => { loadState.done = done; loadState.total = total; loadState.onProgress?.(done, total); };
manager.onProgress = (_u, done, total) => { loadState.done = done; loadState.total = total; loadState.onProgress?.(done, total); };
const gltfLoader = new GLTFLoader(manager);
const rgbeLoader = new RGBELoader(manager);
const texLoader = new THREE.TextureLoader(manager);
const modelCache = new Map(), hdrCache = new Map(), surfCache = new Map();

// ---------- public state ----------
export const player = { pos: new THREE.Vector3(), yaw: 0, pitch: 0, eye: 1.65, speed: 3.0, frozen: false, seated: false };
export const hooks = { onTick: null, onFocus: null, enabled: () => true, onUse: null };
const areas = {};
let current = null;
let focus = null;
const keys = new Set();
const joy = { x: 0, y: 0 };

// ---------- setup ----------
export function initWorld(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowGfx(), powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lowGfx() ? 1.25 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = !lowGfx();
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(70, 1, 0.05, 400);
  camera.rotation.order = "YXZ";
  pmrem = new THREE.PMREMGenerator(renderer);
  clock = new THREE.Clock();
  resize();
  addEventListener("resize", resize);
  bindInput(canvas);
  renderer.setAnimationLoop(tick);
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 78 : 68;
  camera.updateProjectionMatrix();
}

// ---------- loading helpers ----------
function loadModel(id) {
  if (!modelCache.has(id)) {
    modelCache.set(id, gltfLoader.loadAsync(`${A}models/${id}/${id}.gltf`).then((g) => {
      g.scene.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true; o.receiveShadow = true;
        if (/glass/i.test(o.material?.name || "") && !o.material.userData.tuned) {
          Object.assign(o.material, { color: new THREE.Color("#1c2633"), metalness: 0.85, roughness: 0.06, envMapIntensity: 1.4 });
          o.material.userData.tuned = true;
        }
        if (/facade_objects/i.test(o.material?.name || "") && !o.material.userData.tuned) {
          o.material.envMapIntensity = 0.35;
          o.material.userData.tuned = true;
        }
      });
      return g.scene;
    }));
  }
  return modelCache.get(id);
}
// Clone a whole model, or one named node of a kit (moved to the origin).
async function model(id, node) {
  const root = await loadModel(id);
  if (!node) return root.clone(true);
  const src = root.getObjectByName(node);
  if (!src) { console.warn("missing node", id, node); return new THREE.Group(); }
  const c = src.clone(true);
  c.position.set(0, 0, 0);
  return c;
}
function hdri(id) {
  if (!hdrCache.has(id)) {
    hdrCache.set(id, rgbeLoader.loadAsync(`${A}hdri/${id}.hdr`).then((t) => {
      t.mapping = THREE.EquirectangularReflectionMapping;
      return { bg: t, env: pmrem.fromEquirectangular(t).texture };
    }));
  }
  return hdrCache.get(id);
}
function surface(id, rx, ry, tint) {
  const key = `${id}:${rx}:${ry}:${tint || ""}`;
  if (surfCache.has(key)) return surfCache.get(key);
  const t = (f, srgb) => {
    const x = texLoader.load(`${A}textures/${id}/${f}.jpg`);
    x.wrapS = x.wrapT = THREE.RepeatWrapping;
    x.repeat.set(rx, ry);
    x.anisotropy = 4;
    if (srgb) x.colorSpace = THREE.SRGBColorSpace;
    return x;
  };
  const arm = t("arm");
  const m = new THREE.MeshStandardMaterial({ map: t("diff", true), normalMap: t("nor"), roughnessMap: arm, metalnessMap: arm, aoMap: arm, metalness: 1, roughness: 1, color: tint || 0xffffff });
  surfCache.set(key, m);
  return m;
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
function box(w, h, d, m, x = 0, y = 0, z = 0) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  b.castShadow = b.receiveShadow = true;
  return b;
}
function plane(w, h, m) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  p.receiveShadow = true;
  return p;
}
function bbox(o) { return new THREE.Box3().setFromObject(o); }

// Text on a plane (signs, notes, labels). lines: [{t, size, color, weight}]
export function textPlane(lines, { w = 2, h = 0.5, bg = "#1e3a8a", fg = "#fff", px = 256, pad = 0.08, radius = 0, align = "center", border = "" } = {}) {
  const c = document.createElement("canvas");
  c.width = Math.round(w * px); c.height = Math.round(h * px);
  const g = c.getContext("2d");
  if (bg) {
    g.fillStyle = bg;
    const r = radius * px;
    g.beginPath(); g.roundRect(0, 0, c.width, c.height, r); g.fill();
  }
  if (border) { g.strokeStyle = border; g.lineWidth = px * 0.03; g.strokeRect(px * 0.03, px * 0.03, c.width - px * 0.06, c.height - px * 0.06); }
  const arr = (Array.isArray(lines) ? lines : [lines]).map((l) => (typeof l === "string" ? { t: l } : l));
  const sizes = arr.map((l) => (l.size || 0.22) * px);
  const totalH = sizes.reduce((a, b) => a + b * 1.25, 0);
  let y = (c.height - totalH) / 2;
  arr.forEach((l, i) => {
    g.font = `${l.weight || 600} ${sizes[i]}px Lexend, "Segoe UI", Arial, sans-serif`;
    g.fillStyle = l.color || fg;
    g.textBaseline = "top";
    g.textAlign = align;
    const x = align === "left" ? pad * px : align === "right" ? c.width - pad * px : c.width / 2;
    g.fillText(l.t, x, y + sizes[i] * 0.12);
    y += sizes[i] * 1.25;
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, transparent: !bg, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.25 });
  return plane(w, h, m);
}
function nameTag(text, color = "#4f46e5") {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 128;
  const g = c.getContext("2d");
  let fs = 56; do { g.font = `600 ${fs}px Lexend, Segoe UI, Arial`; } while (g.measureText(text).width > 420 && (fs -= 4) > 24);
  const w = Math.min(500, g.measureText(text).width + 70);
  g.fillStyle = "rgba(255,255,255,.92)";
  g.beginPath(); g.roundRect((512 - w) / 2, 20, w, 88, 44); g.fill();
  g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 256, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(0.9, 0.225, 1);
  s.renderOrder = 10;
  return s;
}

// ---------- people ----------
// Rigged characters: Quaternius Ultimate Modular Men/Women (CC0), trimmed to Idle/Walk/Wave/Interact.
const people = [];
const charCache = new Map();
const loadChar = (id) => { if (!charCache.has(id)) charCache.set(id, gltfLoader.loadAsync(`${A}people/${id}.glb`)); return charCache.get(id); };
function playAct(p, name, fade = 0.3) {
  const u = p.userData; if (!u.act || u.cur === name || !u.act[name]) return;
  const next = u.act[name]; next.reset().setEffectiveWeight(1).fadeIn(fade).play();
  if (u.cur) u.act[u.cur].fadeOut(fade);
  u.cur = name;
}
function character(char, { h, tag, tagColor, tint = {} }) {
  const g = new THREE.Group();
  if (tag) { const t = nameTag(tag, tagColor); t.position.y = h + 0.28; g.add(t); }
  g.userData = { char, talk: 0, t: Math.random() * 10, face: true };
  people.push(g);
  loadChar(char).then((gl) => {
    const m = cloneSkinned(gl.scene);
    m.getObjectByName("Pistol")?.removeFromParent(); // the free suit model ships with a weapon: not in this game
    const tinted = {};
    m.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true; o.frustumCulled = false;
      const want = tint[o.material.name];
      if (want) o.material = tinted[o.material.name] ||= (() => { const c = o.material.clone(); c.color.set(want); return c; })();
    });
    m.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(m), k = h / (bb.max.y - bb.min.y);
    m.scale.multiplyScalar(k); m.position.y = -bb.min.y * k;
    g.add(m);
    const mixer = new THREE.AnimationMixer(m), act = {};
    for (const c of gl.animations) act[c.name] = mixer.clipAction(c);
    act.Wave?.setLoop(THREE.LoopOnce, 1);
    mixer.addEventListener("finished", (e) => { if (g.userData.cur !== "Wave" || e.action !== act.Wave) return; g.userData.cur = null; playAct(g, g.userData.talk ? TALK_CLIP : "Idle"); });
    Object.assign(g.userData, { mixer, act });
    mixer.update(g.userData.t);
    playAct(g, g.userData.walk ? "Walk" : "Idle", 0);
  }).catch((e) => console.warn("character", char, e));
  return g;
}
const TALK_CLIP = "Interact";
const SCHULZ = { Skin: "#f1c9a9", Red: "#cbc6bf", LimeGreen: "#4c3a6b" }; // grey hair, plum dress
export function person({ char, tint, h = 1.75, skin = "#c99272", top = "#334155", legs = "#1f2937", hair = "#2b1d14", shoes = "#1c1917", hairStyle = "short", female = false, tag = "", tagColor } = {}) {
  if (char) return character(char, { h, tag, tagColor, tint });
  const g = new THREE.Group();
  const s = h / 1.75;
  const mSkin = mat(skin, { roughness: 0.6 }), mTop = mat(top, { roughness: 0.85 }), mLegs = mat(legs, { roughness: 0.9 });
  const mHair = mat(hair, { roughness: 0.9 }), mShoe = mat(shoes, { roughness: 0.5 });
  const cap = (r, l, m) => { const x = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), m); x.castShadow = true; return x; };
  const body = new THREE.Group(); g.add(body); body.scale.setScalar(s);
  const legsG = [];
  for (const side of [-1, 1]) {
    const L = new THREE.Group(); L.position.set(0.095 * side, 0.93, 0);
    const thigh = cap(0.078, 0.36, mLegs); thigh.position.y = -0.22; L.add(thigh);
    const shin = cap(0.062, 0.36, mLegs); shin.position.y = -0.6; L.add(shin);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.26), mShoe); shoe.position.set(0, -0.88, 0.05); shoe.castShadow = true; L.add(shoe);
    body.add(L); legsG.push(L);
  }
  const pelvis = cap(0.16, 0.06, mLegs); pelvis.position.y = 0.97; pelvis.scale.set(female ? 1.12 : 1.02, 1, 0.72); body.add(pelvis);
  const torso = cap(0.17, 0.34, mTop); torso.position.y = 1.23; torso.scale.set(female ? 1.0 : 1.15, 1, 0.68); body.add(torso);
  const armsG = [];
  for (const side of [-1, 1]) {
    const A2 = new THREE.Group(); A2.position.set((female ? 0.205 : 0.235) * side, 1.43, 0);
    const up = cap(0.052, 0.24, mTop); up.position.y = -0.16; A2.add(up);
    const low = cap(0.045, 0.22, mTop); low.position.y = -0.43; A2.add(low);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), mSkin); hand.position.y = -0.6; hand.scale.set(0.8, 1.15, 0.6); A2.add(hand);
    A2.rotation.z = 0.06 * side;
    body.add(A2); armsG.push(A2);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 12), mSkin); neck.position.y = 1.53; body.add(neck);
  const headG = new THREE.Group(); headG.position.y = 1.66; body.add(headG);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.112, 24, 18), mSkin); head.scale.set(0.88, 1.08, 0.98); head.castShadow = true; headG.add(head);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), mSkin); nose.position.set(0, -0.01, 0.105); nose.scale.set(0.8, 1.3, 1); headG.add(nose);
  for (const side of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), mSkin); ear.position.set(0.097 * side, 0, 0); ear.scale.set(0.5, 1, 0.8); headG.add(ear); }
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 14, 0, Math.PI * 2, 0, Math.PI * (hairStyle === "bald" ? 0 : 0.52)), mHair);
  hairCap.position.set(0, 0.012, -0.008); hairCap.scale.set(0.92, 1.06, 1.02); headG.add(hairCap);
  if (hairStyle === "long") { const back = cap(0.1, 0.16, mHair); back.position.set(0, -0.1, -0.06); back.scale.set(1.05, 1, 0.55); headG.add(back); }
  if (hairStyle === "bun") { const bun = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), mHair); bun.position.set(0, 0.07, -0.11); headG.add(bun); }
  if (tag) { const t = nameTag(tag, tagColor); t.position.y = h + 0.28; g.add(t); }
  g.userData = { legs: legsG, arms: armsG, head: headG, body, talk: 0, t: Math.random() * 10, face: true };
  people.push(g);
  return g;
}
function animatePeople(dt) {
  for (const p of people) {
    if (!p.visible || !p.parent?.visible) continue;
    const u = p.userData; u.t += dt;
    if (u.char) { animateChar(p, u, dt); continue; }
    if (u.walk) {
      const w = u.walk; const a = w.pts[w.i], b = w.pts[(w.i + 1) % w.pts.length];
      const dir = new THREE.Vector3(b.x - p.position.x, 0, b.z - p.position.z);
      const d = dir.length();
      if (d < 0.2) w.i = (w.i + 1) % w.pts.length;
      else { dir.normalize(); p.position.addScaledVector(dir, w.speed * dt); p.rotation.y = Math.atan2(dir.x, dir.z); }
      const sw = Math.sin(u.t * w.speed * 3.2) * 0.5;
      u.legs[0].rotation.x = sw; u.legs[1].rotation.x = -sw;
      u.arms[0].rotation.x = -sw * 0.7; u.arms[1].rotation.x = sw * 0.7;
      continue;
    }
    u.body.position.y = Math.sin(u.t * 1.6) * 0.004;
    u.body.scale.y = (p.userData.body.scale.x) * (1 + Math.sin(u.t * 1.6) * 0.006);
    if (u.face && current && p.parent === current.group) {
      const dx = player.pos.x - p.position.x, dz = player.pos.z - p.position.z;
      if (dx * dx + dz * dz < 25) {
        const want = Math.atan2(dx, dz);
        let diff = want - p.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        p.rotation.y += diff * Math.min(1, dt * 3);
      }
    }
    const talking = u.talk > 0;
    u.arms[1].rotation.x = talking ? -0.35 + Math.sin(u.t * 5) * 0.25 : u.arms[1].rotation.x * 0.9;
    u.head.rotation.x = talking ? Math.sin(u.t * 7) * 0.05 : 0;
  }
}

function facePlayer(p, dt) {
  if (!current || p.parent !== current.group) return;
  const dx = player.pos.x - p.position.x, dz = player.pos.z - p.position.z;
  if (dx * dx + dz * dz > 25) return;
  let diff = Math.atan2(dx, dz) - p.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  p.rotation.y += diff * Math.min(1, dt * 3);
}
function animateChar(p, u, dt) {
  if (u.walk) {
    const w = u.walk, b = w.pts[(w.i + 1) % w.pts.length];
    const dir = new THREE.Vector3(b.x - p.position.x, 0, b.z - p.position.z);
    if (dir.length() < 0.2) w.i = (w.i + 1) % w.pts.length;
    else {
      dir.normalize(); p.position.addScaledVector(dir, w.speed * dt);
      let diff = Math.atan2(dir.x, dir.z) - p.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      p.rotation.y += diff * Math.min(1, dt * 6);
    }
    if (u.act) { playAct(p, "Walk"); u.act.Walk.timeScale = w.speed / 1.25; }
  } else {
    if (u.face) facePlayer(p, dt);
    if (u.act) {
      if (u.talk && !u.wasTalk && !u.waved) { u.waved = true; playAct(p, "Wave", 0.2); }
      else if (u.cur !== "Wave") playAct(p, u.talk ? TALK_CLIP : "Idle", 0.4);
    }
    u.wasTalk = !!u.talk;
  }
  u.mixer?.update(dt);
}

// ---------- areas ----------
function area(name, def) { areas[name] = { name, built: false, group: new THREE.Group(), colliders: [], interact: [], update: null, ...def }; }
function collider(a, x, z, w, d) { a.colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 }); }
function addI(a, id, x, y, z, r = 1.8) { a.interact.push({ id, pos: new THREE.Vector3(x, y, z), r }); }
async function put(a, id, { x = 0, y = 0, z = 0, ry = 0, s = 1, node, parent } = {}) {
  const o = await model(id, node);
  o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s);
  (parent || a.group).add(o);
  return o;
}
function sun(a, x, y, z, intensity = 2.2, size = 30) {
  const d = new THREE.DirectionalLight(0xfff1dc, intensity);
  d.position.set(x, y, z);
  d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048);
  Object.assign(d.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 120 });
  d.shadow.bias = -0.0004;
  d.shadow.normalBias = 0.03;
  a.group.add(d); a.group.add(d.target);
  return d;
}

// Merge all kit meshes of one building into one mesh per material (draw calls: ~800 -> ~6).
const tintCache = new Map();
function mergeByMaterial(g, keep) {
  g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
  const byMat = new Map(), olds = [];
  g.traverse((o) => {
    if (!o.isMesh || o === keep) return;
    const geo = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const k of Object.keys(geo.attributes)) if (!["position", "normal", "uv"].includes(k)) geo.deleteAttribute(k);
    if (!geo.attributes.uv || !geo.attributes.normal) return;
    if (!geo.index) geo.setIndex([...Array(geo.attributes.position.count).keys()]);
    const ng = geo;
    if (!byMat.has(o.material)) byMat.set(o.material, []);
    byMat.get(o.material).push(ng);
    olds.push(o);
  });
  for (const o of olds) o.removeFromParent();
  g.children.filter((c) => c !== keep && c.isObject3D && !c.isMesh && c.children.length === 0).forEach((c) => c.removeFromParent());
  for (const [m, list] of byMat) {
    const merged = mergeGeometries(list, false);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, m);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
  }
}

// Altbau facade from the Poly Haven kit. Local +x = along the street, the front faces local +z.
// cols: array of "plain" | "door" | "shop" (ground floor), floors = upper floors (1..3).
async function building(a, { x, z, ry, cols, floors = 3, tint }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; a.group.add(g);
  const K = "modular_urban_apartments_facade";
  const add = async (node, px, py, pz = 0) => { const o = await model(K, node); o.position.set(px, py, pz); g.add(o); return o; };
  const FH = 3.5; // storey height: 3 m wall + 0.5 m band
  const jobs = [];
  cols.forEach((kind, i) => {
    const ox = (i + 1) * 3; // kit pieces span x -3..0 from their origin
    if (kind === "door") { jobs.push(add("wall_door_centered_large_01", ox, 0), add("door_centered_large_01", ox, 0)); }
    else if (kind === "shop") { jobs.push(add("wall_door_offset_small_01", ox, 0), add("door_offset_small_01", ox, 0)); }
    else { jobs.push(add("wall_window_centered_large_01", ox, 0), add("window_centered_large_01", ox, 0)); }
    jobs.push(add("dado_standard_standard_01", ox, 3));
    for (let f = 1; f <= floors; f++) {
      const v = f === floors ? "03" : f === 1 ? "01" : "02";
      const style = i % 2 ? "double" : "large";
      jobs.push(add(`wall_window_centered_${style}_${v}`, ox, f * FH), add(`window_centered_${style}_${v}`, ox, f * FH));
      if (f < floors) jobs.push(add("dado_standard_standard_01", ox, f * FH + 3));
    }
    jobs.push(add("cornice_standard_standard_01", ox, floors * FH + 3), add("crown_standard_standard_01", ox, floors * FH + 3.2));
  });
  await Promise.all(jobs);
  // back box so the building reads as solid from any angle
  const W = cols.length * 3, H = floors * FH + 3.9;
  const back = box(W, H, 8, mat("#22252c", { roughness: 1 }), W / 2, H / 2, -4.25); // dark rooms behind the windows
  back.castShadow = false; g.add(back);
  if (tint) {
    if (!tintCache.has(tint)) tintCache.set(tint, new Map());
    const tc = tintCache.get(tint);
    g.traverse((o) => {
      if (o.isMesh && o !== back && /plaster/i.test(o.material?.name || "")) {
        if (!tc.has(o.material)) { const m = o.material.clone(); m.color.set(tint); tc.set(o.material, m); }
        o.material = tc.get(o.material);
      }
    });
  }
  mergeByMaterial(g, back);
  return g;
}

// ----- Hauptbahnhof -----
area("station", {
  hdri: "hamburg_hbf", exposure: 1.0, bgIntensity: 1, envIntensity: 1,
  spawn: { x: 0, z: 7, yaw: 0 },
  bounds: { minX: -11, maxX: 11, minZ: -16, maxZ: 9 },
  async build(a) {
    const G = a.group;
    const floor = plane(40, 40, surface("checkered_pavement_tiles", 14, 14)); floor.rotation.x = -Math.PI / 2; G.add(floor);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.4); G.add(hemi);
    sun(a, 6, 18, 10, 1.4, 22);
    // ticket machine (Fahrkartenautomat), front faces -x
    const tm = new THREE.Group(); tm.position.set(5.4, 0, -4); tm.rotation.y = -Math.PI / 2; G.add(tm);
    const steel = mat("#d9dde3", { metalness: 0.6, roughness: 0.35 }), dark = mat("#1f2937", { roughness: 0.4 });
    tm.add(box(1.0, 1.9, 0.6, steel, 0, 0.95, 0));
    tm.add(box(1.02, 0.26, 0.62, mat("#f59e0b", { roughness: 0.4 }), 0, 1.82, 0));
    tm.add(box(0.74, 0.56, 0.04, dark, 0, 1.32, 0.3));
    const scr = textPlane([{ t: "Fahrkarten", size: 0.075, weight: 700 }, { t: "Einzelfahrschein", size: 0.045, color: "#bfdbfe" }, { t: "Kurzstrecke", size: 0.045, color: "#bfdbfe" }, { t: "24-Stunden-Karte", size: 0.045, color: "#bfdbfe" }, { t: "Bitte wählen", size: 0.04, color: "#fcd34d" }], { w: 0.64, h: 0.46, bg: "#1e3a8a", px: 600 });
    scr.material.emissiveIntensity = 0.9; scr.position.set(0, 1.32, 0.325); tm.add(scr);
    tm.add(box(0.56, 0.1, 0.1, dark, 0, 0.62, 0.33));
    const slot = textPlane([{ t: "Fahrkarte · Rückgeld", size: 0.035 }], { w: 0.5, h: 0.06, bg: "#111827", px: 600 }); slot.position.set(0, 0.74, 0.31); tm.add(slot);
    tm.add(box(0.14, 0.2, 0.06, dark, 0.36, 0.98, 0.32), box(0.16, 0.1, 0.06, mat("#334155"), 0.36, 0.9, 0.34));
    const coinS = textPlane([{ t: "Münzen", size: 0.03 }], { w: 0.14, h: 0.05, bg: "#111827", px: 600 }); coinS.position.set(0.36, 1.11, 0.33); tm.add(coinS);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) tm.add(box(0.045, 0.035, 0.02, mat("#e2e8f0"), -0.34 + c * 0.055, 1.02 - r * 0.045, 0.31));
    const tmSign = textPlane([{ t: "Fahrkarten", size: 0.12 }], { w: 0.9, h: 0.2, bg: "#f59e0b", fg: "#1f2937" }); tmSign.position.set(0, 1.82, 0.315); tm.add(tmSign);
    collider(a, 5.4, -4, 0.8, 1.2);
    addI(a, "machine", 4.6, 1.2, -4, 1.9);
    // validator (Entwerter)
    const val = new THREE.Group(); val.position.set(1.8, 0, -10); G.add(val);
    val.add(box(0.08, 1.1, 0.08, steel, 0, 0.55, 0));
    val.add(box(0.32, 0.36, 0.22, mat("#f59e0b", { roughness: 0.4 }), 0, 1.25, 0));
    const vs = textPlane([{ t: "entwerten", size: 0.07 }], { w: 0.3, h: 0.1, bg: "#1f2937" }); vs.position.set(0, 1.25, 0.115); val.add(vs);
    collider(a, 1.8, -10, 0.4, 0.4);
    addI(a, "validator", 1.8, 1.2, -9.4, 1.6);
    // U-Bahn entrance: a stairwell going down
    const ue = new THREE.Group(); ue.position.set(-3.5, 0, -13); G.add(ue);
    const hole = plane(3, 4, mat("#05070b", { roughness: 1 })); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.01; ue.add(hole);
    for (let i = 0; i < 7; i++) { const st = box(3, 0.03, 0.32, mat("#6b7280"), 0, 0.02, 1.6 - i * 0.55); st.material = mat(i % 2 ? "#4b5563" : "#6b7280"); ue.add(st); }
    const rail = mat("#9ca3af", { metalness: 0.8, roughness: 0.3 });
    ue.add(box(0.06, 1, 4, rail, -1.55, 0.5, 0), box(0.06, 1, 4, rail, 1.55, 0.5, 0), box(3.16, 1, 0.06, rail, 0, 0.5, -2));
    const uPole = box(0.1, 3, 0.1, rail, -1.9, 1.5, 2); ue.add(uPole);
    const uSign = textPlane([{ t: "U", size: 0.5, weight: 800 }], { w: 0.6, h: 0.6, bg: "#1d4ed8", radius: 0.06 }); uSign.position.set(-1.9, 3.1, 2.02); ue.add(uSign);
    const uLine = textPlane([{ t: "U5  Richtung Hönow", size: 0.16 }, { t: "über Alexanderplatz", size: 0.11, color: "#cbd5e1" }], { w: 2.6, h: 0.55, bg: "#0f172a" }); uLine.position.set(0, 2.6, 2.05); ue.add(uLine);
    ue.add(box(0.06, 2.9, 0.06, rail, -1.3, 1.45, 2.05), box(0.06, 2.9, 0.06, rail, 1.3, 1.45, 2.05));
    collider(a, -3.5, -13, 3.3, 4.2);
    addI(a, "ubahn_in", -3.5, 1.2, -10.4, 1.8);
    // hanging direction signs
    const s1 = textPlane([{ t: "U-Bahn  U5   ←", size: 0.2 }], { w: 2.4, h: 0.42, bg: "#1d4ed8" }); s1.position.set(0, 3.3, -1); G.add(s1);
    const s1b = textPlane([{ t: "Fahrkarten   →", size: 0.2 }], { w: 2.4, h: 0.42, bg: "#0f172a" }); s1b.position.set(0, 2.85, -1); G.add(s1b);
    const s2 = textPlane([{ t: "↑  Gleis 1–8", size: 0.2 }], { w: 2.2, h: 0.42, bg: "#0f172a" }); s2.position.set(7, 3.2, 3); s2.rotation.y = -Math.PI / 2; G.add(s2);
    const s3 = textPlane([{ t: "Ausgang  Europaplatz", size: 0.18 }], { w: 2.6, h: 0.42, bg: "#065f46" }); s3.position.set(-8, 3.2, 2); s3.rotation.y = Math.PI / 2; G.add(s3);
    for (const p of [[-0.7, 3.55, -1], [0.7, 3.55, -1]]) G.add(box(0.03, 0.9, 0.03, rail, p[0], p[1] + 0.25, p[2]));
    // bakery kiosk
    const k = new THREE.Group(); k.position.set(-6.5, 0, -3); k.rotation.y = Math.PI / 2; G.add(k);
    k.add(box(2.4, 1.05, 0.8, mat("#7c4a2d", { roughness: 0.6 }), 0, 0.525, 0));
    k.add(box(2.5, 0.06, 0.9, mat("#e7e5e4"), 0, 1.08, 0));
    const ks = textPlane([{ t: "Bäckerei", size: 0.2 }], { w: 1.6, h: 0.4, bg: "#7c2d12" }); ks.position.set(0, 2.3, 0); k.add(ks);
    k.add(box(0.06, 1.2, 0.06, rail, -1.1, 1.7, 0), box(0.06, 1.2, 0.06, rail, 1.1, 1.7, 0), box(2.4, 0.06, 0.06, rail, 0, 2.08, 0));
    for (let i = 0; i < 4; i++) await put(a, "croissant", { x: -0.7 + i * 0.45, y: 1.11, z: 0.1, ry: i, s: 1, parent: k });
    collider(a, -6.5, -3, 1, 2.6);
    // benches + bins
    await put(a, "modular_street_seating", { x: 2.3, z: 3, ry: Math.PI / 2 });
    collider(a, 2.0, 3.6, 1.0, 3.6);
    await put(a, "metal_trash_can", { x: -1.6, z: 3.6, node: "metal_trash_can" });
    collider(a, -1.6, 3.6, 0.6, 0.6);
    await put(a, "potted_plant_04", { x: 9, z: -12, s: 1.6 });
    // travellers
    const cols = [["#0f766e", "#111827", "#3b2416"], ["#9333ea", "#1e293b", "#a16207"], ["#b45309", "#374151", "#1c1917"], ["#334155", "#78716c", "#57534e"]];
    const paths = [[[-9, 6], [8, -12]], [[8, 6], [-9, -10]], [[-2, -15], [-2, 8]], [[9, -2], [-9, -2]]];
    paths.forEach((pts, i) => {
      const p = person({ char: ["M_Casual_2", "W_Casual", "M_Worker", "W_Suit"][i], h: [1.78, 1.66, 1.82, 1.7][i], tint: { Skin: ["#e0b89b", "#8d5a3b", "#d9a77f", "#f1c9a9"][i] } });
      p.position.set(pts[0][0], 0, pts[0][1]);
      p.userData.walk = { pts: pts.map(([x, z]) => ({ x, z })), i: 0, speed: 1.1 + i * 0.12 };
      G.add(p);
    });
  },
});

// ----- U-Bahn car (seated) -----
export const train = { speed: 0, target: 0, station: null, stationZ: -999, doorsOpen: 0, onArrive: null };
area("ubahn", {
  hdri: "studio_small_03", exposure: 0.9, bgColor: "#05070b", envIntensity: 0.6,
  spawn: { x: 0.85, z: 2.2, yaw: Math.PI / 2 + 0.38 }, seated: true, eye: 1.2,
  bounds: { minX: 0.85, maxX: 0.85, minZ: 2.2, maxZ: 2.2 },
  async build(a) {
    const G = a.group;
    const wall = mat("#e5e7eb", { roughness: 0.5 }), seat = mat("#1e40af", { roughness: 0.95 }), yellow = mat("#facc15", { metalness: 0.3, roughness: 0.4 });
    const fl = box(2.7, 0.05, 18, mat("#52525b", { roughness: 0.9 }), 0, 0, 0); G.add(fl);
    G.add(box(2.7, 0.05, 18, mat("#f4f4f5", { roughness: 0.6 }), 0, 2.25, 0));
    for (const side of [-1, 1]) {
      const x = 1.35 * side;
      G.add(box(0.06, 0.85, 18, wall, x, 0.43, 0), box(0.06, 0.4, 18, wall, x, 2.05, 0));
      for (let z = -9; z <= 9; z += 2.25) G.add(box(0.08, 1.05, 0.3, wall, x, 1.35, z));
      for (let z = -7.9; z <= 7.9; z += 2.25) {
        G.add(box(0.46, 0.1, 1.7, seat, x - 0.3 * side, 0.46, z + 1.1));
        G.add(box(0.4, 0.4, 1.6, mat("#71717a", { metalness: 0.5, roughness: 0.4 }), x - 0.3 * side, 0.21, z + 1.1));
        const back = box(0.08, 0.5, 1.7, seat, x - 0.08 * side, 0.76, z + 1.1); back.rotation.z = 0.08 * side; G.add(back);
      }
      const strip = box(0.12, 0.04, 17, new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#fffbeb", emissiveIntensity: 1.4 }), 0.75 * side, 2.2, 0); G.add(strip);
    }
    for (let z = -8; z <= 8; z += 2.25) G.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 10), yellow).translateY(1.12).translateZ(z));
    G.add(box(0.03, 0.03, 18, yellow, 0.45, 1.9, 0), box(0.03, 0.03, 18, yellow, -0.45, 1.9, 0));
    const p1 = new THREE.PointLight(0xfff5e6, 6, 12); p1.position.set(0, 2, 2); G.add(p1);
    const p2 = new THREE.PointLight(0xfff5e6, 6, 12); p2.position.set(0, 2, -5); G.add(p2);
    G.add(new THREE.HemisphereLight(0xffffff, 0x333333, 0.5));
    // doors (two panels each, on the -x side the player looks at)
    a.doors = [];
    for (const z of [-4.5, 4.5]) {
      const l = box(0.05, 1.9, 0.65, mat("#d4d4d8", { metalness: 0.4, roughness: 0.35 }), -1.33, 0.98, z - 0.33);
      const r = box(0.05, 1.9, 0.65, mat("#d4d4d8", { metalness: 0.4, roughness: 0.35 }), -1.33, 0.98, z + 0.33);
      G.add(l, r); a.doors.push({ l, r, z });
    }
    // tunnel outside: moving lights + walls
    const tun = new THREE.Group(); G.add(tun); a.tunnel = tun;
    const conc = mat("#27272a", { roughness: 1 });
    for (const side of [-1, 1]) tun.add(box(0.1, 4, 400, conc, 2.6 * side, 1.5, 0));
    const lampM = new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#ffd9a0", emissiveIntensity: 3 });
    a.lamps = [];
    for (let i = 0; i < 24; i++) for (const side of [-1, 1]) { const l = box(0.05, 0.08, 0.6, lampM, 2.5 * side, 2.2, -60 + i * 5); tun.add(l); a.lamps.push(l); }
    // station platform (slides in)
    const st = new THREE.Group(); G.add(st); a.stationG = st;
    st.add(box(4, 1, 60, mat("#a8a29e", { roughness: 0.9 }), -3.6, 0.5 - 0.98, 0));
    a.stWall = box(0.1, 4, 60, mat("#0ea5e9", { roughness: 0.5 }), -5.4, 1.6, 0); st.add(a.stWall);
    a.stLight = new THREE.PointLight(0xfff7e8, 12, 16); a.stLight.position.set(-3, 3, 0); st.add(a.stLight);
    a.stSigns = [];
    st.visible = false;
  },
  update(a, dt) {
    train.speed += (train.target - train.speed) * Math.min(1, dt * 0.6);
    for (const l of a.lamps) { l.position.z += train.speed * dt; if (l.position.z > 60) l.position.z -= 120; }
    if (a.stationG.visible) {
      a.stationG.position.z += train.speed * dt;
      if (train.arriving) {
        const dist = -a.stationG.position.z;
        train.target = dist > 0.5 ? Math.max(1.2, Math.min(16, dist * 0.55)) : 0;
        if (dist <= 0.5 && train.speed < 0.8) { train.speed = 0; train.target = 0; a.stationG.position.z = 0; train.arriving = false; train.onArrive?.(); }
      }
      if (a.stationG.position.z > 90) a.stationG.visible = false;
    }
    const want = train.doorsOpen;
    for (const d of a.doors) {
      d.l.position.z += ((d.z - 0.33 - want * 0.62) - d.l.position.z) * Math.min(1, dt * 4);
      d.r.position.z += ((d.z + 0.33 + want * 0.62) - d.r.position.z) * Math.min(1, dt * 4);
    }
    // gentle sway
    camera.position.y = player.eye + Math.sin(performance.now() / 260) * 0.006 * Math.min(1, train.speed / 8);
  },
});
export function trainStation(name, color = "#0ea5e9") {
  const a = areas.ubahn;
  a.stSigns.forEach((s) => a.stationG.remove(s));
  a.stSigns = [];
  for (let z = -24; z <= 24; z += 8) { const s = textPlane([{ t: name, size: 0.22 }], { w: 2.6, h: 0.5, bg: "#f8fafc", fg: "#0f172a" }); s.position.set(-5.33, 1.9, z); s.rotation.y = Math.PI / 2; a.stationG.add(s); a.stSigns.push(s); }
  a.stWall.material.color.set(color);
  a.stationG.position.z = -95;
  a.stationG.visible = true;
  train.arriving = true;
  return new Promise((res) => { train.onArrive = res; });
}
export function trainDepart() { train.target = 16; train.doorsOpen = 0; }

// ----- Kiez street (Adalbertstraße) -----
area("street", {
  hdri: "potsdamer_platz", exposure: 0.95, bgIntensity: 1, envIntensity: 1,
  spawn: { x: 5.4, z: -30, yaw: Math.PI },
  bounds: { minX: -7.4, maxX: 7.4, minZ: -34, maxZ: 33 },
  async build(a) {
    const G = a.group;
    const road = plane(8, 72, surface("asphalt_02", 3, 24)); road.rotation.x = -Math.PI / 2; G.add(road);
    for (const side of [-1, 1]) {
      const walk = plane(4, 72, surface("brick_pavement_02", 2, 30)); walk.rotation.x = -Math.PI / 2; walk.position.set(6 * side, 0.12, 0); G.add(walk);
      const curb = box(0.2, 0.14, 72, mat("#9ca3af", { roughness: 0.8 }), 4.05 * side, 0.07, 0); G.add(curb);
      const cob = plane(1.6, 72, surface("cobblestone_floor_04", 1, 40)); cob.rotation.x = -Math.PI / 2; cob.position.set(3.15 * side, 0.005, 0); G.add(cob);
    }
    a.sun = sun(a, -18, 30, 12, 2.4, 40);
    a.hemi = new THREE.HemisphereLight(0xdbeafe, 0x57534e, 0.25); G.add(a.hemi);
    // east row (front faces -x), west row (front faces +x)
    const E = Math.PI / 2 * -1, W = Math.PI / 2;
    // east: x=8, local +x runs along -z ... with ry=-PI/2 local +x -> world +z. Origin z = start.
    await Promise.all([
      building(a, { x: 8, z: -36, ry: E, cols: ["plain", "plain", "door", "plain", "plain"], floors: 3, tint: "#e9dcc4" }),
      building(a, { x: 8, z: -21, ry: E, cols: ["plain", "shop", "shop", "plain", "door"], floors: 3, tint: "#f1e4cf" }),
      building(a, { x: 8, z: -6, ry: E, cols: ["plain", "door", "plain", "plain", "plain"], floors: 3, tint: "#dcd6c9" }),
      building(a, { x: 8, z: 9, ry: E, cols: ["plain", "plain", "door", "plain", "plain", "plain", "plain", "plain", "plain"], floors: 3, tint: "#e7d3bf" }),
      building(a, { x: -8, z: 36, ry: W, cols: ["plain", "plain", "plain", "door", "plain"], floors: 3, tint: "#e6dccb" }),
      building(a, { x: -8, z: 21, ry: W, cols: ["plain", "plain", "plain", "door", "plain"], floors: 3, tint: "#f0dfc4" }),
      building(a, { x: -8, z: 6, ry: W, cols: ["plain", "door", "plain", "plain", "plain"], floors: 3, tint: "#d9cfc0" }),
      building(a, { x: -8, z: -9, ry: W, cols: ["plain", "plain", "door", "plain", "plain", "plain", "plain", "plain", "plain"], floors: 3, tint: "#ebdcc6" }),
      building(a, { x: -8, z: -36.2, ry: 0, cols: ["plain", "plain", "plain", "plain", "plain", "plain"], floors: 3, tint: "#e3d5bd" }),
      building(a, { x: 8, z: 36.2, ry: Math.PI, cols: ["plain", "plain", "plain", "plain", "plain", "plain"], floors: 3, tint: "#e3d5bd" }),
    ]);
    // Späti: east row, the "shop" columns of the 2nd building (z -18..-12)
    const spSign = textPlane([{ t: "SPÄTI", size: 0.34, weight: 800 }, { t: "Getränke · Snacks · Kiosk", size: 0.13, color: "#fde68a" }], { w: 3.4, h: 0.8, bg: "#166534" });
    spSign.position.set(7.82, 3.45, -15); spSign.rotation.y = -Math.PI / 2; G.add(spSign);
    const open = textPlane([{ t: "Geöffnet", size: 0.1 }, { t: "0 – 24 Uhr", size: 0.08 }], { w: 0.5, h: 0.3, bg: "#facc15", fg: "#1f2937" }); open.position.set(7.75, 1.6, -13.9); open.rotation.y = -Math.PI / 2; G.add(open);
    addI(a, "spati_door", 6.9, 1.2, -15.6, 2.0);
    const glow = new THREE.MeshBasicMaterial({ color: "#ffd59a", transparent: true, opacity: 0.55 });
    for (const z of [-15.75, -12.75]) { const gp = plane(0.92, 1.95, glow); gp.position.set(7.93, 1.1, z); gp.rotation.y = -Math.PI / 2; G.add(gp); }
    const shopLight = new THREE.PointLight(0xffc977, 6, 6); shopLight.position.set(7.2, 2.2, -14.2); G.add(shopLight);
    for (const [z, gx] of [[-17, true]]) { const cr = await put(a, "plastic_crate_01", { x: 7.2, z, ry: 0.2 }); collider(a, 7.2, z, 0.6, 0.6); }
    await put(a, "rollershutter_door", { x: 7.92, z: -26.5, ry: -Math.PI / 2, node: "rollershutter_door_graffiti" });
    await put(a, "rollershutter_window_01", { x: 7.92, z: 2.5, ry: -Math.PI / 2, node: "rollershutter_window_01" });
    // Haus Nr. 12: west row, door column of the last west building (z ~ -3)
    const n12 = textPlane([{ t: "12", size: 0.28, weight: 800 }], { w: 0.45, h: 0.36, bg: "#1e3a8a", radius: 0.04 }); n12.position.set(-7.86, 2.75, 1.5); n12.rotation.y = Math.PI / 2; G.add(n12);
    addI(a, "schulz", -6.4, 1.2, 1.5, 2.2);
    a.schulz = person({ char: "W_Formal", h: 1.64, tag: "Frau Schulz", tint: SCHULZ });
    a.schulz.position.set(-6.7, 0.12, 1.5); a.schulz.rotation.y = Math.PI / 2; G.add(a.schulz);
    collider(a, -6.7, 1.5, 0.5, 0.5);
    // U-Bahn exit sign at spawn
    const pole = box(0.1, 3.2, 0.1, mat("#9ca3af", { metalness: 0.7, roughness: 0.3 }), 6.6, 1.6, -31.5); G.add(pole);
    const u = textPlane([{ t: "U", size: 0.5, weight: 800 }], { w: 0.6, h: 0.6, bg: "#1d4ed8", radius: 0.06 }); u.position.set(6.6, 3.3, -31.44); G.add(u);
    const kt = textPlane([{ t: "Kottbusser Tor", size: 0.16 }], { w: 1.8, h: 0.32, bg: "#0f172a" }); kt.position.set(6.6, 2.75, -31.44); G.add(kt);
    collider(a, 6.6, -31.5, 0.3, 0.3);
    // street name
    const sn = textPlane([{ t: "Adalbertstraße", size: 0.15, weight: 700 }], { w: 1.6, h: 0.28, bg: "#f8fafc", fg: "#0f172a", border: "#0f172a" });
    sn.position.set(-4.4, 2.6, -24); sn.rotation.y = Math.PI / 2; G.add(sn);
    G.add(box(0.07, 2.8, 0.07, mat("#9ca3af", { metalness: 0.7 }), -4.4, 1.4, -24));
    // lamps, benches, bins, planters
    for (let z = -28; z <= 30; z += 12) for (const side of [-1, 1]) { await put(a, "street_lamp_01", { x: 4.5 * side, y: 0.12, z: z + (side > 0 ? 6 : 0), ry: side > 0 ? Math.PI / 2 : -Math.PI / 2 }); collider(a, 4.5 * side, z + (side > 0 ? 6 : 0), 0.4, 0.4); }
    await put(a, "modular_street_seating", { x: 7.3, y: 0.12, z: -1, ry: -Math.PI / 2 }); collider(a, 7.3, -2, 0.9, 3.6);
    await put(a, "metal_trash_can", { x: 4.9, y: 0.12, z: -20, node: "metal_trash_can" }); collider(a, 4.9, -20, 0.6, 0.6);
    await put(a, "metal_trash_can", { x: -4.9, y: 0.12, z: 8, node: "metal_trash_can" }); collider(a, -4.9, 8, 0.6, 0.6);
    for (const [x, z] of [[-7.1, -14], [-7.1, 16], [7.2, 20]]) { await put(a, "planter_box_01", { x, y: 0.12, z, ry: Math.PI / 2 }); collider(a, x, z, 0.8, 1.4); }
    // people on the street
    const walkers = [[[-6, -30], [-6, 30]], [[6.2, 28], [6.2, -28]], [[-5.6, 20], [-5.6, -20]], [[5.6, -24], [5.6, 24]]];
    walkers.forEach((pts, i) => {
      const p = person({ char: ["M_Punk", "W_Worker", "M_Suit", "W_Punk"][i], h: [1.8, 1.68, 1.76, 1.65][i], tint: [{ Skin: "#f1c9a9", Red: "#2b1d14" }, { Skin: "#8d5a3b" }, { Skin: "#c99272" }, { Skin: "#e0b89b", Pink: "#3b3f58" }][i] });
      p.position.set(pts[0][0], 0.12, pts[0][1]);
      if (i === 2) a.suitWalker = p;
      p.userData.walk = { pts: pts.map(([x, z]) => ({ x, z })), i: 0, speed: 1.0 + i * 0.15 };
      G.add(p);
    });
  },
});

// ----- inside the Späti -----
area("spati", {
  hdri: "studio_small_03", exposure: 0.95, bgColor: "#1c1917", envIntensity: 0.7,
  spawn: { x: 0, z: 1.8, yaw: 0 },
  bounds: { minX: -2.6, maxX: 1.6, minZ: -1.6, maxZ: 2.1 },
  async build(a) {
    const G = a.group;
    const fl = plane(6, 5, surface("checkered_pavement_tiles", 3, 2.5)); fl.rotation.x = -Math.PI / 2; G.add(fl);
    const wallM = mat("#f1ebe1", { roughness: 0.92 });
    const w1 = plane(6, 3, wallM); w1.position.set(0, 1.5, -2.5); G.add(w1);
    const w2 = plane(5, 3, wallM); w2.position.set(-3, 1.5, 0); w2.rotation.y = Math.PI / 2; G.add(w2);
    const w3 = plane(5, 3, wallM); w3.position.set(3, 1.5, 0); w3.rotation.y = -Math.PI / 2; G.add(w3);
    const w4 = plane(6, 3, wallM); w4.position.set(0, 1.5, 2.5); w4.rotation.y = Math.PI; G.add(w4);
    const ceil = plane(6, 5, mat("#e7e5e4")); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3; G.add(ceil);
    for (const x of [-1.5, 1]) { const l = box(1.2, 0.04, 0.2, new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#fff7ed", emissiveIntensity: 1.5 }), x, 2.97, 0); G.add(l); const pl = new THREE.PointLight(0xfff3e0, 7, 8); pl.position.set(x, 2.7, 0); pl.castShadow = !lowGfx(); G.add(pl); }
    // shelves on the back wall (built in code), packaged food on every board
    const metal = mat("#9ca3af", { metalness: 0.6, roughness: 0.4 }), board = mat("#e5e7eb", { roughness: 0.6 });
    for (const x of [-1.6, 0.2]) {
      for (const dx of [-0.78, 0.78]) G.add(box(0.04, 2.0, 0.42, metal, x + dx, 1.0, -2.25));
      for (const y of [0.12, 0.62, 1.12, 1.62]) {
        G.add(box(1.6, 0.03, 0.42, board, x, y, -2.25));
        for (const ox of [-0.5, 0, 0.5]) { const items = await put(a, "long_life_food", { x: x + ox, y: y + 0.015, z: -2.2, ry: (ox * 7) % 0.3 }); items.scale.setScalar(1.1); }
      }
      collider(a, x, -2.25, 1.7, 0.5);
    }
    // drinks fridge
    const fr = new THREE.Group(); fr.position.set(1.5, 0, -2.2); G.add(fr);
    const frM = mat("#e5e7eb", { metalness: 0.3, roughness: 0.4 });
    fr.add(box(0.8, 2.0, 0.04, frM, 0, 1.0, -0.28), box(0.04, 2.0, 0.6, frM, -0.38, 1.0, 0), box(0.04, 2.0, 0.6, frM, 0.38, 1.0, 0), box(0.8, 0.2, 0.6, frM, 0, 0.1, 0), box(0.8, 0.1, 0.6, frM, 0, 1.95, 0));
    for (let r = 0; r < 4; r++) fr.add(box(0.72, 0.02, 0.5, mat("#cbd5e1"), 0, 0.29 + r * 0.42, 0));
    fr.add(box(0.7, 1.7, 0.02, new THREE.MeshStandardMaterial({ color: "#dbeafe", emissive: "#e0f2fe", emissiveIntensity: 0.35, transparent: true, opacity: 0.35 }), 0, 1.05, 0.31));
    const bc = ["#16a34a", "#f59e0b", "#2563eb", "#dc6b19", "#7c3aed", "#0891b2"];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 10), mat(bc[(r * 5 + c) % 6], { roughness: 0.25 })); bt.position.set(-0.26 + c * 0.13, 0.42 + r * 0.42, 0.15); fr.add(bt); }
    const frL = new THREE.PointLight(0xe0f2fe, 1.5, 1.5); frL.position.set(0, 1.2, 0.2); fr.add(frL);
    const frS = textPlane([{ t: "Getränke", size: 0.07 }], { w: 0.6, h: 0.12, bg: "#2563eb", px: 600 }); frS.position.set(0, 1.92, 0.31); fr.add(frS);
    collider(a, 1.5, -2.2, 0.8, 0.6);
    const sl = textPlane([{ t: "Milch · Tomaten · Bohnen · Sardinen", size: 0.07 }], { w: 1.7, h: 0.14, bg: "#1f2937", px: 600 }); sl.position.set(-0.7, 2.15, -2.45); G.add(sl);
    addI(a, "shelf", -0.7, 1.1, -1.5, 1.7);
    // water crate + bottles
    const crate = await put(a, "plastic_crate_01", { x: -2.4, z: 0.6, ry: 0.1 });
    const cb = bbox(crate);
    const bottleM = new THREE.MeshPhysicalMaterial({ color: "#bfdbfe", roughness: 0.1, transmission: 0.6, thickness: 0.05, transparent: true, opacity: 0.85 });
    const capM = mat("#2563eb");
    for (let i = 0; i < 6; i++) {
      const bx = -2.4 + ((i % 3) - 1) * 0.11, bz = 0.6 + (i < 3 ? -0.08 : 0.08);
      const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 14), bottleM); bt.position.set(bx, cb.max.y + 0.05, bz); G.add(bt);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 10), capM); c.position.set(bx, cb.max.y + 0.2, bz); G.add(c);
    }
    collider(a, -2.4, 0.6, 0.6, 0.5);
    const tagW = textPlane([{ t: "Wasser", size: 0.08 }, { t: "0,89 €", size: 0.1, color: "#166534" }], { w: 0.34, h: 0.24, bg: "#fefce8", fg: "#1f2937" }); tagW.position.set(-2.4, cb.max.y + 0.45, 0.6); tagW.rotation.y = Math.PI / 2; G.add(tagW);
    addI(a, "water", -2.2, 1.0, 0.6, 1.4);
    // display shelf with croissants and lemons
    const disp = await put(a, "wooden_display_shelves_01", { x: -2.55, z: -0.9, ry: Math.PI / 2 });
    const db = bbox(disp);
    collider(a, -2.55, -0.9, db.max.x - db.min.x, db.max.z - db.min.z);
    for (let i = 0; i < 3; i++) await put(a, "croissant", { x: -2.6, y: db.max.y, z: -1.25 + i * 0.13, ry: i });
    for (let i = 0; i < 4; i++) await put(a, "lemon", { x: -2.6 + (i % 2) * 0.08, y: db.max.y, z: -0.6 + i * 0.06 });
    const tagC = textPlane([{ t: "Croissant", size: 0.06 }, { t: "1,20 €", size: 0.06, color: "#166534" }], { w: 0.4, h: 0.2, bg: "#fefce8", fg: "#1f2937" }); tagC.position.set(-2.45, db.max.y + 0.25, -1.15); tagC.rotation.y = Math.PI / 2; G.add(tagC);
    const tagZ = textPlane([{ t: "Zitronen", size: 0.06 }, { t: "0,50 €", size: 0.06, color: "#166534" }], { w: 0.4, h: 0.2, bg: "#fefce8", fg: "#1f2937" }); tagZ.position.set(-2.45, db.max.y + 0.25, -0.55); tagZ.rotation.y = Math.PI / 2; G.add(tagZ);
    addI(a, "croissant", -2.0, 1.0, -1.2, 1.2);
    addI(a, "lemon", -2.0, 1.0, -0.5, 1.1);
    // counter + register + SIM cards
    const counter = box(0.7, 1.0, 2.6, mat("#3f3f46", { roughness: 0.5 }), 2.25, 0.5, -0.4); G.add(counter);
    G.add(box(0.76, 0.05, 2.66, mat("#a8a29e", { roughness: 0.3 }), 2.25, 1.02, -0.4));
    collider(a, 2.4, -0.4, 1.3, 2.7);
    await put(a, "CashRegister_01", { x: 2.25, y: 1.045, z: -1.0, ry: -Math.PI / 2 });
    const simRack = textPlane([{ t: "SIM-Karten", size: 0.07 }, { t: "Prepaid ab 9,99 €", size: 0.06, color: "#1d4ed8" }], { w: 0.4, h: 0.22, bg: "#e0f2fe", fg: "#0f172a" }); simRack.position.set(2.0, 1.25, 0.4); simRack.rotation.y = -Math.PI / 2; G.add(simRack);
    a.can = person({ char: "M_Casual_Hoodie", tag: "Can", tagColor: "#166534", h: 1.8, tint: { Skin: "#b07a55", Purple: "#14532d" } });
    a.can.position.set(2.75, 0, -0.2); a.can.rotation.y = -Math.PI / 2; G.add(a.can);
    addI(a, "can", 1.4, 1.3, -0.2, 1.7);
    addI(a, "spati_exit", 0, 1.2, 2.3, 1.1);
  },
});

// ----- the flat (2. Stock) -----
area("flat", {
  hdri: "studio_small_03", exposure: 0.82, bgColor: "#111827", envIntensity: 0.55,
  spawn: { x: 0, z: 2.3, yaw: 0 },
  bounds: { minX: -3.2, maxX: 3.2, minZ: -2.7, maxZ: 2.7 },
  async build(a) {
    const G = a.group;
    const fl = plane(7, 6, surface("wood_floor", 3, 2.5)); fl.rotation.x = -Math.PI / 2; G.add(fl);
    const wallM = mat("#ece5da", { roughness: 0.92 });
    const mk = (w, x, z, ry) => { const p = plane(w, 2.9, wallM); p.position.set(x, 1.45, z); p.rotation.y = ry; G.add(p); return p; };
    mk(7, 0, -3, 0); mk(7, 0, 3, Math.PI); mk(6, -3.5, 0, Math.PI / 2); mk(6, 3.5, 0, -Math.PI / 2);
    const ceil = plane(7, 6, mat("#f5f5f4")); ceil.rotation.x = Math.PI / 2; ceil.position.y = 2.9; G.add(ceil);
    // window on the left wall: evening light
    const win = textPlane([{ t: "· · ·  ·  · ·", size: 0.12, color: "#fde68a" }, { t: "·  · ·   ·", size: 0.12, color: "#fcd34d" }], { w: 1.4, h: 1.5, bg: "#0f1c3f" }); win.material.emissiveIntensity = 0.9; win.position.set(-3.48, 1.55, -0.8); win.rotation.y = Math.PI / 2; G.add(win);
    a.nightWin = win;
    a.dayWin = textPlane([{ t: " ", size: 0.1 }], { w: 1.4, h: 1.5, bg: "#bfdcf5" }); a.dayWin.material.emissiveIntensity = 1.1; a.dayWin.position.copy(win.position); a.dayWin.rotation.y = Math.PI / 2; a.dayWin.visible = false; G.add(a.dayWin);
    const frame = mat("#fafaf9");
    G.add(box(0.06, 1.6, 0.06, frame, -3.46, 1.55, -0.8), box(0.06, 0.06, 1.5, frame, -3.46, 1.55, -0.8));
    const amb = new THREE.HemisphereLight(0xfff7ed, 0x3f3f46, 0.35); G.add(amb);
    const lamp = new THREE.PointLight(0xffe2b8, 9, 10); lamp.position.set(0, 2.4, 0); lamp.castShadow = !lowGfx(); G.add(lamp); a.lamp = lamp; a.amb = amb;
    await put(a, "modern_ceiling_lamp_01", { x: 0, y: 2.9 - 0.02, z: 0 }).then((o) => { const b = bbox(o); o.position.y -= b.max.y - 2.9; });
    // furniture
    await put(a, "sofa_02", { x: -2.85, z: 0.6, ry: Math.PI / 2 }); collider(a, -2.85, 0.6, 1.0, 2.1);
    const ctab = await put(a, "modern_coffee_table_01", { x: -1.6, z: 0.6 }); collider(a, -1.6, 0.6, 0.7, 1.0); const ctb = bbox(ctab);
    const shelf = await put(a, "wooden_bookshelf_worn", { x: -1.4, z: -2.75 }); const sb = bbox(shelf); collider(a, -1.4, -2.75, sb.max.x - sb.min.x, 0.6);
    // the book (Bremer Stadtmusikanten), red spine sticking out
    // fill the shelf with books (board tops measured from the model)
    const bookCols = ["#7f1d1d", "#1e3a8a", "#14532d", "#78350f", "#334155", "#6b21a8", "#a16207", "#0f766e", "#e7e5e4", "#57534e"];
    let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const bookGeo = new THREE.BoxGeometry(1, 1, 1);
    [0.108, 0.392, 0.672, 0.96, 1.277, 1.663].forEach((by, bi) => {
      let x = -2.0;
      while (x < -0.82) {
        const wdt = 0.025 + rnd() * 0.035, hgt = 0.17 + rnd() * 0.08, dep = 0.15 + rnd() * 0.05;
        if (rnd() < 0.12) { x += 0.08; continue; }
        if (bi === 4 && x > -1.32 && x < -1.18) { x += 0.06; continue; }
        const bk = new THREE.Mesh(bookGeo, mat(bookCols[Math.floor(rnd() * bookCols.length)], { roughness: 0.75 }));
        bk.scale.set(wdt, hgt, dep); bk.position.set(x + wdt / 2, by + hgt / 2, -2.78 + (0.2 - dep) / 2);
        bk.castShadow = true; G.add(bk); x += wdt + 0.004;
      }
    });
    a.book = box(0.05, 0.25, 0.19, mat("#d97706", { roughness: 0.5, emissive: "#d97706", emissiveIntensity: 0.25 }), -1.25, 1.277 + 0.125, -2.62); G.add(a.book);
    addI(a, "book", -1.4, 1.2, -2.0, 1.4);
    const tbl = await put(a, "dining_table", { x: 1.7, z: 0.5 }); const tb = bbox(tbl); collider(a, 1.7, 0.5, tb.max.x - tb.min.x, tb.max.z - tb.min.z);
    await put(a, "painted_wooden_chair_01", { x: 1.7, z: 1.45, ry: Math.PI }); collider(a, 1.7, 1.45, 0.5, 0.5);
    await put(a, "painted_wooden_chair_01", { x: 1.7, z: -0.45 }); collider(a, 1.7, -0.45, 0.5, 0.5);
    await put(a, "classic_laptop", { x: 2.0, y: tb.max.y, z: 0.4, ry: -0.4 });
    addI(a, "laptop", 1.9, 1.0, 1.0, 1.3);
    a.note = textPlane([{ t: "Hallo!", size: 0.035 }, { t: "Der Code hat drei Zahlen …", size: 0.022 }], { w: 0.21, h: 0.15, bg: "#fef9c3", fg: "#1f2937", px: 1024 });
    a.note.rotation.x = -Math.PI / 2; a.note.rotation.z = 0.25; a.note.position.set(1.35, tb.max.y + 0.004, 0.6); G.add(a.note);
    addI(a, "note", 1.2, 1.0, 1.1, 1.3);
    // chapter 2 props: passport on the coffee table, Wohnungsgeberbestätigung on the dining table (hidden until chapter 2)
    a.pass = new THREE.Group(); a.pass.position.set(-1.6, ctb.max.y, 0.45); a.pass.rotation.y = 0.4; G.add(a.pass);
    a.pass.add(box(0.1, 0.014, 0.14, mat("#7f1d1d", { roughness: 0.55 }), 0, 0.007, 0));
    const pe = textPlane([{ t: "REISEPASS", size: 0.012, color: "#fcd34d" }], { w: 0.09, h: 0.03, bg: "#7f1d1d", px: 2048 }); pe.rotation.x = -Math.PI / 2; pe.position.set(0, 0.0145, -0.02); a.pass.add(pe);
    a.pass.visible = false;
    addI(a, "pass", -1.6, 0.8, 0.45, 1.5);
    a.wgb = textPlane([{ t: "Wohnungsgeber-", size: 0.022, weight: 700 }, { t: "bestätigung", size: 0.022, weight: 700 }, { t: "Adalbertstraße 12", size: 0.014 }, { t: "H. Schulz", size: 0.014 }], { w: 0.21, h: 0.297, bg: "#ffffff", fg: "#111827", px: 1024 });
    a.wgb.rotation.x = -Math.PI / 2; a.wgb.rotation.z = -0.2; a.wgb.position.set(1.45, tb.max.y + 0.004, 0.1); a.wgb.visible = false; G.add(a.wgb);
    addI(a, "wgb", 1.1, 1.0, 0.15, 1.3);
    await put(a, "vintage_day_bed", { x: 2.4, z: -2.2, ry: 0 }).then((o) => { const b = bbox(o); collider(a, 2.4, -2.2, b.max.x - b.min.x, b.max.z - b.min.z); });
    await put(a, "potted_plant_04", { x: 3.0, z: 2.5, s: 3 }); collider(a, 3.0, 2.5, 0.6, 0.6);
    const rug = plane(2.2, 1.6, mat("#9a3412", { roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-1.9, 0.005, 0.6); G.add(rug);
    const rug2 = plane(2.0, 1.4, mat("#fdba74", { roughness: 1 })); rug2.rotation.x = -Math.PI / 2; rug2.position.set(-1.9, 0.006, 0.6); G.add(rug2);
    const poster = textPlane([{ t: "BERLIN", size: 0.16, weight: 800 }, { t: "Kreuzberg · 1987", size: 0.06, color: "#cbd5e1" }], { w: 0.6, h: 0.8, bg: "#1e293b" }); poster.position.set(-3.47, 1.6, 1.4); poster.rotation.y = Math.PI / 2; G.add(poster);
    for (const z of [-2.99, 2.99]) G.add(box(7, 0.1, 0.02, mat("#fafaf9"), 0, 0.05, z));
    // wall clock on the back wall, hands at 7:00
    a.clock = await put(a, "wall_clock", { x: 0.6, y: 1.95, z: -2.97 });
    setClock(a.clock, 7, 0);
    addI(a, "clock", 0.6, 1.4, -2.2, 1.5);
    // key box (Schlüsselkasten) on the right wall
    const kb = new THREE.Group(); kb.position.set(3.44, 1.35, 1.3); kb.rotation.y = -Math.PI / 2; G.add(kb);
    kb.add(box(0.36, 0.46, 0.1, mat("#475569", { metalness: 0.7, roughness: 0.35 }), 0, 0, 0));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) kb.add(box(0.07, 0.05, 0.02, mat("#e2e8f0"), -0.09 + c * 0.09, 0.08 - r * 0.07, 0.055));
    const kl = textPlane([{ t: "Schlüssel", size: 0.04 }], { w: 0.3, h: 0.07, bg: "#0f172a" }); kl.position.set(0, 0.18, 0.056); kb.add(kl);
    addI(a, "keybox", 2.8, 1.3, 1.3, 1.4);
    a.schulz = person({ char: "W_Formal", h: 1.64, tag: "Frau Schulz", tint: SCHULZ });
    a.schulz.position.set(-0.9, 0, 2.2); G.add(a.schulz);
    collider(a, -0.9, 2.2, 0.5, 0.5); a.schulzCol = a.colliders[a.colliders.length - 1];
    addI(a, "schulz_flat", -0.9, 1.2, 2.2, 1.6);
    addI(a, "flat_door", 0, 1.2, 2.9, 0.9);
  },
});
// ---------- chapter 2 + 3 helpers ----------
function skyline(w, h, mood = "day") {
  const M = { day: ["#8ec1ea", "#e3f1fb", ["#94a3b8", "#a3b1c2", "#8b9bb0", "#b4c0cf"], "#64748b"], night: ["#070c1f", "#1b2a55", ["#141d3a", "#1a2547", "#101833", "#202c52"], "#2c3a66"], sunset: ["#3b3a7a", "#ffb877", ["#4a3f68", "#5a4a70", "#3f375f", "#665078"], "#3a3158"] }[mood];
  const c = document.createElement("canvas"); c.width = 2048; c.height = Math.min(1024, Math.round(2048 * h / w));
  const g = c.getContext("2d");
  const grd = g.createLinearGradient(0, 0, 0, c.height); grd.addColorStop(0, M[0]);
  if (mood === "sunset") { grd.addColorStop(0.45, "#c0648a"); grd.addColorStop(0.7, "#ff9a62"); }
  grd.addColorStop(1, M[1]);
  g.fillStyle = grd; g.fillRect(0, 0, c.width, c.height);
  let seed = 3; const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  if (mood === "sunset") { const sx = c.width * 0.3, sy = c.height * 0.72, sg = g.createRadialGradient(sx, sy, 0, sx, sy, c.height * 0.5); sg.addColorStop(0, "rgba(255,244,200,1)"); sg.addColorStop(0.12, "rgba(255,220,140,.9)"); sg.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = sg; g.fillRect(0, 0, c.width, c.height); }
  if (mood === "night") for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.5})`; g.fillRect(r() * c.width, r() * c.height * 0.5, 2, 2); }
  for (let x = 0; x < c.width;) {
    const bw = 40 + r() * 90, bh = c.height * (mood === "sunset" ? 0.08 + r() * 0.16 : 0.15 + r() * 0.3); g.fillStyle = M[2][Math.floor(r() * 4)]; g.fillRect(x, c.height - bh, bw, bh);
    if (mood !== "day") for (let wy = c.height - bh + 8; wy < c.height - 6; wy += 13) for (let wx = x + 6; wx < x + bw - 8; wx += 12) if (r() < (mood === "night" ? 0.34 : 0.16)) { g.fillStyle = r() < 0.7 ? "#ffd58a" : "#bcd7ff"; g.fillRect(wx, wy, 5, 6); }
    x += bw + 3;
  }
  const tx = c.width * 0.62; g.fillStyle = M[3]; // Fernsehturm
  const top = mood === "sunset" ? 0.5 : 0.3, R = mood === "sunset" ? 22 : 30;
  g.fillRect(tx - 7, c.height * top, 14, c.height * (1 - top)); g.beginPath(); g.arc(tx, c.height * top, R, 0, Math.PI * 2); g.fill(); g.fillRect(tx - 2, c.height * (top - 0.26), 4, c.height * 0.24);
  if (mood !== "day") { g.fillStyle = "#ffd58a"; for (let k = -2; k <= 2; k++) g.fillRect(tx + k * 9 - 2, c.height * top - 2, 4, 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return plane(w, h, new THREE.MeshBasicMaterial({ map: t, toneMapped: mood === "day" }));
}
function officeChair(G, x, z, ry, col = "#334155") {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; G.add(c);
  const m = mat(col, { roughness: 0.8 }), metal = mat("#9ca3af", { metalness: 0.7, roughness: 0.3 });
  c.add(box(0.46, 0.08, 0.46, m, 0, 0.48, 0), box(0.44, 0.52, 0.06, m, 0, 0.8, 0.22), box(0.05, 0.4, 0.05, metal, 0, 0.26, 0), box(0.5, 0.04, 0.08, metal, 0, 0.04, 0), box(0.08, 0.04, 0.5, metal, 0, 0.04, 0));
  return c;
}
// Desk: the person sits on local +z, the monitor stands on local -z facing them.
function officeDesk(G, x, z, ry, { monitor = true } = {}) {
  const d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = ry; G.add(d);
  const top = mat("#f5f5f4", { roughness: 0.5 }), leg = mat("#6b7280", { metalness: 0.6, roughness: 0.35 });
  d.add(box(1.4, 0.04, 0.75, top, 0, 0.74, 0));
  for (const sx of [-0.66, 0.66]) d.add(box(0.05, 0.72, 0.65, leg, sx, 0.36, 0));
  if (monitor) {
    d.add(box(0.06, 0.22, 0.06, leg, 0, 0.87, -0.25), box(0.6, 0.36, 0.03, mat("#111827", { roughness: 0.4 }), 0, 1.13, -0.26));
    const sc = plane(0.56, 0.32, new THREE.MeshStandardMaterial({ color: "#1e3a5f", emissive: "#3b82f6", emissiveIntensity: 0.35 })); sc.position.set(0, 1.13, -0.243); d.add(sc);
  }
  officeChair(d, 0, 0.62, Math.PI);
  return d;
}

// ----- Bürgeramt Friedrichshain-Kreuzberg (chapter 2) -----
area("amt", {
  hdri: "studio_small_03", exposure: 0.9, bgColor: "#e5e7eb", envIntensity: 0.6,
  spawn: { x: 0, z: 3.3, yaw: 0 },
  bounds: { minX: -5.7, maxX: 5.7, minZ: -2.6, maxZ: 4.6 },
  async build(a) {
    const G = a.group, H = 3.2;
    const fl = plane(12, 10, surface("checkered_pavement_tiles", 4, 3.3, "#d9d4cc")); fl.rotation.x = -Math.PI / 2; G.add(fl);
    const wallM = mat("#ebe6da", { roughness: 0.92 }), low = mat("#b8c4d2", { roughness: 0.8 });
    const wall = (w, x, z, ry) => { const p = plane(w, H, wallM); p.position.set(x, H / 2, z); p.rotation.y = ry; G.add(p); const s = plane(w, 0.9, low); s.position.set(x, 0.45, z); s.rotation.y = ry; s.translateZ(0.01); G.add(s); };
    wall(12, 0, -5, 0); wall(12, 0, 5, Math.PI); wall(10, -6, 0, Math.PI / 2); wall(10, 6, 0, -Math.PI / 2);
    const ceil = plane(12, 10, mat("#f4f4f5")); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; G.add(ceil);
    const panelM = new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#f8fafc", emissiveIntensity: 1.4 });
    for (const x of [-3.5, 0, 3.5]) for (const z of [-2.5, 1.5]) G.add(box(1.2, 0.03, 0.6, panelM, x, H - 0.02, z));
    G.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.9));
    [[-3, -1.5], [3, -1.5], [0, 2.5]].forEach(([x, z], i) => { const l = new THREE.PointLight(0xfff7ed, 6, 10); l.position.set(x, 2.8, z); l.castShadow = !lowGfx() && i === 2; G.add(l); });
    // five counters (Platz 1-5) along the back wall
    const deskM = mat("#d6d3d1", { roughness: 0.6 }), topM = mat("#f5f5f4", { roughness: 0.4 }), partM = mat("#94a3b8", { roughness: 0.7 });
    const glassM = new THREE.MeshPhysicalMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.22, roughness: 0.05 });
    a.platzX = [];
    for (let i = 0; i < 5; i++) {
      const x = -4.8 + i * 2.4; a.platzX.push(x);
      G.add(box(1.9, 0.78, 0.7, deskM, x, 0.39, -3.3), box(2.0, 0.04, 0.8, topM, x, 0.8, -3.3), box(1.8, 0.45, 0.02, glassM, x, 1.05, -2.96));
      G.add(box(0.5, 0.32, 0.03, mat("#111827"), x + 0.45, 1.02, -3.5));
      if (i < 4) G.add(box(0.05, 1.7, 1.6, partM, x + 1.2, 0.85, -3.7));
      const sg = textPlane([{ t: `Platz ${i + 1}`, size: 0.15, weight: 800 }], { w: 0.9, h: 0.28, bg: "#1e3a8a" }); sg.position.set(x, 2.35, -4.97); G.add(sg);
    }
    collider(a, 0, -3.7, 12, 1.7);
    a.clerk = person({ char: "M_Suit", h: 1.78, tag: "Herr Becker", tagColor: "#1e3a8a", tint: { Skin: "#e0b89b" } });
    a.clerk.position.set(a.platzX[3], 0, -4.15); G.add(a.clerk);
    const extra = (char, x, z, ry, tint) => { const p = person({ char, h: 1.7, tint }); p.position.set(x, 0, z); p.rotation.y = ry; p.userData.face = false; G.add(p); return p; };
    extra("W_Suit", a.platzX[1], -4.15, 0, { Skin: "#c99272" });
    extra("M_Casual_2", a.platzX[4], -4.15, 0, { Skin: "#8d5a3b" });
    extra("W_Worker", a.platzX[1], -2.35, Math.PI, { Skin: "#f1c9a9" });
    addI(a, "clerk", a.platzX[3], 1.2, -2.6, 1.5);
    // call display hanging from the ceiling
    a.dispOpts = { w: 2.0, h: 0.75, bg: "#0b1220", fg: "#fbbf24", px: 512 };
    a.display = textPlane([{ t: "Aufruf", size: 0.09, color: "#93c5fd" }, { t: "A 38  →  Platz 1", size: 0.2, weight: 700 }], a.dispOpts);
    a.display.position.set(0, 2.55, 0.2); G.add(a.display);
    for (const x of [-0.8, 0.8]) G.add(box(0.03, 0.28, 0.03, mat("#6b7280"), x, 3.06, 0.2));
    // waiting chairs: two blocks, centre aisle free
    const cx = [-4.0, -3.3, -2.6, -1.9];
    for (const z of [1.4, 2.4]) for (const x of cx) { await put(a, "painted_wooden_chair_01", { x, z, ry: Math.PI }); await put(a, "painted_wooden_chair_01", { x: -x, z, ry: Math.PI }); }
    collider(a, -2.95, 1.9, 2.9, 1.7); collider(a, 2.95, 1.9, 2.9, 1.7);
    addI(a, "waitSeat", -1.6, 1.0, 1.0, 1.5);
    extra("M_Worker", -4.6, 0.5, 0.4, { Skin: "#c99272" });
    extra("W_Casual", 4.5, 0.4, -0.5, { Skin: "#e0b89b" });
    extra("M_Punk", -5.3, 3.0, 1.2, { Skin: "#f1c9a9", Red: "#2b1d14" });
    // number machine near the entrance (right)
    G.add(box(0.5, 1.3, 0.42, mat("#1f2937", { roughness: 0.4 }), 4.8, 0.65, 3.8));
    const nm = textPlane([{ t: "Wartenummer", size: 0.06, weight: 700 }, { t: "hier ziehen", size: 0.05 }], { w: 0.4, h: 0.24, bg: "#0284c7" }); nm.position.set(4.54, 1.12, 3.8); nm.rotation.y = -Math.PI / 2; G.add(nm);
    G.add(box(0.02, 0.04, 0.16, mat("#f8fafc"), 4.54, 0.86, 3.8));
    collider(a, 4.8, 3.8, 0.5, 0.42);
    addI(a, "numberMachine", 4.2, 1.1, 3.8, 1.6);
    const ns = textPlane([{ t: "Bitte zuerst eine Wartenummer ziehen", size: 0.07 }], { w: 1.9, h: 0.2, bg: "#f8fafc", fg: "#0f172a", border: "#0284c7" }); ns.position.set(5.97, 2.0, 3.6); ns.rotation.y = -Math.PI / 2; G.add(ns);
    // form desk (left)
    G.add(box(1.4, 1.05, 0.6, mat("#a8a29e", { roughness: 0.6 }), -4.9, 0.525, 3.4));
    for (let i = 0; i < 3; i++) G.add(box(0.21, 0.02 + i * 0.01, 0.3, mat("#ffffff"), -5.3 + i * 0.35, 1.06 + i * 0.005, 3.4));
    collider(a, -4.9, 3.4, 1.4, 0.6);
    addI(a, "formTable", -4.3, 1.1, 3.4, 1.6);
    const fs = textPlane([{ t: "Formulare", size: 0.1, weight: 700 }, { t: "Anmeldung · Abmeldung", size: 0.06 }], { w: 1.2, h: 0.36, bg: "#f8fafc", fg: "#0f172a", border: "#1e3a8a" }); fs.position.set(-5.97, 1.75, 3.4); fs.rotation.y = Math.PI / 2; G.add(fs);
    // signs, windows, clock, plants, exit
    const ts = textPlane([{ t: "Bürgeramt Friedrichshain-Kreuzberg", size: 0.1, weight: 700 }], { w: 3.4, h: 0.32, bg: "#1e3a8a" }); ts.position.set(-5.97, 2.55, -0.5); ts.rotation.y = Math.PI / 2; G.add(ts);
    const info = textPlane([{ t: "Bitte warten Sie, bis Ihre", size: 0.07 }, { t: "Nummer aufgerufen wird.", size: 0.07 }], { w: 1.5, h: 0.34, bg: "#fef9c3", fg: "#1f2937" }); info.position.set(5.97, 1.7, 1.2); info.rotation.y = -Math.PI / 2; G.add(info);
    for (const z of [-2.2, 0.0]) { const w = skyline(1.5, 1.3); w.position.set(-5.98, 1.55, z + 2.0); w.rotation.y = Math.PI / 2; if (z === 0) w.position.z = 1.6; G.add(w); }
    const win2 = skyline(1.8, 1.3); win2.position.set(5.98, 1.55, -1.6); win2.rotation.y = -Math.PI / 2; G.add(win2);
    a.clock = await put(a, "wall_clock", { x: 5.96, y: 2.45, z: 1.2, ry: -Math.PI / 2 }); setClock(a.clock, 10, 25);
    for (const [x, z] of [[-5.5, -2.4], [5.5, 4.5]]) { await put(a, "potted_plant_04", { x, z, s: 2.4 }); collider(a, x, z, 0.6, 0.6); }
    G.add(box(1.4, 2.3, 0.05, mat("#475569", { roughness: 0.5 }), 0, 1.15, 4.98));
    const ex = textPlane([{ t: "Ausgang", size: 0.1, weight: 700 }], { w: 0.7, h: 0.2, bg: "#15803d" }); ex.position.set(0, 2.5, 4.96); ex.rotation.y = Math.PI; G.add(ex);
    addI(a, "amt_exit", 0, 1.2, 4.6, 0.7);
  },
});
// ----- Spreebank, Oranienstraße (chapter 4) -----
area("bank", {
  hdri: "studio_small_03", exposure: 0.9, bgColor: "#e7e5e4", envIntensity: 0.6,
  spawn: { x: 0, z: 4.0, yaw: 0 },
  bounds: { minX: -5.6, maxX: 5.6, minZ: -2.5, maxZ: 4.6 },
  async build(a) {
    const G = a.group, H = 3.4, teal = "#0f766e";
    const fl = plane(12, 10, surface("wood_floor", 5, 4, "#cfc4b6")); fl.rotation.x = -Math.PI / 2; G.add(fl);
    const wallM = mat("#f5f5f4", { roughness: 0.92 }), band = mat(teal, { roughness: 0.7 });
    const wall = (w, x, z, ry) => { const p = plane(w, H, wallM); p.position.set(x, H / 2, z); p.rotation.y = ry; G.add(p); const s = plane(w, 0.12, band); s.position.set(x, 1.05, z); s.rotation.y = ry; s.translateZ(0.01); G.add(s); };
    wall(12, 0, -5, 0); wall(12, 0, 5, Math.PI); wall(10, -6, 0, Math.PI / 2); wall(10, 6, 0, -Math.PI / 2);
    const ceil = plane(12, 10, mat("#fafaf9")); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; G.add(ceil);
    const panelM = new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#ffffff", emissiveIntensity: 1.3 });
    for (const x of [-3.5, 0, 3.5]) for (const z of [-3, 0.5, 3.5]) G.add(box(1.2, 0.03, 0.6, panelM, x, H - 0.02, z));
    G.add(new THREE.HemisphereLight(0xffffff, 0xa8a29e, 1.0));
    [[-3, -3], [3, -3], [0, 2.5]].forEach(([x, z], i) => { const l = new THREE.PointLight(0xfffbeb, 6, 11); l.position.set(x, 3.1, z); l.castShadow = !lowGfx() && i === 2; G.add(l); });
    // brand wall
    const brand = textPlane([{ t: "Spreebank", size: 0.36, weight: 800, color: "#ffffff" }, { t: "Ihre Bank in Kreuzberg", size: 0.11, color: "#99f6e4" }], { w: 3.4, h: 0.85, bg: teal, radius: 0.06 }); brand.position.set(0, 2.55, -4.97); G.add(brand);
    // reception (Empfang), front left
    G.add(box(2.4, 1.05, 0.7, mat("#1f2937", { roughness: 0.5 }), -3.6, 0.525, 1.4), box(2.5, 0.04, 0.82, mat("#e7e5e4", { roughness: 0.3 }), -3.6, 1.07, 1.4));
    const es = textPlane([{ t: "Empfang", size: 0.13, weight: 700 }], { w: 1.0, h: 0.26, bg: teal }); es.position.set(-3.6, 0.7, 1.76); G.add(es);
    collider(a, -3.6, 1.4, 2.4, 0.7);
    a.yilmaz = person({ char: "M_Suit", h: 1.78, tag: "Herr Yılmaz", tagColor: teal, tint: { Skin: "#b07a55" } });
    a.yilmaz.position.set(-3.6, 0, 0.7); G.add(a.yilmaz);
    addI(a, "bankInfo", -3.6, 1.2, 2.2, 1.6);
    // brochure stand
    G.add(box(0.5, 1.3, 0.3, mat("#e5e7eb", { roughness: 0.6 }), -1.8, 0.65, 3.6)); collider(a, -1.8, 3.6, 0.5, 0.3);
    const br = textPlane([{ t: "Girokonto", size: 0.07, weight: 700 }, { t: "ab 0 €", size: 0.09, color: "#99f6e4" }], { w: 0.46, h: 0.3, bg: teal }); br.position.set(-1.8, 1.15, 3.76); G.add(br);
    // two advice desks (Beratung 1 + 2) at the back, glass partitions
    const glass = new THREE.MeshPhysicalMaterial({ color: "#dbeafe", transparent: true, opacity: 0.22, roughness: 0.05 }), frameM = mat("#4b5563", { metalness: 0.6, roughness: 0.4 });
    for (const [i, x] of [[1, -2.4], [2, 2.4]]) {
      officeDesk(G, x, -3.45, Math.PI);
      officeChair(G, x, -2.75, 0, "#0f766e");
      G.add(box(0.03, 1.8, 2.2, glass, x - 1.25, 0.9, -3.8), box(0.03, 1.8, 2.2, glass, x + 1.25, 0.9, -3.8));
      G.add(box(0.05, 0.05, 2.2, frameM, x - 1.25, 1.8, -3.8), box(0.05, 0.05, 2.2, frameM, x + 1.25, 1.8, -3.8));
      collider(a, x - 1.25, -3.8, 0.1, 2.2); collider(a, x + 1.25, -3.8, 0.1, 2.2);
      const bs = textPlane([{ t: `Beratung ${i}`, size: 0.12, weight: 700 }], { w: 1.1, h: 0.26, bg: teal }); bs.position.set(x, 2.15, -4.95); G.add(bs);
    }
    collider(a, -2.4, -3.75, 1.5, 1.6); collider(a, 2.4, -3.75, 1.5, 1.6);
    a.neumann = person({ char: "W_Suit", h: 1.7, tag: "Frau Neumann", tagColor: teal, tint: { Skin: "#e0b89b" } });
    a.neumann.position.set(2.4, 0, -4.4); G.add(a.neumann);
    addI(a, "advisor", 2.4, 1.2, -2.2, 1.6);
    const extra = (char, x, z, ry, tint) => { const p = person({ char, h: 1.72, tint }); p.position.set(x, 0, z); p.rotation.y = ry; p.userData.face = false; G.add(p); return p; };
    extra("M_Casual_Hoodie", -2.4, -4.4, 0, { Skin: "#c99272" });
    extra("W_Casual", -2.4, -2.35, Math.PI, { Skin: "#8d5a3b" });
    // self-service: two cash machines on the right wall
    for (const z of [2.6, 1.3]) {
      const m = new THREE.Group(); m.position.set(5.72, 0, z); m.rotation.y = -Math.PI / 2; G.add(m);
      m.add(box(0.95, 1.9, 0.5, mat("#d1d5db", { metalness: 0.5, roughness: 0.35 }), 0, 0.95, 0), box(0.95, 0.18, 0.52, mat(teal), 0, 1.81, 0));
      const sc = plane(0.42, 0.3, new THREE.MeshStandardMaterial({ color: "#0b3b36", emissive: "#14b8a6", emissiveIntensity: 0.45 })); sc.position.set(0, 1.32, 0.256); sc.rotation.x = -0.15; m.add(sc);
      m.add(box(0.3, 0.03, 0.16, mat("#374151"), 0, 1.04, 0.3), box(0.22, 0.05, 0.02, mat("#111827"), 0, 0.78, 0.26));
      collider(a, 5.72, z, 0.55, 0.95);
    }
    const sb = textPlane([{ t: "SB · Geldautomaten", size: 0.1, weight: 700 }], { w: 1.6, h: 0.28, bg: teal }); sb.position.set(5.97, 2.4, 1.95); sb.rotation.y = -Math.PI / 2; G.add(sb);
    addI(a, "atm", 4.9, 1.2, 1.95, 1.4);
    // waiting area, plants, screen, clock, exit
    await put(a, "sofa_02", { x: -5.45, z: -1.0, ry: Math.PI / 2 }); collider(a, -5.45, -1.0, 1.0, 2.1);
    for (const [x, z] of [[-5.4, 4.4], [5.4, -2.0], [-0.2, -4.6]]) { await put(a, "potted_plant_04", { x, z, s: 2.5 }); collider(a, x, z, 0.6, 0.6); }
    const ad = textPlane([{ t: "Konto in 15 Minuten", size: 0.12, weight: 700 }, { t: "Einfach. Digital. Auf Deutsch und Englisch.", size: 0.06, color: "#99f6e4" }], { w: 2.0, h: 0.6, bg: "#0b1220" }); ad.position.set(-5.97, 2.2, -1.0); ad.rotation.y = Math.PI / 2; G.add(ad);
    a.clock = await put(a, "wall_clock", { x: 5.96, y: 2.6, z: -1.0, ry: -Math.PI / 2 }); setClock(a.clock, 11, 0);
    G.add(box(1.4, 2.3, 0.05, mat("#475569", { roughness: 0.5 }), 0, 1.15, 4.98));
    const ex = textPlane([{ t: "Ausgang", size: 0.1, weight: 700 }], { w: 0.7, h: 0.2, bg: "#15803d" }); ex.position.set(0, 2.5, 4.96); ex.rotation.y = Math.PI; G.add(ex);
  },
});
export function amtDisplay(lines) {
  const a = areas.amt; if (!a?.built) return;
  const np = textPlane(lines, a.dispOpts);
  a.display.material.map?.dispose(); a.display.material.dispose();
  a.display.material = np.material; np.geometry.dispose();
}

// ----- TechCycle office (chapter 3) -----
area("office", {
  hdri: "potsdamer_platz", exposure: 0.85, bgColor: "#dbe4ee", envIntensity: 0.5,
  spawn: { x: 0, z: 5.2, yaw: 0 },
  bounds: { minX: -7.6, maxX: 7.6, minZ: -5.5, maxZ: 5.6 },
  async build(a) {
    const G = a.group, H = 3.2;
    const fl = plane(16, 12, surface("wood_floor", 6, 4.5, "#d9d2c7")); fl.rotation.x = -Math.PI / 2; G.add(fl);
    const wallM = mat("#f3f4f6", { roughness: 0.9 });
    const wall = (w, x, z, ry) => { const p = plane(w, H, wallM); p.position.set(x, H / 2, z); p.rotation.y = ry; G.add(p); };
    wall(16, 0, -6, 0); wall(16, 0, 6, Math.PI); wall(12, -8, 0, Math.PI / 2); wall(12, 8, 0, -Math.PI / 2);
    const ceil = plane(16, 12, mat("#fafafa")); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; G.add(ceil);
    const panelM = new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#ffffff", emissiveIntensity: 1.3 });
    for (const x of [-5, -1.5, 2, 5.5]) for (const z of [-3.5, 0, 3.5]) G.add(box(1.2, 0.03, 0.6, panelM, x, H - 0.02, z));
    a.panelM = panelM; a.hemi = new THREE.HemisphereLight(0xffffff, 0xa8a29e, 1.0); G.add(a.hemi);
    a.lights = [[-4, -2.5], [3, -2.5], [-3, 3], [3, 3]].map(([x, z], i) => { const l = new THREE.PointLight(0xfffbeb, 6, 11); l.position.set(x, 2.9, z); l.castShadow = !lowGfx() && i === 0; G.add(l); return l; });
    // window band on the back wall: Berlin skyline with the Fernsehturm
    const sky = skyline(15, 1.9); sky.position.set(0, 1.65, -5.98); G.add(sky); a.skyDay = sky;
    a.skyNight = skyline(15, 1.9, "night"); a.skyNight.position.copy(sky.position); a.skyNight.visible = false; G.add(a.skyNight);
    for (let x = -7.5; x <= 7.5; x += 2.5) G.add(box(0.08, 1.95, 0.06, mat("#e5e7eb"), x, 1.65, -5.95));
    // reception
    G.add(box(2.4, 1.05, 0.7, mat("#1f2937", { roughness: 0.5 }), 3.2, 0.525, 3.4), box(2.5, 0.04, 0.82, mat("#e5e7eb", { roughness: 0.3 }), 3.2, 1.07, 3.4));
    const logo = textPlane([{ t: "TechCycle", size: 0.15, weight: 800, color: "#34d399" }], { w: 1.3, h: 0.3, bg: "#1f2937" }); logo.position.set(3.2, 0.62, 3.76); G.add(logo);
    collider(a, 3.2, 3.4, 2.4, 0.7);
    a.brandt = person({ char: "W_Suit", h: 1.68, tag: "Frau Brandt", tagColor: "#0f766e", tint: { Skin: "#c99272" } });
    a.brandt.position.set(3.2, 0, 2.7); G.add(a.brandt);
    addI(a, "reception", 3.2, 1.2, 4.2, 1.6);
    const big = textPlane([{ t: "TechCycle", size: 0.34, weight: 800, color: "#34d399" }, { t: "Berlin · Team Daten · Team Produkt", size: 0.1, color: "#e5e7eb" }], { w: 3.2, h: 0.85, bg: "#111827" }); big.position.set(7.97, 2.0, 3.0); big.rotation.y = -Math.PI / 2; G.add(big);
    // team Daten: desk cluster A (your desk is the front right one)
    for (const x of [-2.55, -1.05]) { officeDesk(G, x, -1.2, Math.PI); officeDesk(G, x, -0.4, 0, { monitor: x !== -1.05 }); }
    collider(a, -1.8, -0.8, 3.0, 2.1);
    await put(a, "classic_laptop", { x: -1.05, y: 0.76, z: -0.5, ry: Math.PI });
    const card = textPlane([{ t: "Herzlich willkommen!", size: 0.03, weight: 700 }], { w: 0.26, h: 0.08, bg: "#fde68a", fg: "#1f2937", px: 1024 }); card.position.set(-0.6, 0.8, -0.25); card.rotation.y = -0.3; G.add(card);
    addI(a, "desk", -1.05, 1.0, 0.35, 1.4);
    // cluster B (team Produkt)
    for (const x of [-5.55, -4.05]) { officeDesk(G, x, 0.9, Math.PI); officeDesk(G, x, 1.7, 0); }
    collider(a, -4.8, 1.3, 3.0, 2.1);
    const p1 = person({ char: "M_Punk", h: 1.78, tint: { Skin: "#e0b89b", Red: "#2b1d14" } }); p1.position.set(-6.4, 0, 2.9); p1.rotation.y = 2.4; p1.userData.face = false; G.add(p1);
    const p2 = person({ char: "W_Punk", h: 1.66, tint: { Skin: "#8d5a3b", Pink: "#3b3f58" } }); p2.position.set(-3.3, 0, 2.9); p2.rotation.y = -2.6; p2.userData.face = false; G.add(p2);
    const wb = textPlane([{ t: "Ziele Q1", size: 0.12, weight: 700, color: "#1d4ed8" }, { t: "Dashboard 2.0", size: 0.08 }, { t: "Datenqualität", size: 0.08 }, { t: "Willkommen im Team!", size: 0.08, color: "#15803d" }], { w: 1.6, h: 1.0, bg: "#ffffff", fg: "#1f2937", border: "#9ca3af", align: "left", pad: 0.12 });
    wb.position.set(-7.97, 1.5, 1.3); wb.rotation.y = Math.PI / 2; G.add(wb);
    addI(a, "whiteboard", -7.1, 1.2, 1.3, 1.5);
    // kitchen (back right)
    G.add(box(2.9, 0.9, 0.65, mat("#e5e7eb", { roughness: 0.5 }), 5.55, 0.45, -5.6), box(3.0, 0.04, 0.7, mat("#374151", { roughness: 0.3 }), 5.55, 0.92, -5.6), box(2.9, 0.7, 0.35, mat("#f9fafb"), 5.55, 2.25, -5.78));
    collider(a, 5.55, -5.6, 2.9, 0.7);
    const cm = new THREE.Group(); cm.position.set(5.0, 0.94, -5.6); G.add(cm);
    cm.add(box(0.38, 0.5, 0.4, mat("#111827", { roughness: 0.35, metalness: 0.3 }), 0, 0.25, 0), box(0.1, 0.03, 0.12, mat("#9ca3af", { metalness: 0.8 }), 0, 0.2, 0.18));
    const cmd = textPlane([{ t: "Kaffee", size: 0.05, color: "#fbbf24" }], { w: 0.22, h: 0.08, bg: "#0b1220", px: 1024 }); cmd.position.set(0, 0.4, 0.201); cm.add(cmd);
    for (let i = 0; i < 3; i++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 14), mat("#fafafa", { roughness: 0.3 })); cup.position.set(5.5 + i * 0.12, 0.985, -5.5); G.add(cup); }
    addI(a, "coffee", 5.0, 1.1, -4.9, 1.3);
    G.add(box(0.7, 1.9, 0.65, mat("#d1d5db", { metalness: 0.4, roughness: 0.35 }), 7.45, 0.95, -5.55)); collider(a, 7.45, -5.55, 0.7, 0.7);
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 28), mat("#f5f5f4", { roughness: 0.4 })); tbl.position.set(6.0, 1.05, -3.4); G.add(tbl);
    G.add(box(0.06, 1.03, 0.06, mat("#6b7280", { metalness: 0.6 }), 6.0, 0.52, -3.4)); collider(a, 6.0, -3.4, 0.9, 0.9);
    const ks = textPlane([{ t: "Küche", size: 0.12, weight: 700 }], { w: 0.8, h: 0.26, bg: "#0f766e" }); ks.position.set(7.97, 2.3, -3.6); ks.rotation.y = -Math.PI / 2; G.add(ks);
    a.murat = person({ char: "M_Casual_2", h: 1.8, tag: "Murat", tagColor: "#b45309", tint: { Skin: "#b07a55" } });
    G.add(a.murat);
    addI(a, "murat", 4.3, 1.2, -3.0, 1.6);
    // meeting room "Spree" (back left), glass walls
    const glass = new THREE.MeshPhysicalMaterial({ color: "#dbeafe", transparent: true, opacity: 0.2, roughness: 0.05 }), frameM = mat("#4b5563", { metalness: 0.6, roughness: 0.4 });
    G.add(box(3.4, 2.6, 0.03, glass, -6.3, 1.3, -2.6), box(0.03, 2.6, 3.4, glass, -3.6, 1.3, -4.3));
    G.add(box(3.4, 0.06, 0.06, frameM, -6.3, 2.6, -2.6), box(0.06, 0.06, 3.4, frameM, -3.6, 2.6, -4.3), box(0.06, 2.6, 0.06, frameM, -4.6, 1.3, -2.6), box(0.06, 2.6, 0.06, frameM, -3.6, 1.3, -2.6));
    collider(a, -6.3, -2.6, 3.4, 0.12); collider(a, -3.6, -4.3, 0.12, 3.4);
    for (const s of [1, -1]) { const sp = textPlane([{ t: "Spree", size: 0.12, weight: 700 }, { t: "Besprechungsraum", size: 0.05 }], { w: 0.8, h: 0.3, bg: "#1d4ed8" }); sp.position.set(-6.3, 2.15, -2.6 + s * 0.03); if (s < 0) sp.rotation.y = Math.PI; G.add(sp); }
    G.add(box(2.2, 0.05, 1.0, mat("#e7e5e4", { roughness: 0.4 }), -6.0, 0.74, -4.4));
    for (const sx of [-0.95, 0.95]) G.add(box(0.06, 0.72, 0.8, mat("#6b7280", { metalness: 0.6 }), -6.0 + sx, 0.36, -4.4));
    collider(a, -6.0, -4.4, 2.2, 1.0);
    for (const x of [-6.6, -5.4]) { officeChair(G, x, -3.65, Math.PI); officeChair(G, x, -5.15, 0); }
    const scr = textPlane([{ t: "Daily Stand-up", size: 0.14, weight: 700 }, { t: "10:00 · Team Daten", size: 0.08, color: "#93c5fd" }], { w: 1.6, h: 0.9, bg: "#0b1220" }); scr.position.set(-6.0, 1.6, -5.96); G.add(scr);
    a.scr = scr; a.scrStand = scr.material;
    a.scrClient = textPlane([{ t: "Grünwerk × TechCycle", size: 0.12, weight: 700, color: "#86efac" }, { t: "Verkaufszahlen · 1. Halbjahr", size: 0.08 }, { t: "14:30 · Raum Spree", size: 0.07, color: "#93c5fd" }], { w: 1.6, h: 0.9, bg: "#0b1220" }).material;
    // chapter 5 visitors (hidden until the client meeting)
    a.albrecht = person({ char: "M_Suit", h: 1.8, tag: "Herr Albrecht", tagColor: "#15803d", tint: { Skin: "#f1c9a9" } }); a.albrecht.visible = false; G.add(a.albrecht);
    a.lindner = person({ char: "W_Formal", h: 1.68, tag: "Frau Lindner", tagColor: "#15803d", tint: { Skin: "#e0b89b" } }); a.lindner.visible = false; G.add(a.lindner);
    addI(a, "meeting", -4.6, 1.2, -3.3, 1.5);
    // chapter 6: the wrong laptop on Lena's desk, the door log on the right wall
    a.evidence = new THREE.Group(); a.evidence.visible = false; G.add(a.evidence);
    await put(a, "classic_laptop", { x: -2.25, y: 0.76, z: -0.28, ry: Math.PI - 0.3, parent: a.evidence });
    const stk = textPlane([{ t: "GW-204", size: 0.035, weight: 700 }], { w: 0.16, h: 0.06, bg: "#bbf7d0", fg: "#14532d", px: 1024 }); stk.position.set(-2.0, 0.8, 0.0); stk.rotation.x = -0.6; a.evidence.add(stk);
    addI(a, "evDesk", -2.55, 1.0, 0.4, 1.4);
    G.add(box(0.05, 0.62, 0.95, mat("#1f2937", { roughness: 0.4 }), 7.95, 1.45, 0.4));
    const dl = textPlane([{ t: "Türprotokoll", size: 0.09, weight: 700, color: "#7dd3fc" }, { t: "Eingang · Ausgang", size: 0.06 }, { t: "heute", size: 0.06, color: "#94a3b8" }], { w: 0.85, h: 0.5, bg: "#0b1220", px: 400 }); dl.position.set(7.915, 1.45, 0.4); dl.rotation.y = -Math.PI / 2; G.add(dl);
    addI(a, "evLog", 7.2, 1.2, 0.4, 1.6);
    // chapter 7: HR visitor for the annual review
    a.keller = person({ char: "W_Suit", h: 1.7, tag: "Frau Dr. Keller", tagColor: "#7c3aed", tint: { Skin: "#e0b89b", Hair_Blond: "#4a2c1d", Hair_Brown: "#33201a", Black: "#3b3462" } }); a.keller.visible = false; G.add(a.keller);
    a.scrReview = textPlane([{ t: "Jahresgespräch", size: 0.15, weight: 700, color: "#c4b5fd" }, { t: "15:00 · Raum Spree", size: 0.08 }], { w: 1.6, h: 0.9, bg: "#0b1220" }).material;
    a.lena = person({ char: "W_Casual", h: 1.72, tag: "Lena", tagColor: "#1d4ed8", tint: { Skin: "#f1c9a9" } });
    G.add(a.lena);
    for (const [x, z] of [[-7.4, 5.4], [7.4, 5.4], [-0.4, -5.4]]) { await put(a, "potted_plant_04", { x, z, s: 2.6 }); collider(a, x, z, 0.6, 0.6); }
    officeStage("start");
  },
});
// Where Lena and Murat stand: "start" (desk + kitchen), "meeting" (stand-up in room Spree) or "client" (chapter 5: visitors in Spree).
export function officeStage(stage) {
  const a = areas.office; if (!a?.lena) return;
  if (stage === "meeting") { a.lena.position.set(-6.9, 0, -4.4); a.lena.rotation.y = Math.PI / 2; a.murat.position.set(-5.2, 0, -5.0); }
  else if (stage === "client") { a.lena.position.set(-6.9, 0, -4.4); a.lena.rotation.y = Math.PI / 2; a.murat.position.set(4.3, 0, -3.4); a.albrecht.position.set(-6.4, 0, -5.35); a.lindner.position.set(-5.5, 0, -5.35); }
  else if (stage === "review") { a.lena.position.set(-6.4, 0, -5.35); a.lena.rotation.y = 0; a.keller.position.set(-5.5, 0, -5.35); a.keller.rotation.y = 0; a.murat.position.set(4.3, 0, -3.4); }
  else { a.lena.position.set(0.0, 0, 0.75); a.lena.rotation.y = 0; a.murat.position.set(4.3, 0, -3.4); }
  a.albrecht.visible = a.lindner.visible = stage === "client";
  a.keller.visible = stage === "review";
  a.scr.material = stage === "client" ? a.scrClient : stage === "review" ? a.scrReview : a.scrStand;
  a.lenaI ||= a.interact.find((i) => i.id === "lena");
  if (!a.lenaI) { addI(a, "lena", 0, 1.2, 0.75, 1.6); a.lenaI = a.interact.find((i) => i.id === "lena"); }
  a.lenaI.pos.set(a.lena.position.x, 1.2, a.lena.position.z);
  const mi = a.interact.find((i) => i.id === "murat"); if (mi) mi.pos.set(a.murat.position.x, 1.2, a.murat.position.z);
}

function setClock(clockObj, h, m) {
  const hr = clockObj.getObjectByName("wall_clock_hours_hand"), mn = clockObj.getObjectByName("wall_clock_minute_hand");
  if (hr) hr.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2;
  if (mn) mn.rotation.z = -(m / 60) * Math.PI * 2;
}

// Chapter 2+: morning in the flat. Day window, Frau Schulz gone.
export function flatMode(day) {
  const a = areas.flat; if (!a.built) return;
  a.dayWin.visible = day; a.nightWin.visible = !day;
  a.lamp.intensity = day ? 4 : 9; a.amb.intensity = day ? 0.9 : 0.35;
  a.schulz.visible = !day;
  const i = a.colliders.indexOf(a.schulzCol);
  if (day && i >= 0) a.colliders.splice(i, 1); else if (!day && i < 0) a.colliders.push(a.schulzCol);
}

// Evening light in the office (chapter 6) and night in the street (chapter 6).
export function officeEvening(on) {
  const a = areas.office; a.night = on; if (!a.built) return;
  a.skyDay.visible = !on; a.skyNight.visible = on; a.evidence.visible = on;
  a.panelM.emissiveIntensity = on ? 0.35 : 1.3; a.hemi.intensity = on ? 0.38 : 1.0; a.hemi.color.set(on ? 0xb9c7ee : 0xffffff);
  a.lights.forEach((l, i) => { l.intensity = on ? (i === 1 ? 2 : 6.5) : 6; l.color.set(on ? 0xffdcae : 0xfffbeb); });
  if (current === a) scene.environmentIntensity = on ? 0.14 : a.envIntensity;
}
function glowTex(inner = "rgba(255,196,110,1)", outer = "rgba(255,150,60,0)") {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, inner); r.addColorStop(0.22, inner.replace(",1)", ",.42)")); r.addColorStop(1, outer);
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glow(tex, size, x, y, z) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.set(size, size, 1); s.position.set(x, y, z); return s; }
export function streetNight(on) {
  const a = areas.street; a.night = on; if (!a.built) return;
  if (on && !a.nightG) {
    const N = a.nightG = new THREE.Group(); a.group.add(N);
    const tex = glowTex();
    for (let z = -28; z <= 30; z += 12) for (const side of [-1, 1]) {
      const lz = z + (side > 0 ? 6 : 0); if (lz > 31) continue;
      N.add(glow(tex, 1.7, 4.5 * side, 3.55, lz));
      if ((z + 28) % 24 === (side > 0 ? 12 : 0) || Math.abs(lz + 16) < 3 || Math.abs(lz - 20) < 1) { const l = new THREE.PointLight(0xffc27a, 26, 15, 1.7); l.position.set(4.3 * side, 3.5, lz); N.add(l); }
    }
    // lit windows on both rows
    const wm = [new THREE.MeshBasicMaterial({ color: "#ffcf87" }), new THREE.MeshBasicMaterial({ color: "#ffe2b0" }), new THREE.MeshBasicMaterial({ color: "#9fc3ff" })];
    let seed = 11; const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const geo = new THREE.PlaneGeometry(1.0, 1.7);
    for (const side of [-1, 1]) for (let z = -34.5; z < 36; z += 3) for (let f = 1; f < 4; f++) if (r() < 0.42) {
      const w = new THREE.Mesh(geo, wm[r() < 0.5 ? 0 : r() < 0.7 ? 1 : 2]); w.position.set(7.97 * side, 1.5 + f * 3.5, z); w.rotation.y = -Math.PI / 2 * side; N.add(w);
    }
    // the man we look for (chapter 6) and three people who look just like him
    const man = (id, x, z, ry) => { const p = person({ char: "M_Suit", h: 1.79, tint: { Skin: "#f1c9a9" } }); p.position.set(x, 0.12, z); p.rotation.y = ry; p.userData.face = false; N.add(p); a.men[id] = p; addI(a, id, x, 1.2, z, 2.1); };
    a.men = {};
    man("manA", -6.2, 18.0, Math.PI / 2); man("manB", -5.9, 8.0, 0.6); man("manC", 6.2, 18.6, -Math.PI / 2); man("manD", 5.9, -21.2, 2.6);
  }
  if (a.nightG) a.nightG.visible = on;
  a.sun.intensity = on ? 0.22 : 2.4; a.sun.color.set(on ? 0x8fb0ff : 0xfff1dc);
  a.hemi.intensity = on ? 0.5 : 0.25; a.hemi.color.set(on ? 0x6f8bd0 : 0xdbeafe);
  a.schulz.visible = !on; if (a.suitWalker) a.suitWalker.visible = !on; // chapter 6: only the four waiting men wear suits
  if (current === a) mood(a);
}
function mood(a) {
  const n = a.night;
  scene.environmentIntensity = n ? (a.name === "street" ? 0.05 : 0.14) : a.envIntensity ?? 1;
  if (a.name !== "street") return;
  scene.background = n ? new THREE.Color("#0b1330") : hdrCache.has(a.hdri) ? a.dayBg : null;
  scene.fog = n ? new THREE.Fog(0x0b1330, 14, 75) : new THREE.Fog(0xcfd8e3, 40, 110);
  renderer.toneMappingExposure = n ? 1.15 : a.exposure;
}

// ----- server room in the basement (chapter 7) -----
area("server", {
  hdri: "studio_small_03", exposure: 1.0, bgColor: "#0b1020", envIntensity: 0.16,
  spawn: { x: 0, z: 3.2, yaw: 0 }, bounds: { minX: -3.6, maxX: 3.6, minZ: -3.0, maxZ: 3.5 },
  async build(a) {
    const G = a.group, H = 2.8;
    const fl = plane(8, 8, mat("#475569", { roughness: 0.55, metalness: 0.2 })); fl.rotation.x = -Math.PI / 2; G.add(fl);
    for (let i = -3; i <= 3; i++) G.add(box(0.02, 0.004, 8, mat("#1f2937"), i, 0.002, 0), box(8, 0.004, 0.02, mat("#1f2937"), 0, 0.002, i));
    const wallM = mat("#94a3b8", { roughness: 0.9 });
    for (const [x, z, ry] of [[0, -4, 0], [0, 4, Math.PI], [-4, 0, Math.PI / 2], [4, 0, -Math.PI / 2]]) { const p = plane(8, H, wallM); p.position.set(x, H / 2, z); p.rotation.y = ry; G.add(p); }
    const ceil = plane(8, 8, mat("#334155")); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; G.add(ceil);
    for (const x of [-1.6, 1.6]) G.add(box(0.12, 0.05, 6, new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#dbeafe", emissiveIntensity: 1.6 }), x, H - 0.03, 0));
    G.add(new THREE.HemisphereLight(0xbfd4ff, 0x1e293b, 0.7));
    for (const z of [-1.8, 1.8]) { const l = new THREE.PointLight(0xcfe0ff, 9, 9); l.position.set(0, 2.4, z); l.castShadow = !lowGfx() && z > 0; G.add(l); }
    a.racks = {};
    const dark = mat("#111827", { roughness: 0.45, metalness: 0.4 }), unit = mat("#273449", { roughness: 0.4, metalness: 0.5 });
    [["A", -2.3], ["B", 0], ["C", 2.3]].forEach(([id, x]) => {
      const r = new THREE.Group(); r.position.set(x, 0, -3.3); G.add(r);
      r.add(box(1.1, 2.2, 0.9, dark, 0, 1.1, 0));
      const leds = [];
      for (let u = 0; u < 9; u++) {
        r.add(box(0.98, 0.15, 0.03, unit, 0, 0.35 + u * 0.2, 0.455));
        const m = new THREE.MeshBasicMaterial({ color: "#f59e0b" }); leds.push(m);
        for (let k = 0; k < 4; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.01), m); d.position.set(-0.4 + k * 0.06, 0.35 + u * 0.2, 0.475); r.add(d); }
      }
      const sg = textPlane([{ t: `Rack ${id}`, size: 0.13, weight: 800 }], { w: 0.8, h: 0.22, bg: "#1d4ed8" }); sg.position.set(0, 2.36, 0.3); r.add(sg);
      collider(a, x, -3.3, 1.1, 0.95); addI(a, "rack" + id, x, 1.2, -2.4, 1.5);
      a.racks[id] = { leds };
    });
    a.cables = [["#facc15", -0.3], ["#3b82f6", 0], ["#22c55e", 0.3]].map(([c, x]) => { const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 1.5, -2.82), new THREE.Vector3(x * 1.6, 0.9, -2.5), new THREE.Vector3(x * 1.2, 0.5, -2.82)), 16, 0.022, 8), mat(c, { roughness: 0.5 })); G.add(t); return t; });
    // ventilation on the left wall
    const f = new THREE.Group(); f.position.set(-3.94, 1.55, 0.4); f.rotation.y = Math.PI / 2; G.add(f);
    f.add(box(1.0, 1.0, 0.1, mat("#cbd5e1", { metalness: 0.5, roughness: 0.4 }), 0, 0, 0));
    a.fan = new THREE.Group(); a.fan.position.z = 0.08; f.add(a.fan);
    for (let i = 0; i < 5; i++) { const b = box(0.12, 0.38, 0.02, dark, 0, 0.2, 0); const h = new THREE.Group(); h.rotation.z = i / 5 * Math.PI * 2; h.add(b); a.fan.add(h); }
    const ls = textPlane([{ t: "Lüftung", size: 0.1, weight: 700 }], { w: 0.8, h: 0.2, bg: "#0f766e" }); ls.position.set(0, 0.68, 0.06); f.add(ls);
    addI(a, "fan", -3.2, 1.3, 0.4, 1.5);
    // terminal on the right
    officeDesk(G, 3.35, 0.4, Math.PI / 2, { monitor: false }); collider(a, 3.4, 0.4, 0.9, 1.5);
    a.termOff = textPlane([{ t: "41 °C", size: 0.17, weight: 800, color: "#fbbf24" }, { t: "Dashboard: offline", size: 0.07 }], { w: 0.72, h: 0.44, bg: "#1c1917", px: 500 });
    a.termOn = textPlane([{ t: "22 °C", size: 0.17, weight: 800, color: "#86efac" }, { t: "Dashboard: online", size: 0.07 }], { w: 0.72, h: 0.44, bg: "#052e16", px: 500 });
    for (const t of [a.termOff, a.termOn]) { t.position.set(3.5, 1.12, 0.4); t.rotation.y = -Math.PI / 2; G.add(t); } a.termOn.visible = false;
    G.add(box(0.03, 0.5, 0.8, dark, 3.53, 1.12, 0.4));
    addI(a, "terminal", 2.8, 1.2, 0.4, 1.5);
    const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.45, 18), mat("#b91c1c", { roughness: 0.35 })); ex.position.set(-3.75, 0.5, 2.4); G.add(ex); // Feuerlöscher
    G.add(box(0.9, 2.1, 0.05, mat("#334155"), 0, 1.05, 3.97));
    addI(a, "server_exit", 0, 1.2, 3.6, 1.0);
    a.update = (_a, dt) => { if (a.fanOn) a.fan.rotation.z -= dt * 9; const t = performance.now(); for (const id in a.racks) a.racks[id].leds.forEach((m, i) => { const st = a.racks[id].st || "warn"; m.color.set(st === "off" ? "#1f2937" : st === "ok" ? ((t / 180 + i * 2.3) % 7 < 1 ? "#bbf7d0" : "#22c55e") : (t / 420 + i * 0.2) % 2 < 1 ? "#f59e0b" : "#5b3a07"); }); };
  },
});
export function serverState({ fan = false, cable = false, racks = {}, online = false }) {
  const a = areas.server; if (!a.built) return;
  a.fanOn = fan; a.cables[0].visible = !cable;
  for (const id in a.racks) a.racks[id].st = racks[id] || "warn";
  a.termOff.visible = !online; a.termOn.visible = online;
}

// ----- roof terrace at sunset (chapter 7) -----
area("roof", {
  hdri: "potsdamer_platz", exposure: 1.0, bgColor: "#6d4a7f", envIntensity: 0.3,
  spawn: { x: 0, z: 5.2, yaw: 0 }, bounds: { minX: -6.4, maxX: 6.4, minZ: -5.4, maxZ: 5.6 },
  async build(a) {
    const G = a.group;
    const fl = plane(14, 12, surface("wood_floor", 5, 4, "#d8b48f")); fl.rotation.x = -Math.PI / 2; G.add(fl);
    // panorama all around
    const pano = skyline(90, 24, "sunset").material; pano.side = THREE.BackSide; pano.map.wrapS = THREE.RepeatWrapping; pano.map.repeat.set(-2, 1); pano.map.offset.x = 0.6; pano.fog = false;
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(42, 42, 30, 48, 1, true), pano); cyl.position.y = 9; G.add(cyl);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(42.2, 40), new THREE.MeshBasicMaterial({ color: "#3b3a7a", side: THREE.DoubleSide, toneMapped: false })); cap.rotation.x = Math.PI / 2; cap.position.y = 24; G.add(cap);
    const s = new THREE.DirectionalLight(0xffb070, 2.6); s.position.set(-16, 9, -14); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 50 }); s.shadow.bias = -0.0005; s.shadow.normalBias = 0.03; G.add(s, s.target);
    G.add(new THREE.HemisphereLight(0xc9a6d8, 0x7c4a2d, 1.1));
    // railing
    const rail = mat("#374151", { metalness: 0.6, roughness: 0.4 }), glassM = new THREE.MeshPhysicalMaterial({ color: "#ffe4d0", transparent: true, opacity: 0.16, roughness: 0.05, side: THREE.DoubleSide });
    for (const [w, x, z, ry] of [[14, 0, -5.9, 0], [12, -6.9, 0, Math.PI / 2], [12, 6.9, 0, Math.PI / 2]]) { const r = new THREE.Group(); r.position.set(x, 0, z); r.rotation.y = ry; r.add(box(w, 0.06, 0.08, rail, 0, 1.12, 0)); for (let i = -w / 2; i <= w / 2; i += 2) r.add(box(0.05, 1.1, 0.05, rail, i, 0.55, 0)); const gl = plane(w, 1.0, glassM); gl.position.y = 0.56; r.add(gl); G.add(r); }
    // stair house behind you
    G.add(box(14, 3, 0.2, mat("#d9cfc0", { roughness: 0.9 }), 0, 1.5, 6.1), box(1.2, 2.2, 0.06, mat("#475569"), 0, 1.1, 5.98));
    // string lights
    const tex = glowTex(), bulb = new THREE.MeshBasicMaterial({ color: "#fff1c9", toneMapped: false }), wire = new THREE.LineBasicMaterial({ color: "#2b2235" }), sg = new THREE.SphereGeometry(0.045, 10, 8);
    for (const x of [-6.6, 6.6]) for (const z of [-5.6, 5.6]) G.add(box(0.07, 3.2, 0.07, rail, x, 1.6, z));
    for (const [p, q] of [[[-6.6, -5.6], [6.6, 5.6]], [[6.6, -5.6], [-6.6, 5.6]], [[-6.6, -5.6], [6.6, -5.6]], [[-6.6, -5.6], [-6.6, 5.6]], [[6.6, -5.6], [6.6, 5.6]]]) {
      const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector3(p[0] + (q[0] - p[0]) * t, 3.2 - Math.sin(t * Math.PI) * 0.55, p[1] + (q[1] - p[1]) * t)); }
      G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wire));
      pts.forEach((v, i) => { if (i % 14 === 0) return; const b = new THREE.Mesh(sg, bulb); b.position.copy(v); b.position.y -= 0.06; G.add(b, glow(tex, 0.42, v.x, v.y - 0.06, v.z)); });
    }
    for (const [x, z] of [[-3, -1], [3, 0.5]]) { const l = new THREE.PointLight(0xffc98a, 7, 9); l.position.set(x, 2.5, z); G.add(l); }
    // tables, grill, buffet
    const top = mat("#f5efe6", { roughness: 0.5 }), leg = mat("#6b7280", { metalness: 0.6 });
    for (const [x, z] of [[-3.4, -2.2], [3.3, -2.6], [2.6, 2.2]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 28), top); t.position.set(x, 1.05, z); t.castShadow = true; G.add(t, box(0.06, 1.03, 0.06, leg, x, 0.52, z)); collider(a, x, z, 0.8, 0.8); for (let k = 0; k < 3; k++) { const gls = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.12, 12), new THREE.MeshPhysicalMaterial({ color: "#fcd34d", transparent: true, opacity: 0.75, roughness: 0.1 })); gls.position.set(x + Math.cos(k * 2.1) * 0.22, 1.13, z + Math.sin(k * 2.1) * 0.22); G.add(gls); } }
    const gr = new THREE.Group(); gr.position.set(-5.4, 0, 1.2); G.add(gr);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat("#1f2937", { roughness: 0.35, side: THREE.DoubleSide })); bowl.position.y = 0.95; gr.add(bowl);
    const coal = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), new THREE.MeshStandardMaterial({ color: "#3b1408", emissive: "#ff6a1f", emissiveIntensity: 0.9 })); coal.rotation.x = -Math.PI / 2; coal.position.y = 0.9; gr.add(coal);
    for (let k = 0; k < 3; k++) { const L = box(0.04, 0.75, 0.04, leg, Math.cos(k * 2.1) * 0.25, 0.37, Math.sin(k * 2.1) * 0.25); gr.add(L); } collider(a, -5.4, 1.2, 0.9, 0.9);
    for (let k = 0; k < 4; k++) { const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.14, 4, 10), mat("#a1552b", { roughness: 0.5 })); w.rotation.z = Math.PI / 2; w.rotation.y = 0.3; w.position.set(-5.5 + k * 0.08, 0.97, 1.05 + k * 0.09); G.add(w); }
    G.add(box(0.8, 0.85, 2.4, mat("#7c4a2d", { roughness: 0.7 }), 5.9, 0.42, 1.6), box(0.9, 0.04, 2.5, top, 5.9, 0.87, 1.6)); collider(a, 5.9, 1.6, 0.9, 2.5);
    for (let i = 0; i < 4; i++) await put(a, "croissant", { x: 5.8, y: 0.9, z: 0.9 + i * 0.2, ry: i });
    const cake = new THREE.Group(); cake.position.set(5.85, 0.89, 2.2); G.add(cake); // Kuchen from chapter 6
    const layer = (r, h, y, c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), mat(c, { roughness: 0.6 })); m.position.y = y; m.castShadow = true; cake.add(m); }; layer(0.2, 0.09, 0.045, "#7b3f1d"); layer(0.2, 0.025, 0.1, "#fff7ed"); layer(0.14, 0.08, 0.15, "#7b3f1d"); layer(0.14, 0.02, 0.2, "#fff7ed");
    for (const [x, z] of [[-6.2, -5.2], [6.2, -5.2], [-6.2, 5.2]]) { await put(a, "potted_plant_04", { x, z, s: 2.6 }); collider(a, x, z, 0.6, 0.6); }
    await put(a, "modular_street_seating", { x: -1.2, z: -4.9, ry: 0 }).catch(() => {}); collider(a, -0.6, -4.9, 3.6, 0.9);
    const P2 = (key, id, char, x, z, tag, col, h, tint) => { const p = person({ char, h, tag, tagColor: col, tint }); p.position.set(x, 0, z); G.add(p); a[key] = p; collider(a, x, z, 0.4, 0.4); addI(a, id, x, 1.2, z, 1.9); };
    P2("murat", "r_murat", "M_Casual_2", -4.5, 1.7, "Murat", "#b45309", 1.8, { Skin: "#b07a55" });
    P2("can", "r_can", "M_Casual_Hoodie", 4.6, 1.5, "Can", "#166534", 1.8, { Skin: "#b07a55", Purple: "#14532d" });
    P2("schulz", "r_schulz", "W_Formal", -3.0, -3.1, "Frau Schulz", "#4c3a6b", 1.64, SCHULZ);
    P2("lena", "r_lena", "W_Casual", 2.6, -3.3, "Lena", "#1d4ed8", 1.72, { Skin: "#f1c9a9" });
    const ex = (char, x, z, ry, tint) => { const p = person({ char, h: 1.72, tint }); p.position.set(x, 0, z); p.rotation.y = ry; p.userData.face = false; G.add(p); }; ex("W_Punk", 3.3, 2.7, -2.4, { Skin: "#8d5a3b", Pink: "#3b3f58" }); ex("M_Punk", 2.1, 2.9, 2.6, { Skin: "#e0b89b", Red: "#2b1d14" });
  },
});

// ---------- word hunt: things you can name (der / die / das) ----------
export const SPOTS = {
  station: [["bank", 2.0, 0.7, 2.2], ["muelleimer", -1.6, 1.1, 3.6], ["baeckerei", -5.7, 1.3, -3], ["treppe", -2.3, 0.6, -10.6]],
  street: [["laterne", -4.5, 1.5, -16], ["strasse", 2.6, 0.3, -9], ["haustuer", -7.6, 1.3, 3.2], ["pflanzkasten", -6.9, 0.9, -14]],
  spati: [["kuehlschrank", 1.45, 1.3, -1.8], ["kasse", 1.95, 1.3, -1.0], ["regal", -1.7, 1.5, -1.9]],
  flat: [["sofa", -2.6, 0.9, 1.1], ["teppich", -1.9, 0.15, 1.5], ["fenster", -3.35, 1.5, -0.8], ["bett", 2.0, 0.8, -1.7], ["stuhl", 1.7, 1.0, -0.7]],
  amt: [["schalter", -2.4, 1.0, -2.7], ["uhr", 5.7, 2.0, 1.2], ["stuhlreihe", 2.0, 0.9, 1.0]],
  bank: [["geldautomat", 5.3, 1.3, 1.0], ["prospekt", -1.8, 1.3, 3.4], ["ausgang", 0.4, 1.5, 4.7]],
  office: [["bildschirm", -5.55, 1.2, 0.6], ["kuehlschrank2", 7.2, 1.2, -5.0], ["fernsehturm", 1.8, 1.7, -5.7], ["schreibtisch", -4.05, 0.9, 2.1]],
  server: [["kabel", 0.4, 0.9, -2.5], ["feuerloescher", -3.6, 0.9, 2.4]],
  roof: [["grill", -5.2, 1.3, 0.8], ["kuchen", 5.6, 1.3, 2.4], ["himmel", 0.6, 1.9, -5.3], ["gelaender", 6.6, 1.2, -2.4]],
};
let spotTex = null;
function addSpots(a) {
  a.spots = {};
  for (const [id, x, y, z] of SPOTS[a.name] || []) {
    addI(a, "obj:" + id, x, y, z, 1.7);
    spotTex ||= glowTex("rgba(94,234,212,1)", "rgba(20,184,166,0)");
    const s = glow(spotTex, 0.3, x, y, z); s.userData.y = y; a.group.add(s); a.spots[id] = s;
  }
}

// Memory round: question marks at fixed places in the flat. A word stays visible once it has been recalled.
export function setLoci(list) {
  const a = areas.flat; if (!a.built) return;
  if (a.loci) a.loci.removeFromParent();
  a.loci = new THREE.Group(); a.group.add(a.loci);
  a.interact = a.interact.filter((i) => !i.id.startsWith("loc:"));
  for (const l of list) {
    addI(a, "loc:" + l.i, l.x, l.y, l.z, 2);
    if (!l.on) continue;
    const t = nameTag(l.text, l.done ? "#166534" : "#5b21b6"); t.position.set(l.x, l.y, l.z); a.loci.add(t);
    if (!l.done) { t.scale.set(1.5, 0.375, 1); spotTex ||= glowTex("rgba(94,234,212,1)", "rgba(20,184,166,0)"); const g = glow(spotTex, 0.9, l.x, l.y, l.z); a.loci.add(g); }
  }
}
// Chapter 8: Karim, your cousin, goes everywhere with you.
const GUEST = { station: [3.3, 0, -4.9, 0.6], spati: [-1.1, 0, 0.2, 0.5], amt: [1.0, 0, -1.3, 0.3], flat: [0.5, 0, -1.2, 0.1] };
export function guest(where) {
  for (const [name, [x, y, z, ry]] of Object.entries(GUEST)) {
    const a = areas[name]; if (!a.built) continue;
    const on = name === where;
    if (on && !a.karim) {
      a.karim = person({ char: "M_Casual_2", h: 1.77, tag: "Karim", tagColor: "#9a3412", tint: { Skin: "#b07a55" } });
      a.karim.position.set(x, y, z); a.karim.rotation.y = ry; a.group.add(a.karim); addI(a, "karim", x, 1.2, z, 2);
      a.karimCol = { minX: x - 0.25, maxX: x + 0.25, minZ: z - 0.25, maxZ: z + 0.25 };
    }
    if (!a.karim) continue;
    a.karim.visible = on;
    const i = a.colliders.indexOf(a.karimCol); if (on && i < 0) a.colliders.push(a.karimCol); else if (!on && i >= 0) a.colliders.splice(i, 1);
  }
}

// ---------- dialog camera: turn to the person, slide them beside the panel ----------
const view = { who: null, side: 0, up: 0, ox: 0, oy: 0, z: 1, zoom: 1 };
export function focusOn(npc) {
  const wide = innerWidth > 760;
  view.who = npc || null; view.side = npc && wide ? Math.min(innerWidth * 0.2, 250) : 0; view.up = npc && !wide ? innerHeight * 0.24 : 0; view.zoom = npc ? 0.74 : 1;
}
const wrap = (d) => Math.atan2(Math.sin(d), Math.cos(d));
const wp = new THREE.Vector3();
function updateView(dt) {
  const k = 1 - Math.exp(-dt * 7);
  if (view.who) {
    view.who.getWorldPosition(wp);
    const dx = wp.x - player.pos.x, dz = wp.z - player.pos.z, d = Math.hypot(dx, dz);
    if (d > 0.3) { player.yaw += wrap(Math.atan2(-dx, -dz) - player.yaw) * k; player.pitch += (Math.atan2(1.42 - player.eye + wp.y, d) - player.pitch) * k; }
  }
  view.ox += (view.side - view.ox) * k; view.oy += (view.up - view.oy) * k; view.z += (view.zoom - view.z) * k;
  const base = innerWidth < innerHeight ? 78 : 68;
  if (Math.abs(view.ox) > 0.5 || Math.abs(view.oy) > 0.5 || Math.abs(view.z - 1) > 0.003) { camera.fov = base * view.z; camera.setViewOffset(innerWidth, innerHeight, view.ox, view.oy, innerWidth, innerHeight); view.on = true; }
  else if (view.on) { camera.fov = base; camera.clearViewOffset(); camera.updateProjectionMatrix(); view.on = false; }
}
// Where the goal is on screen: { x, y, dist, behind } in pixels, or null.
const mp = new THREE.Vector3();
export function goalOnScreen() {
  if (!markerArea || markerArea !== current?.name || player.frozen) return null;
  const dist = Math.hypot(marker.position.x - player.pos.x, marker.position.z - player.pos.z);
  if (dist < 1.7) return null;
  mp.copy(marker.position); mp.y += 0.35; mp.applyMatrix4(camera.matrixWorldInverse);
  const behind = mp.z > -0.05, sx = mp.x; mp.applyMatrix4(camera.projectionMatrix);
  return { x: (mp.x * 0.5 + 0.5) * innerWidth, y: (-mp.y * 0.5 + 0.5) * innerHeight, dist, behind, right: sx > 0 };
}

// ---------- switching areas ----------
export async function goArea(name, { onProgress, spawn } = {}) {
  const a = areas[name];
  loadState.onProgress = onProgress;
  if (!a.built) { await a.build(a); addSpots(a); a.built = true; scene.add(a.group); }
  if (name === "street") streetNight(!!a.night);
  if (name === "office") officeEvening(!!a.night);
  const env = a.hdri ? await hdri(a.hdri) : null;
  for (const k in areas) areas[k].group.visible = k === name;
  scene.environment = env?.env || null;
  scene.environmentIntensity = a.envIntensity ?? 1;
  if (a.bgColor) scene.background = new THREE.Color(a.bgColor);
  else { scene.background = env?.bg || null; scene.backgroundIntensity = a.bgIntensity ?? 1; }
  scene.fog = name === "street" ? new THREE.Fog(0xcfd8e3, 40, 110) : null;
  renderer.toneMappingExposure = a.exposure ?? 1;
  if (name === "street") a.dayBg = env?.bg || null;
  current = a;
  if (name === "street" || a.night) mood(a);
  const sp = { ...a.spawn, ...(spawn || {}) };
  player.pos.set(sp.x, 0, sp.z);
  player.yaw = sp.yaw ?? 0; player.pitch = 0;
  player.eye = a.eye ?? 1.65;
  player.seated = !!a.seated;
  setFocus(null);
  loadState.onProgress = null;
  return a;
}
export const areaObj = (name) => areas[name];
export const currentArea = () => current?.name;
export function setTalking(npc, on) { if (npc) npc.userData.talk = on ? 1 : 0; }
export function setVisible(obj, on) { if (obj) obj.visible = on; }

// ---------- goal marker ----------
let marker = null, markerArea = null;
export function setMarker(areaName, pos) {
  if (!marker) {
    marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: "#f59e0b", emissive: "#f59e0b", emissiveIntensity: 1.2 }));
    marker.scale.y = 1.5;
    scene.add(marker);
  }
  markerArea = pos ? areaName : null;
  if (pos) marker.position.set(pos.x, (pos.y ?? 1.2) + 1.0, pos.z);
  marker.visible = !!pos;
}
export function markerAt(areaName, id) {
  const it = areas[areaName]?.interact.find((i) => i.id === id);
  setMarker(areaName, it ? it.pos : null);
}

// ---------- input ----------
export function setJoystick(x, y) { joy.x = x; joy.y = y; }
export const look = { locked: false, sens: +(localStorage.getItem("berlin:sens") || 1) };
let canvasEl = null;
export function lockMouse() {
  if (isTouch || !canvasEl || player.frozen || player.seated || document.pointerLockElement === canvasEl) return;
  const plain = () => { try { canvasEl.requestPointerLock()?.catch?.(() => {}); } catch {} };
  try { const p = canvasEl.requestPointerLock({ unadjustedMovement: true }); if (p?.catch) p.catch(plain); } catch { plain(); }
}
export function releaseMouse() { if (document.pointerLockElement) document.exitPointerLock(); }
function bindInput(canvas) {
  addEventListener("keydown", (e) => {
    if (e.target.closest?.("input, textarea, select")) return;
    keys.add(e.code);
    if ((e.code === "KeyE" || e.code === "Enter" || e.code === "Space") && focus && !player.frozen) { e.preventDefault(); hooks.onUse?.(focus.id); }
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => keys.clear());
  // PC: click into the world once, then the mouse steers the camera (pointer lock). Esc frees the mouse.
  canvasEl = canvas;
  document.addEventListener("pointerlockchange", () => { look.locked = document.pointerLockElement === canvas; if (!look.locked) keys.clear(); hooks.onLock?.(look.locked); });
  document.addEventListener("mousemove", (e) => {
    if (!look.locked || player.frozen) return;
    const k = 0.0022 * look.sens, mx = Math.max(-200, Math.min(200, e.movementX)), my = Math.max(-200, Math.min(200, e.movementY));
    player.yaw -= mx * k;
    player.pitch = Math.max(-1.1, Math.min(1.0, player.pitch - my * k));
  });
  let drag = null;
  canvas.addEventListener("pointerdown", (e) => {
    if (look.locked) { if (e.button === 0 && focus && !player.frozen) hooks.onUse?.(focus.id); return; }
    if (e.pointerType === "mouse") lockMouse();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch {}
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId || player.frozen) return;
    const k = e.pointerType === "touch" ? 0.006 : 0.004;
    player.yaw -= (e.clientX - drag.x) * k;
    player.pitch = Math.max(-1.1, Math.min(1.0, player.pitch - (e.clientY - drag.y) * k));
    drag.x = e.clientX; drag.y = e.clientY;
  });
  const end = (e) => { if (drag && drag.id === e.pointerId) drag = null; };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
}

// ---------- per-frame ----------
const tmp = new THREE.Vector3();
function moveAndCollide(dt) {
  if (player.frozen || player.seated || !current) return;
  let f = 0, s = 0;
  if (keys.has("KeyW") || keys.has("ArrowUp")) f += 1;
  if (keys.has("KeyS") || keys.has("ArrowDown")) f -= 1;
  if (keys.has("KeyA")) s -= 1;
  if (keys.has("KeyD")) s += 1;
  if (keys.has("ArrowLeft")) player.yaw += dt * 2.2;
  if (keys.has("ArrowRight")) player.yaw -= dt * 2.2;
  f += -joy.y; s += joy.x;
  const len = Math.hypot(f, s);
  if (len > 1) { f /= len; s /= len; }
  if (!len) return;
  const sp = player.speed * (keys.has("ShiftLeft") ? 1.6 : 1);
  const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
  player.pos.x += (-sy * f + cy * s) * sp * dt;
  player.pos.z += (-cy * f - sy * s) * sp * dt;
  const R = 0.28;
  for (const c of current.colliders) {
    const cx = Math.max(c.minX, Math.min(player.pos.x, c.maxX));
    const cz = Math.max(c.minZ, Math.min(player.pos.z, c.maxZ));
    const dx = player.pos.x - cx, dz = player.pos.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < R * R) {
      if (d2 > 1e-6) { const d = Math.sqrt(d2); player.pos.x = cx + (dx / d) * R; player.pos.z = cz + (dz / d) * R; }
      else { player.pos.x = c.maxX + R; }
    }
  }
  const b = current.bounds;
  player.pos.x = Math.max(b.minX, Math.min(b.maxX, player.pos.x));
  player.pos.z = Math.max(b.minZ, Math.min(b.maxZ, player.pos.z));
}
function setFocus(it) {
  if (focus?.id === it?.id) return;
  focus = it;
  hooks.onFocus?.(it ? it.id : null);
}
function findFocus() {
  if (!current || player.frozen) return setFocus(null);
  let best = null, bestD = 1e9;
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
  for (const it of current.interact) {
    if (!hooks.enabled(it.id)) continue;
    const dx = it.pos.x - player.pos.x, dz = it.pos.z - player.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > it.r) continue;
    const facing = (dx * fx + dz * fz) / (d || 1);
    if (d > 0.9 && facing < 0.35) continue;
    const rank = it.id.startsWith("obj:") ? d + 10 : d; // story things win over word-hunt things
    if (rank < bestD) { bestD = rank; best = it; }
  }
  setFocus(best);
}
export const useFocus = () => { if (focus && !player.frozen) hooks.onUse?.(focus.id); };
function tick() {
  const dt = Math.min(0.05, clock.getDelta());
  moveAndCollide(dt);
  updateView(dt);
  camera.position.set(player.pos.x, player.eye + (current?.name === "street" ? 0.12 : 0), player.pos.z);
  camera.rotation.set(player.pitch, player.yaw, 0);
  current?.update?.(current, dt);
  animatePeople(dt);
  if (marker && markerArea) {
    marker.rotation.y += dt * 2;
    marker.position.y += Math.sin(performance.now() / 300) * 0.002;
    const near = Math.hypot(marker.position.x - player.pos.x, marker.position.z - player.pos.z) < 1.7;
    marker.visible = markerArea === current?.name && !near;
    const mk = Math.min(1, Math.max(0.35, Math.hypot(marker.position.x - player.pos.x, marker.position.z - player.pos.z) / 7)); marker.scale.set(mk, mk * 1.5, mk);
  }
  if (current?.spots) for (const id in current.spots) {
    const s = current.spots[id], on = hooks.enabled("obj:" + id) && Math.hypot(s.position.x - player.pos.x, s.position.z - player.pos.z) < 6;
    s.visible = on; if (on) { const k = 0.26 + Math.sin(performance.now() / 380 + s.userData.y * 9) * 0.06; s.scale.set(k, k, 1); }
  }
  findFocus();
  renderer.render(scene, camera);
  hooks.onTick?.();
}
