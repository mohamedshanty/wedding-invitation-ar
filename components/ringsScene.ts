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

export type RingsState = {
  /** تقدّم الصفحة كلها من 0 لـ1 */
  page: number;
  /** تقدّم قسم الوعد بآخر الصفحة من 0 لـ1 */
  finale: number;
  /** إخفاء الرحلة (مع تقليل الحركة): الخاتمين بيبينوا بس بالنهاية */
  journey: boolean;
};

export type RingsScene = {
  set: (s: RingsState) => void;
  tick: (timeMs: number) => void;
  resize: () => void;
  dispose: () => void;
};

/**
 * رحلة الخاتمين على طول الصفحة:
 * كل خاتم على طرف من الشاشة (نصه برّا)، بيطلع وبينزل وبيتقلّب مع السكرول بدون ما يغطي الكلام.
 * بقسم الوعد بآخر الصفحة بيقربوا من النص، بيكبروا وبيتشابكوا، والمشهد بيلف بهدوء.
 */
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

  const FOV = 32;
  const DIST = 10;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, DIST);
  camera.lookAt(0, 0, 0);
  const halfH = DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

  const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff5a6e, 1.4);
  rim.position.set(-4, -1, -3);
  scene.add(rim);

  const yellowGold = new THREE.MeshStandardMaterial({ color: 0xe6b866, metalness: 1, roughness: 0.18, envMapIntensity: 1.2, transparent: true });
  const roseGold = new THREE.MeshStandardMaterial({ color: 0xe8a98c, metalness: 1, roughness: 0.16, envMapIntensity: 1.25, transparent: true });
  const diamond = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0, roughness: 0, envMapIntensity: 3.2, flatShading: true, transparent: true });

  const R = 1;
  const groomGeo = bandGeometry(R, 0.42, 0.16);
  const groom = new THREE.Mesh(groomGeo, yellowGold);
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

  // كل خاتم بإطار خاص فيه (مكانه وحجمه على الشاشة)، وجوّا الإطار دورانه
  const gHolder = new THREE.Group();
  gHolder.add(groom);
  const bHolder = new THREE.Group();
  bHolder.add(bride);
  // بالنهاية الخاتمين بيتجمعوا بـ rig واحد بيلف
  const rig = new THREE.Group();
  rig.add(gHolder, bHolder);
  scene.add(rig);

  // وضع التشابك (نفس اللي اتفحص قبل: ما في تصادم بين الحلقتين)
  const qLinkA = new THREE.Quaternion();
  const qLinkB = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  const linkA = new THREE.Vector3(-R * 0.48, 0, 0);
  const linkB = new THREE.Vector3(R * 0.48, 0, 0);

  const qEdgeA = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.2, 0.4, 0.2));
  const qEdgeB = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.1, -0.4, -0.3));
  const qTmp = new THREE.Quaternion();
  const qSpin = new THREE.Quaternion();
  const axisX = new THREE.Vector3(1, 0, 0);
  const axisY = new THREE.Vector3(0, 1, 0);
  const edgeA = new THREE.Vector3();
  const edgeB = new THREE.Vector3();
  const tmpV = new THREE.Vector3();

  let state: RingsState = { page: 0, finale: 0, journey: true };
  let idleAngle = 0;
  let lastT = 0;

  const apply = () => {
    const { page, finale, journey } = state;
    const aspect = camera.aspect;
    const halfW = halfH * aspect;
    const minHalf = Math.min(halfW, halfH);
    const narrow = aspect < 0.8;

    // حجم الخاتم وهو ماشي: صغير على الطرف. وبالنهاية: أكبر بالنص
    const sEdge = minHalf * (narrow ? 0.26 : 0.2);
    const sEnd = minHalf * (narrow ? 0.42 : 0.5);
    const come = ease(range(finale, 0.05, 0.75));
    const turn = ease(range(finale, 0.5, 1));

    // مسار حر لكل خاتم على كل الشاشة (منحنى ليساجو بترددات مختلفة)، فبيتقاطعوا وبيمرّوا بالنص وعلى الأطراف
    const T = page * Math.PI * 2;
    const ax = halfW * (narrow ? 0.78 : 0.8);
    const ay = halfH * 0.72;
    edgeA.set(Math.sin(T * 1.3 - 1.1) * ax, Math.sin(T * 2.1 + 0.6) * ay, Math.sin(T * 1.7) * 1.4);
    edgeB.set(Math.sin(T * 1.7 + 1.9) * ax, Math.sin(T * 1.6 - 2.2) * ay, Math.sin(T * 1.2 + 2) * 1.4);

    // وين بيلتقوا بالنهاية: فوق نص الشاشة شوي، والكلام تحتهم
    const meetY = halfH * (narrow ? 0.28 : 0.26);
    const s = sEdge + (sEnd - sEdge) * come;

    // دوران كل خاتم: بيتقلّب مع السكرول، وبيهدى كل ما قربوا
    const tumble = page * Math.PI * 10;
    qSpin.setFromAxisAngle(axisX, tumble * (1 - come));
    qTmp.setFromAxisAngle(axisY, page * Math.PI * 3 * (1 - come));
    groom.quaternion.copy(qTmp).multiply(qSpin);
    qSpin.setFromAxisAngle(axisX, -tumble * 0.8 * (1 - come));
    qTmp.setFromAxisAngle(axisY, -page * Math.PI * 2.4 * (1 - come));
    bride.quaternion.copy(qTmp).multiply(qSpin);

    // الإطارات: من الطرف لمكان التشابك
    gHolder.quaternion.slerpQuaternions(qEdgeA, qLinkA, come);
    bHolder.quaternion.slerpQuaternions(qEdgeB, qLinkB, come);
    tmpV.copy(linkA).multiplyScalar(s);
    gHolder.position.lerpVectors(edgeA, tmpV.setY(tmpV.y + meetY), come);
    tmpV.copy(linkB).multiplyScalar(s);
    bHolder.position.lerpVectors(edgeB, tmpV.setY(tmpV.y + meetY), come);
    gHolder.scale.setScalar(s);
    bHolder.scale.setScalar(s);

    // بالنهاية المشهد كله بيلف حول نقطة الالتقاء
    rig.position.set(0, 0, 0);
    rig.rotation.set(0, 0, 0);
    if (turn > 0) {
      // نلف حول محور عمودي ماراً بنقطة الالتقاء
      const ang = turn * Math.PI * 1.15 + idleAngle;
      const tilt = 0.35 * turn;
      rig.position.set(0, meetY, 0);
      rig.rotation.set(tilt, ang, -0.12 * turn);
      gHolder.position.y -= meetY;
      bHolder.position.y -= meetY;
    }

    // بالنص (فوق الكلام) الخاتم بيخف، عشان الكلام يضل مقروء. بالنهاية بيرجع كامل
    const fade = (x: number) => {
      const c = 1 - Math.min(1, Math.abs(x) / (halfW * 0.75));
      return 1 - 0.6 * c * (1 - come);
    };
    yellowGold.opacity = fade(gHolder.position.x);
    roseGold.opacity = fade(bHolder.position.x);
    diamond.opacity = roseGold.opacity;
    const show = journey || come > 0;
    gHolder.visible = show;
    bHolder.visible = show;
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
    set(next) {
      state = next;
      apply();
    },
    tick(t) {
      if (!opts.idle) return;
      const dt = lastT ? Math.min(64, t - lastT) : 16;
      lastT = t;
      idleAngle += dt * 0.0003;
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
