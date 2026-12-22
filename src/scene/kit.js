import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const noRay = () => {};

// Cel paint: a surface is either lit or in shadow, and lamp light falls in hard-edged pools instead of a smooth ramp.
const TONES = new THREE.DataTexture(new Uint8Array([60, 60, 225, 255]), 4, 1, THREE.RedFormat);
TONES.needsUpdate = true;
const rim = { value: new THREE.Color() }; // the city's color, caught on the edges of glossy things
const CEL = `
  vec3 light = ( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse ) / max( diffuseColor.rgb, vec3( 0.02 ) );
  float level = max( max( light.r, light.g ), max( light.b, 0.001 ) ), band = log2( level ) * 1.15 + 20.0;
  float edge = clamp( fwidth( band ), 0.02, 0.5 );
  float flatLevel = exp2( ( floor( band ) + smoothstep( 0.5 - edge, 0.5 + edge, fract( band ) ) - 20.0 ) / 1.15 );
  light *= flatLevel / level * mix( vec3( 0.78, 0.8, 1.2 ), vec3( 1.05, 1.0, 0.95 ), smoothstep( 0.12, 0.6, flatLevel ) ); // shadows lean blue
  vec3 outgoingLight = light * diffuseColor.rgb + totalEmissiveRadiance;
  #ifdef GLOSS
    outgoingLight = mix( outgoingLight, rim * 1.3, step( 0.7, 1.0 - normal.z ) * step( 0.1, abs( normal.x ) ) * 0.75 );
    outgoingLight = mix( outgoingLight, vec3( 1.1 ), step( 0.972, dot( normal, normalize( vec3( -0.42, 0.72, 0.55 ) ) ) ) ); // the white blob of a drawn highlight
  #endif`;
function cel(shader) {
  shader.uniforms.rim = rim;
  shader.fragmentShader = 'uniform vec3 rim;\n' + shader.fragmentShader.replace(
    'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', CEL);
}
const toon = (color, emissive = '#000000') => {
  const m = new THREE.MeshToonMaterial({ color, emissive, gradientMap: TONES });
  m.onBeforeCompile = cel;
  return m;
};

// Box-building helpers shared by every part of the room. Everything is built from code, no models.
export function makeKit(root) {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function box(w, h, d, color, x, y, z, parent = root, emissive) {
    const r = Math.min(w, h, d, 0.32) * 0.25; // soft corners, never rounder than the thinnest side allows
    const m = new THREE.Mesh(r > 0.004 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d),
      toon(color, emissive || '#000000'));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function pod(w, h, d, r, color, x, y, z, parent = root) { // a box with fat round edges, the shape of every machine here
    return flat(new RoundedBoxGeometry(w, h, d, 6, r), color, x, y, z, parent);
  }
  function tube(points, r, color, parent = root) { // pipes and cables
    return flat(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), points.length * 8, r, 10), color, 0, 0, 0, parent);
  }
  function glowBox(w, h, d, color, x, y, z, parent = root) { // self-lit, casts no shadow
    const m = box(w, h, d, '#000000', x, y, z, parent, color);
    m.castShadow = false;
    return m;
  }
  function flat(geo, color, x, y, z, parent = root) {
    const m = new THREE.Mesh(geo, toon(color));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function point(color, intensity, dist, x, y, z, parent = root) {
    const l = new THREE.PointLight(color, intensity, dist, 1.6);
    l.position.set(x, y, z);
    parent.add(l);
    return l;
  }
  function zone(name, label) {
    const g = new THREE.Group();
    Object.assign(g.userData, { zone: name, label });
    root.add(g);
    return g;
  }
  function canvasTexture(w, h, draw, sharp = false) { // sharp: hard cell edges, for grids
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d'));
    const t = new THREE.CanvasTexture(canvas);
    if (sharp) { t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; }
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function gloss(mesh) { // lacquer, glass, chrome: a white highlight and a colored rim. For round shapes only.
    mesh.material.defines.GLOSS = '';
    return mesh;
  }
  function display(material, w, h, draw) { // the same for an unlit material with one thing to show
    let ctx, last = null;
    const map = material.map = canvasTexture(w, h, c => { ctx = c; });
    return s => { const step = Math.floor(s * 12); if (step !== last) { last = step; draw(ctx, s); map.needsUpdate = true; } };
  }
  function screen(mesh, w, h, sharp = false) { // turns a glow box into a display; play() redraws it about 15 times a second
    let ctx, last = null;
    const map = canvasTexture(w, h, c => { ctx = c; }, sharp);
    mesh.material.emissive.set('#ffffff');
    mesh.material.emissiveMap = map;
    return function play(draw, s) {
      const step = Math.floor(s * 15);
      if (last?.draw === draw && last.step === step) return;
      last = { draw, step };
      draw(ctx, s);
      map.needsUpdate = true;
    };
  }
  function steam(x, y, z, parent = root) { // four puffs rising and fading; the caller decides when it shows
    const group = new THREE.Group();
    group.position.set(x, y, z);
    parent.add(group);
    const puffs = [0, 1, 2, 3].map(() => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05),
        new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }));
      m.raycast = noRay;
      group.add(m);
      return m;
    });
    return {
      group,
      tick(s) {
        puffs.forEach((p, i) => {
          const k = (s / 2 + i / 4) % 1;
          p.position.set(Math.sin((s + i) * 2) * 0.03, k * 0.4, 0);
          p.material.opacity = 0.6 * (1 - k);
        });
      },
    };
  }
  return { root, box, pod, tube, glowBox, flat, point, zone, rnd, canvasTexture, screen, display, gloss, rim, steam };
}
