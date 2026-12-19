import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface MorphVehicleState {
  /** World heading around Y in radians (0 faces +X, matching top-down screen right) */
  headingRad: number;
  /** Subtle banking tilt when carving S-curve bends */
  bankRad: number;
  /** 0 = assembled HPBV tadpole trike, 0.5 = mid-explosion burst, 1 = assembled Quadcopter Drone */
  morph: number;
  /** Scroll-driven wheel rotation angle in radians */
  wheelSpin: number;
  /** Continuous rotor spin angle in radians */
  rotorAngle: number;
  /** Subtle hover/bob time in seconds */
  timeSec: number;
}

export interface MorphVehicleController {
  readonly isSoftwareGl: boolean;
  setState: (state: MorphVehicleState) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

interface ExplodablePart {
  obj: THREE.Object3D;
  homePos: THREE.Vector3;
  homeRot: THREE.Euler;
  burstOffset: THREE.Vector3;
  burstSpin: THREE.Vector3;
}

const _tmpVec = new THREE.Vector3();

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

function makeTube(
  points: [number, number, number][],
  radius: number,
  material: THREE.Material,
  tubularSegments = 28
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, 10, false);
  return new THREE.Mesh(geo, material);
}

function buildSpokedWheel(
  radius: number,
  tireTube: number,
  tireMat: THREE.Material,
  rimMat: THREE.Material,
  spokeMat: THREE.Material,
  hubMat: THREE.Material,
  withDiscRotor = true
): THREE.Group {
  const wheel = new THREE.Group();

  const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, tireTube, 12, 32), tireMat);
  wheel.add(tire);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius - tireTube * 0.65, tireTube * 0.42, 8, 28),
    rimMat
  );
  wheel.add(rim);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.14, radius * 0.14, tireTube * 2.2, 14),
    hubMat
  );
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);

  const spokeCount = 12;
  const spokeGeo = new THREE.CylinderGeometry(0.008, 0.008, radius * 1.88, 6);
  for (let i = 0; i < spokeCount; i++) {
    const spoke = new THREE.Mesh(spokeGeo, spokeMat);
    spoke.rotation.z = (i * Math.PI) / spokeCount;
    wheel.add(spoke);
  }

  if (withDiscRotor) {
    const rotor = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.42, radius * 0.42, 0.015, 20),
      rimMat
    );
    rotor.rotation.x = Math.PI / 2;
    rotor.position.z = tireTube * 0.9;
    wheel.add(rotor);
  }

  return wheel;
}

/**
 * Builds the 3D ASME Blue tubular recumbent HPBV tadpole trike faithful to the user's photo:
 * tall rounded trapezoid blue roll hoop, rear braces, side rails, black reclined seat & straps,
 * black Giro helmet, spoked front wheels with disc brakes, single rear wheel, extended black front
 * boom with chainring crankset & pedals, dual steering handlebars, chrome mirrors, and LED lamp.
 * Local forward axis: +X, Up: +Y, Left/Right: +/-Z.
 */
