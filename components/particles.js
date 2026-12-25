import * as THREE from "three";
import { blockCount } from "./figures";

const VERTEX = /* glsl */ `
  uniform float uTime, uMix, uAspect, uSize, uBlock, uPitch, uOccluder;
  uniform vec4 uFrom, uTo, uSpacing;
  uniform vec2 uScatter, uLook, uPointer;
  uniform float uTilt;
  attribute vec3 p1, p2, p3, n0, n1, n2, n3;
  attribute vec4 aRand;
  attribute vec3 aColor;
  attribute float aRole;
  attribute vec3 aAccent; // purple parts of the three icons
  varying vec3 vColor;
  varying float vAlpha;

  float hash(float k) { return fract(sin(dot(aRand, vec4(12.99, 78.23, 37.72, 9.15)) + k * 4.37) * 43758.55); }

  mat3 turn(vec2 a) {
    float c = cos(a.x), s = sin(a.x), d = cos(a.y), t = sin(a.y);
    return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c) * mat3(1.0, 0.0, 0.0, 0.0, d, t, 0.0, -t, d);
  }

  void main() {
    // the head, not the shoulders, follows the pointer
    float scenery = step(0.9, aRole);
    float head = min(aRole / 0.7843, 1.0) * (1.0 - scenery);
    vec3 pivot = vec3(-0.06, 0.12, 0.05);
    mat3 look = turn(uLook * head * 0.5);
    vec3 b = position;
    float ct = cos(uTilt * head), st = sin(uTilt * head);
    look = look * mat3(ct, st, 0.0, -st, ct, 0.0, 0.0, 0.0, 1.0);
    b = look * (b - pivot) + pivot;
    b.y += sin(uTime * 1.1) * 0.005 * (1.0 - head * 0.5) * (1.0 - scenery);
    vec3 bn = look * n0;

    float m = smoothstep(0.0, 1.0, clamp(uMix * 1.6 - aRand.x * 0.6, 0.0, 1.0));
    vec3 p = mix(b * uFrom.x + p1 * uFrom.y + p2 * uFrom.z + p3 * uFrom.w,
                 b * uTo.x + p1 * uTo.y + p2 * uTo.z + p3 * uTo.w, m);
    vec3 n = normalize(mix(bn * uFrom.x + n1 * uFrom.y + n2 * uFrom.z + n3 * uFrom.w,
                           bn * uTo.x + n1 * uTo.y + n2 * uTo.z + n3 * uTo.w, m) + 1e-5);
    float person = mix(uFrom.x, uTo.x, m);

    // rows waver slightly and a few dots lift off the surface, like a 3D scan
    vec3 stray = (vec3(hash(1.0), hash(2.0), hash(3.0)) - 0.5) * uPitch * 0.2;
    p += (stray - n * dot(stray, n) + n * step(0.965, hash(8.0)) * hash(9.0) * 0.022 * (1.0 - person)) * (1.0 - uOccluder);

    // swirl on the way between two shapes
    float fly = m * (1.0 - m) * 4.0;
    p += fly * 0.22 * vec3(sin(p.y * 5.0 + aRand.y * 6.28), cos(p.x * 5.0 + aRand.z * 6.28), sin(aRand.w * 40.0));

    // loose dust
    float s = mix(uScatter.x, uScatter.y, m);
    vec3 dust = (aRand.yzw - 0.5) * vec3(3.0 * max(uAspect, 0.7), 3.0, 2.4);
    dust += 0.06 * vec3(sin(uTime * 0.2 + aRand.x * 40.0), cos(uTime * 0.17 + aRand.y * 40.0), 0.0);
    p = mix(p, dust, s);
    float solid = (1.0 - s) * (1.0 - fly);

    if (uOccluder > 0.5) p -= n * 0.035;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec3 vn = normalize(normalMatrix * n);
    vec3 view = normalize(-mv.xyz);
    float facing = dot(vn, view);
    gl_Position = projectionMatrix * mv;
    if (uOccluder > 0.5) {
      // sits behind the visible dots in depth, without moving on screen
      vec4 back = projectionMatrix * (mv - vec4(0.0, 0.0, 0.09, 0.0));
      gl_Position.z = back.z / back.w * gl_Position.w;
    }

    // points part around the pointer
    vec2 away = (gl_Position.xy / gl_Position.w - uPointer) * vec2(uAspect, 1.0);
    float near = smoothstep(0.34, 0.0, length(away));
    if (uOccluder < 0.5) gl_Position.xy += normalize(away + 1e-4) * near * 0.13 * (0.3 + aRand.w) / vec2(uAspect, 1.0) * gl_Position.w;

    float rim = pow(1.0 - clamp(abs(facing), 0.0, 1.0), 2.2);
    float light = max(0.0, dot(vn, normalize(vec3(-0.45, 0.55, 0.7))));
    vec3 edge = vec3(0.78);
    vec3 white = vec3(1.0);
    float side = clamp(rim * 0.9 + 0.1, 0.0, 1.0);
    // the samurai and the scenery keep the colours of the picture
    float accent = mix(dot(aAccent, uFrom.yzw), dot(aAccent, uTo.yzw), m) * (1.0 - s);
    vColor = mix(mix(mix(white, edge, side), vec3(0.70, 0.50, 1.0), accent), min(aColor * 1.3, 1.0), person * (1.0 - s));
    vColor += near * 0.2;

    float object = 0.3 + 0.7 * light * light + 0.3 * rim + 0.4 * accent;
    float skin = mix(1.0, 0.8, scenery);
    float lit = mix(object, skin, person);
    float front = smoothstep(-0.12, 0.1, facing);
    vAlpha = mix(0.16 + 0.3 * aRand.x, lit * front, solid);
    // the chest dissolves into the bottom edge
    vAlpha *= mix(1.0, smoothstep(-0.985, -0.86, p.y), person * (1.0 - s));
    // most of the crowd leaves when the figure turns to dust
    vAlpha *= 1.0 - s * step(0.14, aRand.x);

    // loose dust looks like stars: mostly faint pinpricks, a few bright flecks, white with a hint of green or warmth
    float star = pow(hash(4.0), 2.6);
    float tint = hash(5.0);
    vec3 fleck = tint < 0.3 ? vec3(0.78, 1.0, 0.8) : tint < 0.52 ? vec3(1.0, 0.95, 0.74) : vec3(0.96, 0.97, 1.0);
    vColor = mix(vColor, fleck, 0.72 * s);
    float twinkle = 0.86 + 0.14 * sin(uTime * (0.8 + 2.0 * hash(6.0)) + hash(7.0) * 6.28);
    vAlpha *= mix(0.8 + 0.35 * hash(4.0), (0.5 + 1.6 * star) * twinkle, s);

    // uneven specks
    float px = mix(uBlock * mix(dot(uFrom, uSpacing), dot(uTo, uSpacing), m) * (0.96 + 0.16 * hash(4.0)) * mix(1.0, mix(1.5, 1.45, scenery), person), uSize * (0.7 + 1.5 * star), s);
    if (uOccluder > 0.5) {
      px = uBlock * mix(dot(uFrom, uSpacing), dot(uTo, uSpacing), m) * 1.8 * smoothstep(0.75, 1.0, solid) * smoothstep(0.2, 0.75, facing) * (1.0 - scenery * person); // no dark halo at the outline
      if (px < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      vAlpha = 1.0;
    }
    gl_PointSize = px * 3.73 / -mv.z;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uOccluder;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    if (uOccluder > 0.5) { if (length(gl_PointCoord - 0.5) > 0.5) discard; gl_FragColor = vec4(0.012, 0.012, 0.018, 1.0); return; }
    float a = clamp(vAlpha, 0.0, 1.0) * smoothstep(0.5, 0.3, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(vColor * a, a);
  }
`;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, t) => a + (b - a) * t;

