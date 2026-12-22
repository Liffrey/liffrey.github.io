import * as THREE from 'three';

// A fat-wheeled motorbike parked in the room, its rider, and a small round helper robot. All original designs.
export function build(kit) {
  const { flat, gloss, glowBox } = kit;
  const ball = new THREE.SphereGeometry(1, 28, 20);
  const v = p => new THREE.Vector3(...p);
  const root = new THREE.Group();
  kit.root.add(root);
  const blob = (parent, color, [x, y, z], [sx, sy, sz]) => { const m = flat(ball, color, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
  const tube = (parent, color, points, r) => flat(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v)), 20, r, 12), color, 0, 0, 0, parent);
  const limb = (parent, color, a, b, ra, rb) => { // a tapered sleeve with round ends
    const d = v(b).sub(v(a)), m = flat(new THREE.CylinderGeometry(rb, ra, d.length(), 16), color, 0, 0, 0, parent);
    m.position.copy(v(a)).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    blob(parent, color, a, [ra, ra, ra]);
    blob(parent, color, b, [rb, rb, rb]);
    return m;
  };
  const slice = (parent, color, points, depth, bevel, z = 0) => { // a side profile given thickness and soft edges
    const shape = new THREE.Shape().moveTo(...points[0]);
    shape.splineThru([...points.slice(1), points[0]].map(p => new THREE.Vector2(...p)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 10 }).translate(0, 0, -depth / 2);
    return flat(geo, color, 0, 0, z, parent);
  };

  // --- bike, pointing along +x ---
  const bike = new THREE.Group();
  bike.position.set(0.75, 0.02, 2.35);
  root.add(bike);
  const RED = '#e8202e', DARK = '#262a3c', STEEL = '#9aa8bc', glows = [];
  for (const x of [-1.08, 1.12]) {
    flat(new THREE.TorusGeometry(0.33, 0.2, 18, 36), DARK, x, 0.52, 0, bike);
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, t = kit.box(0.1, 0.06, 0.34, '#151826', x + Math.cos(a) * 0.52, 0.52 + Math.sin(a) * 0.52, 0, bike); t.rotation.z = a + Math.PI / 2; }
    for (const s of [-1, 1]) {
      flat(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 28).rotateX(Math.PI / 2), STEEL, x, 0.52, s * 0.13, bike);
      const ring = flat(new THREE.TorusGeometry(0.17, 0.028, 8, 28), '#000000', x, 0.52, s * 0.165, bike);
      ring.material.emissive.set('#30e8ff'); ring.castShadow = false; glows.push(ring);
      blob(bike, RED, [x, 0.52, s * 0.16], [0.08, 0.08, 0.05]);
    }
  }
  gloss(slice(bike, RED, [[-1.42, 1.12], [-1.0, 1.02], [-0.45, 0.94], [0.0, 1.1], [0.4, 1.3], [0.85, 1.22], [1.4, 0.98], [1.66, 0.7], [1.5, 0.72], [1.2, 1.0], [0.8, 0.92], [0.56, 0.62], [0.36, 0.34], [-0.35, 0.32], [-0.52, 0.6], [-0.78, 0.92], [-1.2, 1.0]], 0.3, 0.11));
  slice(bike, '#fff0d8', [[-0.25, 0.78], [0.3, 0.98], [0.72, 1.02], [0.5, 0.82], [0.1, 0.68]], 0.52, 0.02); // stripe through the body
  slice(bike, DARK, [[-1.2, 1.12], [-0.8, 1.1], [-0.4, 1.02], [-0.1, 1.1], [-0.4, 1.14], [-0.85, 1.2]], 0.24, 0.09); // seat
  for (const s of [-1, 1]) {
    blob(bike, STEEL, [0.02, 0.5, s * 0.24], [0.22, 0.2, 0.1]); // engine covers
    for (let i = 0; i < 3; i++) kit.box(0.05, 0.22, 0.06, '#5a6478', -0.3 + i * 0.09, 0.56, s * 0.27, bike);
    tube(bike, STEEL, [[0.2, 0.38, s * 0.26], [-0.3, 0.26, s * 0.34], [-0.8, 0.4, s * 0.38], [-1.2, 0.56, s * 0.38]], 0.055);
    gloss(flat(new THREE.CylinderGeometry(0.15, 0.1, 0.62, 20).rotateZ(Math.PI / 2 - 0.3), STEEL, -1.3, 0.62, s * 0.38, bike)); // fat exhausts
    const fire = flat(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 20).rotateZ(Math.PI / 2 - 0.3), '#000000', -1.61, 0.72, s * 0.38, bike);
    fire.material.emissive.set('#ff7a20'); glows.push(fire);
    tube(bike, STEEL, [[1.12, 0.52, s * 0.24], [0.98, 0.86, s * 0.24], [0.78, 1.26, s * 0.2]], 0.045); // fork
    tube(bike, DARK, [[0.72, 1.3, s * 0.08], [0.68, 1.42, s * 0.26], [0.5, 1.44, s * 0.44]], 0.04); // handlebar
    kit.box(0.2, 0.04, 0.16, STEEL, -0.02, 0.36, s * 0.42, bike);
  }
  gloss(blob(bike, '#50d0e8', [0.86, 1.3, 0], [0.32, 0.26, 0.2])); // windshield bubble
  gloss(blob(bike, RED, [1.36, 0.94, 0], [0.24, 0.2, 0.22]));
  const lamp = blob(bike, '#000000', [1.52, 0.93, 0], [0.12, 0.13, 0.15]);
  lamp.material.emissive.set('#fff2c0'); glows.push(lamp);
  const tail = glowBox(0.06, 0.08, 0.34, '#ff2040', -1.5, 1.08, 0, bike);
  glows.push(tail);

  // --- rider, sitting on it with one boot on the floor ---
  const rider = new THREE.Group();
  bike.add(rider);
  const JACKET = '#ffa01e', PANTS = '#3a4a78', SKIN = '#ffc49a', BOOT = '#f0e4cc', GLOVE = '#4a2c3c', HAIR = '#28c8a8';
  blob(rider, PANTS, [-0.5, 1.28, 0], [0.27, 0.2, 0.27]);
  for (const s of [-1, 1]) {
    const foot = s > 0 ? [0.12, 0.12, 0.72] : [-0.02, 0.44, -0.46], knee = s > 0 ? [0.12, 0.98, 0.56] : [0.14, 1.06, -0.44];
    limb(rider, PANTS, [-0.44, 1.26, s * 0.14], knee, 0.19, 0.16);
    limb(rider, PANTS, knee, [foot[0] - 0.04, foot[1] + 0.3, foot[2]], 0.16, 0.14);
    flat(new THREE.CylinderGeometry(0.19, 0.15, 0.3, 18), BOOT, foot[0] - 0.03, foot[1] + 0.2, foot[2], rider);
    blob(rider, BOOT, [foot[0] + 0.09, foot[1] + 0.03, foot[2]], [0.26, 0.15, 0.16]);
    blob(rider, '#c03a30', [foot[0] + 0.09, foot[1] - 0.06, foot[2]], [0.27, 0.06, 0.17]);
    flat(new THREE.TorusGeometry(0.17, 0.04, 8, 20).rotateX(Math.PI / 2), '#c03a30', foot[0] - 0.03, foot[1] + 0.32, foot[2], rider);
  }
  const torso = flat(new THREE.LatheGeometry([[0, 0], [0.27, 0.02], [0.3, 0.1], [0.27, 0.2], [0.34, 0.45], [0.33, 0.62], [0.2, 0.74], [0, 0.78]].map(p => new THREE.Vector2(...p)).reverse(), 28), JACKET, -0.52, 1.32, 0, rider);
  torso.scale.z = 1.1; torso.rotation.z = -0.12;
  flat(new THREE.TorusGeometry(0.27, 0.035, 10, 28).rotateX(Math.PI / 2), DARK, -0.51, 1.38, 0, rider);
  flat(new THREE.TorusGeometry(0.19, 0.09, 12, 28).rotateX(Math.PI / 2), '#fff0d8', -0.42, 2.06, 0, rider); // fleece collar
  for (const s of [-1, 1]) {
    const elbow = [-0.08, 1.52, s * 0.56], hand = [0.44, 1.5, s * 0.42];
    limb(rider, JACKET, [-0.46, 1.88, s * 0.32], elbow, 0.17, 0.14);
    limb(rider, JACKET, elbow, [0.26, 1.5, s * 0.46], 0.14, 0.13);
    blob(rider, GLOVE, hand, [0.15, 0.13, 0.13]);
    blob(rider, '#c03a30', [-0.5, 1.95, s * 0.38], [0.17, 0.12, 0.14]); // shoulder pads
  }

  const head = new THREE.Group(); // faces its own +x, turned toward the viewer
  head.position.set(-0.36, 2.42, 0);
  head.rotation.set(0, -0.72, 0);
  head.scale.setScalar(1.28);
  rider.add(head);
  blob(head, SKIN, [0, 0.03, 0], [0.33, 0.33, 0.33]);
  blob(head, SKIN, [0.07, -0.13, 0], [0.25, 0.2, 0.24]);
  blob(head, SKIN, [0.32, -0.05, 0], [0.045, 0.035, 0.035]);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.345, 28, 20, Math.PI - 0.85, 1.7, 0.95, 1.35), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
  face.material.map = kit.canvasTexture(512, 408, drawFace);
  face.position.y = 0.0; face.scale.set(1.0, 1.02, 0.99);
  face.raycast = () => {};
  head.add(face);
  for (const s of [-1, 1]) { blob(head, SKIN, [-0.02, -0.02, s * 0.33], [0.08, 0.1, 0.05]); }
  const strap = flat(new THREE.TorusGeometry(0.335, 0.035, 8, 36).rotateX(Math.PI / 2), DARK, 0, 0.17, 0, head);
  strap.rotation.z = 0.16;
  for (const s of [-1, 1]) { // goggles pushed up onto the forehead
    const rimMesh = flat(new THREE.CylinderGeometry(0.115, 0.115, 0.09, 24).rotateZ(Math.PI / 2), STEEL, 0.31, 0.23, s * 0.12, head);
    rimMesh.rotation.set(0, -s * 0.3, 0.3);
    gloss(blob(head, '#38d8f0', [0.345, 0.24, s * 0.128], [0.05, 0.09, 0.09]));
  }
  // hair: big drawn spikes sweeping up and back
  const spike = (dir, at, len, w) => {
    const m = flat(new THREE.ConeGeometry(w, len, 7).translate(0, len * 0.42, 0), HAIR, ...at, head);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v(dir).normalize());
    m.scale.z = 0.8;
  };
  blob(head, HAIR, [-0.07, 0.13, 0], [0.33, 0.29, 0.345]);
  [[[0.25, 1, 0.1], [0.12, 0.3, 0.02], 0.52, 0.15], [[-0.15, 1, 0.45], [0, 0.3, 0.14], 0.56, 0.16], [[-0.15, 1, -0.45], [0, 0.3, -0.14], 0.54, 0.16],
    [[-0.6, 0.9, 0.1], [-0.12, 0.28, 0], 0.62, 0.18], [[-0.5, 0.45, 0.9], [-0.1, 0.16, 0.22], 0.5, 0.15], [[-0.5, 0.45, -0.9], [-0.1, 0.16, -0.22], 0.5, 0.15],
    [[-1, 0.45, 0.35], [-0.22, 0.12, 0.1], 0.56, 0.17], [[-1, 0.4, -0.35], [-0.22, 0.12, -0.1], 0.56, 0.17], [[-1, -0.1, 0.25], [-0.24, -0.02, 0.12], 0.42, 0.14],
    [[-1, -0.1, -0.25], [-0.24, -0.02, -0.12], 0.42, 0.14], [[-0.2, 0, 1], [-0.06, 0.02, 0.27], 0.26, 0.1], [[0.7, 0.75, 0.35], [0.2, 0.3, 0.1], 0.34, 0.1], [[0.7, 0.75, -0.3], [0.2, 0.3, -0.1], 0.3, 0.1]]
    .forEach(a => spike(...a));
  const scarf = [tube(rider, '#c8203a', [[-0.62, 2.0, 0.05], [-0.95, 2.02, 0.12], [-1.25, 1.88, 0.05], [-1.55, 1.92, 0.16]], 0.07), tube(rider, '#c8203a', [[-0.62, 1.98, -0.04], [-0.92, 1.88, -0.1], [-1.15, 1.7, -0.04], [-1.36, 1.68, -0.12]], 0.06)];
  scarf.forEach(m => m.scale.z = 1.4);

  // --- helper robot, floating beside the desk ---
  const robot = new THREE.Group();
  robot.position.set(3.0, 1.2, 1.1);
  robot.rotation.y = -0.6;
  root.add(robot);
  gloss(blob(robot, '#f4ecdc', [0, 0, 0], [0.36, 0.34, 0.36]));
  flat(new THREE.TorusGeometry(0.355, 0.035, 8, 36).rotateX(Math.PI / 2), RED, 0, -0.06, 0, robot);
  blob(robot, DARK, [0.25, 0.06, 0], [0.14, 0.17, 0.19]);
  const eye = blob(robot, '#000000', [0.36, 0.07, 0], [0.05, 0.085, 0.085]);
  eye.material.emissive.set('#40f0ff'); glows.push(eye);
  for (const s of [-1, 1]) { blob(robot, STEEL, [0, 0, s * 0.36], [0.1, 0.1, 0.06]); limb(robot, STEEL, [0, -0.04, s * 0.42], [0.16, -0.24, s * 0.44], 0.035, 0.035); blob(robot, RED, [0.18, -0.28, s * 0.44], [0.07, 0.07, 0.07]); }
  tube(robot, STEEL, [[0, 0.32, 0], [-0.02, 0.46, 0], [-0.08, 0.56, 0]], 0.018);
  blob(robot, RED, [-0.08, 0.58, 0], [0.06, 0.06, 0.06]);
  const jet = flat(new THREE.ConeGeometry(0.1, 0.22, 16).rotateX(Math.PI), '#000000', 0, -0.44, 0, robot);
  jet.material.emissive.set('#ff9a30'); glows.push(jet);
  robot.traverse(o => { o.castShadow = false; });

  return {
    tick(s, motion) {
      glows.forEach(g => { g.material.emissiveIntensity = 2.2; });
      if (!motion) return;
      torso.scale.y = 1 + Math.sin(s * 1.8) * 0.012;
      head.position.y = 2.42 + Math.sin(s * 1.8) * 0.01;
      head.rotation.z = Math.sin(s * 0.5) * 0.03;
      robot.position.y = 1.2 + Math.sin(s * 1.4) * 0.09;
      robot.rotation.y = -0.6 + Math.sin(s * 0.35) * 0.35;
      jet.scale.y = 1 + Math.sin(s * 31) * 0.2;
    },
  };
}

// Sharp eyes, heavy brows and a lopsided grin, drawn flat like on a cel.
function drawFace(ctx) {
  const INK = '#1a0c14';
  ctx.lineJoin = ctx.lineCap = 'round';
  for (const m of [-1, 1]) {
    ctx.save();
    ctx.translate(256 + m * 88, 170);
    ctx.scale(m, 1);
    ctx.beginPath();
    ctx.moveTo(-52, -14); ctx.lineTo(46, -46); ctx.quadraticCurveTo(62, 10, 34, 58); ctx.lineTo(-28, 58); ctx.quadraticCurveTo(-48, 30, -52, -14);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(-10, 14, 21, 44, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(-16, -6, 8, 13, 0, 0, 7); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(-56, -14); ctx.lineTo(52, -48); ctx.stroke();
    ctx.fillStyle = '#0e6a5c'; ctx.beginPath(); // brow
    ctx.moveTo(-64, -42); ctx.lineTo(58, -92); ctx.lineTo(70, -70); ctx.lineTo(-54, -20); ctx.fill();
    ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(204, 318); ctx.quadraticCurveTo(262, 344, 322, 300); ctx.lineTo(332, 286); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(244, 356); ctx.lineTo(276, 354); ctx.stroke();
}
