import * as THREE from 'three';

const vertexShader = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const pass = (uniforms, fragmentShader, extra) => new THREE.ShaderMaterial({
  uniforms, vertexShader, fragmentShader: 'varying vec2 vUv;' + fragmentShader, depthTest: false, depthWrite: false, ...extra });

// The scene is drawn once (with MSAA). Then bright light is blurred into a glow, and the picture is shown with a dark
// outline wherever the depth jumps or bends. The camera is orthographic, so depth is linear: flat surfaces have zero
// second difference, edges and creases do not. Alpha is the outline strength (the city fades its own in the haze).
export function makePost(renderer) {
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  rt.depthTexture = new THREE.DepthTexture(1, 1);
  const glow = Array.from({ length: 5 }, () => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }));

  const src = { value: null }, texel = { value: new THREE.Vector2() }, cut = { value: 0 };
  const down = pass({ src, texel, cut }, `
    uniform sampler2D src; uniform vec2 texel; uniform float cut;
    vec3 S(float x, float y) { vec3 c = min(texture2D(src, vUv + vec2(x, y) * texel).rgb, 6.0); return c * smoothstep(cut, cut + 0.6, max(c.r, max(c.g, c.b)) + step(cut, 0.0)); }
    void main() { gl_FragColor = vec4((S(-1.0, -1.0) + S(1.0, -1.0) + S(-1.0, 1.0) + S(1.0, 1.0)) * 0.25, 1.0); }`);
  const up = pass({ src, texel }, `
    uniform sampler2D src; uniform vec2 texel;
    vec3 S(float x, float y) { return texture2D(src, vUv + vec2(x, y) * texel).rgb; }
    void main() { gl_FragColor = vec4((S(0.0, 0.0) * 4.0 + (S(-1.0, 0.0) + S(1.0, 0.0) + S(0.0, -1.0) + S(0.0, 1.0)) * 2.0
      + S(-1.0, -1.0) + S(1.0, -1.0) + S(-1.0, 1.0) + S(1.0, 1.0)) / 16.0, 1.0); }`,
  { blending: THREE.AdditiveBlending, transparent: true });
  const show = pass({
    tColor: { value: rt.texture }, tDepth: { value: rt.depthTexture }, tGlow: { value: glow[0].texture },
    step: { value: new THREE.Vector2(1, 1) }, range: { value: 1 },
  }, `
    uniform sampler2D tColor, tDepth, tGlow; uniform vec2 step; uniform float range;
    vec2 at;
    float D(vec2 o) { return texture2D(tDepth, at + o * step).r; }
    float bend(float r) { return range * abs(D(vec2(r, 0.0)) + D(vec2(-r, 0.0)) + D(vec2(0.0, r)) + D(vec2(0.0, -r)) - 4.0 * D(vec2(0.0))); }
    vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    void main() {
      vec4 raw = texture2D(tColor, vUv);
      // pen lines: thin along creases, heavy around silhouettes, and never perfectly straight
      vec2 p = vUv / step;
      at = vUv + step * 0.7 * vec2(sin(p.y * 0.045 + sin(p.x * 0.021) * 2.0), sin(p.x * 0.05 + sin(p.y * 0.017) * 2.0));
      float ink = max(0.85 * smoothstep(0.008, 0.034, bend(1.0)), smoothstep(0.35, 0.7, bend(1.9)));
      vec3 c = mix(raw.rgb, vec3(0.006, 0.002, 0.012), 0.96 * clamp(raw.a, 0.0, 1.0) * ink);
      c += texture2D(tGlow, vUv).rgb * 0.2;
      vec2 v = vUv - 0.5;
      c = pow(aces(c * 1.15 * (1.0 - 0.7 * dot(v, v))), vec3(1.0 / 2.2));
      float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5; // hides banding in the haze
      gl_FragColor = vec4(c + noise / 128.0, 1.0);
    }`);

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), show);
  const postScene = new THREE.Scene();
  postScene.add(quad);
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  function draw(material, from, to) {
    if (from) { src.value = from.texture; texel.value.set(1 / from.width, 1 / from.height); }
    quad.material = material;
    renderer.setRenderTarget(to);
    renderer.render(postScene, postCam);
  }

  return {
    // line: outline half-width in drawing-buffer pixels
    setSize(w, h, line = 1) {
      rt.setSize(w, h);
      glow.forEach((g, i) => g.setSize(Math.max(1, w >> (i + 1)), Math.max(1, h >> (i + 1))));
      show.uniforms.step.value.set(line / w, line / h);
    },
    render(scene, cam) {
      show.uniforms.range.value = cam.far - cam.near;
      renderer.setRenderTarget(rt);
      renderer.render(scene, cam);
      cut.value = 1.3;
      glow.forEach((g, i) => { draw(down, i ? glow[i - 1] : rt, g); cut.value = 0; });
      renderer.autoClear = false; // the way back up adds each blur onto the sharper one
      for (let i = glow.length - 1; i > 0; i--) draw(up, glow[i], glow[i - 1]);
      renderer.autoClear = true;
      draw(show, null, null);
    },
  };
}