// One pose per page section. x is a fraction of half the viewport width.
const WIDE = {
  hero: { shape: 0, dust: 0, x: 0, y: -0.02, size: 1, yaw: 0 },
  about: { shape: 0, dust: 0, x: 0.56, y: -0.15, size: 0.85, yaw: -0.2 },
  web: { shape: 1, dust: 0, x: 0.45, y: 0, size: 0.88, yaw: -0.38, pitch: 0.1 },
  backend: { shape: 2, dust: 0, x: 0.46, y: 0.02, size: 0.86, yaw: -0.38, pitch: 0.06 },
  mobile: { shape: 3, dust: 0, x: 0.42, y: 0, size: 0.88, yaw: -0.42 },
  work: { shape: 3, dust: 1, x: 0, y: 0, size: 1, yaw: 0 },
  skills: { shape: 0, dust: 1, x: 0, y: 0, size: 1, yaw: 0 },
  contact: { shape: 0, dust: 0, x: 0, y: -0.02, size: 1, yaw: 0 },
};
const NARROW = {
  hero: { x: 0.06, size: 0.6, y: -0.14 },
  about: { x: 0.06, y: 0.2, size: 0.62 },
  web: { x: 0, y: 0.3, size: 0.48 },
  backend: { x: 0, y: 0.32, size: 0.48 },
  mobile: { x: 0, y: 0.32, size: 0.55 },
  contact: { x: 0.06, size: 0.6, y: -0.14 },
};