function buildPhotoAccurateHpbv(): {
  root: THREE.Group;
  parts: ExplodablePart[];
  wheels: THREE.Object3D[];
} {
  const root = new THREE.Group();
  const parts: ExplodablePart[] = [];
  const wheels: THREE.Object3D[] = [];

  const register = (
    obj: THREE.Object3D,
    burstOffset: [number, number, number],
    burstSpin: [number, number, number]
  ) => {
    root.add(obj);
    parts.push({
      obj,
      homePos: obj.position.clone(),
      homeRot: obj.rotation.clone(),
      burstOffset: new THREE.Vector3(...burstOffset),
      burstSpin: new THREE.Vector3(...burstSpin),
    });
  };

  // PBR Materials matching the attached photo
  const blueFrameMat = new THREE.MeshPhysicalMaterial({
    color: 0x2084e3,
    metalness: 0.72,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x161920,
    metalness: 0.28,
    roughness: 0.56,
  });

  const seatFabricMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e24,
    metalness: 0.04,
    roughness: 0.92,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x13161b,
    metalness: 0.05,
    roughness: 0.86,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.88,
    roughness: 0.24,
  });

  const spokeMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.8,
    roughness: 0.35,
  });

  const helmetMat = new THREE.MeshPhysicalMaterial({
    color: 0x12151b,
    metalness: 0.15,
    roughness: 0.28,
    clearcoat: 0.65,
  });

  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xc8e4ff,
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });

  // 1. Tall rounded trapezoid metallic blue roll hoop (signature silhouette from photo)
  const rollHoop = new THREE.Group();
  rollHoop.add(
    makeTube(
      [
        [-0.55, 0.36, -0.44],
        [-0.64, 0.92, -0.35],
        [-0.69, 1.48, -0.22],
        [-0.69, 1.56, 0.0],
        [-0.69, 1.48, 0.22],
        [-0.64, 0.92, 0.35],
        [-0.55, 0.36, 0.44],
      ],
      0.046,
      blueFrameMat,
      36
    )
  );
  // Top clamp collar
  const topClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.07, 12), matteBlackMat);
  topClamp.position.set(-0.69, 1.56, 0);
  topClamp.rotation.x = Math.PI / 2;
  rollHoop.add(topClamp);
  register(rollHoop, [-1.9, 1.9, 0.35], [1.9, 0.9, 1.3]);

  // 2. Rear diagonal blue struts bracing the roll hoop to the rear dropout
  const rearBraces = new THREE.Group();
  rearBraces.add(
    makeTube(
      [
        [-0.66, 1.32, -0.26],
        [-0.95, 0.85, -0.2],
        [-1.16, 0.44, -0.09],
      ],
      0.036,
      blueFrameMat
    ),
    makeTube(
      [
        [-0.66, 1.32, 0.26],
        [-0.95, 0.85, 0.2],
        [-1.16, 0.44, 0.09],
      ],
      0.036,
      blueFrameMat
    ),
    // Main central spine tube under seat
    makeTube(
      [
        [-1.15, 0.43, 0],
        [-0.4, 0.34, 0],
        [0.42, 0.35, 0],
      ],
      0.056,
      blueFrameMat
    )
  );
  register(rearBraces, [-1.7, 0.9, -0.8], [-1.3, 1.6, 0.7]);

  // 3. Left & right curved blue arm-guard side rails + front cruciform axle
  const leftRail = makeTube(
    [
      [-0.55, 0.4, -0.44],
      [-0.25, 0.72, -0.48],
      [0.08, 0.7, -0.45],
      [0.34, 0.42, -0.48],
      [0.46, 0.38, -0.68],
    ],
    0.036,
    blueFrameMat
  );
  register(leftRail, [-0.3, 1.2, -2.0], [1.4, 0.5, -1.9]);

  const rightRail = makeTube(
    [
      [-0.55, 0.4, 0.44],
      [-0.25, 0.72, 0.48],
      [0.08, 0.7, 0.45],
      [0.34, 0.42, 0.48],
      [0.46, 0.38, 0.68],
    ],
    0.036,
    blueFrameMat
  );
  register(rightRail, [-0.3, 1.2, 2.0], [-1.4, -0.5, 1.9]);

  const frontAxle = makeTube(
    [
      [0.42, 0.38, -0.74],
      [0.46, 0.35, 0],
      [0.42, 0.38, 0.74],
    ],
    0.046,
    blueFrameMat
  );
  register(frontAxle, [1.4, 0.4, 0.2], [0.8, 2.1, 0.5]);

  // 4. Reclined padded black mesh seat + shoulder harness straps
  const seatGroup = new THREE.Group();
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.52), seatFabricMat);
  seatBase.position.set(-0.08, 0.45, 0);
  seatBase.rotation.z = 0.2;
  seatGroup.add(seatBase);

  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.11, 0.48), seatFabricMat);
  seatBack.position.set(-0.46, 0.72, 0);
  seatBack.rotation.z = 1.05;
  seatGroup.add(seatBack);

  const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.34), seatFabricMat);
  headrest.position.set(-0.62, 1.05, 0);
  headrest.rotation.z = 1.15;
  seatGroup.add(headrest);

  // Harness straps
  const strapGeo = new THREE.BoxGeometry(0.56, 0.025, 0.055);
  [-0.12, 0.12].forEach((zPos) => {
    const strap = new THREE.Mesh(strapGeo, matteBlackMat);
    strap.position.set(-0.4, 0.74, zPos);
    strap.rotation.z = 1.05;
    seatGroup.add(strap);
  });
  register(seatGroup, [-0.6, 1.6, 0.9], [1.2, 1.1, 1.5]);

  // 5. Black ventilated Giro bike helmet resting on the seat
  const helmetGroup = new THREE.Group();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    helmetMat
  );
  dome.scale.set(1.22, 0.95, 0.94);
  helmetGroup.add(dome);
  const rimBand = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.024, 8, 22), matteBlackMat);
  rimBand.rotation.x = Math.PI / 2;
  rimBand.scale.set(1.18, 0.92, 1);
  helmetGroup.add(rimBand);
  helmetGroup.position.set(-0.02, 0.56, 0.02);
  helmetGroup.rotation.z = -0.18;
  register(helmetGroup, [0.4, 2.3, 0.6], [2.4, 1.8, -1.2]);

  // 6. Extended black front boom + chainring crankset + pedals + LED headlamp
  const boomGroup = new THREE.Group();
  const boomTube = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.88, 14), matteBlackMat);
  boomTube.rotation.z = Math.PI / 2 - 0.1;
  boomTube.position.set(0.84, 0.42, 0);
  boomGroup.add(boomTube);

  const derailleurPost = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.36, 10), matteBlackMat);
  derailleurPost.position.set(1.12, 0.62, 0);
  derailleurPost.rotation.z = 0.25;
  boomGroup.add(derailleurPost);

  // Chainring + crank arms + pedals
  const chainring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 24), matteBlackMat);
  chainring.position.set(1.2, 0.46, 0.12);
  boomGroup.add(chainring);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 6, 20), rimMat);
  innerRing.position.set(1.2, 0.46, 0.12);
  boomGroup.add(innerRing);

  const crank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.02), matteBlackMat);
  crank.position.set(1.2, 0.46, 0.14);
  crank.rotation.z = 0.4;
  boomGroup.add(crank);

  const pedalGeo = new THREE.BoxGeometry(0.13, 0.032, 0.11);
  const pedalL = new THREE.Mesh(pedalGeo, matteBlackMat);
  pedalL.position.set(1.06, 0.39, -0.18);
  const pedalR = new THREE.Mesh(pedalGeo, matteBlackMat);
  pedalR.position.set(1.36, 0.53, 0.2);
  boomGroup.add(pedalL, pedalR);

  // Front LED headlamp mounted atop the boom
  const lampBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.12), matteBlackMat);
  lampBody.position.set(0.95, 0.72, 0.04);
  const lampLens = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.065, 0.095), lampGlowMat);
  lampLens.position.set(1.025, 0.72, 0.04);
  boomGroup.add(lampBody, lampLens);

  register(boomGroup, [2.2, 0.8, 0.4], [-0.9, 1.4, -2.2]);

  // 7. Dual upright handlebars & round chrome wing mirrors
  const controlsGroup = new THREE.Group();
  [-0.46, 0.46].forEach((zPos) => {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.46, 10), matteBlackMat);
    bar.position.set(0.36, 0.64, zPos);
    bar.rotation.z = -0.18;
    controlsGroup.add(bar);

    const mirrorStem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.16, 6), rimMat);
    mirrorStem.position.set(0.42, 0.7, zPos * 1.12);
    mirrorStem.rotation.x = zPos < 0 ? -0.6 : 0.6;
    controlsGroup.add(mirrorStem);

    const mirrorDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.016, 16), rimMat);
    mirrorDisc.position.set(0.46, 0.72, zPos * 1.24);
    mirrorDisc.rotation.z = Math.PI / 2;
    controlsGroup.add(mirrorDisc);
  });
  register(controlsGroup, [0.8, 1.7, -1.3], [1.7, -1.4, 0.8]);

  // 8. Two large spoked front wheels (with disc rotors) + single rear wheel
  const frontLeftWheel = buildSpokedWheel(0.44, 0.05, tireMat, rimMat, spokeMat, matteBlackMat, true);
  frontLeftWheel.position.set(0.42, 0.44, -0.78);
  wheels.push(frontLeftWheel);
  register(frontLeftWheel, [1.5, 0.5, -2.2], [2.2, 1.0, 2.8]);

  const frontRightWheel = buildSpokedWheel(0.44, 0.05, tireMat, rimMat, spokeMat, matteBlackMat, true);
  frontRightWheel.position.set(0.42, 0.44, 0.78);
  wheels.push(frontRightWheel);
  register(frontRightWheel, [1.5, 0.5, 2.2], [-2.2, -1.0, -2.8]);

  const rearWheel = buildSpokedWheel(0.44, 0.05, tireMat, rimMat, spokeMat, matteBlackMat, false);
  rearWheel.position.set(-1.18, 0.44, 0);
  wheels.push(rearWheel);
  register(rearWheel, [-2.3, 0.7, 0.1], [1.5, 0.8, -2.6]);

  return { root, parts, wheels };
}

