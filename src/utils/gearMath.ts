export interface GearSpec {
  id: string;
  teeth: number;
  cx: number;
  cy: number;
  moduleSize: number; // pitch diameter / teeth
  direction: 1 | -1;
  driverRatio: number; // angular speed relative to primary driver gear
  phaseDeg: number; // initial meshing phase offset
}

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Generates an accurate SVG path for a spur gear with trapezoidal involute-style teeth
 * and a centered bore hole so adjacent gears physically interlock cleanly.
 */
export function buildSpurGearPath(
  teeth: number,
  moduleSize: number,
  boreRadius: number,
  innerRimRatio = 0.68
): string {
  const safeTeeth = Math.max(8, Math.round(teeth));
  const pitchRadius = (safeTeeth * moduleSize) / 2;
  const addendum = moduleSize * 0.85;
  const dedendum = moduleSize * 1.05;
  const outerR = pitchRadius + addendum;
  const rootR = Math.max(boreRadius + 4, pitchRadius - dedendum);
  const step = (Math.PI * 2) / safeTeeth;

  const commands: string[] = [];

  for (let i = 0; i < safeTeeth; i += 1) {
    const baseAngle = i * step;
    const a0 = baseAngle;
    const a1 = baseAngle + step * 0.14;
    const a2 = baseAngle + step * 0.28;
    const a3 = baseAngle + step * 0.48;
    const a4 = baseAngle + step * 0.62;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    const p1x = Math.cos(a1) * rootR;
    const p1y = Math.sin(a1) * rootR;
    const p2x = Math.cos(a2) * outerR;
    const p2y = Math.sin(a2) * outerR;
    const p3x = Math.cos(a3) * outerR;
    const p3y = Math.sin(a3) * outerR;
    const p4x = Math.cos(a4) * rootR;
    const p4y = Math.sin(a4) * rootR;

    if (i === 0) {
      commands.push(`M ${p0x.toFixed(2)} ${p0y.toFixed(2)}`);
    } else {
      commands.push(`L ${p0x.toFixed(2)} ${p0y.toFixed(2)}`);
    }
    commands.push(`L ${p1x.toFixed(2)} ${p1y.toFixed(2)}`);
    commands.push(`L ${p2x.toFixed(2)} ${p2y.toFixed(2)}`);
    commands.push(`L ${p3x.toFixed(2)} ${p3y.toFixed(2)}`);
    commands.push(`L ${p4x.toFixed(2)} ${p4y.toFixed(2)}`);
  }
  commands.push('Z');

  // Center bore cutout (winding opposite for evenodd fill)
  const bore = Math.max(4, Math.min(boreRadius, rootR * innerRimRatio));
  commands.push(
    `M ${bore.toFixed(2)} 0 A ${bore.toFixed(2)} ${bore.toFixed(2)} 0 1 0 ${(-bore).toFixed(2)} 0 A ${bore.toFixed(2)} ${bore.toFixed(2)} 0 1 0 ${bore.toFixed(2)} 0 Z`
  );

  return commands.join(' ');
}

/**
 * Computes the pitch-circle center distance required for two spur gears to mate cleanly.
 */
export function computeMeshedDistance(teethA: number, teethB: number, moduleSize: number): number {
  return ((teethA + teethB) * moduleSize) / 2;
}

/**
 * Computes the rotation angle in degrees for a driven gear meshed directly or indirectly
 * with a primary input angle.
 */
export function computeGearAngle(spec: GearSpec, driverAngleDeg: number): number {
  return driverAngleDeg * spec.driverRatio * spec.direction + spec.phaseDeg;
}

/**
 * Builds a properly mated 3-gear cluster around an anchor coordinate so teeth
 * interlock seamlessly along exact pitch circles.
 */
export function buildMeshedCluster(
  anchorX: number,
  anchorY: number,
  moduleSize: number,
  t0: number,
  t1: number,
  t2: number,
  angle01Rad: number,
  angle12Rad: number,
  prefix: string
): GearSpec[] {
  const d01 = computeMeshedDistance(t0, t1, moduleSize);
  const g1x = anchorX + Math.cos(angle01Rad) * d01;
  const g1y = anchorY + Math.sin(angle01Rad) * d01;

  const d12 = computeMeshedDistance(t1, t2, moduleSize);
  const g2x = g1x + Math.cos(angle12Rad) * d12;
  const g2y = g1y + Math.sin(angle12Rad) * d12;

  const ratio1 = t0 / t1;
  const ratio2 = t0 / t2;

  // Phase offsets ensure tooth meets tooth valley at the contact angle
  const phase1 = ((180 / t1) + (angle01Rad * 180) / Math.PI * (1 + t0 / t1)) % 360;
  const phase2 = ((180 / t2) + (angle12Rad * 180) / Math.PI * (1 + t1 / t2) + phase1 * (t1 / t2)) % 360;

  return [
    {
      id: `${prefix}-0`,
      teeth: t0,
      cx: anchorX,
      cy: anchorY,
      moduleSize,
      direction: 1,
      driverRatio: 1,
      phaseDeg: 0,
    },
    {
      id: `${prefix}-1`,
      teeth: t1,
      cx: g1x,
      cy: g1y,
      moduleSize,
      direction: -1,
      driverRatio: ratio1,
      phaseDeg: phase1,
    },
    {
      id: `${prefix}-2`,
      teeth: t2,
      cx: g2x,
      cy: g2y,
      moduleSize,
      direction: 1,
      driverRatio: ratio2,
      phaseDeg: phase2,
    },
  ];
}

/**
 * Evaluates a point along the continuous oxbow / S-curve timeline path in 3D space.
 * Normalized parameter t in [0, 1].
 */
export function evaluateOxbowPoint(t: number): { x: number; y: number; z: number } {
  const clamped = Math.max(0, Math.min(1, t));
  const length = 54;
  const z = (clamped - 0.5) * -length;
  const x = Math.sin(clamped * Math.PI * 3) * 7.8 + Math.sin(clamped * Math.PI) * 1.4;
  const y = Math.sin(clamped * Math.PI * 2) * 0.65;
  return { x, y, z };
}

/**
 * Validates the Join Us application fields and returns human-readable errors.
 */
export function validateJoinForm(input: {
  fullName: string;
  rollNumber: string;
  email: string;
  branch: string;
  motivation: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!/^[A-Za-z0-9]{6,14}$/.test(input.rollNumber.trim())) {
    errors.rollNumber = 'Enter a valid NITR roll number (for example 123ME0451).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (input.branch.trim().length < 2) {
    errors.branch = 'Please specify your department or branch.';
  }
  if (input.motivation.trim().length < 12) {
    errors.motivation = 'Share at least a short sentence about what you want to build.';
  }
  return errors;
}

/**
 * Clamps loader progress cleanly between 0 and 100.
 */
export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}
