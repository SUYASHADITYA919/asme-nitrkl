import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface CopperWorldController {
  readonly isSoftwareGl: boolean;
  setPointer: (normX: number, normY: number) => void;
  setExitProgress: (t: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

interface FloatingArtifact {
  mesh: THREE.Object3D;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  spinAxis: THREE.Vector3;
  spinSpeed: number;
  bobAmp: number;
  bobFreq: number;
  bobPhase: number;
  parallax: number;
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Generates procedural rusted copper & oxidized bronze canvas textures
 * so every gear, bolt, ring, and spring shows warm metallic aging.
 */
function createRustedCopperTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Base aged brushed copper tone
  cCtx.fillStyle = '#8b4d2b';
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#6e6e6e';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random helper for repeatable rust mottling
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Brushed metallic streaks
  for (let i = 0; i < 180; i++) {
    const y = rand() * size;
    const h = 1 + rand() * 2.5;
    const bright = rand() > 0.5;
    cCtx.fillStyle = bright ? 'rgba(205, 132, 78, 0.14)' : 'rgba(62, 28, 16, 0.18)';
    cCtx.fillRect(0, y, size, h);
    bCtx.fillStyle = bright ? 'rgba(210,210,210,0.14)' : 'rgba(50,50,50,0.18)';
    bCtx.fillRect(0, y, size, h);
  }

  // Dark iron-oxide rust patches
  for (let i = 0; i < 90; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 6 + rand() * 26;
    const grad = cCtx.createRadialGradient(x, y, 0, x, y, r);
    if (rand() < 0.22) {
      // Subtle verdigris oxidized patina flecks
      grad.addColorStop(0, 'rgba(64, 118, 102, 0.42)');
      grad.addColorStop(1, 'rgba(64, 118, 102, 0)');
    } else if (rand() < 0.6) {
      // Deep burnt rust
      grad.addColorStop(0, 'rgba(84, 34, 16, 0.55)');
      grad.addColorStop(1, 'rgba(84, 34, 16, 0)');
    } else {
      // Burnished bright copper glint
      grad.addColorStop(0, 'rgba(218, 142, 82, 0.42)');
      grad.addColorStop(1, 'rgba(218, 142, 82, 0)');
    }
    cCtx.fillStyle = grad;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const rGrad = rCtx.createRadialGradient(x, y, 0, x, y, r);
    const roughVal = rand() < 0.65 ? 215 : 85;
    rGrad.addColorStop(0, `rgba(${roughVal},${roughVal},${roughVal},0.55)`);
    rGrad.addColorStop(1, `rgba(${roughVal},${roughVal},${roughVal},0)`);
    rCtx.fillStyle = rGrad;
    rCtx.beginPath();
    rCtx.arc(x, y, r, 0, Math.PI * 2);
    rCtx.fill();

    const bGrad = bCtx.createRadialGradient(x, y, 0, x, y, r);
    const bv = rand() < 0.5 ? 55 : 195;
    bGrad.addColorStop(0, `rgba(${bv},${bv},${bv},0.45)`);
    bGrad.addColorStop(1, `rgba(${bv},${bv},${bv},0)`);
    bCtx.fillStyle = bGrad;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, roughnessMap, bumpMap };
}

function buildGearGeometry(
  teeth: number,
  outerRadius: number,
  thickness: number,
  boreRadius: number,
  cutouts = 0
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const rootRadius = outerRadius * 0.84;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.16;
    const a2 = a0 + step * 0.3;
    const a3 = a0 + step * 0.56;
    const a4 = a0 + step * 0.7;

    const p0x = Math.cos(a0) * rootRadius;
    const p0y = Math.sin(a0) * rootRadius;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootRadius, Math.sin(a1) * rootRadius);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * rootRadius, Math.sin(a4) * rootRadius);
  }
  shape.closePath();

  // Center shaft bore
  const hole = new THREE.Path();
  hole.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  // Lightening spokes/cutouts for larger gears
  if (cutouts > 0 && rootRadius - boreRadius > 0.35) {
    const midR = (rootRadius * 0.82 + boreRadius * 1.15) * 0.5;
    const holeR = (rootRadius * 0.82 - boreRadius * 1.15) * 0.3;
    if (holeR > 0.08) {
      for (let i = 0; i < cutouts; i++) {
        const angle = (i * Math.PI * 2) / cutouts;
        const cPath = new THREE.Path();
        cPath.absarc(Math.cos(angle) * midR, Math.sin(angle) * midR, holeR, 0, Math.PI * 2, true);
        shape.holes.push(cPath);
      }
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: Math.min(0.05, thickness * 0.16),
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.center();
  return geo;
}

function buildCoilSpringGeometry(
  coilRadius: number,
  wireRadius: number,
  turns: number,
  height: number
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const samples = Math.max(48, Math.round(turns * 18));
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const angle = t * turns * Math.PI * 2;
    pts.push(
      new THREE.Vector3(Math.cos(angle) * coilRadius, (t - 0.5) * height, Math.sin(angle) * coilRadius)
    );
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, samples, wireRadius, 8, false);
}