/**
 * Builds the 3D 4-rotor ASME carbon/blue Quadcopter Drone that the HPBV bursts and morphs into
 * for stops 6 through 10 of the timeline.
 */
function buildQuadcopterDrone(): {
  root: THREE.Group;
  parts: ExplodablePart[];
  rotors: THREE.Object3D[];
} {
  const root = new THREE.Group();
  const parts: ExplodablePart[] = [];
  const rotors: THREE.Object3D[] = [];

  const register = (
    obj: THREE.Object3D,
    burstOffset: [number, number, number],
    burstSpin: [number, number, number]
  ) => {
    root.add(obj);
    parts.push({
      obj,
      homePos: obj.position.clone(),
      homeRot: obj.rotation.clone(),
      burstOffset: new THREE.Vector3(...burstOffset),
      burstSpin: new THREE.Vector3(...burstSpin),
    });
  };

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1b2029,
    metalness: 0.45,
    roughness: 0.36,
  });

  const blueAccentMat = new THREE.MeshPhysicalMaterial({
    color: 0x2084e3,
    metalness: 0.72,
    roughness: 0.22,
    clearcoat: 0.85,
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.9,
    roughness: 0.22,
  });

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x0f141c,
    metalness: 0.25,
    roughness: 0.45,
  });

  const ledBlueMat = new THREE.MeshStandardMaterial({
    color: 0x7cc0ff,
    emissive: 0x1d7be8,
    emissiveIntensity: 2.6,
    roughness: 0.15,
  });

  const ledGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xd99b26,
    emissiveIntensity: 2.4,
    roughness: 0.15,
  });

  // Central beveled carbon fuselage + blue top canopy shell
  const core = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.56), carbonMat);
  core.add(hull);
  const topCanopy = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.11, 0.44), blueAccentMat);
  topCanopy.position.set(0.02, 0.14, 0);
  core.add(topCanopy);
  // Flight controller / GPS puck mast
  const gpsMast = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.2, 8), metalMat);
  gpsMast.position.set(-0.2, 0.26, 0);
  const gpsPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 16), carbonMat);
  gpsPuck.position.set(-0.2, 0.36, 0);
  core.add(gpsMast, gpsPuck);
  // Front camera gimbal
  const gimbal = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), carbonMat);
  gimbal.position.set(0.42, -0.1, 0);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 16), metalMat);
  lens.rotation.z = Math.PI / 2;
  lens.position.set(0.54, -0.1, 0);
  core.add(gimbal, lens);
  core.position.y = 0.72;
  register(core, [0, 1.9, 0], [1.6, 2.2, 0.8]);

  // Landing skids
  const skids = new THREE.Group();
  [-0.36, 0.36].forEach((zSide) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.12, 8), carbonMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, 0.28, zSide);
    skids.add(rail);
    [-0.3, 0.3].forEach((xLeg) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 8), carbonMat);
      strut.position.set(xLeg, 0.49, zSide * 0.78);
      strut.rotation.x = zSide < 0 ? -0.34 : 0.34;
      skids.add(strut);
    });
  });
  register(skids, [0, -1.6, 0.6], [-1.3, 0.9, 1.4]);

  // 4 X-configuration arms + brushless motors + spinning twin-blade propellers + LEDs
  const armConfigs: { angle: number; x: number; z: number; isFront: boolean }[] = [
    { angle: Math.PI * 0.25, x: 0.92, z: 0.92, isFront: true },
    { angle: -Math.PI * 0.25, x: 0.92, z: -0.92, isFront: true },
    { angle: Math.PI * 0.75, x: -0.92, z: 0.92, isFront: false },
    { angle: -Math.PI * 0.75, x: -0.92, z: -0.92, isFront: false },
  ];

  armConfigs.forEach((cfg, idx) => {
    const armGroup = new THREE.Group();
    const len = 1.18;
    const armTube = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.056, len, 10), carbonMat);
    armTube.rotation.z = Math.PI / 2;
    armTube.position.set(cfg.x * 0.5, 0.72, cfg.z * 0.5);
    armTube.rotation.y = -Math.atan2(cfg.z, cfg.x);
    armGroup.add(armTube);

    // Blue motor pod collar
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.13, 0.12, 16), blueAccentMat);
    pod.position.set(cfg.x, 0.72, cfg.z);
    armGroup.add(pod);

    const motorBell = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.11, 16), metalMat);
    motorBell.position.set(cfg.x, 0.83, cfg.z);
    armGroup.add(motorBell);

    // Subtle navigation LED under each arm pod
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.046, 10, 8),
      cfg.isFront ? ledBlueMat : ledGoldMat
    );
    led.position.set(cfg.x, 0.63, cfg.z);
    armGroup.add(led);

    // Twin-blade propeller assembly
    const rotorHub = new THREE.Group();
    rotorHub.position.set(cfg.x, 0.92, cfg.z);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.02, 0.11), bladeMat);
    const tip1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.11), blueAccentMat);
    tip1.position.x = 0.5;
    const tip2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.11), blueAccentMat);
    tip2.position.x = -0.5;
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.08, 12), metalMat);
    spinner.position.y = 0.04;
    rotorHub.add(blade1, tip1, tip2, spinner);
    armGroup.add(rotorHub);
    rotors.push(rotorHub);

    register(
      armGroup,
      [cfg.x * 1.9, idx % 2 === 0 ? 1.5 : -0.5, cfg.z * 1.9],
      [idx % 2 === 0 ? 1.8 : -1.8, 2.2, idx % 2 === 0 ? -1.4 : 1.4]
    );
  });

  return { root, parts, rotors };
}

