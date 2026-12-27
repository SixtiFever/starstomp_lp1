import * as THREE from "three";

/** Radius of Zippy's planet in metres. Zippy is about 2 m tall with his antennae. */
export const RADIUS = 1.5;

/** Each crater: the direction it faces from the planet's centre, and its size. */
const CRATERS: { facing: [number, number, number]; size: number }[] = [
  { facing: [0.1, -0.15, 1], size: 0.36 },
  { facing: [-0.75, 0.25, 0.7], size: 0.24 },
  { facing: [0.75, 0.3, 0.6], size: 0.2 },
  { facing: [-0.5, -0.7, 0.6], size: 0.28 },
  { facing: [0.62, -0.6, 0.6], size: 0.2 },
  { facing: [-0.15, 0.62, 0.8], size: 0.1 },
  // These come into view as the planet turns.
  { facing: [1, 0.05, -0.2], size: 0.3 },
  { facing: [0.55, 0.35, -0.8], size: 0.22 },
  { facing: [0.3, -0.35, -1], size: 0.34 },
  { facing: [-0.45, 0.3, -0.85], size: 0.2 },
  { facing: [-1, -0.1, -0.25], size: 0.28 },
  { facing: [-0.6, -0.75, -0.5], size: 0.2 },
  { facing: [0.9, 0.55, -0.1], size: 0.1 },
];

const hash = (x: number, y: number, z: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

/** Smooth random hills and patches, between 0 and 1. */
function noise(x: number, y: number, z: number): number {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const ease = (t: number) => t * t * (3 - 2 * t);
  const mix = THREE.MathUtils.lerp;
  const [u, v, w] = [ease(x - i), ease(y - j), ease(z - k)];
  const layer = (l: number) =>
    mix(
      mix(hash(i, j, l), hash(i + 1, j, l), u),
      mix(hash(i, j + 1, l), hash(i + 1, j + 1, l), u),
      v,
    );
  return mix(layer(k), layer(k + 1), w);
}

/** Builds the planet: a ball pushed in and out by hills and craters, coloured per point. */
export function makePlanet(): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(1, 260, 160);
  const points = geometry.attributes.position;
  const colours = new Float32Array(points.count * 3);
  const craters = CRATERS.map((c) => ({ facing: new THREE.Vector3(...c.facing).normalize(), size: c.size }));
  const rose = new THREE.Color("#c97f9c");
  const mauve = new THREE.Color("#8f5290");
  const bowl = new THREE.Color("#3f2a72");
  const rim = new THREE.Color("#f2b3a6");
  const colour = new THREE.Color();
  const p = new THREE.Vector3();

  for (let i = 0; i < points.count; i++) {
    p.fromBufferAttribute(points, i).normalize();
    const hills = noise(p.x * 3 + 9, p.y * 3 + 9, p.z * 3 + 9);
    const bumps = noise(p.x * 9 + 30, p.y * 9 + 30, p.z * 9 + 30);
    let height = (hills - 0.5) * 0.055 + (bumps - 0.5) * 0.013;
    colour.copy(mauve).lerp(rose, THREE.MathUtils.smoothstep(hills + 0.25 * bumps, 0.3, 0.85));

    for (const crater of craters) {
      // 0 in the middle of the crater, 1 on its rim
      const d = Math.acos(Math.min(1, p.dot(crater.facing))) / crater.size;
      if (d > 1.7) continue;
      const edge = Math.exp(-((d - 1) ** 2) / 0.045);
      height += crater.size * (0.13 * edge - (d < 1 ? 0.26 * (1 - d * d) : 0));
      if (d < 1) colour.lerp(bowl, 0.75 * (1 - d ** 4));
      colour.lerp(rim, 0.55 * edge);
    }

    // The top stays smooth, so Zippy's boots stay on the ground while the planet turns.
    height *= 1 - THREE.MathUtils.smoothstep(p.y, Math.cos(0.62 / RADIUS), 1);
    p.multiplyScalar(RADIUS * (1 + height));
    points.setXYZ(i, p.x, p.y, p.z);
    colour.multiplyScalar(0.72).toArray(colours, i * 3);
  }

  geometry.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  geometry.computeVertexNormals();
  smoothSeam(geometry);
  const planet = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.25 }),
  );
  planet.position.y = -RADIUS;
  planet.castShadow = planet.receiveShadow = true;
  return planet;
}

/** The ball's surface is a sheet whose two edges meet; give both edges the same shading so no line shows. */
function smoothSeam(geometry: THREE.SphereGeometry): void {
  const { widthSegments, heightSegments } = geometry.parameters;
  const normals = geometry.attributes.normal;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  for (let row = 0; row <= heightSegments; row++) {
    const left = row * (widthSegments + 1);
    const right = left + widthSegments;
    a.fromBufferAttribute(normals, left).add(b.fromBufferAttribute(normals, right)).normalize();
    normals.setXYZ(left, a.x, a.y, a.z);
    normals.setXYZ(right, a.x, a.y, a.z);
  }
}