function buildBearingAssembly(
  outerR: number,
  innerR: number,
  width: number,
  outerMat: THREE.Material,
  ballMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(outerR, (outerR - innerR) * 0.24, 10, 28),
    outerMat
  );
  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(innerR, (outerR - innerR) * 0.22, 10, 24),
    outerMat
  );
  outerRing.scale.z = width;
  innerRing.scale.z = width * 1.1;
  g.add(outerRing, innerRing);

  const midR = (outerR + innerR) * 0.5;
  const ballR = (outerR - innerR) * 0.2;
  const ballGeo = new THREE.SphereGeometry(ballR, 10, 10);
  const count = 8;
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI * 2) / count;
    const ball = new THREE.Mesh(ballGeo, ballMat);
    ball.position.set(Math.cos(a) * midR, Math.sin(a) * midR, 0);
    g.add(ball);
  }
  return g;
}

function buildHexBolt(
  scale: number,
  headMat: THREE.Material,
  shaftMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.32 * scale, 0.22 * scale, 6), headMat);
  head.position.y = 0.42 * scale;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * scale, 0.16 * scale, 0.72 * scale, 12),
    shaftMat
  );
  shaft.position.y = -0.02 * scale;
  const washer = new THREE.Mesh(
    new THREE.TorusGeometry(0.24 * scale, 0.045 * scale, 8, 16),
    shaftMat
  );
  washer.rotation.x = Math.PI / 2;
  washer.position.y = 0.28 * scale;
  g.add(head, washer, shaft);
  return g;
}

