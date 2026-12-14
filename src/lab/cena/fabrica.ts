// ============================================================
// fabrica.ts — parte GENÉRICA da bancada 3D (renderer, sala, bancada,
// câmera, toque, destaque, foco, rótulos). Não conhece nenhum aparelho:
// cada bancada monta suas peças (interface Peca) e registra visões.
// Unidade: cm. Tampo da bancada em y = 0.
// ============================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { caixaArred, easeIO, fosco, texAzulejos, texPiso } from './base';

/** Uma peça 3D autônoma (aparelho ou vidraria) que a fábrica sabe colocar na bancada. */
export interface Peca {
  grupo: THREE.Group;
  /** objetos tocáveis, por nome de alvo */
  alvos: Record<string, THREE.Object3D>;
  atualizar?(dt: number): void;
  destruir?(): void;
}

export interface Visao {
  pos: THREE.Vector3;
  alvo: THREE.Vector3;
}
export const V = (p: [number, number, number], a: [number, number, number]): Visao => ({ pos: new THREE.Vector3(...p), alvo: new THREE.Vector3(...a) });

// ---------------- lógica pura (testável sem WebGL) ----------------
export function criarRegistroDeVisoes() {
  const mapa = new Map<string, () => Visao>();
  return {
    registrar(nome: string, fn: () => Visao) {
      mapa.set(nome, fn);
    },
    tem: (nome: string) => mapa.has(nome),
    nomes: () => [...mapa.keys()],
    /** visão pedida; se não existir, cai na 'geral' (obrigatória) */
    obter(nome: string): Visao {
      const fn = mapa.get(nome) ?? mapa.get('geral');
      if (!fn) throw new Error("fabrica: visão 'geral' não registrada");
      return fn();
    },
  };
}

export function criarTweens() {
  const anims: { t: number; dur: number; update: (k: number) => void; done?: () => void }[] = [];
  return {
    tween(dur: number, update: (k: number) => void) {
      return new Promise<void>((res) => anims.push({ t: 0, dur, update, done: res }));
    },
    passo(dt: number) {
      for (let i = anims.length - 1; i >= 0; i--) {
        const a = anims[i];
        a.t += dt;
        const k = Math.min(1, a.t / a.dur);
        a.update(k);
        if (k >= 1) {
          anims.splice(i, 1);
          a.done?.();
        }
      }
    },
    pendentes: () => anims.length,
  };
}

/** Portas do armário: quantidade e posição x para a largura do tampo (156 cm → 4 portas em −55,5…55,5). */
export function portasDoArmario(largura: number, centroX: number): number[] {
  const n = Math.max(1, Math.round((largura - 8) / 37));
  return Array.from({ length: n }, (_, i) => centroX + (i - (n - 1) / 2) * 37);
}

// ---------------- fábrica ----------------
export interface OpcoesFabrica {
  /** tampo da bancada (padrão = bancada 1) */
  tampo?: { largura?: number; centroX?: number; centroZ?: number };
}

export interface GanchoPonteiro {
  /** devolve true para "pegar" o gesto (desliga a câmera e captura o ponteiro) */
  down(alvo: string | null, ev: PointerEvent): boolean;
  move(ev: PointerEvent): void;
  /** fim de um gesto pego; dist = pixels percorridos */
  up(ev: PointerEvent, dist: number): void;
}

