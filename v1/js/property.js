export function buildProperty(T) {
  const scene = new T.Scene();
  scene.background = new T.Color(0xe9f1f5);
  scene.fog = new T.FogExp2(0xe9f1f5, 0.014);

  const mat = (color, roughness = 0.76, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const glow = (color) => new T.MeshBasicMaterial({ color });
  const concrete = mat(0xc9d3d9);
  const stucco = mat(0xf2efe8);
  const dark = mat(0x0e334f);
  const basalt = mat(0xa7b3bb);
  const steel = mat(0xb9c6ce, 0.29, 0.67);
  const wire = mat(0xd2dbe1, 0.27, 0.66);
  const glass = mat(0x9dc6dd, 0.14, 0.4);
  const copper = mat(0xc0855a);
  const grass = mat(0x8fb49a);
  const white = mat(0xffffff, 0.36, 0.16);
  const ink = mat(0x0e2233, 0.32, 0.3);
  const ground = mat(0xd4dde2);
  const pane = glow(0xcfe6f2);
  const amber = glow(0xe6a45c);
  const orange = glow(0xe35523);
  const cyan = glow(0x3f9ccf);

  function mesh(geometry, material, x, y, z, parent = scene) {
    const object = new T.Mesh(geometry, material);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }

  function box(x, y, z, w, h, d, material, parent) {
    return mesh(new T.BoxGeometry(w, h, d), material, x, y, z, parent);
  }

  function round(x, y, z, radius, depth, material, parent) {
    const cylinder = mesh(new T.CylinderGeometry(radius, radius, depth, 18), material, x, y, z, parent);
    cylinder.rotation.x = Math.PI / 2;
    return cylinder;
  }

  function point(x, y, z, color, power, distance) {
    const light = new T.PointLight(color, power, distance, 2);
    light.position.set(x, y, z);
    scene.add(light);
  }

  const sun = new T.DirectionalLight(0xfff3e2, 3.05);
  sun.position.set(-6, 10, 5);
  const bounce = new T.DirectionalLight(0xc3d9e8, 0.7);
  bounce.position.set(8, 5, -9);
  scene.add(sun, bounce, new T.HemisphereLight(0xe8f3fa, 0xb9c3c2, 1.45));

  box(0, -0.15, 0, 100, 0.28, 98, ground);
  box(0, 0.005, 0, 14, 0.05, 20, grass);
  box(-3.8, 0.04, 1.4, 3.1, 0.06, 14.6, basalt);
  box(0, 0.06, -2.5, 12.2, 0.08, 3.5, basalt);
  box(0, 0, 9.6, 44, 0.09, 3, concrete);
  box(0, 0.08, 8.14, 44, 0.1, 0.09, steel);
  for (let index = 0; index < 13; index += 1) {
    const x = -5.8 + index * 0.95;
    box(x, 0.104, -2.5, 0.022, 0.008, 3.5, steel);
  }
  for (let index = 0; index < 9; index += 1) {
    box(-3.8, 0.075, -4.7 + index * 1.55, 3.1, 0.012, 0.02, steel);
  }

  // Two offset volumes, exterior cladding and warm windows.
  box(-0.45, 1.61, -7.16, 10.5, 3.2, 4.76, stucco);
  box(-2.0, 3.92, -7.38, 6.9, 1.75, 4.02, concrete);
  box(-2.0, 4.91, -7.37, 7.12, 0.19, 4.34, dark);
  box(1.05, 3.21, -6.98, 8.0, 0.21, 5.5, dark);
  box(-3.36, 2.04, -4.67, 3.55, 0.13, 0.56, steel);
  box(2.9, 2.73, -4.72, 3.72, 0.23, 1.05, dark);
  box(4.76, 1.35, -4.28, 0.19, 2.7, 0.19, concrete);
  box(-0.1, 1.65, -4.72, 1.0, 3.3, 0.2, copper);
  for (let index = 0; index < 12; index += 1) {
    box(-0.55 + index * 0.082, 1.65, -4.6, 0.026, 3.3, 0.06, dark);
  }

  function windowUnit(x, y, w, h, faceZ) {
    box(x, y, faceZ, w + 0.14, h + 0.13, 0.18, dark);
    box(x, y, faceZ + 0.096, w, h, 0.025, glass);
    box(x - w * 0.04, y + h * 0.06, faceZ + 0.113, w * 0.92, h * 0.87, 0.012, pane);
    box(x, y, faceZ + 0.135, 0.045, h, 0.035, steel);
    box(x, y - h * 0.18, faceZ + 0.135, w, 0.043, 0.035, steel);
    box(x, y - h * 0.52, faceZ + 0.17, w + 0.22, 0.07, 0.2, basalt);
  }

  windowUnit(-3.45, 1.58, 3.18, 1.85, -4.71);
  windowUnit(-2.3, 3.91, 4.92, 0.94, -5.32);
  windowUnit(1.04, 1.45, 1.12, 1.5, -4.71);
  box(3.05, 1.18, -4.71, 1.63, 2.33, 0.16, dark);
  box(3.05, 1.18, -4.615, 1.38, 2.04, 0.06, copper);
  box(3.58, 1.15, -4.55, 0.04, 0.29, 0.09, steel);
  for (let index = 0; index < 3; index += 1) {
    box(3.03, 0.06 + index * 0.07, -3.91 - index * 0.17, 2.12, 0.12, 0.66, basalt);
  }
  point(-3.05, 1.8, -3.7, 0xffc98f, 1.2, 4.5);
  point(3.03, 2.56, -3.95, 0xffc98f, 1.6, 4.5);
  box(3.05, 2.59, -4.04, 0.34, 0.026, 0.12, amber);

  // Exterior wall, steel gate, and four wires. The camera crosses at y=2.59.
  const fenceZ = 5.45;
  box(1.89, 0.75, fenceZ, 7.7, 1.5, 0.36, concrete);
  box(1.89, 1.53, fenceZ, 7.74, 0.09, 0.47, steel);
  box(-5.66, 0.75, fenceZ, 0.6, 1.5, 0.4, concrete);
  for (const x of [-1.96, 0, 1.93, 3.85, 5.74]) {
    box(x, 2.27, fenceZ, 0.08, 1.5, 0.09, steel);
    for (const y of [2.08, 2.42, 2.76, 3.1]) round(x, y, fenceZ, 0.055, 0.14, white);
  }
  for (const y of [2.08, 2.42, 2.76, 3.1]) {
    const span = mesh(new T.CylinderGeometry(0.016, 0.016, 7.77, 8), wire, 1.89, y, fenceZ);
    span.rotation.z = Math.PI / 2;
  }
  for (const y of [0.22, 1.73]) box(-3.74, y, fenceZ, 3.26, 0.09, 0.11, steel);
  for (let index = 0; index < 13; index += 1) {
    box(-5.32 + index * 0.26, 0.97, fenceZ, 0.053, 1.48, 0.055, steel);
  }
  box(-2.0, 1.03, fenceZ, 0.46, 2.06, 0.48, basalt);
  box(-2.0, 2.075, fenceZ, 0.48, 0.07, 0.51, steel);
  const intercomZ = fenceZ + 0.28;
  box(-2.0, 1.48, intercomZ, 0.28, 0.63, 0.085, white);
  box(-2.0, 1.51, intercomZ + 0.05, 0.225, 0.53, 0.025, ink);
  round(-2.0, 1.665, intercomZ + 0.07, 0.037, 0.016, steel);
  round(-2.0, 1.665, intercomZ + 0.08, 0.018, 0.014, cyan);
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      box(-2.045 + column * 0.045, 1.475 - row * 0.047, intercomZ + 0.068, 0.023, 0.017, 0.009, amber);
    }
  }
  box(-2.0, 1.30, intercomZ + 0.066, 0.12, 0.031, 0.012, cyan);
  point(-2.0, 1.7, 6.25, 0x85caff, 0.9, 2.8);

  function cameraUnit(x, y, z, yaw) {
    const unit = new T.Group();
    unit.position.set(x, y, z);
    unit.rotation.set(0.27, yaw, 0);
    scene.add(unit);
    box(0, 0, -0.22, 0.24, 0.24, 0.06, steel, unit);
    box(0, -0.08, -0.08, 0.07, 0.12, 0.29, steel, unit);
    box(0, 0, 0.04, 0.32, 0.25, 0.45, white, unit);
    box(0, 0.139, 0.095, 0.36, 0.035, 0.49, white, unit);
    round(0, 0, 0.285, 0.112, 0.047, ink, unit);
    round(0, 0, 0.312, 0.064, 0.012, steel, unit);
    round(0, 0, 0.32, 0.039, 0.012, glass, unit);
    round(0.075, -0.046, 0.315, 0.011, 0.008, orange, unit);
  }
  cameraUnit(-4.98, 2.93, -4.54, -0.24);
  cameraUnit(-0.63, 3.01, -4.53, 0.18);
  cameraUnit(4.5, 2.56, -4.43, 0.55);

  // The alarm is presented beside the covered entry so it can be inspected from the exterior.
  box(4.12, 1.61, -4.66, 0.55, 0.65, 0.13, white);
  box(4.12, 1.64, -4.58, 0.43, 0.49, 0.039, ink);
  box(4.12, 1.758, -4.555, 0.30, 0.115, 0.014, cyan);
  box(4.12, 1.758, -4.545, 0.255, 0.078, 0.012, dark);
  box(4.075, 1.756, -4.537, 0.105, 0.012, 0.012, cyan);
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      box(3.995 + column * 0.082, 1.638 - row * 0.061, -4.55, 0.046, 0.026, 0.014, white);
    }
  }
  round(4.28, 1.82, -4.55, 0.021, 0.024, orange);
  box(4.16, 2.28, -4.62, 0.15, 0.20, 0.074, white);
  box(4.16, 2.282, -4.576, 0.107, 0.078, 0.014, cyan);
  point(4.05, 1.99, -4.18, 0xffaa73, 0.8, 2.4);

  const plant = new T.IcosahedronGeometry(1, 1);
  for (const [x, z, size] of [[-6.7, 4.3, 1.1], [6.65, 4.3, 1.2], [6.2, -2.3, 1.1], [-6.5, -3, 1.2], [7.4, -8.8, 2.2], [-8.5, -7.2, 2.5], [9.1, -15, 3.1]]) {
    box(x, size * 0.66, z, 0.145, size * 1.4, 0.145, copper);
    for (let index = 0; index < 3; index += 1) {
      const leaves = mesh(plant, grass, x + (index - 1) * size * 0.33, size * 1.38 + index * size * 0.25, z, scene);
      leaves.scale.set(size * 0.65, size * 0.74, size * 0.61);
    }
  }
  for (const [x, z] of [[-5.6, -0.3], [-1.65, 2.8], [1, -0.9], [5.55, -1.45]]) {
    box(x, 0.22, z, 0.12, 0.44, 0.12, steel);
    box(x, 0.39, z, 0.123, 0.065, 0.123, amber);
    point(x, 0.41, z, 0xffab57, 0.7, 2);
  }

  return scene;
}

