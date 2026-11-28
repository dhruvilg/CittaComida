import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * A procedural Dark Forest cake: three sponge layers, sour-cherry compote and vanilla
 * chantilly between them, a glossy couverture ganache shell with drips, piped rosettes
 * and cherries on top. `update(p)` drives it from scroll progress 0..1:
 * turn, lift the shell, separate the layers, put it back together.
 */

export type LabelKey = "ganache" | "chantilly" | "compote" | "sponge";
export type CakeScene = {
  update: (p: number) => void;
  resize: () => void;
  render: () => void;
  labels: () => { key: LabelKey; x: number; y: number; opacity: number }[];
  dispose: () => void;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function crumbTexture(base: string, dots: string[], size = 512, count = 9000) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < count; i++) {
    g.fillStyle = dots[i % dots.length];
    const r = Math.random() * 2.2 + 0.4;
    g.beginPath();
    g.arc(Math.random() * size, Math.random() * size, r, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function rosetteGeometry() {
  // a piped "kiss": lathe profile, then twisted star ridges
  const pts: THREE.Vector2[] = [];
  const H = 0.21;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const r = 0.16 * Math.pow(1 - t, 0.7) * (1 + 0.12 * Math.sin(t * Math.PI));
    pts.push(new THREE.Vector2(Math.max(r, 0.002), t * H));
  }
  const geo = new THREE.LatheGeometry(pts, 96);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const a = Math.atan2(v.z, v.x);
    const k = 1 + 0.34 * Math.pow(Math.max(0, Math.sin(7 * a + v.y * 30)), 0.6);
    pos.setXYZ(i, v.x * k, v.y, v.z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createCakeScene(canvas: HTMLCanvasElement, opts: { mobile: boolean }): CakeScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

  // lights
  const key = new THREE.DirectionalLight(0xfff0dd, 2.4);
  key.position.set(-3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(opts.mobile ? 1024 : 2048, opts.mobile ? 1024 : 2048);
  key.shadow.camera.left = -3;
  key.shadow.camera.right = 3;
  key.shadow.camera.top = 3;
  key.shadow.camera.bottom = -3;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd7c2, 1.2);
  rim.position.set(4, 3, -4);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xfff6ee, 0x4a2a20, 0.55));

  // materials
  const spongeTex = crumbTexture("#3d2118", ["#2a140e", "#52301f", "#24110b", "#5d3a27"]);
  spongeTex.repeat.set(3, 1);
  const sponge = new THREE.MeshStandardMaterial({ map: spongeTex, bumpMap: spongeTex, bumpScale: 2.2, roughness: 0.92 });
  const compote = new THREE.MeshPhysicalMaterial({ color: 0x4e0610, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.6 });
  const cream = new THREE.MeshPhysicalMaterial({ color: 0xf1e6d2, roughness: 0.62, sheen: 0.3, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 0.7 });
  const ganache = new THREE.MeshPhysicalMaterial({
    color: 0x1b0b05,
    roughness: 0.3,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.55,
  });
  const shellMat = ganache.clone();
  shellMat.transparent = true;
  const cherryMat = new THREE.MeshPhysicalMaterial({ color: 0x4d0611, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x5b4a25, roughness: 0.7 });
  const plateMat = new THREE.MeshPhysicalMaterial({ color: 0xf6f1ea, roughness: 0.2, clearcoat: 0.8 });
  const shavingMat = new THREE.MeshStandardMaterial({ color: 0x3a1d12, roughness: 0.5 });

  const SEG = opts.mobile ? 72 : 112;
  const cake = new THREE.Group();
  scene.add(cake);

  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.42, 0.06, SEG), plateMat);
  plate.position.y = -0.03;
  plate.receiveShadow = true;
  cake.add(plate);

  // stack, bottom to top: [material, height, radius, label]
  const stack: [THREE.Material, number, number, LabelKey | null][] = [
    [sponge, 0.26, 1, "sponge"],
    [compote, 0.055, 0.975, null],
    [cream, 0.11, 0.985, null],
    [sponge, 0.26, 1, null],
    [compote, 0.055, 0.975, "compote"],
    [cream, 0.11, 0.985, "chantilly"],
    [sponge, 0.24, 1, null],
  ];
  type Piece = { obj: THREE.Object3D; baseY: number; index: number; label: LabelKey | null; height: number };
  const pieces: Piece[] = [];
  let y = 0;
  stack.forEach(([mat, h, r, label], i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, SEG), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    const g = new THREE.Group();
    g.add(m);
    g.position.y = y + h / 2;
    cake.add(g);
    pieces.push({ obj: g, baseY: y + h / 2, index: i, label, height: h });
    y += h;
  });

  // top: ganache cap with a rounded rim, rosettes, cherries, shavings
  const top = new THREE.Group();
  const capH = 0.05;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, capH, SEG), ganache);
  cap.castShadow = true;
  top.add(cap);
  const rimTorus = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.028, 16, SEG), ganache);
  rimTorus.rotation.x = Math.PI / 2;
  rimTorus.position.y = capH / 2 - 0.004;
  top.add(rimTorus);
  const rosette = rosetteGeometry();
  const nR = 11;
  for (let i = 0; i < nR; i++) {
    const a = (i / nR) * Math.PI * 2;
    const r = new THREE.Mesh(rosette, cream);
    r.position.set(Math.cos(a) * 0.8, capH / 2, Math.sin(a) * 0.8);
    r.rotation.y = Math.random() * Math.PI;
    r.castShadow = true;
    top.add(r);
  }
  const cherryGeo = new THREE.SphereGeometry(0.105, 32, 24);
  const cherrySpots = [
    [0, 0.14, 0],
    [0.2, 0.1, 0.1],
    [-0.18, 0.1, 0.14],
    [0.05, 0.1, -0.22],
    [-0.12, 0.1, -0.12],
    [0.26, 0.1, -0.14],
    [-0.28, 0.1, -0.05],
    [0.08, 0.27, 0.06],
  ];
  cherrySpots.forEach(([cx, cy, cz], i) => {
    const c = new THREE.Mesh(cherryGeo, cherryMat);
    c.position.set(cx, capH / 2 + cy, cz);
    c.scale.set(1, 0.92, 1);
    c.castShadow = true;
    top.add(c);
    if (i % 3 === 0) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.09, 0),
        new THREE.Vector3(0.03, 0.18, 0.01),
        new THREE.Vector3(0.09, 0.26, 0.02),
      ]);
      const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.008, 6), stemMat);
      stem.position.copy(c.position);
      stem.rotation.y = i;
      top.add(stem);
    }
  });
  const shavingGeo = new THREE.BoxGeometry(0.07, 0.008, 0.025);
  for (let i = 0; i < (opts.mobile ? 30 : 60); i++) {
    const s = new THREE.Mesh(shavingGeo, shavingMat);
    const a = Math.random() * Math.PI * 2;
    const r = 0.38 + Math.random() * 0.3;
    s.position.set(Math.cos(a) * r, capH / 2 + 0.01, Math.sin(a) * r);
    s.rotation.set(Math.random() * 0.6, Math.random() * Math.PI, Math.random() * 0.6);
    top.add(s);
  }
  top.position.y = y + capH / 2;
  cake.add(top);
  pieces.push({ obj: top, baseY: y + capH / 2, index: stack.length, label: "ganache", height: capH });
  const cakeH = y + capH;

  // the ganache shell around the sides, with drips; lifts away first
  const shell = new THREE.Group();
  const side = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, y, SEG, 1, true), shellMat);
  side.position.y = y / 2;
  side.castShadow = true;
  shell.add(side);
  const nD = opts.mobile ? 22 : 34;
  for (let i = 0; i < nD; i++) {
    const a = (i / nD) * Math.PI * 2 + Math.random() * 0.12;
    const len = 0.08 + Math.random() * 0.28;
    const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.035 + Math.random() * 0.02, len, 4, 10), shellMat);
    d.position.set(Math.cos(a) * 1.028, y - len / 2 - 0.02, Math.sin(a) * 1.028);
    d.scale.z = 0.6;
    d.lookAt(0, d.position.y, 0);
    shell.add(d);
  }
  cake.add(shell);

  // framing
  let aspect = 1;
  const look = new THREE.Vector3();
  let current = 0;

  const resize = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    aspect = w / h;
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    update(current);
  };

  const GAP = 0.32;
  let explode = 0;

  function update(p: number) {
    current = p;
    // turn the whole time, with a slight tilt
    cake.rotation.y = -0.6 + p * Math.PI * 1.6;
    // shell lifts and fades: out 0.08-0.26, back 0.86-0.98
    const shellOut = smooth(0.08, 0.26, p) * (1 - smooth(0.86, 0.98, p));
    shell.position.y = shellOut * 2.4;
    shellMat.opacity = 1 - smooth(0.4, 1, shellOut);
    shell.visible = shellOut < 0.98;
    shell.scale.setScalar(1 + shellOut * 0.12);
    // layers separate 0.22-0.48, hold, close 0.72-0.9
    explode = smooth(0.22, 0.48, p) * (1 - smooth(0.72, 0.9, p));
    pieces.forEach((pc) => {
      pc.obj.position.y = pc.baseY + explode * pc.index * GAP;
    });
    // camera follows the stack's height
    const stackH = cakeH + explode * GAP * stack.length;
    look.set(0, stackH * 0.48, 0);
    const narrow = aspect < 0.8;
    const fit = narrow ? 1.7 : aspect < 1.1 ? 1.2 : 1;
    const dist = (6.8 + explode * 4) * fit;
    const elev = 0.42 - explode * 0.16;
    // on narrow screens slide the cake left while it's apart, so the labels fit on the right
    const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist * aspect;
    const shift = explode * halfW * (narrow ? 0.4 : 0.12);
    look.x = shift;
    camera.position.set(shift, look.y + dist * Math.sin(elev), dist * Math.cos(elev));
    camera.lookAt(look);
  }

  const render = () => renderer.render(scene, camera);

  const proj = new THREE.Vector3();
  const labels = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const out: { key: LabelKey; x: number; y: number; opacity: number }[] = [];
    pieces.forEach((pc) => {
      if (!pc.label) return;
      proj.set(1.12, pc.obj.position.y, 0).project(camera);
      out.push({ key: pc.label, x: (proj.x * 0.5 + 0.5) * w, y: (-proj.y * 0.5 + 0.5) * h, opacity: smooth(0.55, 0.9, explode) });
    });
    return out;
  };

  resize();

  const dispose = () => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.geometry.dispose();
    });
    [sponge, compote, cream, ganache, shellMat, cherryMat, stemMat, plateMat, shavingMat].forEach((m) => m.dispose());
    spongeTex.dispose();
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
  };

  return { update, resize, render, labels, dispose };
}