/** Reads a file written by scripts/bake-person.mjs. */
export function readFigure(buffer) {
  const count = blockCount(buffer);
  return {
    position: Float32Array.from(new Int16Array(buffer, 0, count * 3), (v) => (v / 32767) * 2.1),
    normal: Float32Array.from(new Int8Array(buffer, count * 6, count * 3), (v) => v / 127),
    color: new Uint8Array(buffer, count * 9, count * 3),
    role: new Uint8Array(buffer, count * 12, count),
  };
}

/** Draws the figure at once; setIcon(0..2, { position, normal, accent, pitch }) adds the computer, dashboard and phone. */
export function createParticles(canvas, figure, { reduced = false, pitch } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const count = figure.position.length / 3;
  let pixelRatio = Math.min(devicePixelRatio || 1, 2);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.z = 1 / Math.tan(Math.PI / 12); // viewport is 2 units tall at z = 0

  const geometry = new THREE.BufferGeometry();
  const attribute = (name, array, size, normalized) => geometry.setAttribute(name, new THREE.BufferAttribute(array, size, normalized));
  attribute("position", figure.position, 3);
  attribute("n0", figure.normal, 3);
  attribute("aColor", figure.color, 3, true);
  attribute("aRole", figure.role, 1, true);
  for (const k of [1, 2, 3]) { attribute(`p${k}`, figure.position.slice(), 3); attribute(`n${k}`, figure.normal.slice(), 3); } // until the icons arrive
  attribute("aAccent", new Uint8Array(count * 3), 3, true);
  const rand = new Float32Array(count * 4);
  for (let i = 0; i < rand.length; i++) rand[i] = Math.random();
  geometry.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));

  const uniforms = {
    uTime: { value: 0 }, uMix: { value: 0 }, uAspect: { value: 1 }, uSize: { value: 2 }, uBlock: { value: 3 }, uPitch: { value: pitch },
    uSpacing: { value: new THREE.Vector4(1, 1, 1, 1) }, // each shape has its own dot spacing
    uFrom: { value: new THREE.Vector4(1, 0, 0, 0) }, uTo: { value: new THREE.Vector4(1, 0, 0, 0) },
    uScatter: { value: new THREE.Vector2() }, uLook: { value: new THREE.Vector2() },
    uPointer: { value: new THREE.Vector2(9, 9) },
    uTilt: { value: 0 },
  };
  const material = (occluder) => new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: FRAGMENT,
    uniforms: { ...uniforms, uOccluder: { value: occluder ? 1 : 0 } },
    transparent: !occluder, depthWrite: occluder,
    ...(occluder ? {} : { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }),
  });

  // Dark, slightly inset copy: hides the lettering and far side behind the figure.
  const group = new THREE.Group();
  for (const m of [material(true), material(false)]) {
    const points = new THREE.Points(geometry, m);
    points.frustumCulled = false;
    group.add(points);
  }
  scene.add(group);

  const names = Object.keys(WIDE);
  const sections = names.map((id) => document.getElementById(id));
  let poses = [];
  let aspect = 1;

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h, false);
    uniforms.uAspect.value = aspect;
    uniforms.uSize.value = Math.max(1.5, h / 520) * pixelRatio;
    poses = names.map((id) => ({ pitch: 0, ...WIDE[id], ...(aspect < 0.9 ? NARROW[id] : null) }));
  }

  const pointer = { x: 0, y: 0, on: false };
  const look = { x: 0, y: 0 };
  const start = performance.now();
  let progress = -1;

  function update(now, dt) {
    const time = reduced ? 0 : (now - start) / 1000;
    uniforms.uTime.value = time;

    // Each boundary contributes 0..1 while it crosses the viewport.
    const vh = innerHeight;
    let target = 0;
    for (let i = 1; i < sections.length; i++) target += clamp01((vh * 0.95 - sections[i].getBoundingClientRect().top) / (vh * 0.8));
    const k = reduced || progress < 0 || dt > 0.2 ? 1 : 1 - Math.exp(-dt * 8);
    progress = progress < 0 ? target : lerp(progress, target, k);

    const i = Math.min(names.length - 2, Math.floor(progress));
    const t = clamp01(progress - i);
    const a = poses[i], b = poses[i + 1], e = smooth(t);
    uniforms.uMix.value = t;
    uniforms.uFrom.value.set(0, 0, 0, 0).setComponent(a.shape, 1);
    uniforms.uTo.value.set(0, 0, 0, 0).setComponent(b.shape, 1);
    const arrive = reduced ? 0 : 1 - smooth(clamp01(time / 1.8));
    uniforms.uScatter.value.set(Math.max(a.dust, arrive), Math.max(b.dust, arrive));

    group.position.set(lerp(a.x, b.x, e) * aspect, lerp(a.y, b.y, e), 0);
    group.scale.setScalar(lerp(a.size, b.size, e));
    uniforms.uBlock.value = (pitch * group.scale.x * canvas.clientHeight * pixelRatio) / 2;
    group.rotation.set(lerp(a.pitch, b.pitch, e), lerp(a.yaw, b.yaw, e) + Math.sin(time * 0.35) * 0.07, 0);

    const ease = 1 - Math.exp(-dt * 5);
    look.x = lerp(look.x, pointer.on ? pointer.x * 0.5 : Math.sin(time * 0.5) * 0.16, ease);
    look.y = lerp(look.y, pointer.on ? -pointer.y * 0.22 : 0, ease);
    uniforms.uLook.value.set(look.x, look.y);

    uniforms.uTilt.value = -look.x * 0.14 + Math.sin(time * 0.43) * 0.025;

    if (pointer.on) uniforms.uPointer.value.set(pointer.x, pointer.y);
    else uniforms.uPointer.value.set(9, 9);
  }

  let raf = 0, last = start, slow = 0, warm = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.max(0, (now - last) / 1000);
    last = now;
    update(now, dt);
    renderer.render(scene, camera);
    if (reduced) return; // still image, redrawn on scroll and resize
    if (++warm > 30 && dt < 0.5) {
      slow = dt > 0.029 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40 && pixelRatio > 1) { pixelRatio = Math.max(1, pixelRatio * 0.75); slow = 0; resize(); }
    }
    request();
  }
  const request = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); };
  const onResize = () => { resize(); request(); };
  const onMove = (ev) => {
    if (reduced || ev.pointerType !== "mouse") return;
    pointer.x = (ev.clientX / innerWidth) * 2 - 1;
    pointer.y = 1 - (ev.clientY / innerHeight) * 2;
    pointer.on = true;
  };
  const onLeave = () => { pointer.on = false; };

  resize();
  request();
  addEventListener("resize", onResize);
  addEventListener("scroll", request, { passive: true });
  addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  document.addEventListener("visibilitychange", request);

  function setIcon(index, icon) {
    const k = index + 1;
    for (const [name, array] of [[`p${k}`, icon.position], [`n${k}`, icon.normal]]) { geometry.attributes[name].array.set(array); geometry.attributes[name].needsUpdate = true; }
    const accent = geometry.attributes.aAccent;
    for (let i = 0; i < count; i++) accent.array[i * 3 + index] = icon.accent[i];
    accent.needsUpdate = true;
    uniforms.uSpacing.value.setComponent(k, icon.pitch / pitch);
    request();
  }
  function dispose() {
    cancelAnimationFrame(raf);
    removeEventListener("resize", onResize);
    removeEventListener("scroll", request);
    removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    document.removeEventListener("visibilitychange", request);
    group.children.forEach((o) => { o.geometry.dispose(); o.material.dispose(); });
    renderer.dispose();
  }
  return { setIcon, dispose };
}
