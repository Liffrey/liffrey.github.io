import * as THREE from 'three';

// Desk, monitor with code, keyboard, headphones, desk lamp, RGB case, chair, shelf with server, robot and books.
export function build(kit) {
  const { box, pod, tube, gloss, glowBox, flat, point, rnd } = kit;
  const tech = kit.zone('tech', 'Tech');
  pod(2.9, 0.17, 1.24, 0.08, '#e8963c', 1.4, 1.4, -3.33, tech);
  pod(0.72, 0.95, 0.9, 0.12, '#c8703a', 2.3, 0.85, -3.4, tech);
  for (const y of [0.62, 0.92, 1.18]) box(0.5, 0.05, 0.05, '#ffe0a0', 2.3, y, -2.94, tech);
  for (const z of [-3.8, -2.88]) flat(new THREE.CylinderGeometry(0.08, 0.06, 1.33, 16), '#5a6478', 0.14, 0.67, z, tech);
  flat(new THREE.CylinderGeometry(0.3, 0.34, 0.08, 24), '#c8c0b0', 1.2, 1.52, -3.6, tech);
  pod(0.3, 0.3, 0.3, 0.08, '#c8c0b0', 1.2, 1.65, -3.7, tech);
  pod(1.64, 1.04, 0.5, 0.16, '#b4a68c', 1.2, 2.2, -3.75, tech);
  pod(1.46, 0.86, 0.1, 0.045, '#1c1a2c', 1.2, 2.2, -3.52, tech);
  tube([[0.2, 1.5, -3.75], [0.05, 1.0, -3.8], [0.1, 0.3, -3.7], [0.6, 0.05, -3.5], [2.6, 0.05, -2.9], [3.0, 0.2, -3.0]], 0.035, '#262a3c', tech);
  glowBox(1.35, 0.75, 0.02, '#1a4a6a', 1.2, 2.2, -3.455, tech);
  const CODE = ['#7ad0ff', '#ff9ad0', '#a0ff8a', '#ffd27a'], code = [];
  for (let i = 0; i < 7; i++) {
    const w = 0.25 + rnd() * 0.7, ind = (i % 3) * 0.1;
    const line = glowBox(w, 0.04, 0.01, CODE[i % 4], 0.6 + ind + w / 2, 2.48 - i * 0.09, -3.44, tech);
    line.userData.left = 0.6 + ind;
    line.userData.w = w;
    code.push(line);
  }
  box(0.9, 0.05, 0.3, '#a8a8b8', 1.2, 1.5, -3.0, tech);
  box(0.1, 0.04, 0.16, '#a8a8b8', 1.85, 1.5, -3.0, tech);
  flat(new THREE.CylinderGeometry(0.08, 0.07, 0.2, 20), '#f0f0f0', 2.55, 1.59, -2.95, tech);
  flat(new THREE.TorusGeometry(0.05, 0.018, 8, 16), '#f0f0f0', 2.65, 1.59, -2.95, tech);
  box(0.04, 0.4, 0.04, '#333333', 0.35, 1.67, -3.6, tech);
  const phones = flat(new THREE.TorusGeometry(0.14, 0.035, 10, 20, Math.PI), '#e05050', 0.35, 1.8, -3.6, tech);
  phones.rotation.y = Math.PI / 2;
  box(0.25, 0.05, 0.25, '#333333', 2.5, 1.5, -3.65, tech);
  box(0.04, 0.5, 0.04, '#333333', 2.5, 1.75, -3.65, tech);
  const head = box(0.3, 0.12, 0.2, '#e0b040', 2.38, 2.0, -3.5, tech); head.castShadow = false;
  head.material.emissive.set('#604010');
  const deskLamp = new THREE.SpotLight('#ffd08a', 9, 4, 0.75, 0.5, 1.5);
  deskLamp.position.set(2.3, 1.93, -3.4); deskLamp.target.position.set(1.7, 1.45, -3.0);
  deskLamp.castShadow = true; deskLamp.shadow.mapSize.set(512, 512); deskLamp.shadow.bias = -0.002;
  tech.add(deskLamp, deskLamp.target);
  pod(0.6, 1.26, 1.05, 0.16, '#3a4468', 3.38, 0.64, -3.3, tech);
  pod(0.36, 0.1, 0.7, 0.045, '#262a3c', 3.38, 1.29, -3.3, tech);
  const rgb = [0.88, 0.4].map(y => { // two fans
    flat(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 24).rotateZ(Math.PI / 2), '#14141f', 3.685, y, -3.3, tech);
    const ring = flat(new THREE.TorusGeometry(0.17, 0.03, 10, 28).rotateY(Math.PI / 2), '#000000', 3.71, y, -3.3, tech);
    ring.castShadow = false;
    return ring;
  });
  rgb.push(glowBox(0.4, 0.04, 0.03, '#ff00ff', 3.38, 1.02, -2.77, tech));
  const rgbLight = point('#ff00ff', 2, 3, 3.9, 0.7, -3.0, tech);
  flat(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 14), '#9aa8bc', 1.3, 0.45, -2.2, tech);
  gloss(flat(new THREE.CylinderGeometry(0.2, 0.42, 0.12, 28), '#9aa8bc', 1.3, 0.08, -2.2, tech));
  pod(0.86, 0.2, 0.84, 0.09, '#e03048', 1.3, 0.85, -2.2, tech);
  pod(0.8, 0.86, 0.2, 0.09, '#e03048', 1.3, 1.36, -1.78, tech);
  pod(0.5, 0.5, 0.08, 0.035, '#fff0d8', 1.3, 1.38, -1.68, tech);
  pod(1.24, 0.09, 0.38, 0.04, '#e8963c', 3.3, 2.59, -3.8, tech);
  box(0.3, 0.2, 0.25, '#2f6f3f', 2.95, 2.73, -3.8, tech);
  const leds = [0, 1, 2].map(i => glowBox(0.03, 0.03, 0.01, '#40ff60', 2.88 + i * 0.07, 2.73, -3.67, tech));
  box(0.14, 0.18, 0.12, '#b0b8c0', 3.35, 2.72, -3.8, tech);
  box(0.12, 0.1, 0.1, '#b0b8c0', 3.35, 2.86, -3.8, tech);
  glowBox(0.03, 0.02, 0.01, '#40d0ff', 3.32, 2.87, -3.745, tech);
  glowBox(0.03, 0.02, 0.01, '#40d0ff', 3.38, 2.87, -3.745, tech);
  for (let i = 0; i < 3; i++) box(0.12, 0.3, 0.22, ['#c05050', '#5070c0', '#d0b040'][i], 3.65 + i * 0.13, 2.78, -3.82, tech);
  point('#5ab0e0', 3, 4, 1.2, 2.2, -3.0, tech);
  const coffee = kit.steam(2.55, 1.7, -2.95, tech);

  const hue = new THREE.Color();
  return {
    zone: tech, deskLamp, head, code,
    // morning: coffee steams and code is being typed, line by line
    tick(s, routine, motion) {
      const morning = routine === 'morning' && motion;
      coffee.group.visible = morning;
      if (morning) coffee.tick(s);
      const t = s % (code.length * 0.5 + 2);
      code.forEach((line, i) => {
        const k = morning ? Math.min(1, Math.max(0, (t - i * 0.5) / 0.5)) : 1;
        line.visible = k > 0;
        line.scale.x = Math.max(k, 0.001);
        line.position.x = line.userData.left + line.userData.w * k / 2; // grows from its left edge
      });
      hue.setHSL((s * 0.08) % 1, 1, 0.5);
      rgb.forEach(m => m.material.emissive.copy(hue));
      rgbLight.color.copy(hue);
      leds.forEach((l, i) => l.material.emissiveIntensity = !motion || (Math.floor(s * 3 + i * 1.3) % 3) ? 1 : 0.1);
    },
  };
}
