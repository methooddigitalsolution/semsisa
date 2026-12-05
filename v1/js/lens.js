"use strict";

import { buildProperty, propertyPath } from "./property.js";

const journey = document.querySelector(".lens-journey");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

if (journey && !reducedMotion.matches && scrollY < 4 && !location.hash) {
  import("./vendor/three.module.js")
    .then((three) => {
      if (!reducedMotion.matches && scrollY < 4 && !location.hash) startJourney(three);
    })
    .catch(() => {
      journey.hidden = true;
    });
}

function startJourney(THREE) {
  const stage = journey.querySelector(".lens-stage");
  const copy = stage.querySelector(".lens-copy");
  const chapters = Array.from(stage.querySelectorAll(".tour-caption"));
  const opticalFrame = stage.querySelector(".lens-optical-frame");
  const opticalContext = opticalFrame.getContext("2d");
  const header = document.querySelector(".site-header");
  const scene = new THREE.Scene();
  const view = new THREE.PerspectiveCamera(38, 1, 0.018, 45);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  const studio = createStudioReflection(THREE, renderer);
  scene.environment = studio.texture;
  scene.environmentIntensity = 0.85;
  stage.querySelector(".lens-canvas").append(renderer.domElement);

  const key = new THREE.DirectionalLight(0xf3f6ff, 3.5);
  key.position.set(-4, 5, 6);
  const rim = new THREE.DirectionalLight(0xffa063, 2.75);
  rim.position.set(4, 2, -3);
  const fill = new THREE.DirectionalLight(0x9dbdff, 0.95);
  fill.position.set(3, -2, 3);
  scene.add(key, rim, fill, new THREE.HemisphereLight(0xb5d8ff, 0x593021, 1.55));

  const device = buildCamera(THREE);
  scene.add(device);
  const property = buildProperty(THREE);
  const lensFace = 1.36;
  const lensCut = 0.205;
  const irisEnd = 0.263;
  const target = new THREE.Vector3();
  let currentCaption = -1;
  let hasOpticalFrame = false;
  const smooth = THREE.MathUtils.smoothstep;
  const lerp = THREE.MathUtils.lerp;
  const mobile = matchMedia("(max-width: 760px)");
  const sizes = { width: 0, height: 0, distance: 0, start: 0 };
  let frame = 0;
  let available = true;

  function setFieldOfView(fov) {
    if (view.fov === fov) return;
    view.fov = fov;
    view.updateProjectionMatrix();
  }

  function frameDevice(progress, compact) {
    setFieldOfView(38);
    const local = THREE.MathUtils.clamp(progress / lensCut, 0, 1);
    const align = smooth(local, 0.04, 0.53);
    const push = smooth(local, 0.31, 1);
    const halfHeight = 8.15 * Math.tan(THREE.MathUtils.degToRad(view.fov / 2));
    const distance = compact ? 9.1 + Math.max(0, 0.96 - view.aspect) * 5.2 : 8.15;
    device.position.set(compact ? 0 : halfHeight * view.aspect * 0.43 * (1 - align), compact ? distance * 0.103 * (1 - align) : 0, 0);
    device.rotation.set(lerp(0.13, 0, align), lerp(-0.63, 0, align), lerp(-0.065, 0, align));
    view.position.set(0, 0, lensFace + (distance - lensFace) * Math.pow(1 - push, 2.35) + 0.072);
    view.rotation.set(0, 0, 0);
    renderer.render(scene, view);
  }

  function frameProperty(progress, compact) {
    setFieldOfView(compact ? 50 : 42);
    const next = propertyPath.findIndex(([at]) => at > progress);
    const last = propertyPath.length - 1;
    const index = next < 0 ? last - 1 : next - 1;
    const [from, position, focus] = propertyPath[index];
    const [to, nextPosition, nextFocus] = propertyPath[index + 1];
    const amount = smooth(progress, from, to);
    view.position.set(
      lerp(position[0], nextPosition[0], amount),
      lerp(position[1], nextPosition[1], amount),
      lerp(position[2], nextPosition[2], amount)
    );
    target.set(
      lerp(focus[0], nextFocus[0], amount),
      lerp(focus[1], nextFocus[1], amount) - (compact ? 0.24 : 0.09),
      lerp(focus[2], nextFocus[2], amount)
    );
    view.lookAt(target);
    renderer.render(property, view);
  }

  function showChapter(index) {
    if (index === currentCaption) return;
    chapters.forEach((chapter, position) => { chapter.hidden = position !== index; });
    if (index < 0) delete stage.dataset.chapter;
    else stage.dataset.chapter = String(index);
    currentCaption = index;
  }

  function paint() {
    frame = 0;
    if (journey.hidden || !available) return;
    const bounds = journey.getBoundingClientRect();
    if (bounds.bottom <= sizes.start || bounds.top >= innerHeight) return;
    const progress = THREE.MathUtils.clamp((sizes.start - bounds.top) / sizes.distance, 0, 1);
    const compact = mobile.matches || sizes.width / sizes.height < 1;
    const fade = 1 - smooth(progress, 0.03, 0.117);
    const footerOpacity = 1 - smooth(progress, 0.10, 0.19);

    stage.style.setProperty("--copy-opacity", fade);
    stage.style.setProperty("--copy-shift", `${-24 * (1 - fade)}px`);
    stage.style.setProperty("--lens-footer-opacity", footerOpacity);
    stage.style.setProperty("--lens-footer-visibility", footerOpacity > 0 ? "visible" : "hidden");
    stage.style.setProperty("--orbit-scale", 1 + smooth(progress, 0.03, lensCut) * 0.8);
    stage.style.setProperty("--orbit-opacity", 1 - smooth(progress, 0.05, lensCut));
    copy.inert = fade < 0.05 && !copy.contains(document.activeElement);

    if (progress < lensCut) {
      opticalFrame.hidden = true;
      showChapter(-1);
      frameDevice(progress, compact);
      return;
    }

    if (progress < irisEnd && opticalContext) {
      if (!hasOpticalFrame) {
        frameDevice(lensCut, compact);
        opticalFrame.width = renderer.domElement.width;
        opticalFrame.height = renderer.domElement.height;
        opticalContext.drawImage(renderer.domElement, 0, 0);
        hasOpticalFrame = true;
      }
      opticalFrame.hidden = false;
      const radius = Math.hypot(sizes.width, sizes.height) * 0.52 * smooth(progress, lensCut, irisEnd);
      opticalFrame.style.setProperty("--aperture", `${radius}px`);
    } else {
      opticalFrame.hidden = true;
    }

    const route = THREE.MathUtils.clamp((progress - irisEnd) / (1 - irisEnd), 0, 1);
    if (progress >= lensCut + 0.02) {
      showChapter(route < 0.15 ? 0 : route < 0.365 ? 1 : route < 0.57 ? 2 : route < 0.84 ? 3 : 4);
    } else {
      showChapter(-1);
    }
    frameProperty(route, compact);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function resize() {
    if (journey.hidden) return;
    hasOpticalFrame = false;
    sizes.start = header.offsetHeight;
    journey.style.setProperty("--header-height", `${sizes.start}px`);
    sizes.width = stage.clientWidth;
    sizes.height = stage.clientHeight;
    sizes.distance = Math.max(1, journey.clientHeight - sizes.height);
    view.aspect = sizes.width / sizes.height;
    view.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile.matches ? 1.35 : 1.65));
    renderer.setSize(sizes.width, sizes.height, false);
    schedule();
  }

  renderer.domElement.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    available = false;
    enableTour(false);
    studio.dispose();
    renderer.dispose();
    observer.disconnect();
    removeEventListener("scroll", schedule);
    removeEventListener("resize", resize);
    reducedMotion.removeEventListener("change", updateMotion);
  });

  function enableTour(enabled) {
    journey.hidden = !enabled;
    document.body.classList.toggle("has-property-tour", enabled);
  }

  function updateMotion() {
    enableTour(!reducedMotion.matches);
    if (!journey.hidden) resize();
  }

  const observer = new ResizeObserver(resize);
  enableTour(true);
  resize();
  paint();
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", resize, { passive: true });
  reducedMotion.addEventListener("change", updateMotion);
  observer.observe(header);
  document.querySelectorAll('a[href="#soluciones"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      if (journey.hidden) return;
      event.preventDefault();
      scrollTo({ top: journey.offsetTop - sizes.start + sizes.distance * 0.43, behavior: "smooth" });
    });
  });
}

