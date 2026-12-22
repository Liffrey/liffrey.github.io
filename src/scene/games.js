import * as THREE from 'three';
import { drawRace, drawFilm, drawInvaders } from './screens.js';

// TV and console, game boxes, arcade cabinet, neon sign, rug, controllers, beanbag with a sleeping cat.
export function build(kit) {
  const { box, pod, tube, glowBox, flat, point } = kit;
  const games = kit.zone('games', 'Games');
  pod(2.3, 0.6, 0.8, 0.2, '#5a4a90', -2.3, 0.32, -3.5, games);
  for (const x of [-2.95, -1.65]) { box(0.9, 0.3, 0.03, '#453a74', x, 0.33, -3.09, games); box(0.24, 0.05, 0.05, '#ffb840', x, 0.38, -3.07, games); }
  pod(2.16, 1.32, 0.42, 0.18, '#b4a68c', -2.3, 1.38, -3.72, games); // a fat old tube set, still the best picture in the house
  pod(1.94, 1.12, 0.1, 0.045, '#1c1a2c', -2.3, 1.38, -3.53, games);
  for (const s of [-1, 1]) tube([[-2.3 + s * 0.08, 2.02, -3.75], [-2.3 + s * 0.22, 2.24, -3.75], [-2.3 + s * 0.42, 2.44, -3.75]], 0.02, '#9aa8bc', games);
  tube([[-1.3, 0.75, -3.7], [-1.1, 0.4, -3.6], [-1.0, 0.05, -3.5], [-0.5, 0.05, -3.6], [0.2, 0.05, -3.7]], 0.035, '#262a3c', games);
  const tv = glowBox(1.8, 1.0, 0.02, '#ffffff', -2.3, 1.38, -3.46, games);
  const playTv = kit.screen(tv, 320, 180);
  pod(0.5, 0.14, 0.36, 0.06, '#c8c8d4', -1.6, 0.69, -3.3, games);
  glowBox(0.05, 0.03, 0.02, '#40a0ff', -1.45, 0.69, -3.11, games);
  for (let i = 0; i < 4; i++) box(0.06, 0.3, 0.22, ['#d04040', '#40a040', '#4060d0', '#e0c040'][i], -3.3 + i * 0.08, 0.77, -3.3, games);
  const tvLight = point('#ff5c9a', 4, 6, -2.3, 1.3, -2.7, games);
  const NEON = '#ff3048', neon = [];
  neon.push(glowBox(0.06, 0.8, 0.04, NEON, -2.65, 3.0, -3.97, games));
  const n1 = glowBox(0.81, 0.06, 0.04, NEON, -2.3, 3.2, -3.97, games); n1.rotation.z = -0.519; neon.push(n1);
  const n2 = glowBox(0.81, 0.06, 0.04, NEON, -2.3, 2.8, -3.97, games); n2.rotation.z = 0.519; neon.push(n2);
  const neonLight = point(NEON, 3, 4.5, -2.3, 3.0, -3.4, games);
  pod(0.82, 2.06, 0.84, 0.16, '#e03048', -3.58, 1.04, -2.3, games);
  pod(0.5, 0.36, 0.9, 0.12, '#ffb830', -3.4, 1.86, -2.3, games);
  flat(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 28).rotateX(Math.PI / 2), '#ffb830', -3.6, 0.7, -1.87, games);
  flat(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 28).rotateX(Math.PI / 2), '#fff0d8', -3.6, 0.7, -1.865, games);
  const marquee = glowBox(0.05, 0.25, 0.7, '#ff7ab0', -3.13, 1.86, -2.3, games);
  const arcadeScreen = glowBox(0.04, 0.5, 0.6, '#ffffff', -3.18, 1.4, -2.3, games);
  const playArcade = kit.screen(arcadeScreen, 48, 40, true);
  pod(0.42, 0.14, 0.8, 0.06, '#2a2a40', -3.05, 1.0, -2.3, games);
  glowBox(0.05, 0.03, 0.05, '#ff4040', -2.96, 1.09, -2.15, games);
  glowBox(0.05, 0.03, 0.05, '#ffe040', -2.96, 1.09, -2.05, games);
  box(0.03, 0.14, 0.03, '#111111', -3.0, 1.12, -2.5, games);
  flat(new THREE.SphereGeometry(0.05, 14, 10), '#ff3040', -3.0, 1.22, -2.5, games);
  point('#40f0b0', 3, 4, -2.7, 1.4, -2.3, games);
  box(3.0, 0.03, 2.4, '#c8a060', -1.6, 0.015, -1.0, games);
  const rug = box(2.8, 0.04, 2.2, '#ffffff', -1.6, 0.02, -1.0, games);
  rug.material.map = kit.canvasTexture(560, 440, ctx => {
    ctx.fillStyle = '#27407c';
    ctx.fillRect(0, 0, 560, 440);
    [[330, '#1d2f60'], [250, '#e8dcc0'], [232, '#c8283a'], [150, '#e8dcc0'], [132, '#27407c'], [60, '#ffb84a']].forEach(([r, c]) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(400, 330, r, 0, 7);
      ctx.fill();
    });
  });
  box(0.35, 0.07, 0.2, '#1a1a1a', -0.9, 0.07, -0.6, games);
  box(0.35, 0.07, 0.2, '#f0f0f0', -2.3, 0.07, -1.7, games).rotation.y = 0.6;
  // beanbag: a sagging outline spun around, with a dent where the cat sleeps
  flat(new THREE.LatheGeometry([[0, 0], [0.5, 0.01], [0.66, 0.12], [0.68, 0.26], [0.58, 0.48], [0.44, 0.64], [0.3, 0.68], [0, 0.62]]
    .map(p => new THREE.Vector2(...p)).reverse(), 32), '#c8283a', -2.75, 0.02, 2.0, games);
  const cat = new THREE.Group(); cat.position.set(-2.75, 0.66, 2.0); games.add(cat);
  const FUR = '#e8923a', ball = new THREE.SphereGeometry(1, 20, 14);
  const blob = (sx, sy, sz, color, x, y, z) => { const m = flat(ball, color, x, y, z, cat); m.scale.set(sx, sy, sz); return m; };
  blob(0.34, 0.2, 0.27, FUR, -0.04, 0.14, 0);
  blob(0.17, 0.15, 0.17, FUR, 0.22, 0.17, 0.17); // head, resting on the edge of the bag
  blob(0.07, 0.05, 0.08, '#fff0d8', 0.32, 0.13, 0.25);
  for (const [x, z] of [[0.13, 0.25], [0.28, 0.09]]) flat(new THREE.ConeGeometry(0.06, 0.12, 4), FUR, x, 0.33, z, cat);
  for (const [x, z] of [[0.27, 0.32], [0.37, 0.19]]) blob(0.022, 0.008, 0.022, '#2a1420', x, 0.2, z); // closed eyes
  const tail = flat(new THREE.TorusGeometry(0.29, 0.05, 10, 24, 2.6), '#c86a24', -0.04, 0.07, 0.02, cat);
  tail.rotation.set(Math.PI / 2, 0, -0.5);
  for (const x of [-0.16, -0.04, 0.08]) blob(0.025, 0.17, 0.22, '#c86a24', x, 0.175, 0);

  return {
    zone: games, tv, tvLight, arcadeScreen, marquee,
    // evening: a game on the TV and the arcade in attract mode; night: a film with bands; otherwise the TV is off
    tick(s, routine, motion) {
      const evening = routine === 'evening', night = routine === 'night';
      const flicker = motion ? 0.9 + Math.sin(s * 11) * 0.07 + Math.random() * 0.06 : 0.95, still = 6; // still: a good-looking moment to freeze on
      if (evening || night) playTv(evening ? drawRace : drawFilm, motion ? s : still);
      tv.material.emissive.set(evening || night ? '#ffffff' : '#000000');
      tv.material.emissiveIntensity = 1.5 * flicker;
      tvLight.color.set(evening ? '#ff4a9a' : '#ff5030');
      tvLight.intensity = evening || night ? 3.5 * flicker : 0;
      playArcade(drawInvaders, motion ? s : still);
      arcadeScreen.material.emissive.set('#ffffff'); // a hover glow would otherwise reset it
      arcadeScreen.material.emissiveIntensity = evening ? 1.8 : 0.9;
      marquee.material.emissiveIntensity = evening && motion && Math.floor(s * 2) % 2 ? 0.3 : 1;
      const buzz = motion && Math.random() < 0.015 ? 0.25 : 1;
      neon.forEach(n => n.material.emissiveIntensity = 2.6 * buzz);
      neonLight.intensity = 3 * buzz;
      if (motion) cat.scale.y = 1 + Math.sin(s * 2.2) * 0.04;
    },
  };
}