export function createCopperWorldScene(mountEl: HTMLElement): CopperWorldController | null {
  const isSoftwareGl = detectSoftwareGl();
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const width = Math.max(1, mountEl.clientWidth);
  const height = Math.max(1, mountEl.clientHeight);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.48;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor('#0a0807', 1);
  mountEl.innerHTML = '';
  mountEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0a0807');
  scene.fog = new THREE.FogExp2('#0d0907', 0.038);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
  camera.position.set(0, 0, 12.5);

  // Warm forge/copper key light + oxidized teal-slate ambient counter-light
  const hemi = new THREE.HemisphereLight('#ffd09e', '#263a42', 1.25);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight('#ffd09a', 3.9);
  keyLight.position.set(9, 10, 10);
  scene.add(keyLight);

  const copperRim = new THREE.DirectionalLight('#eb7a3a', 3.2);
  copperRim.position.set(-10, -4, 7);
  scene.add(copperRim);

  const patinaBack = new THREE.DirectionalLight('#62c4be', 1.45);
  patinaBack.position.set(2, 6, -8);
  scene.add(patinaBack);

  const textures = createRustedCopperTextures();

  const rustedCopperMat = new THREE.MeshStandardMaterial({
    color: '#c97848',
    map: textures.map,
    roughnessMap: textures.roughnessMap,
    bumpMap: textures.bumpMap,
    bumpScale: 0.08,
    metalness: 0.86,
    roughness: 0.44,
  });

  const deepRustBronzeMat = new THREE.MeshStandardMaterial({
    color: '#7f4224',
    map: textures.map,
    roughnessMap: textures.roughnessMap,
    bumpMap: textures.bumpMap,
    bumpScale: 0.1,
    metalness: 0.78,
    roughness: 0.58,
  });

  const oxidizedPatinaMat = new THREE.MeshStandardMaterial({
    color: '#5c7c72',
    map: textures.map,
    roughnessMap: textures.roughnessMap,
    bumpMap: textures.bumpMap,
    bumpScale: 0.09,
    metalness: 0.62,
    roughness: 0.62,
  });

  const burnishedBrassMat = new THREE.MeshStandardMaterial({
    color: '#dba062',
    map: textures.map,
    roughnessMap: textures.roughnessMap,
    bumpMap: textures.bumpMap,
    bumpScale: 0.05,
    metalness: 0.92,
    roughness: 0.34,
  });

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const artifacts: FloatingArtifact[] = [];
  const register = (
    mesh: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    spinAxis: [number, number, number],
    spinSpeed: number,
    bobAmp: number,
    bobFreq: number,
    bobPhase: number,
    parallax: number
  ) => {
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    worldGroup.add(mesh);
    artifacts.push({
      mesh,
      basePos: new THREE.Vector3(x, y, z),
      baseRot: new THREE.Euler(rx, ry, rz),
      spinAxis: new THREE.Vector3(...spinAxis).normalize(),
      spinSpeed,
      bobAmp,
      bobFreq,
      bobPhase,
      parallax,
    });
  };

  // Large hero-framing rusted copper spur gears floating behind the front ASME plane
  register(
    new THREE.Mesh(buildGearGeometry(18, 2.35, 0.42, 0.58, 6), rustedCopperMat),
    -6.4, 2.1, -1.2, 0.35, 0.62, 0.1,
    [0.08, 0.04, 1], 0.12, 0.28, 0.55, 0.2, 0.85
  );
  register(
    new THREE.Mesh(buildGearGeometry(14, 1.55, 0.34, 0.38, 5), deepRustBronzeMat),
    -3.7, -2.55, -2.8, -0.45, 0.38, 0.4,
    [0.12, 0.08, -1], -0.19, 0.32, 0.48, 1.4, 0.55
  );
  register(
    new THREE.Mesh(buildGearGeometry(20, 2.65, 0.46, 0.72, 6), deepRustBronzeMat),
    6.7, -1.8, -1.9, -0.25, -0.58, 0.2,
    [0.05, 0.05, -1], -0.11, 0.25, 0.45, 2.3, 0.75
  );
  register(
    new THREE.Mesh(buildGearGeometry(12, 1.28, 0.3, 0.3, 0), burnishedBrassMat),
    5.4, 3.1, -2.4, 0.55, -0.4, 0.1,
    [0.2, 0.1, 1], 0.24, 0.34, 0.62, 0.9, 0.6
  );

  // Subtle deep center-depth gears framing the typography without crowding it
  register(
    new THREE.Mesh(buildGearGeometry(22, 3.2, 0.36, 1.35, 8), deepRustBronzeMat),
    0.8, 0.4, -7.8, 0.22, -0.28, 0.0,
    [0.02, 0.02, 1], 0.05, 0.18, 0.3, 0.6, 0.25
  );
  register(
    new THREE.Mesh(buildGearGeometry(16, 1.7, 0.3, 0.5, 6), oxidizedPatinaMat),
    -2.9, 3.8, -5.2, 0.7, 0.3, 0.5,
    [0.1, 0.2, -1], -0.14, 0.22, 0.4, 3.1, 0.35
  );
  register(
    new THREE.Mesh(buildGearGeometry(10, 0.98, 0.24, 0.25, 0), oxidizedPatinaMat),
    2.6, -3.5, -4.4, -0.5, -0.45, 0.3,
    [0.15, -0.1, 1], 0.28, 0.26, 0.5, 4.2, 0.42
  );

  // Floating machined bearing races
  register(
    buildBearingAssembly(1.05, 0.62, 1.15, rustedCopperMat, burnishedBrassMat),
    -7.8, -2.9, -0.2, 0.6, 0.8, 0.2,
    [0.3, 0.5, 0.2], 0.22, 0.35, 0.58, 1.9, 1.05
  );
  register(
    buildBearingAssembly(0.82, 0.48, 1.0, oxidizedPatinaMat, rustedCopperMat),
    3.9, 1.45, -3.6, 0.4, -0.7, 0.1,
    [-0.25, 0.4, 0.35], -0.26, 0.24, 0.66, 3.7, 0.48
  );

  // Floating helical copper springs
  register(
    new THREE.Mesh(buildCoilSpringGeometry(0.46, 0.085, 5.5, 2.3), burnishedBrassMat),
    -4.6, 0.25, -4.1, 0.45, 0.2, 0.82,
    [0.1, 1, 0.18], 0.25, 0.32, 0.52, 2.8, 0.5
  );
  register(
    new THREE.Mesh(buildCoilSpringGeometry(0.38, 0.075, 4.5, 1.9), rustedCopperMat),
    7.8, 1.35, -0.9, -0.6, 0.15, -0.68,
    [0.2, 0.85, -0.25], -0.28, 0.28, 0.6, 0.4, 0.92
  );

  // Floating hex bolts & fasteners across near/far planes
  register(
    buildHexBolt(1.15, burnishedBrassMat, deepRustBronzeMat),
    -2.2, -3.7, -1.6, 0.8, 0.4, 1.2,
    [0.6, 0.5, 0.2], 0.34, 0.22, 0.72, 1.1, 0.8
  );
  register(
    buildHexBolt(0.95, rustedCopperMat, oxidizedPatinaMat),
    1.8, 3.55, -2.1, -0.5, 0.9, 0.4,
    [0.4, -0.6, 0.5], -0.32, 0.28, 0.68, 2.5, 0.68
  );
  register(
    buildHexBolt(1.3, oxidizedPatinaMat, rustedCopperMat),
    5.8, -3.9, -3.5, 0.3, -0.7, 1.1,
    [0.5, 0.2, -0.6], 0.2, 0.24, 0.5, 4.8, 0.5
  );

  // Fine copper dust/spark flecks in the vault depth
  const dustCount = 120;
  const dustPos = new Float32Array(dustCount * 3);
  let ds = 9001;
  const drand = () => {
    ds = (ds * 16807) % 2147483647;
    return (ds - 1) / 2147483646;
  };
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (drand() - 0.5) * 24;
    dustPos[i * 3 + 1] = (drand() - 0.5) * 14;
    dustPos[i * 3 + 2] = -10 + drand() * 14;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: '#d99357',
    size: 0.065,
    transparent: true,
    opacity: 0.5,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let exitProgress = 0;
  let rafId = 0;
  let disposed = false;
  let inView = true;
  const startMs = performance.now();

  const renderFrame = (elapsedSec: number) => {
    curX += (targetX - curX) * (isSoftwareGl ? 0.22 : 0.06);
    curY += (targetY - curY) * (isSoftwareGl ? 0.22 : 0.06);

    const e = exitProgress;
    // Cubic ease-in pushes the camera straight through the floating machinery out of screen
    const zoomEase = e * e * (1.2 + 0.8 * e);

    camera.position.x = curX * 1.15;
    camera.position.y = -curY * 0.72;
    camera.position.z = 12.5 - zoomEase * 4.2;
    camera.lookAt(0, 0, -2.5);

    for (const a of artifacts) {
      const radialLen = Math.hypot(a.basePos.x, a.basePos.y) || 1;
      const rxDir = a.basePos.x / radialLen;
      const ryDir = a.basePos.y / radialLen;
      const spread = zoomEase * (11.5 + a.parallax * 7.5);
      const rushZ = zoomEase * (9.5 + a.parallax * 8.5);

      a.mesh.position.x = a.basePos.x + curX * a.parallax * -0.55 + rxDir * spread;
      a.mesh.position.y =
        a.basePos.y +
        Math.sin(elapsedSec * a.bobFreq + a.bobPhase) * a.bobAmp +
        curY * a.parallax * 0.35 +
        ryDir * spread * 0.85;
      a.mesh.position.z = a.basePos.z + rushZ;
      a.mesh.rotation.set(a.baseRot.x, a.baseRot.y, a.baseRot.z);
      a.mesh.rotateOnAxis(a.spinAxis, elapsedSec * a.spinSpeed + zoomEase * 2.8);
    }

    dustPoints.rotation.y = elapsedSec * 0.015 + curX * 0.06;
    dustPoints.rotation.x = curY * 0.03;
    dustPoints.position.z = zoomEase * 10;

    renderer.render(scene, camera);
  };

  // Render crisp initial frame immediately so first paint is lush
  renderFrame(0.35);

  const loop = (now: number) => {
    if (disposed || !inView) return;
    renderFrame((now - startMs) * 0.001 + 0.35);
    rafId = requestAnimationFrame(loop);
  };

  if (!isSoftwareGl) {
    rafId = requestAnimationFrame(loop);
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !isSoftwareGl && !disposed) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(loop);
      } else if (!inView) {
        cancelAnimationFrame(rafId);
      }
    },
    { threshold: 0.02 }
  );
  observer.observe(mountEl);

  return {
    isSoftwareGl,
    setPointer(normX: number, normY: number) {
      targetX = Math.max(-1, Math.min(1, normX));
      targetY = Math.max(-1, Math.min(1, normY));
      if (isSoftwareGl && !disposed) {
        renderFrame((performance.now() - startMs) * 0.001 + 0.35);
      }
    },
    setExitProgress(t: number) {
      exitProgress = Math.max(0, Math.min(1, t));
      if (isSoftwareGl && !disposed) {
        renderFrame((performance.now() - startMs) * 0.001 + 0.35);
      }
    },
    resize(w: number, h: number) {
      if (disposed) return;
      const rw = Math.max(1, w);
      const rh = Math.max(1, h);
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
      renderFrame((performance.now() - startMs) * 0.001 + 0.35);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      textures.map.dispose();
      textures.roughnessMap.dispose();
      textures.bumpMap.dispose();
      envTex.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          const m = obj.material;
          if (Array.isArray(m)) m.forEach((mat) => mat.dispose());
          else m?.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