export const propertyPath = [
  // Scroll fraction, camera position, and point of interest.
  [0.00, [7.6, 5.9, 17.4], [0, 1.9, -2.2]],
  [0.10, [3.8, 4.4, 14.2], [-0.8, 1.9, -1.4]],
  [0.25, [-2.75, 1.84, 7.72], [-2.03, 1.55, 5.72]],
  [0.31, [-2.47, 1.77, 7.31], [-2.02, 1.55, 5.72]],
  [0.43, [0.37, 2.79, 7.29], [0.63, 2.56, 5.45]],
  [0.48, [0.63, 2.59, 6.08], [0.63, 2.59, 4.14]],
  [0.53, [0.63, 2.59, 4.82], [0.63, 2.59, 2.5]],
  [0.60, [-2.65, 2.27, 0.66], [-3.74, 2.58, -4.54]],
  [0.67, [-3.45, 2.56, -1.49], [-4.91, 2.97, -4.48]],
  [0.74, [-0.54, 2.4, -1.85], [-0.60, 3.05, -4.49]],
  [0.81, [2.8, 2.20, -2.16], [4.43, 2.61, -4.38]],
  [0.93, [3.75, 1.76, -3.33], [4.13, 1.66, -4.53]],
  [1.00, [3.88, 1.71, -3.57], [4.12, 1.65, -4.53]]
];
