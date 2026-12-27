/**
 * مشهد الخاتمين ثلاثي الأبعاد (three.js).
 * الخواتم معمولة بالكود (LatheGeometry) بدل ملف موديل، فما في شي ينزل غير المكتبة نفسها.
 * setProgress(p) من 0 لـ1 بتحرّك القصة: الخاتمين بعاد عن بعض ← بيقربوا ← بيتشابكوا ← المشهد بيلف وبيقرّب.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** مقطع الخاتم: مستطيل مدوّر (comfort fit)، بيلف حول محور Y */
function bandGeometry(radius: number, width: number, thickness: number, seg = 160) {
  const pts: THREE.Vector2[] = [];
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    // superellipse: أعرض من الدائرة، بحواف ناعمة
    const x = Math.sign(c) * Math.pow(Math.abs(c), 0.55) * (thickness / 2);
    const y = Math.sign(s) * Math.pow(Math.abs(s), 0.4) * (width / 2);
    pts.push(new THREE.Vector2(radius + x, y));
  }
  const g = new THREE.LatheGeometry(pts, seg);
  g.computeVertexNormals();
  return g;
}

export type RingsScene = {
  setProgress: (p: number) => void;
  tick: (timeMs: number) => void;
  resize: () => void;
  dispose: () => void;
};

export function createRingsScene(canvas: HTMLCanvasElement, opts: { idle: boolean }): RingsScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);

  // ضو دافي من فوق، وضو عنابي من ورا عشان الحواف
  const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff5a6e, 1.4);
  rim.position.set(-4, -1, -3);
  scene.add(rim);

  const yellowGold = new THREE.MeshStandardMaterial({ color: 0xe6b866, metalness: 1, roughness: 0.18, envMapIntensity: 1.2 });
  const roseGold = new THREE.MeshStandardMaterial({ color: 0xe8a98c, metalness: 1, roughness: 0.16, envMapIntensity: 1.25 });
  const diamond = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0, roughness: 0, envMapIntensity: 3.2, flatShading: true });

  const R = 1;
  // خاتم العريس: عريض
  const groomGeo = bandGeometry(R, 0.42, 0.16);
  const groom = new THREE.Mesh(groomGeo, yellowGold);
  // خاتم العروس: أرفع، مع فص
  const brideGeo = bandGeometry(R * 0.9, 0.26, 0.13);
  const bride = new THREE.Group();
  bride.add(new THREE.Mesh(brideGeo, roseGold));
  const stoneGeo = new THREE.OctahedronGeometry(0.2, 1);
  const stone = new THREE.Mesh(stoneGeo, diamond);
  stone.scale.set(1, 0.85, 1);
  stone.position.set(R * 0.9 + 0.26, 0, 0);
  stone.rotation.z = Math.PI / 2;
  const prongGeo = new THREE.CylinderGeometry(0.11, 0.07, 0.14, 24);
  const prong = new THREE.Mesh(prongGeo, roseGold);
  prong.position.set(R * 0.9 + 0.1, 0, 0);
  prong.rotation.z = Math.PI / 2;
  bride.add(stone, prong);

  const rig = new THREE.Group();
  rig.add(groom, bride);
  // على شاشة طولية (جوال) القصة كلها بتلف 90 درجة، فالخاتمين بيجوا من فوق ومن تحت بدل اليمين والشمال
  const frame = new THREE.Group();
  frame.add(rig);
  scene.add(frame);

  // أوضاع البداية والنهاية لكل خاتم
  const qa0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.25, 0.3, 0.2));
  const qa1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
  const qb0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.1, -0.4, -0.3));
  const qb1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  const pa0 = new THREE.Vector3(-1.9, 0.3, 0);
  const pa1 = new THREE.Vector3(-R * 0.48, 0, 0);
  const pb0 = new THREE.Vector3(1.9, -0.3, 0);
  const pb1 = new THREE.Vector3(R * 0.48, 0, 0);
  const tmpQ = new THREE.Quaternion();
  const tmpA = new THREE.Vector3();
  const spinQ = new THREE.Quaternion();
  const axisX = new THREE.Vector3(1, 0, 0);

  let progress = 0;
  let lastT = 0;
  let idleAngle = 0;

  const apply = () => {
    const p = progress;
    const narrow = camera.aspect < 0.8;
    const spread = narrow ? 1.35 / 1.9 : 1;
    const come = ease(range(p, 0.08, 0.55)); // بيقربوا وبيتشابكوا
    const turn = ease(range(p, 0.5, 0.95)); // المشهد بيلف وبيقرّب

    // كل خاتم بيلف حول نفسه قبل ما يتشابكوا، وبيهدى كل ما قربوا
    const selfSpin = (1 - come) * (p * 7 + idleAngle);

    tmpA.copy(pa0).multiplyScalar(spread);
    groom.position.lerpVectors(tmpA, pa1, come);
    tmpQ.slerpQuaternions(qa0, qa1, come);
    spinQ.setFromAxisAngle(axisX, selfSpin);
    groom.quaternion.copy(tmpQ).multiply(spinQ);

    tmpA.copy(pb0).multiplyScalar(spread);
    bride.position.lerpVectors(tmpA, pb1, come);
    tmpQ.slerpQuaternions(qb0, qb1, come);
    spinQ.setFromAxisAngle(axisX, -selfSpin * 0.8);
    bride.quaternion.copy(tmpQ).multiply(spinQ);

    rig.rotation.set(0.35 + turn * 0.25, turn * Math.PI * 1.15 + idleAngle * 0.15, -0.12 * turn);

    frame.rotation.z = narrow ? Math.PI / 2 : 0;
    const far = narrow ? 12 : 7.2;
    const near = narrow ? 10 : 5.6;
    camera.position.set(0, 0.25, far + (near - far) * turn);
    camera.lookAt(0, narrow ? -0.25 : 0, 0);
    renderer.render(scene, camera);
  };

  const resize = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    apply();
  };

  resize();

  return {
    setProgress(p) {
      progress = clamp01(p);
      apply();
    },
    tick(t) {
      if (!opts.idle) return;
      const dt = lastT ? Math.min(64, t - lastT) : 16;
      lastT = t;
      idleAngle += dt * 0.00025;
      apply();
    },
    resize,
    dispose() {
      [groomGeo, brideGeo, stoneGeo, prongGeo].forEach((g) => g.dispose());
      [yellowGold, roseGold, diamond].forEach((m) => m.dispose());
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