function createStudioReflection(T, renderer) {
  const room = new T.Scene();
  room.background = new T.Color(0x242e3d);
  const cards = [
    { color: [5.2, 5.5, 5.9], x: -3, y: 4, z: 4, width: 4.0, height: 1.6 },
    { color: [3.8, 2.12, 1.15], x: 4, y: 1, z: -2, width: 0.9, height: 4.0 },
    { color: [0.7, 1.3, 2.5], x: 0, y: -2, z: 3, width: 3.5, height: 0.8 }
  ];
  for (const card of cards) {
    const surface = new T.Mesh(
      new T.PlaneGeometry(card.width, card.height),
      new T.MeshBasicMaterial({ color: new T.Color(...card.color) })
    );
    surface.position.set(card.x, card.y, card.z);
    surface.lookAt(0, 0, 0);
    room.add(surface);
  }
  const pmrem = new T.PMREMGenerator(renderer);
  const reflection = pmrem.fromScene(room, 0.05);
  room.children.forEach((card) => {
    card.geometry.dispose();
    card.material.dispose();
  });
  pmrem.dispose();
  return reflection;
}

function buildCamera(T) {
  const camera = new T.Group();
  const material = (color, metalness, roughness) => new T.MeshStandardMaterial({ color, metalness, roughness });
  const ivory = material(0xbebcb1, 0.29, 0.37);
  const hood = material(0xd2cfc4, 0.34, 0.33);
  const graphite = material(0x222932, 0.36, 0.31);
  const rubber = material(0x0b0e13, 0.03, 0.68);
  const metal = material(0x8c9ba9, 0.58, 0.28);
  const optic = new T.MeshPhysicalMaterial({
    color: 0x10283c, metalness: 0.22, roughness: 0.15,
    clearcoat: 1, clearcoatRoughness: 0.095, iridescence: 0.48, iridescenceIOR: 1.38
  });
  const innerOptic = material(0x071426, 0.18, 0.15);
  const infrared = material(0x522b17, 0.27, 0.3);
  const indicator = new T.MeshBasicMaterial({ color: 0xff803e });
  const antireflection = new T.MeshBasicMaterial({ color: 0x428ed4, transparent: true, opacity: 0.17 });

  function part(geometry, coat, x, y, z) {
    const mesh = new T.Mesh(geometry, coat);
    mesh.position.set(x, y, z);
    camera.add(mesh);
    return mesh;
  }

  function housing(width, height, length, bevel, coat, x, y, z) {
    const w = width / 2 - bevel;
    const h = height / 2 - bevel;
    const shape = new T.Shape();
    const corner = Math.min(bevel * 1.1, w * 0.55, h * 0.55);
    shape.moveTo(-w + corner, -h);
    shape.lineTo(w - corner, -h);
    shape.quadraticCurveTo(w, -h, w, -h + corner);
    shape.lineTo(w, h - corner);
    shape.quadraticCurveTo(w, h, w - corner, h);
    shape.lineTo(-w + corner, h);
    shape.quadraticCurveTo(-w, h, -w, h - corner);
    shape.lineTo(-w, -h + corner);
    shape.quadraticCurveTo(-w, -h, -w + corner, -h);
    shape.closePath();
    const geometry = new T.ExtrudeGeometry(shape, {
      depth: length - 2 * bevel,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 8,
      curveSegments: 8,
      steps: 1
    });
    geometry.translate(0, 0, bevel - length / 2);
    return part(geometry, coat, x, y, z);
  }

  function barrel(radius, depth, coat, z, x = 0, y = 0) {
    const mesh = part(new T.CylinderGeometry(radius, radius, depth, 64), coat, x, y, z);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  }

  function ring(radius, thickness, coat, z) {
    return part(new T.TorusGeometry(radius, thickness, 10, 72), coat, 0, 0, z);
  }

  housing(1.78, 1.52, 2.62, 0.16, ivory, 0, 0.015, -0.43);
  housing(1.92, 0.19, 2.94, 0.058, hood, 0, 0.785, -0.26);
  housing(1.79, 0.068, 2.73, 0.021, rubber, 0, 0.706, -0.3);
  housing(1.66, 1.42, 0.09, 0.035, rubber, 0, 0, 0.868);
  housing(1.61, 1.34, 0.28, 0.13, graphite, 0, 0, 0.9);
  housing(1.56, 1.29, 0.16, 0.1, graphite, 0, 0, -1.77);
  barrel(0.639, 0.14, rubber, 1.06);
  barrel(0.483, 0.24, graphite, 1.15);
  ring(0.478, 0.018, metal, 1.269);
  ring(0.446, 0.008, graphite, 1.275);
  ring(0.431, 0.006, metal, 1.282);
  ring(0.417, 0.018, rubber, 1.286);
  ring(0.361, 0.013, metal, 1.292);
  barrel(0.347, 0.054, innerOptic, 1.296);
  const glass = part(new T.SphereGeometry(0.331, 48, 32), optic, 0, 0, 1.307);
  glass.scale.z = 0.16;
  const glint = part(new T.SphereGeometry(0.079, 24, 16), antireflection, -0.105, 0.084, 1.348);
  glint.scale.set(1.5, 0.53, 0.06);
  glint.rotation.z = -0.45;

  const diode = new T.SphereGeometry(0.043, 14, 10);
  for (let index = 0; index < 8; index += 1) {
    const angle = index * Math.PI / 4 + Math.PI / 8;
    const led = part(diode, infrared, Math.cos(angle) * 0.552, Math.sin(angle) * 0.552, 1.132);
    led.scale.z = 0.35;
  }
  for (const x of [-0.68, 0.68]) {
    for (const y of [-0.51, 0.51]) {
      barrel(0.033, 0.019, metal, 1.055, x, y);
      const slot = part(new T.BoxGeometry(0.038, 0.006, 0.004), rubber, x, y, 1.066);
      slot.rotation.z = 0.68;
    }
  }
  part(new T.SphereGeometry(0.027, 16, 10), indicator, 0.689, -0.35, 1.065).scale.z = 0.5;

  const mount = part(new T.CylinderGeometry(0.233, 0.247, 0.57, 30), metal, 0, -0.91, -1.06);
  mount.rotation.x = 0.62;
  part(new T.SphereGeometry(0.221, 24, 16), graphite, 0, -1.116, -1.274);
  housing(0.79, 0.205, 0.78, 0.08, ivory, 0, -1.28, -1.31);
  // The vents and printed mark follow the shell's right face.
  for (let index = 0; index < 7; index += 1) {
    housing(0.012, 0.16, 0.028, 0.004, graphite, 0.899, -0.38, -1.29 + index * 0.068);
  }
  const label = document.createElement("canvas");
  label.width = 512;
  label.height = 128;
  const ink = label.getContext("2d");
  if (ink) {
    ink.fillStyle = "#f47e49";
    ink.fillRect(17, 39, 12, 47);
    ink.fillStyle = "#1e2c39";
    ink.font = "800 52px system-ui, sans-serif";
    ink.fillText("SEMSISA", 45, 77);
    ink.font = "600 20px system-ui, sans-serif";
    ink.fillText("SEGURIDAD ELECTRÓNICA", 48, 110);
    const texture = new T.CanvasTexture(label);
    texture.colorSpace = T.SRGBColorSpace;
    const decal = part(new T.PlaneGeometry(1.08, 0.27),
      new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0.86 }),
      0.891, 0.19, -0.27);
    decal.rotation.y = Math.PI / 2;
  }
  return camera;
}
