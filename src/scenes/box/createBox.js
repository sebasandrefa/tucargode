/**
 * La caja de Tucargo en 3D: cuerpo de cartón con textura fotográfica real
 * (ambientCG «Cardboard002», licencia CC0), dos solapas que se abren, cinta
 * adhesiva y etiqueta con el logo oficial.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const W = 1.25; // ancho (x)
const H = 0.95; // alto (y)
const D = 1.0; // fondo (z)
const T = 0.012; // grosor de las solapas
const TAPE = 0.15; // ancho de la cinta

const asset = (p) => `${import.meta.env.BASE_URL}${p}`;

function loadTex(loader, path, { srgb = false } = {}) {
  const t = loader.load(asset(path));
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Etiqueta de envío dibujada en un canvas con el logo oficial. */
function makeLabel(logoUrl) {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const draw = (logo) => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#f7f4ee';
    ctx.beginPath();
    ctx.roundRect(8, 8, c.width - 16, c.height - 16, 22);
    ctx.fill();
    ctx.strokeStyle = '#d9d2c4';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (logo) ctx.drawImage(logo, 36, 70, 260, 260);
    ctx.fillStyle = '#04213a';
    const x = 318;
    const maxW = c.width - x - 34;
    ctx.font = '800 54px "Bricolage Grotesque Variable", system-ui, sans-serif';
    ctx.fillText('TUCARGO', x, 150, maxW);
    ctx.font = '600 28px "Manrope Variable", system-ui, sans-serif';
    ctx.fillStyle = '#0f5384';
    ctx.fillText('Düsseldorf', x + 2, 192, maxW);
    ctx.fillStyle = '#04213a';
    ctx.font = '700 26px "Manrope Variable", system-ui, sans-serif';
    ctx.fillText('ALEMANIA →', x + 2, 262, maxW);
    ctx.fillText('VENEZUELA', x + 2, 296, maxW);
    ctx.fillStyle = '#cc4d47';
    ctx.fillRect(x + 2, 318, 180, 7);
    tex.needsUpdate = true;
  };
  draw(null);
  const img = new Image();
  img.onload = () => draw(img);
  img.src = logoUrl;
  return tex;
}

