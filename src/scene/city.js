import * as THREE from 'three';

// The city around the room: the room is the top floor of a tower, everything else is instanced boxes in one draw call.
// Unlit on purpose: each face direction gets one flat color from the time of day, and streets sink into colored haze.
const BASE = -20; // street level
const ROAD_X = { z: -11.5, y: -3.6 }, ROAD_Z = { x: -11.5, y: -5.2 }; // two elevated roads crossing behind the room
const SIGN = ['#ff2440', '#ff2440', '#ff4a90', '#30d0ff', '#ffb040'];
const PLAIN = 1, NEON = 2, BEACON = 3; // aTint.w; 0 is a building with windows

const vertexShader = `
  attribute vec4 aTint;
  varying vec3 vW; varying vec3 vN; varying vec4 vTint; varying float vSeed; varying vec2 vWall; varying vec2 vSpan;
  void main() {
    vec4 w = instanceMatrix * vec4(position, 1.0);
    vW = w.xyz; vN = normal; vTint = aTint;
    vSpan = vec2(abs(normal.x) > 0.5 ? instanceMatrix[2].z : instanceMatrix[0].x, instanceMatrix[1].y);
    vWall = vec2((abs(normal.x) > 0.5 ? position.z : position.x) + 0.5, position.y - 1.0) * vSpan; // from the roof down
    vSeed = fract(instanceMatrix[3].x * 7.13 + instanceMatrix[3].z * 3.71);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const fragmentShader = `
  uniform vec3 top, left, right, haze; uniform float night, time;
  varying vec3 vW; varying vec3 vN; varying vec4 vTint; varying float vSeed; varying vec2 vWall; varying vec2 vSpan;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + vSeed * 91.7) * 43758.5453); }
  float inside(vec2 f, vec2 a, vec2 b) { return step(a.x, f.x) * step(f.x, b.x) * step(a.y, f.y) * step(f.y, b.y); }
  void main() {
    int kind = int(vTint.w + 0.5);
    vec3 c = vN.y > 0.5 ? top : vN.x > 0.5 ? right : left;
    c *= 0.88 + 0.24 * vSeed;
    float glow = 0.0;
    if (kind == 0 && vN.y < 0.5) {
      float cell = vSpan.x / floor(vSpan.x / 0.3); // whole windows only, none cut at a corner
      vec2 g = vWall / vec2(cell, 0.42), id = floor(g), f = fract(g);
      float pane = inside(f, vec2(0.2, 0.22), vec2(0.8, 0.74)), r = hash(id);
      float lit = step(0.84 - 0.22 * vSeed, r) * night, hue = hash(id + 7.0);
      vec3 lamp = hue > 0.95 ? vec3(1.0, 0.2, 0.36) : hue > 0.8 ? vec3(0.4, 0.8, 1.0) : vec3(1.0, 0.66, 0.3);
      c = mix(c, mix(c * vec3(0.62, 0.72, 0.86), lamp * 1.25, lit), pane);
      glow = pane * lit;
    } else if (kind == ${NEON}) {
      vec2 g = vWall / (vSpan.x / 5.0), id = floor(g / 5.0), f = floor(mod(g, 5.0)); // made-up mirrored block glyphs, one per 5x5 cell
      f.x = abs(f.x - 2.0);
      float ink = step(0.3, vSpan.x) * step(0.42, hash(id * 13.0 + f)) * step(f.x, 1.5 + step(0.8, hash(id))) * step(0.5, f.y);
      c = mix(vTint.rgb * (0.35 + 0.35 * night), mix(vTint.rgb * 0.75, vTint.rgb * 2.6 + 0.35, night), ink);
      glow = night * 0.7;
    } else if (kind == ${BEACON}) {
      glow = step(0.5, fract(time * 0.5 + vSeed));
      c = vTint.rgb * (0.4 + 3.0 * glow);
    }
    // haze: thick at street level, thinner toward the roofs, and thicker with distance
    float deep = smoothstep(-3.0, -15.0, vW.y), far = smoothstep(-8.0, -44.0, vW.x + vW.z);
    float fog = 1.0 - (1.0 - deep * 0.95) * (1.0 - far * 0.9);
    gl_FragColor = vec4(mix(c, haze, fog * (1.0 - 0.45 * glow)), 1.0 - fog); // alpha tells the ink pass how strong the outline is
  }`;

export function buildCity(scene, rnd) {
  const items = []; // [width, height, depth, x, bottom, z, color, kind]
  const add = (w, h, d, x, y, z, kind = 0, color = '#ffffff') => items.push([w, h, d, x, y, z, color, kind]);

  add(8.05, 19.55, 8.05, 0, BASE, 0); // the room's own tower
  add(160, 0.1, 160, -30, BASE, -30, PLAIN); // ground, all haze
  add(120, 0.35, 1.7, -20, ROAD_X.y - 0.4, ROAD_X.z, PLAIN);
  add(1.7, 0.35, 120, ROAD_Z.x, ROAD_Z.y - 0.4, -20, PLAIN);
  for (const e of [-0.85, 0.85]) { // guard rails
    add(120, 0.16, 0.06, -20, ROAD_X.y - 0.05, ROAD_X.z + e, PLAIN);
    add(0.06, 0.16, 120, ROAD_Z.x + e, ROAD_Z.y - 0.05, -20, PLAIN);
  }
  for (let s = -70; s < 30; s += 6) {
    add(0.5, ROAD_X.y - BASE - 0.2, 0.7, s, BASE, ROAD_X.z, PLAIN);
    add(0.7, ROAD_Z.y - BASE - 0.2, 0.5, ROAD_Z.x, BASE, s, PLAIN);
  }

  const PITCH = 2.9;
  for (let i = -24; i <= 12; i++) for (let j = -24; j <= 12; j++) {
    const x = i * PITCH + (rnd() - 0.5) * 0.5, z = j * PITCH + (rnd() - 0.5) * 0.5;
    const w = 1.5 + rnd() * 0.9, d = 1.5 + rnd() * 0.9, tall = rnd(), extra = rnd(), side = (x - z) * Math.SQRT1_2, depth = x + z;
    if (Math.abs(side) > 25 || depth < -66 || depth > 16) continue; // never on screen
    if (Math.max(Math.abs(x), Math.abs(z)) < 7.4 && Math.min(x, z) > -7.4) continue; // the room and the view from its window
    if (Math.abs(z - ROAD_X.z) < 2 || Math.abs(x - ROAD_Z.x) < 2) continue;
    let y = -12.5 + tall * tall * 12 + Math.max(0, -depth - 24) * 0.1;
    if (z > ROAD_X.z && x > ROAD_Z.x) y = Math.min(y, -6.2 + extra); // keep the roads visible
    if (depth > -4 && Math.abs(side) < 7) y = Math.min(y, -8); // nothing in front of the room
    add(w, y - BASE, d, x, BASE, z);
    // roofs: a smaller block, a mast with a beacon, or a parapet box
    if (extra < 0.45) add(w * 0.55, 0.5 + tall, d * 0.55, x - 0.1, y, z - 0.1, extra < 0.2 ? 0 : PLAIN);
    if (extra > 0.8) { add(0.06, 1.8, 0.06, x, y, z, PLAIN); add(0.13, 0.13, 0.13, x, y + 1.8, z, BEACON, '#ff2a3a'); }
    add(0.3, 0.22, 0.4, x + w * 0.3, y, z + d * 0.25, PLAIN);
    if (tall > 0.35 && depth > -46) { // a sign on one of the two faces we can see
      const h = 1.4 + extra * 2.2, c = SIGN[Math.floor(rnd() * SIGN.length)], sy = y - h - 0.3 - rnd();
      if (rnd() < 0.5) add(0.12, h, 0.52, x + w / 2 + 0.06, sy, z + (rnd() - 0.5) * (d - 0.6), NEON, c);
      else add(0.52, h, 0.12, x + (rnd() - 0.5) * (w - 0.6), sy, z + d / 2 + 0.06, NEON, c);
    }
  }

  const uniforms = { top: { value: new THREE.Color() }, left: { value: new THREE.Color() }, right: { value: new THREE.Color() },
    haze: { value: scene.background }, night: { value: 1 }, time: { value: 0 } };
  const geometry = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const city = new THREE.InstancedMesh(geometry, new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader }), items.length);
  const tint = new Float32Array(items.length * 4), m = new THREE.Matrix4(), color = new THREE.Color();
  items.forEach(([w, h, d, x, y, z, c, kind], i) => {
    city.setMatrixAt(i, m.makeScale(w, h, d).setPosition(x, y, z));
    color.set(c).toArray(tint, i * 4);
    tint[i * 4 + 3] = kind;
  });
  geometry.setAttribute('aTint', new THREE.InstancedBufferAttribute(tint, 4));
  city.frustumCulled = false;
  scene.add(city);

  // traffic: streaks of head and tail lights, two lanes on each road
  const CARS = 72, cars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), CARS);
  const lanes = Array.from({ length: CARS }, (_, i) => ({ alongX: i % 2 === 0, out: i % 4 < 2, at: rnd() * 80, speed: 5 + rnd() * 5, len: 0.5 + rnd() * 1.3 }));
  const HEAD = new THREE.Color(2.4, 2.0, 1.5), TAIL = new THREE.Color(3.2, 0.16, 0.24);
  lanes.forEach((l, i) => cars.setColorAt(i, l.out ? TAIL : HEAD));
  cars.frustumCulled = false;
  scene.add(cars);

  return {
    uniforms, cars,
    tick(s) {
      uniforms.time.value = s;
      lanes.forEach((l, i) => {
        const run = (l.at + s * l.speed) % 80, p = l.out ? 20 - run : run - 60, lane = l.out ? 0.4 : -0.4;
        if (l.alongX) m.makeScale(l.len, 0.09, 0.16).setPosition(p, ROAD_X.y + 0.04, ROAD_X.z + lane);
        else m.makeScale(0.16, 0.09, l.len).setPosition(ROAD_Z.x + lane, ROAD_Z.y + 0.04, p);
        cars.setMatrixAt(i, m);
      });
      cars.instanceMatrix.needsUpdate = true;
    },
  };
}
