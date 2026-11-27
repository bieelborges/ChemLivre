// ============================================================
// base.ts — peças comuns das cenas 3D do laboratório (Three.js).
// Materiais (vidro, líquido, plástico, metal), formas (caixa com cantos
// arredondados, cilindro entre dois pontos) e texturas desenhadas em
// <canvas> (azulejos, piso, telas). Vem do protótipo da titulação
// (testes/laboratorio-titulacao/js/cena.js), agora em TypeScript.
// Unidade de todas as cenas: CENTÍMETRO. Tampo da bancada em y = 0.
// ============================================================
import * as THREE from 'three';

/** Textura desenhada num <canvas> (rótulos, telas, escalas). */
export function canvasTex(w: number, h: number, desenhar: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  desenhar(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { tex, canvas, ctx };
}

/** Caixa com cantos arredondados (base em y = 0, centrada em x e z). */
export function caixaArred(w: number, h: number, d: number, r = 0.8, bevel = 0.25) {
  const s = new THREE.Shape();
  const W = w - 2 * bevel;
  const D = d - 2 * bevel;
  const x = -W / 2;
  const y = -D / 2;
  const rr = Math.min(r, W / 2, D / 2);
  s.moveTo(x + rr, y);
  s.lineTo(x + W - rr, y);
  s.quadraticCurveTo(x + W, y, x + W, y + rr);
  s.lineTo(x + W, y + D - rr);
  s.quadraticCurveTo(x + W, y + D, x + W - rr, y + D);
  s.lineTo(x + rr, y + D);
  s.quadraticCurveTo(x, y + D, x, y + D - rr);
  s.lineTo(x, y + rr);
  s.quadraticCurveTo(x, y, x + rr, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 8 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}

/** Cilindro que liga o ponto a ao ponto b (feixes de luz, hastes, cabos). */
export function cilindroEntre(a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material, seg = 10) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), seg, 1, true), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}

/** Borda clara do vidro (efeito Fresnel): mais forte onde a superfície fica de lado para o olho. */
const fresnelMat = (intens = 0.85, pot = 2.4) =>
  new THREE.ShaderMaterial({
    uniforms: { uCor: { value: new THREE.Color(0xe6f0ff) }, uInt: { value: intens }, uPot: { value: pot } },
    vertexShader:
      'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader:
      'uniform vec3 uCor; uniform float uInt; uniform float uPot; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPot); gl_FragColor = vec4(uCor * f * uInt, 1.0); }',
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

const vidroFisico = (tint: THREE.ColorRepresentation = 0xffffff, opacity = 0.1) =>
  new THREE.MeshPhysicalMaterial({
    color: tint,
    metalness: 0,
    roughness: 0.04,
    transparent: true,
    opacity,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 2.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

/** Vidro = corpo quase invisível com reflexos + borda clara. Leve e funciona com líquido dentro. */
export function vidro(geo: THREE.BufferGeometry, { tint = 0xffffff as THREE.ColorRepresentation, opacity = 0.1, fresnel = 0.85 } = {}) {
  const g = new THREE.Group();
  const a = new THREE.Mesh(geo, vidroFisico(tint, opacity));
  const b = new THREE.Mesh(geo, fresnelMat(fresnel));
  a.renderOrder = 4;
  b.renderOrder = 5;
  g.add(a, b);
  return g;
}

export const fosco = (cor: THREE.ColorRepresentation, rough = 0.6, metal = 0) => new THREE.MeshStandardMaterial({ color: cor, roughness: rough, metalness: metal });
export const metal = (cor: THREE.ColorRepresentation = '#b8c0c9', rough = 0.3) => new THREE.MeshStandardMaterial({ color: cor, roughness: rough, metalness: 0.9 });

/** Líquido: grava profundidade para o vidro de trás não "furar" a solução. */
export function liquidoMat(hex = '#eaf2ff', opacity = 0.35) {
  return new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.08, metalness: 0, transparent: true, opacity, depthWrite: true, envMapIntensity: 0.9, clearcoat: 0.6 });
}

// ---------- texturas da sala ----------
export function texAzulejos() {
  const { tex } = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c9cfd6';
    ctx.fillRect(0, 0, w, h);
    const n = 4;
    const t = w / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const v = 236 + ((i * 7 + j * 13) % 9) - 4;
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
        ctx.fillRect(i * t + 3, j * t + 3, t - 6, t - 6);
      }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function texPiso() {
  const { tex } = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9aa1a9';
    ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) {
      const v = 140 + Math.floor(Math.random() * 40);
      ctx.fillStyle = `rgba(${v},${v + 3},${v + 6},0.35)`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    ctx.strokeStyle = 'rgba(60,66,74,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Interpolação suave (entra e sai devagar) para animações. */
export const easeIO = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