export function criarFabricaDeCena(container: HTMLElement, opcoes: OpcoesFabrica = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const leve = container.clientWidth < 700; // celular: sem sombras e menos pixels
  renderer.shadowMap.enabled = !leve;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, leve ? 1.25 : 2));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);
  const rotulos = new CSS2DRenderer();
  rotulos.domElement.className = 'camada-rotulos';
  container.appendChild(rotulos.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#dfe4ea');
  scene.fog = new THREE.Fog('#dfe4ea', 260, 520);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(leve ? 55 : 40, 1, 0.5, 1200);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 4;
  controls.maxDistance = 190;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.screenSpacePanning = true;

  // luzes
  scene.add(new THREE.HemisphereLight('#f4f7fb', '#5a5f68', 0.55));
  const sol = new THREE.DirectionalLight('#ffffff', 2.1);
  sol.position.set(50, 140, 80);
  sol.castShadow = !leve;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -95, right: 95, top: 70, bottom: -60, near: 10, far: 400 });
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.02;
  scene.add(sol);
  const preench = new THREE.DirectionalLight('#dce8ff', 0.5);
  preench.position.set(-80, 60, 40);
  scene.add(preench);

  // ---------------- alvos tocáveis ----------------
  const pickaveis: THREE.Object3D[] = [];
  const objetos: Record<string, THREE.Object3D> = {};
  const marcar = (obj: THREE.Object3D, nome: string) => {
    obj.userData.alvo = nome;
    objetos[nome] = obj;
    pickaveis.push(obj);
    return obj;
  };
  const sombra = (o: THREE.Object3D) => {
    o.traverse((m) => {
      const mesh = m as THREE.Mesh;
      if (mesh.isMesh && !(mesh.material as THREE.Material).transparent) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return o;
  };

  // ---------------- sala e bancada ----------------
  const largura = opcoes.tampo?.largura ?? 156;
  const cx = opcoes.tampo?.centroX ?? 0;
  const cz = opcoes.tampo?.centroZ ?? -7;
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(600, 400), new THREE.MeshStandardMaterial({ map: texPiso(), roughness: 0.8 }));
  (piso.material as THREE.MeshStandardMaterial).map!.repeat.set(10, 7);
  piso.rotation.x = -Math.PI / 2;
  piso.position.y = -90;
  piso.receiveShadow = true;
  scene.add(piso);
  const azulejo = texAzulejos();
  azulejo.repeat.set(10, 150 / 40);
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(400, 150), new THREE.MeshStandardMaterial({ map: azulejo, roughness: 0.35 }));
  parede.position.set(0, -15, -40);
  parede.receiveShadow = true;
  scene.add(parede);
  const paredeSup = new THREE.Mesh(new THREE.PlaneGeometry(400, 160), fosco('#e8ebef', 0.9));
  paredeSup.position.set(0, 140, -40);
  scene.add(paredeSup);
  const tampo = new THREE.Mesh(caixaArred(largura, 3.2, 64, 0.6, 0.4), fosco('#2b3038', 0.42));
  tampo.position.set(cx, -3.2, cz);
  scene.add(sombra(tampo));
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(largura - 6, 80, 56), fosco('#cfd5dc', 0.7));
  corpo.position.set(cx, -45, cz - 3);
  scene.add(sombra(corpo));
  for (const x of portasDoArmario(largura, cx)) {
    const porta = new THREE.Mesh(caixaArred(35.5, 72, 1.2, 0.5, 0.3), fosco('#dfe4ea', 0.55));
    porta.rotation.x = Math.PI / 2;
    porta.position.set(x, -8, cz + 25.3);
    scene.add(porta);
  }

  // ---------------- rótulos vivos (CSS2D) ----------------
  function rotulo(pai: THREE.Object3D, pos: THREE.Vector3, classe: string) {
    const el = document.createElement('div');
    el.className = 'rotulo-vivo ' + classe;
    const o = new CSS2DObject(el);
    o.position.copy(pos);
    o.center.set(0.5, 1);
    pai.add(o);
    return el;
  }

  // ---------------- peças ----------------
  const pecas: Peca[] = [];
  function adicionarPeca(peca: Peca, posicao?: THREE.Vector3 | [number, number, number]) {
    if (posicao) {
      if (Array.isArray(posicao)) peca.grupo.position.set(...posicao);
      else peca.grupo.position.copy(posicao);
    }
    scene.add(peca.grupo);
    for (const [nome, o] of Object.entries(peca.alvos)) marcar(o, nome);
    pecas.push(peca);
    return peca;
  }

  // ---------------- marcador "a etapa é aqui" ----------------
  const marcador = new THREE.Group();
  const seta = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.8, 20).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: '#7daaf5', transparent: true, opacity: 0.95, depthTest: false }));
  const anel = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1f5fd1', transparent: true, opacity: 0.7, depthTest: false, side: THREE.DoubleSide }));
  seta.renderOrder = 20;
  anel.renderOrder = 20;
  marcador.add(seta, anel);
  marcador.visible = false;
  scene.add(marcador);
  const mk = { topo: 0, base: 0, raio: 2 };
  /** alvos que pedem anel menor/fixo (raio 3), p.ex. botões do painel */
  const raioFixo = new Set<string>();
  function destacar(nome: string | null) {
    const o = nome ? objetos[nome] : null;
    marcador.visible = !!o && o.visible;
    if (!o) return;
    const box = new THREE.Box3().setFromObject(o);
    const c = box.getCenter(new THREE.Vector3());
    const s = box.getSize(new THREE.Vector3());
    mk.topo = box.max.y;
    mk.base = box.min.y + 0.06;
    mk.raio = Math.max(2, Math.max(s.x, s.z) * 0.62);
    if (raioFixo.has(nome!)) mk.raio = 3;
    marcador.position.set(c.x, 0, c.z);
  }

  // ---------------- câmera ----------------
  const visoes = criarRegistroDeVisoes();
  const tweens = criarTweens();
  const registrarVisao = (nome: string, fn: () => Visao) => visoes.registrar(nome, fn);
  function irPara(v: Visao, dur = 0.8) {
    const p0 = camera.position.clone();
    const t0 = controls.target.clone();
    return tweens.tween(dur, (k) => {
      const kk = easeIO(k);
      camera.position.lerpVectors(p0, v.pos, kk);
      controls.target.lerpVectors(t0, v.alvo, kk);
    });
  }
  const focar = (nome: string, dur = 0.8) => irPara(visoes.obter(nome), dur);
  /** põe a câmera na visão 'geral' (chamar depois de registrá-la) */
  function iniciarCamera() {
    const v0 = visoes.obter('geral');
    camera.position.copy(v0.pos);
    controls.target.copy(v0.alvo);
  }

  // ---------------- toque, clique e gestos ----------------
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let aoTocar: (a: string) => void = () => {};
  function acharAlvo(ev: PointerEvent): string | null {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    for (const h of ray.intersectObjects(pickaveis, true)) {
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.alvo) o = o.parent;
      if (o && o.visible) return o.userData.alvo as string;
    }
    return null;
  }
  let gancho: GanchoPonteiro | null = null;
  let inicio: { x: number; y: number; pego: boolean } | null = null;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => {
    const a = acharAlvo(e);
    const pego = gancho?.down(a, e) ?? false;
    inicio = { x: e.clientX, y: e.clientY, pego };
    if (pego) {
      controls.enabled = false; // gesto do objeto, não da câmera
      el.setPointerCapture(e.pointerId);
    }
  });
  el.addEventListener('pointermove', (e) => {
    if (inicio?.pego) {
      gancho?.move(e);
      return;
    }
    if (!e.buttons) el.style.cursor = acharAlvo(e) ? 'pointer' : 'grab';
  });
  el.addEventListener('pointerup', (e) => {
    if (!inicio) return;
    const dist = Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y);
    const pego = inicio.pego;
    inicio = null;
    controls.enabled = true;
    if (pego) gancho?.up(e, dist);
    if (dist < 6) {
      const a = acharAlvo(e);
      if (a) aoTocar(a);
    }
  });

  // ---------------- tamanho, laço de desenho e pausa fora da tela ----------------
  function redimensionar() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    renderer.setSize(w, h);
    rotulos.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(redimensionar);
  ro.observe(container);
  redimensionar();
  let visivel = true;
  const io = new IntersectionObserver(([en]) => (visivel = en.isIntersecting));
  io.observe(container);
  let antes = performance.now();
  let tempo = 0;
  let quadro = 0;
  const ganchosQuadro: ((dt: number, tempo: number) => void)[] = [];
  function laco() {
    quadro = requestAnimationFrame(laco);
    const agora = performance.now();
    const dt = Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    if (!visivel || document.hidden) return;
    tempo += dt;
    tweens.passo(dt);
    for (const p of pecas) p.atualizar?.(dt);
    for (const f of ganchosQuadro) f(dt, tempo);
    if (marcador.visible) {
      seta.position.y = mk.topo + 3 + Math.sin(tempo * 4) * 0.8;
      anel.position.y = mk.base;
      const r = mk.raio * (1 + 0.12 * Math.sin(tempo * 4));
      anel.scale.set(r, 1, r);
      (anel.material as THREE.MeshBasicMaterial).opacity = 0.45 + 0.3 * Math.sin(tempo * 4);
    }
    controls.update();
    renderer.render(scene, camera);
    rotulos.render(scene, camera);
  }
  laco();

  function destruir() {
    cancelAnimationFrame(quadro);
    ro.disconnect();
    io.disconnect();
    controls.dispose();
    for (const p of pecas) p.destruir?.();
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((x) => x.dispose());
      }
    });
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    rotulos.domElement.remove();
  }

  return {
    THREE,
    container,
    scene,
    camera,
    controls,
    leve,
    objetos,
    marcar,
    sombra,
    rotulo,
    adicionarPeca,
    acharAlvo,
    aoTocar(cb: (a: string) => void) {
      aoTocar = cb;
    },
    /** dispara o toque programaticamente (p.ex. ao fim de um arraste) */
    emitirToque: (a: string) => aoTocar(a),
    /** intercepta gestos de objetos (p.ex. girar um botão); null desliga */
    definirGancho(g: GanchoPonteiro | null) {
      gancho = g;
    },
    aoQuadro(fn: (dt: number, tempo: number) => void) {
      ganchosQuadro.push(fn);
    },
    destacar,
    raioFixo,
    registrarVisao,
    iniciarCamera,
    irPara,
    focar,
    tween: tweens.tween,
    destruir,
  };
}

export type FabricaDeCena = ReturnType<typeof criarFabricaDeCena>;