export function createBoxStage(canvas, { quality = 'high', state: shared } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.environmentIntensity = 0.45;

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const key = new THREE.DirectionalLight('#fff1df', 2.4);
  key.position.set(-3, 4, 5);
  const rim = new THREE.DirectionalLight('#01b9ff', 3.2);
  rim.position.set(4, 1.5, -3);
  const fill = new THREE.HemisphereLight('#bfe6ff', '#02121f', 0.5);
  scene.add(key, rim, fill);

  // ---- Materiales ----
  const manager = new THREE.LoadingManager();
  const texturesLoaded = new Promise((resolve) => {
    manager.onLoad = resolve;
    manager.onError = resolve;
  });
  const loader = new THREE.TextureLoader(manager);
  const res = quality === 'high' ? 1024 : 512;
  const map = loadTex(loader, `box/carton-color-${res}.webp`, { srgb: true });
  const normalMap = loadTex(loader, `box/carton-normal-${res}.webp`);
  const roughnessMap = loadTex(loader, `box/carton-rough-${res}.webp`);
  const carton = new THREE.MeshStandardMaterial({
    map,
    normalMap,
    roughnessMap,
    color: '#f0e2cf', // tono kraft de la referencia aprobada
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughness: 1,
  });
  const inside = new THREE.MeshStandardMaterial({ color: '#2a1d10', roughness: 1 });
  const tape = new THREE.MeshStandardMaterial({
    color: '#f4ead6',
    transparent: true,
    opacity: 0.42,
    roughness: 0.18,
    metalness: 0,
    depthWrite: false,
  });

  // ---- Geometría ----
  const box = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 3, 0.014), carton);
  box.add(body);

  // Interior oscuro: solo se ve cuando se abren las solapas
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.03, D - 0.03), inside);
  hole.rotation.x = -Math.PI / 2;
  hole.position.y = H / 2 + 0.001;
  box.add(hole);

  // Solapas con bisagra en el borde delantero y trasero
  const flapGeo = new THREE.BoxGeometry(W, T, D / 2);
  const tapeHalfGeo = new THREE.PlaneGeometry(W + 0.002, TAPE / 2);
  const makeFlap = (dir) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, H / 2 + T / 2, (dir * D) / 2);
    const flap = new THREE.Mesh(flapGeo, carton);
    flap.position.z = (-dir * D) / 4;
    pivot.add(flap);
    const t = new THREE.Mesh(tapeHalfGeo, tape);
    t.rotation.x = -Math.PI / 2;
    t.position.set(0, T / 2 + 0.0015, -dir * (D / 2 - TAPE / 4));
    pivot.add(t);
    box.add(pivot);
    return pivot;
  };
  const flapFront = makeFlap(1);
  const flapBack = makeFlap(-1);

  // Cinta que baja por los laterales
  const sideTapeGeo = new THREE.PlaneGeometry(TAPE, 0.2);
  [-1, 1].forEach((s) => {
    const st = new THREE.Mesh(sideTapeGeo, tape);
    st.rotation.y = (s * Math.PI) / 2;
    st.position.set(s * (W / 2 + 0.0015), H / 2 - 0.1, 0);
    box.add(st);
  });

  // Etiqueta con el logo en la cara frontal
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.3875),
    new THREE.MeshStandardMaterial({ map: makeLabel(asset('brand/tucargo-logo-256.webp')), transparent: true, roughness: 0.6 }),
  );
  label.position.set(0.18, -0.12, D / 2 + 0.002);
  box.add(label);

  scene.add(box);

  /** Estado que anima GSAP (rotación y apertura de las solapas, 0–1). */
  const state = shared ?? { rotX: 0.32, rotY: -0.62, rotZ: 0, spin: 0, turn: 0, open: 0, tiltX: 0, tiltY: 0 };

  function apply() {
    const yaw = state.rotY + (state.spin || 0) + (state.turn || 0) + (state.turn3 || 0) + (state.travel || 0) + state.tiltY;
    const open = Math.min(1, (state.open || 0) + (state.open3 || 0) + (state.open0 || 0));
    box.rotation.set(state.rotX + state.tiltX, yaw, state.rotZ);
    flapFront.rotation.x = open * 2.1;
    flapBack.rotation.x = -open * 2.1;
  }

  /** Unidades del mundo por píxel CSS en el plano z = 0. */
  let worldPerPx = 0.01;
  function setSize(w, h, dpr) {
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    worldPerPx = (2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / h;
  }

  /** Coloca la caja en un punto de la pantalla (px) con un tamaño (px). */
  function place(x, y, sizePx, vw, vh) {
    box.position.set((x - vw / 2) * worldPerPx, -(y - vh / 2) * worldPerPx, 0);
    box.scale.setScalar(Math.max(0.0001, (sizePx * worldPerPx) / 2.25));
  }

  /**
   * Prepara la GPU por partes, un trabajo por fotograma (entorno, shaders,
   * texturas), para que la caja aparezca sin congelar el scroll.
   */
  async function warm() {
    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    await texturesLoaded;
    await frame();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    await frame();
    if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
    else renderer.compile(scene, camera);
    for (const t of [map, normalMap, roughnessMap]) {
      await frame();
      renderer.initTexture(t);
    }
    await frame();
  }

  function render() {
    apply();
    renderer.render(scene, camera);
  }

  function dispose() {
    renderer.dispose();
    scene.traverse((o) => {
      o.geometry?.dispose();
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      mats.forEach((m) => {
        m.map?.dispose();
        m.normalMap?.dispose();
        m.roughnessMap?.dispose();
        m.dispose();
      });
    });
  }

  return { state, setSize, place, render, warm, dispose, box };
}