function buildBurstParticles(): {
  group: THREE.Group;
  shards: { mesh: THREE.Mesh; dir: THREE.Vector3; rot: THREE.Vector3 }[];
} {
  const group = new THREE.Group();
  const shards: { mesh: THREE.Mesh; dir: THREE.Vector3; rot: THREE.Vector3 }[] = [];
  const geo = new THREE.OctahedronGeometry(0.085, 0);
  const blueMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x1d7be8,
    emissiveIntensity: 1.8,
    metalness: 0.7,
    roughness: 0.25,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd99b26,
    emissiveIntensity: 1.5,
    metalness: 0.65,
    roughness: 0.3,
  });

  const count = 20;
  for (let i = 0; i < count; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const mesh = new THREE.Mesh(geo, i % 3 === 0 ? goldMat : blueMat);
    group.add(mesh);
    shards.push({
      mesh,
      dir: new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi) * 0.75 + 0.25,
        Math.sin(phi) * Math.sin(theta)
      ).multiplyScalar(1.8 + (i % 4) * 0.45),
      rot: new THREE.Vector3((i % 5) - 2, (i % 3) + 1, ((i + 2) % 4) - 2),
    });
  }
  return { group, shards };
}

export function createMorphingVehicleScene(container: HTMLElement): MorphVehicleController {
  const isSoftwareGl = detectSoftwareGl();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // Studio environment reflections so blue tubular frame & chrome mirrors pop vividly
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  // Elevated three-quarter angled camera so the photo's tall blue roll hoop, dual spoked front
  // wheels, seat, Giro helmet, and front crankset all read unmistakably from the timeline!
  const camera = new THREE.PerspectiveCamera(
    36,
    Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
    0.1,
    40
  );
  camera.position.set(0.0, 5.75, 5.65);
  camera.lookAt(0, 0.55, 0);

  // Warm key + cool hemisphere + crisp rim backlight
  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.35);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.4);
  keyLight.position.set(5, 9, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.55);
  rimLight.position.set(-5, 5, -5);
  scene.add(rimLight);

  const rig = new THREE.Group();
  scene.add(rig);

  const hpbv = buildPhotoAccurateHpbv();
  const drone = buildQuadcopterDrone();
  const burst = buildBurstParticles();
  rig.add(hpbv.root, drone.root, burst.group);

  let renderBusy = false;
  let renderDirty = false;
  let frameId = 0;
  let disposed = false;

  let currentState: MorphVehicleState = {
    headingRad: 0,
    bankRad: 0,
    morph: 0,
    wheelSpin: 0,
    rotorAngle: 0,
    timeSec: 0,
  };

  function applyState(s: MorphVehicleState) {
    const m = Math.max(0, Math.min(1, s.morph));

    rig.rotation.order = 'YXZ';
    rig.rotation.y = -s.headingRad;
    rig.rotation.x = s.bankRad * 0.4;
    rig.rotation.z = s.bankRad * 0.25;

    // HPBV visible & exploding outward for m in [0 .. 0.65]
    const hpbvExplode = THREE.MathUtils.clamp(m / 0.55, 0, 1);
    const hpbvEase = hpbvExplode * hpbvExplode;
    const hpbvScale = THREE.MathUtils.clamp(1 - THREE.MathUtils.smoothstep(m, 0.34, 0.64), 0, 1);
    hpbv.root.visible = hpbvScale > 0.01;
    hpbv.root.scale.setScalar(Math.max(0.001, hpbvScale));
    for (const p of hpbv.parts) {
      _tmpVec.copy(p.homePos).addScaledVector(p.burstOffset, hpbvEase);
      p.obj.position.copy(_tmpVec);
      p.obj.rotation.set(
        p.homeRot.x + p.burstSpin.x * hpbvEase,
        p.homeRot.y + p.burstSpin.y * hpbvEase,
        p.homeRot.z + p.burstSpin.z * hpbvEase
      );
    }
    for (const w of hpbv.wheels) {
      w.rotation.z = -s.wheelSpin;
    }

    // Quadcopter flying in from burst scatter & snapping into formation for m in [0.35 .. 1]
    const droneGather = 1 - THREE.MathUtils.clamp((m - 0.36) / 0.64, 0, 1);
    const droneEase = droneGather * droneGather;
    const droneScale = THREE.MathUtils.clamp(THREE.MathUtils.smoothstep(m, 0.35, 0.62), 0, 1);
    drone.root.visible = droneScale > 0.01;
    drone.root.scale.setScalar(Math.max(0.001, droneScale));
    drone.root.position.y = Math.sin(s.timeSec * 3.1) * 0.08 * (1 - droneEase);

    for (const p of drone.parts) {
      _tmpVec.copy(p.homePos).addScaledVector(p.burstOffset, droneEase);
      p.obj.position.copy(_tmpVec);
      p.obj.rotation.set(
        p.homeRot.x + p.burstSpin.x * droneEase,
        p.homeRot.y + p.burstSpin.y * droneEase,
        p.homeRot.z + p.burstSpin.z * droneEase
      );
    }
    drone.rotors.forEach((rotor, idx) => {
      rotor.rotation.y = s.rotorAngle * (idx % 2 === 0 ? 1 : -1);
    });

    // Burst metallic shards & energy flash peaking right at m = 0.5
    const burstBell = Math.sin(THREE.MathUtils.clamp((m - 0.1) / 0.8, 0, 1) * Math.PI);
    burst.group.visible = burstBell > 0.03;
    const shardScale = Math.max(0.001, burstBell * 1.15);
    const spread = THREE.MathUtils.clamp((m - 0.1) / 0.8, 0, 1);
    for (const sh of burst.shards) {
      sh.mesh.position.copy(sh.dir).multiplyScalar(Math.sin(spread * Math.PI * 0.85));
      sh.mesh.position.y += 0.55;
      sh.mesh.rotation.set(sh.rot.x * spread * 4, sh.rot.y * spread * 4, sh.rot.z * spread * 4);
      sh.mesh.scale.setScalar(shardScale);
    }
  }

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      frameId = window.setTimeout(cb, 120);
      return;
    }
    gl.flush();
    const poll = () => {
      if (disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 8);
      } else {
        gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 100);
      }
    };
    frameId = window.setTimeout(poll, 8);
  }

  function requestRender() {
    if (disposed) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = requestAnimationFrame(() => {
      if (disposed) return;
      renderDirty = false;
      applyState(currentState);
      renderer.render(scene, camera);
      const done = () => {
        renderBusy = false;
        if (renderDirty && !disposed) requestRender();
      };
      if (isSoftwareGl) afterDraw(done);
      else done();
    });
  }

  // Paint initial frame immediately via coalesced path
  applyState(currentState);
  requestRender();

  return {
    isSoftwareGl,
    setState(state: MorphVehicleState) {
      currentState = state;
      requestRender();
    },
    resize(width: number, height: number) {
      const w = Math.max(1, width);
      const h = Math.max(1, height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
