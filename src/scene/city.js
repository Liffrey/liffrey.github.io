import * as THREE from 'three';
import { signAtlas, SIGNS, drawAd } from './screens.js';

// The city around the room: the room is the top floor of a tower. Everything is instanced (one draw call per shape) and
// painted by one shader: flat tones per side, drawn-on windows, seams and stains, and streets that sink into haze.
const BASE = -20; // street level
const ROAD_X = { z: -11.5, y: -3.6 }, ROAD_Z = { x: -11.5, y: -5.2 }; // two elevated roads crossing behind the room
const PLAIN = 1, SIGN = 2, BEACON = 3, CLOUD = 4, GLASS = 5; // aTint.w; 0 is a wall with windows
const WALLS = ['#ffffff', '#ffffff', '#e8c8a8', '#a8d0d8', '#c8b0e8', '#f0a890', '#b8c8a0'];
const NEON = ['#ff2440', '#ff2440', '#ff5ab0', '#30e0ff', '#ffb040', '#8affa0'];

const vertexShader = `
  attribute vec4 aTint; attribute float aSign;
  varying vec3 vW; varying vec3 vN; varying vec4 vTint; varying float vSeed; varying vec2 vWall; varying vec2 vSpan; varying vec2 vUv; varying float vSign;
  uniform float time;
  void main() {
    vec4 w = instanceMatrix * vec4(position, 1.0);
    if (aTint.w > 3.5 && aTint.w < 4.5) w.x += sin(time * 0.05 + floor(instanceMatrix[3].z)) * 1.2; // clouds drift
    vW = w.xyz; vTint = aTint; vUv = uv; vSign = aSign;
    vec3 size = vec3(instanceMatrix[0].x, instanceMatrix[1].y, instanceMatrix[2].z);
    vN = normal / size;
    vSpan = vec2(abs(normal.x) > 0.5 ? size.z : size.x, size.y);
    vWall = vec2((abs(normal.x) > 0.5 ? position.z : position.x) + 0.5, position.y - 1.0) * vSpan; // from the roof down
    vSeed = fract(instanceMatrix[3].x * 7.13 + instanceMatrix[3].z * 3.71);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const fragmentShader = `
  uniform vec3 top, left, right, haze, cloud, shade; uniform float night, time; uniform sampler2D signs;
  varying vec3 vW; varying vec3 vN; varying vec4 vTint; varying float vSeed; varying vec2 vWall; varying vec2 vSpan; varying vec2 vUv; varying float vSign;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + vSeed * 91.7) * 43758.5453); }
  float inside(vec2 f, vec2 a, vec2 b) { return step(a.x, f.x) * step(f.x, b.x) * step(a.y, f.y) * step(f.y, b.y); }
  void main() {
    int kind = int(vTint.w + 0.5);
    vec3 n = normalize(vN);
    #ifdef ROUND
      float turn = n.x - n.z; // runs from the shaded left side to the lit right side
      vec3 c = n.y > 0.72 ? top : turn > 0.95 ? mix(right, top, 0.5) : turn > 0.1 ? right : turn > -0.8 ? left : left * 0.72;
      vec2 wall = vec2((atan(n.z, n.x) + 3.1416) * vSpan.x * 0.5, vWall.y), span = vec2(3.1416 * vSpan.x, vSpan.y);
    #else
      vec3 c = n.y > 0.5 ? top : n.x > 0.5 ? right : left;
      vec2 wall = vWall, span = vSpan;
    #endif
    bool side = n.y < 0.5;
    float glow = 0.0, keep = 1.0, soft = 0.0;
    if (kind <= ${PLAIN}) c *= vTint.rgb * (0.85 + 0.3 * vSeed);
    if (kind == 0 && side) {
      float style = floor(vSeed * 4.0), cellW = style == 1.0 ? 1.1 : style == 2.0 ? 0.2 : 0.3, cellH = style == 1.0 ? 0.36 : style == 2.0 ? 0.8 : 0.42;
      cellW = span.x / max(1.0, floor(span.x / cellW)); // whole windows only, none cut at a corner
      vec2 g = wall / vec2(cellW, cellH), id = floor(g), f = fract(g);
      // seams between storeys and wall plates, and dirt running down from the roof
      float storey = mod(-id.y, 6.0);
      c *= 1.0 - 0.32 * step(storey, 0.5) * step(0.62, f.y) - 0.16 * step(fract(wall.x / span.x * 3.0), 0.02);
      float drip = hash(vec2(floor(wall.x * 14.0), 3.0));
      c *= 1.0 - 0.2 * step(0.72, drip) * step(-wall.y, drip * drip * 3.2);
      vec2 lo = style == 1.0 ? vec2(0.05, 0.3) : style == 2.0 ? vec2(0.28, 0.12) : vec2(0.2, 0.22);
      float pane = inside(f, lo, vec2(1.0 - lo.x, 0.78)) * step(0.5, storey) * step(0.08, hash(id + 3.0)), r = hash(id);
      float lit = step(0.8 - 0.25 * hash(vec2(1.0, 9.0)), r) * night, hue = hash(id + 7.0);
      vec3 lamp = hue > 0.93 ? vec3(1.0, 0.2, 0.36) : hue > 0.72 ? vec3(0.35, 0.95, 1.0) : vec3(1.0, 0.7, 0.3);
      float glint = step(0.5, f.x + f.y * 0.5) * step(f.x + f.y * 0.5, 0.68); // the diagonal shine drawn on every pane
      vec3 glass = mix(c * vec3(0.42, 0.56, 0.74), c * 1.15 + 0.04, glint);
      c = mix(c, mix(glass, lamp * (1.15 - 0.4 * step(f.y, 0.4)), lit), pane);
      glow = pane * lit;
    } else if (kind == ${SIGN}) {
      float front = step(0.3, vSpan.x) * step(abs(n.y), 0.5);
      float ink = front * texture2D(signs, vec2((vUv.x + vSign) / ${SIGNS.length}.0, vUv.y)).r;
      float rim = front * (1.0 - inside(vUv, vec2(0.09, 0.03), vec2(0.91, 0.97)));
      float dead = step(0.97, hash(vec2(floor(time * 9.0), 1.0))) * step(0.7, vSeed); // some tubes flicker
      vec3 off = mix(vTint.rgb * 0.8, vTint.rgb * 0.16, front), on = mix(vTint.rgb, vec3(1.0), 0.22) * mix(1.45, 0.5, dead);
      c = mix(off, mix(vec3(1.0, 0.96, 0.9), on, night), max(ink, rim));
      glow = night * 0.7;
    } else if (kind == ${BEACON}) {
      glow = step(0.5, fract(time * 0.5 + vSeed));
      c = vTint.rgb * (0.4 + 3.0 * glow);
    } else if (kind == ${CLOUD}) {
      float t = n.y * 0.8 + n.x * 0.45 - n.z * 0.1;
      c = t > 0.42 ? cloud : t > -0.05 ? mix(cloud, shade, 0.6) : shade;
      keep = 0.45;
      soft = 1.0; // one outline around the whole heap, none between its balls
    } else if (kind == ${GLASS}) {
      c = mix(vec3(0.1, 0.42, 0.52), vec3(0.55, 0.95, 1.0), step(0.55, n.y)) * mix(1.0, 0.75, night);
      c = mix(c, vec3(1.0), step(0.982, dot(n, normalize(vec3(0.7, 0.5, 0.25)))));
    }
    // haze: thick at street level, thinner toward the roofs, and thicker with distance
    float deep = smoothstep(-4.5, -15.0, vW.y), far = smoothstep(-10.0, -52.0, vW.x + vW.z);
    float fog = (1.0 - (1.0 - deep * 0.95) * (1.0 - far * 0.88)) * keep;
    fog = mix(fog, floor(fog * 7.0 + 0.5) / 7.0, 0.7); // in flat steps, like stacked sheets of painted cel
    gl_FragColor = vec4(mix(c, haze, fog * (1.0 - 0.45 * glow)), (1.0 - fog * 0.9) * (1.0 - soft)); // alpha tells the ink pass how strong the outline is
  }`;

export function buildCity(scene, kit) {
  const { rnd } = kit, pick = list => list[Math.floor(rnd() * list.length)];
  const shapes = { // each one unit wide and tall, standing on y = 0
    box: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
    tube: new THREE.CylinderGeometry(0.5, 0.5, 1, 28).translate(0, 0.5, 0),
    dome: new THREE.SphereGeometry(0.5, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2, 1),
    ball: new THREE.SphereGeometry(0.5, 20, 14).translate(0, 0.5, 0),
  };
  const items = { box: [], tube: [], dome: [], ball: [] };
  const add = (shape, w, h, d, x, y, z, kind = PLAIN, color = '#ffffff', sign = 0) => items[shape].push([w, h, d, x, y, z, color, kind, sign]);

  function sign(x, y, z, onRight, scale = 1) { // a vertical neon sign standing out from a wall; y is its top
    const i = Math.floor(rnd() * SIGNS.length), w = 0.62 * scale, h = w * SIGNS[i].length * 1.02 + 0.1;
    if (onRight) add('box', 0.14, h, w, x + 0.07, y - h, z, SIGN, pick(NEON), i);
    else add('box', w, h, 0.14, x, y - h, z + 0.07, SIGN, pick(NEON), i);
  }
  function clutter(x, y, z, w, d, n) { // what piles up on roofs: tanks, fans, ducts, ball antennas
    for (let i = 0; i < n; i++) {
      const px = x + (rnd() - 0.5) * (w - 0.5), pz = z + (rnd() - 0.5) * (d - 0.5), k = rnd();
      if (k < 0.28) { const s = 0.3 + rnd() * 0.25; add('tube', s, s, s, px, y, pz, PLAIN, pick(WALLS)); add('dome', s, s * 0.3, s, px, y + s, pz, PLAIN, '#e06a4a'); }
      else if (k < 0.6) { add('box', 0.42, 0.26, 0.34, px, y, pz); add('tube', 0.24, 0.05, 0.24, px, y + 0.26, pz, PLAIN, '#8090a0'); }
      else if (k < 0.8) { add('tube', 0.05, 0.9 + rnd(), 0.05, px, y, pz); add('ball', 0.2, 0.2, 0.2, px, y + 0.8, pz, BEACON, '#ff2a3a'); }
      else add('box', 0.16, 0.16, 0.9, px, y, pz, PLAIN, '#90a8b0');
    }
  }
  function slab(x, z, w, d, y, color, busy) { // a plain tower with ledges, pipes and a stepped roof
    add('box', w, y - BASE, d, x, BASE, z, 0, color);
    add('box', w + 0.14, 0.16, d + 0.14, x, y - 0.1, z, PLAIN, color);
    for (let l = y - 1.6 - rnd(); busy && l > -9; l -= 2.6) add('box', w + 0.18, 0.09, d + 0.18, x, l, z, PLAIN, color);
    if (busy) {
      add('tube', 0.12, y + 8, 0.12, x + w / 2 + 0.05, -8, z - d * 0.32, PLAIN, '#c06a50');
      add('tube', 0.12, y + 8.5, 0.12, x - w * 0.36, -8, z + d / 2 + 0.05, PLAIN, '#80a0a8');
      for (let k = 0; k < 4; k++) add('box', 0.3, 0.2, 0.2, x - w * 0.2 + rnd() * w * 0.6, y - 1.2 - rnd() * 5, z + d / 2 + 0.08);
    }
    if (rnd() < 0.5) { const h = 0.6 + rnd() * 1.2; add('box', w * 0.6, h, d * 0.6, x - w * 0.1, y, z - d * 0.1, 0, color); clutter(x - w * 0.1, y + h, z - d * 0.1, w * 0.6, d * 0.6, 2); }
    clutter(x, y, z, w, d, busy ? 4 : 2);
  }
  function capsule(x, z, w, y, color) { // a fat round tower with rings, a dome and a ball on a mast
    add('tube', w, y - BASE, w, x, BASE, z, 0, color);
    for (let l = y - 0.1; l > -9; l -= 2.4) add('tube', w + 0.26, 0.2, w + 0.26, x, l, z, PLAIN, color);
    add('dome', w * 0.92, w * 0.42, w * 0.92, x, y + 0.1, z, rnd() < 0.5 ? GLASS : PLAIN, pick(['#e0503a', '#f0b040', '#ffffff', '#50a8b0']));
    add('tube', 0.07, 1.1, 0.07, x, y + w * 0.4, z);
    add('ball', 0.28, 0.28, 0.28, x, y + w * 0.4 + 0.9, z, PLAIN, '#ffd0a0');
  }
  function puff(x, y, z, s) { // a heaped cloud: big balls in the middle, small ones around
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = Math.sqrt(i) * 0.33, b = s * (1.5 - r * 0.62);
      add('ball', b, b * 0.8, b, x + (Math.cos(a) * r - Math.sin(a) * r * 0.5) * s, y + (i % 2) * 0.12 * s, z - (Math.cos(a) * r + Math.sin(a) * r * 0.5) * s, CLOUD);
    }
  }

  // the room's own tower: ledges, pipes, balconies and signs under the floor
  add('box', 8.05, 19.4, 8.05, 0, BASE, 0, 0, '#c0c8e0');
  for (const y of [-1.5, -4.1, -6.7]) add('box', 8.5, 0.24, 8.5, 0, y, 0);
  for (const s of [-3.4, -3.1, 2.2]) { add('tube', 0.2, 12, 0.2, s, -12.6, 4.12, PLAIN, '#c06a50'); add('tube', 0.2, 12, 0.2, 4.12, -12.6, s, PLAIN, '#80a0a8'); }
  for (let i = 0; i < 6; i++) { add('box', 0.62, 0.42, 0.34, -2.4 + i * 0.8, -1.26, 4.2); add('box', 0.34, 0.42, 0.62, 4.2, -1.26, -2.6 + i * 0.86); }
  sign(-0.9, -1.75, 4.05, false, 1.5); sign(4.05, -1.75, 0.6, true, 1.5); sign(4.05, -4.4, -2, true, 1.6);

  add('box', 160, 0.1, 160, -30, BASE, -30);
  add('box', 120, 0.35, 1.7, -20, ROAD_X.y - 0.4, ROAD_X.z);
  add('box', 1.7, 0.35, 120, ROAD_Z.x, ROAD_Z.y - 0.4, -20);
  for (const e of [-0.85, 0.85]) { // guard rails
    add('box', 120, 0.18, 0.08, -20, ROAD_X.y - 0.05, ROAD_X.z + e, PLAIN, '#e06a4a');
    add('box', 0.08, 0.18, 120, ROAD_Z.x + e, ROAD_Z.y - 0.05, -20, PLAIN, '#e06a4a');
  }
  for (let s = -70; s < 30; s += 5) {
    add('tube', 0.7, ROAD_X.y - BASE - 0.3, 0.7, s, BASE, ROAD_X.z);
    add('tube', 0.7, ROAD_Z.y - BASE - 0.3, 0.7, ROAD_Z.x, BASE, s);
    add('box', 0.06, 1.1, 0.06, s, ROAD_X.y, ROAD_X.z - 0.85); add('box', 0.06, 0.06, 0.7, s, ROAD_X.y + 1.1, ROAD_X.z - 0.55);
    add('box', 0.06, 1.1, 0.06, ROAD_Z.x - 0.85, ROAD_Z.y, s); add('box', 0.7, 0.06, 0.06, ROAD_Z.x - 0.55, ROAD_Z.y + 1.1, s);
  }

  // landmarks beside the room, placed by hand because they frame the picture
  const heroes = [[-7.2, 5.6, 2], [4.6, -8.2, 2.2], [-9.4, 1, 2], [8.6, -4.6, 2], [-16.5, -4.5, 2.4], [-3.5, -15.2, 2.3]];
  capsule(-7.2, 5.6, 2.7, -2.4, '#f0d8b0');
  slab(-9.4, 1, 3.3, 2.4, 1.6, '#d8b8c8', true); sign(-10.2, -1.6, 2.2, false, 1.2); sign(-7.75, 1.2, 1.2, true, 1.1);
  capsule(4.6, -8.2, 3, 1.0, '#b8d8e0');
  slab(8.6, -4.6, 2.6, 2.6, -1.4, '#e8b8a0', true); sign(8.2, -1.7, -3.3, false, 1.3); sign(9.9, -1.8, -4.8, true, 1.3);
  slab(-16.5, -4.5, 3.6, 3.4, 1.6, '#a8c0d8', true);
  slab(-3.5, -15.2, 3.4, 3.4, 1.6, '#c8b0d8', true); sign(-4.2, 1.2, -13.5, false, 1.6);

  const PITCH = 2.9;
  for (let i = -24; i <= 12; i++) for (let j = -24; j <= 12; j++) {
    const x = i * PITCH + (rnd() - 0.5) * 0.5, z = j * PITCH + (rnd() - 0.5) * 0.5;
    const w = 1.6 + rnd() * 0.9, d = 1.6 + rnd() * 0.9, tall = rnd(), extra = rnd(), across = (x - z) * Math.SQRT1_2, depth = x + z;
    if (Math.abs(across) > 25 || depth < -66 || depth > 16) continue; // never on screen
    if (Math.max(Math.abs(x), Math.abs(z)) < 7.4 && Math.min(x, z) > -7.4) continue; // the room and the view from its window
    if (Math.abs(z - ROAD_X.z) < 2.1 || Math.abs(x - ROAD_Z.x) < 2.1) continue;
    if (heroes.some(([hx, hz, r]) => Math.abs(x - hx) < r + w / 2 && Math.abs(z - hz) < r + d / 2)) continue;
    let y = -12.5 + tall * tall * 12 + Math.max(0, -depth - 24) * 0.1;
    if (z > ROAD_X.z && x > ROAD_Z.x) y = Math.min(y, -6.2 + extra); // keep the roads visible
    if (depth > -4 && Math.abs(across) < 7) y = Math.min(y, -8); // nothing in front of the room
    if (extra < 0.24) capsule(x, z, w, y, pick(WALLS));
    else {
      slab(x, z, w, d, y, pick(WALLS), depth > -40 && y > -8);
      if (tall > 0.3 && depth > -50) rnd() < 0.5 ? sign(x + w / 2, y - 0.3, z + (rnd() - 0.5) * (d - 0.8), true, 0.9 + extra * 0.5) : sign(x + (rnd() - 0.5) * (w - 0.8), y - 0.3, z + d / 2, false, 0.9 + extra * 0.5);
    }
  }
  for (const [x, y, z, s] of [[-13.5, -6.5, 6.5, 1.7], [6.5, -7.2, -13.5, 1.8], [-6.2, -7, 8.6, 1.5], [10.5, -6.8, -1.6, 1.6], [-22, -5, -8, 2.4], [-9, -5, -23, 2.5],
    [-24, -3, -20, 3], [-15, -4.5, -15, 2.2], [-34, -2, -24, 3.6], [-24, -2, -36, 3.6], [1.5, -8.5, 11, 1.6]]) puff(x, y, z, s);

  const uniforms = Object.fromEntries(['top', 'left', 'right', 'cloud', 'shade'].map(k => [k, { value: new THREE.Color() }]));
  Object.assign(uniforms, { haze: { value: scene.background }, night: { value: 1 }, time: { value: 0 }, signs: { value: signAtlas(kit) } });
  const m = new THREE.Matrix4(), color = new THREE.Color();
  for (const [shape, list] of Object.entries(items)) {
    const mesh = new THREE.InstancedMesh(shapes[shape], new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, defines: shape === 'box' ? {} : { ROUND: '' } }), list.length);
    const tint = new Float32Array(list.length * 4), signs = new Float32Array(list.length);
    list.forEach(([w, h, d, x, y, z, c, kind, i], n) => {
      mesh.setMatrixAt(n, m.makeScale(w, h, d).setPosition(x, y, z));
      color.set(c).toArray(tint, n * 4);
      tint[n * 4 + 3] = kind;
      signs[n] = i;
    });
    mesh.geometry.setAttribute('aTint', new THREE.InstancedBufferAttribute(tint, 4));
    mesh.geometry.setAttribute('aSign', new THREE.InstancedBufferAttribute(signs, 1));
    mesh.frustumCulled = false;
    scene.add(mesh);
  }

  // a giant screen on the tower to the left, and one on the right
  const ad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial());
  const playAd = kit.display(ad.material, 256, 160, drawAd);
  ad.scale.set(3.1, 1.94, 1); ad.position.set(-9.4, 0.3, 2.4);
  const ad2 = ad.clone();
  ad2.scale.set(3.2, 2, 1); ad2.rotation.y = Math.PI / 2; ad2.position.set(-1.6, -0.6, -15.2);
  scene.add(ad, ad2);
  kit.box(3.3, 2.14, 0.14, '#262a3c', -9.4, 0.3, 2.3, scene);
  kit.box(0.14, 2.2, 3.4, '#262a3c', -1.72, -0.6, -15.2, scene);

  // traffic: streaks of head and tail lights, two lanes on each road
  const CARS = 72, cars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), CARS);
  const lanes = Array.from({ length: CARS }, (_, i) => ({ alongX: i % 2 === 0, out: i % 4 < 2, at: rnd() * 80, speed: 5 + rnd() * 5, len: 0.5 + rnd() * 1.6 }));
  const HEAD = new THREE.Color(2.4, 2.0, 1.5), TAIL = new THREE.Color(3.2, 0.16, 0.24);
  lanes.forEach((l, i) => cars.setColorAt(i, l.out ? TAIL : HEAD));
  cars.frustumCulled = false;
  scene.add(cars);

  // bubble cars flying between the towers
  const flyers = [['#ff3a3a', -7.5, -1.2, 9, 1.1], ['#ffc030', -14, -3.2, 14, -0.8], ['#40c0d0', -16.5, 0.6, 20, 0.7]].map(([paint, line, y, at, speed], i) => {
    const g = new THREE.Group();
    const part = (geo, c, x, py, sx, sy, sz) => { const p = kit.flat(geo, c, x, py, 0, g); p.scale.set(sx, sy, sz); p.castShadow = false; return p; };
    const ball = new THREE.SphereGeometry(1, 24, 16);
    kit.gloss(part(ball, paint, 0, 0, 0.62, 0.24, 0.32));
    kit.gloss(part(ball, '#50c8e0', 0.05, 0.16, 0.3, 0.26, 0.24));
    part(new THREE.CylinderGeometry(0.12, 0.09, 0.3, 14).rotateZ(Math.PI / 2), '#404858', -0.6, 0.02, 1, 1, 1);
    kit.glowBox(0.1, 0.1, 0.3, '#fff0c0', 0.58, -0.02, 0, g).material.emissiveIntensity = 2.5;
    kit.glowBox(0.06, 0.12, 0.12, '#40e0ff', -0.77, 0.02, 0, g).material.emissiveIntensity = 3;
    g.rotation.y = i % 2 ? (speed > 0 ? -Math.PI / 2 : Math.PI / 2) : (speed > 0 ? 0 : Math.PI);
    g.scale.setScalar(1.15);
    g.traverse(o => { o.raycast = () => {}; });
    scene.add(g);
    return { g, line, y, at, speed, alongX: i % 2 === 0 };
  });

  return {
    uniforms, cars, ad,
    tick(s) {
      uniforms.time.value = s;
      playAd(s || 1);
      lanes.forEach((l, i) => {
        const run = (l.at + s * l.speed) % 80, p = l.out ? 20 - run : run - 60, lane = l.out ? 0.4 : -0.4;
        if (l.alongX) m.makeScale(l.len, 0.09, 0.16).setPosition(p, ROAD_X.y + 0.04, ROAD_X.z + lane);
        else m.makeScale(0.16, 0.09, l.len).setPosition(ROAD_Z.x + lane, ROAD_Z.y + 0.04, p);
        cars.setMatrixAt(i, m);
      });
      cars.instanceMatrix.needsUpdate = true;
      for (const f of flyers) {
        const p = (((f.at + s * f.speed) % 44) + 44) % 44 - 26, y = f.y + Math.sin(s * 0.9 + f.at) * 0.12;
        f.alongX ? f.g.position.set(p, y, f.line) : f.g.position.set(f.line, y, p);
      }
    },
  };
}
