// ============================================================
// cena.ts — a BANCADA 3D da bancada 1 ([Co(acac)3] + UV-Vis).
// Só desenha e anima; quem decide a química é o motor
// (src/lab/motor/bancada.svelte.ts). A tela (Bancada3D.svelte) liga
// os dois: lê o estado do motor e chama os "set..." daqui.
// Unidade: cm. Tampo da bancada em y = 0.
// ============================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { caixaArred, easeIO, fosco, texAzulejos, texPiso } from './base';
import { espectrofotometro, type DadosCarcaca } from './espectrofotometro';
import { balaoVolumetrico, bequer, cubeta, estante, type Recipiente } from './vidraria';

export interface DadosCena {
  carcaca: DadosCarcaca;
  bequer: { diametro_mm: number; altura_max_mm: number; parede_min_mm: number };
  balao: { diametro_mm: number; altura_mm: number; gargalo_interno_mm: number };
  cubeta: { externo_mm: number[]; caminho_mm: number };
}

export type Alvo = string; // 'aparelho' | 'lambda' | 'zero' | 'cem' | 'mostrador' | 'compartimento' | 'cubeta' | 'etanol' | 'amostra' | 'descarte' | 'estante' | 'padrao-0'…

const MAX_PADROES = 7;

export function criarCena(container: HTMLElement, d: DadosCena) {
  // ---------------- renderizadores ----------------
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
  const tampo = new THREE.Mesh(caixaArred(156, 3.2, 64, 0.6, 0.4), fosco('#2b3038', 0.42));
  tampo.position.set(0, -3.2, -7);
  scene.add(sombra(tampo));
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(150, 80, 56), fosco('#cfd5dc', 0.7));
  corpo.position.set(0, -45, -10);
  scene.add(sombra(corpo));
  for (let i = 0; i < 4; i++) {
    const porta = new THREE.Mesh(caixaArred(35.5, 72, 1.2, 0.5, 0.3), fosco('#dfe4ea', 0.55));
    porta.rotation.x = Math.PI / 2;
    porta.position.set(-55.5 + i * 37, -8, 18.3);
    scene.add(porta);
  }

  // ---------------- espectrofotômetro ----------------
  const ap = espectrofotometro(d.carcaca);
  ap.grupo.position.set(0, 0, -14);
  scene.add(ap.grupo);
  for (const [nome, o] of Object.entries(ap.alvos)) marcar(o, nome === 'janela' ? 'lambda' : nome);

  // ---------------- vidraria em escala ----------------
  // estante com os balões dos padrões (à esquerda)
  const PASSO = 5.4;
  const xEst = -66;
  const est = estante(MAX_PADROES, PASSO);
  est.position.set(xEst + (MAX_PADROES * PASSO) / 2 - PASSO / 2, 0, 8);
  scene.add(est);
  marcar(est, 'estante');
  rotulo(est, new THREE.Vector3(0, 16.5, 0), 'cima').textContent = 'padrões (mmol/L)';
  const baloes: (Recipiente & { marcaY: number })[] = [];
  const rotBaloes: HTMLDivElement[] = [];
  for (let k = 0; k < MAX_PADROES; k++) {
    const b = balaoVolumetrico(d.balao);
    b.grupo.position.set(xEst + k * PASSO, 0.8, 8);
    b.grupo.visible = false;
    scene.add(b.grupo);
    marcar(b.grupo, `padrao-${k}`);
    baloes.push(b);
    rotBaloes.push(rotulo(b.grupo, new THREE.Vector3(0, 12.6, 0), 'cima balao'));
  }
  // balão com o produto dissolvido (à direita da estante)
  const balaoAmostra = balaoVolumetrico(d.balao);
  balaoAmostra.grupo.position.set(-20, 0, 14);
  scene.add(sombra(balaoAmostra.grupo));
  marcar(balaoAmostra.grupo, 'amostra');
  const rotAmostra = rotulo(balaoAmostra.grupo, new THREE.Vector3(0, 13.4, 0), 'cima');
  // béquer de etanol (o branco) e béquer de descarte (à direita)
  const etanol = bequer(d.bequer);
  etanol.grupo.position.set(30, 0, 12);
  etanol.setNivel(0.55);
  etanol.setCor('#eef4ff', 0.25);
  scene.add(etanol.grupo);
  marcar(etanol.grupo, 'etanol');
  rotulo(etanol.grupo, new THREE.Vector3(0, 8, 0), 'cima').innerHTML = 'etanol <b>(branco)</b>';
  const descarte = bequer(d.bequer);
  descarte.grupo.position.set(40, 0, 2);
  descarte.setNivel(0.15);
  descarte.setCor('#bcd6b4', 0.4);
  scene.add(descarte.grupo);
  marcar(descarte.grupo, 'descarte');
  rotulo(descarte.grupo, new THREE.Vector3(0, 8, 0), 'cima').textContent = 'descarte';

  // cubeta (12,5 × 12,5 × 45 mm)
  const cub = cubeta(d.cubeta);
  const POUSO = new THREE.Vector3(24, 0, 20);
  cub.grupo.position.copy(POUSO);
  cub.setNivel(0);
  scene.add(cub.grupo);
  marcar(cub.grupo, 'cubeta');
  const rotCubeta = rotulo(cub.grupo, new THREE.Vector3(0, 5.6, 0), 'cima');
  const NO_APARELHO = ap.grupo.position.clone().add(ap.baseCubeta);

  // lupa molecular: um painel HTML preso à cubeta (montado pela tela)
  const ancoraLupa = document.createElement('div');
  ancoraLupa.className = 'ancora-lupa';
  const objLupa = new CSS2DObject(ancoraLupa);
  objLupa.position.set(1.6, 2.6, 0);
  objLupa.center.set(0, 0.5);
  objLupa.visible = false;
  cub.grupo.add(objLupa);

  // etiquetas das peças internas (só com o aparelho "por dentro")
  const rotInternos: CSS2DObject[] = ap.pecas.map((p) => {
    const el = document.createElement('div');
    el.className = 'rotulo-vivo peca';
    el.textContent = String(p.n); // número na ordem do caminho da luz; o nome fica na legenda
    el.title = p.texto;
    const o = new CSS2DObject(el);
    o.position.copy(p.pos);
    o.visible = false;
    ap.grupo.add(o);
    return o;
  });

  function rotulo(pai: THREE.Object3D, pos: THREE.Vector3, classe: string) {
    const el = document.createElement('div');
    el.className = 'rotulo-vivo ' + classe;
    const o = new CSS2DObject(el);
    o.position.copy(pos);
    o.center.set(0.5, 1);
    pai.add(o);
    return el;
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
  function destacar(nome: Alvo | null) {
    const o = nome ? objetos[nome] : null;
    marcador.visible = !!o && o.visible;
    if (!o) return;
    const box = new THREE.Box3().setFromObject(o);
    const c = box.getCenter(new THREE.Vector3());
    const s = box.getSize(new THREE.Vector3());
    mk.topo = box.max.y;
    mk.base = box.min.y + 0.06;
    mk.raio = Math.max(2, Math.max(s.x, s.z) * 0.62);
    if (['lambda', 'zero', 'cem', 'compartimento', 'mostrador'].includes(nome!)) mk.raio = 3;
    marcador.position.set(c.x, 0, c.z);
  }

  // ---------------- câmera ----------------
  type Visao = { pos: THREE.Vector3; alvo: THREE.Vector3 };
  const V = (p: [number, number, number], a: [number, number, number]): Visao => ({ pos: new THREE.Vector3(...p), alvo: new THREE.Vector3(...a) });
  const VISOES: Record<string, () => Visao> = {
    geral: () => (container.clientWidth < 700 ? V([-4, 64, 70], [-6, 6, -6]) : V([-6, 62, 112], [-16, 8, -6])),
    aparelho: () => V([16, 44, 44], [0, 14, -14]),
    dentro: () => V([-2, 78, 4], [-1, 17, -19]), // de cima: o painel inclinado não tampa as peças
    painel: () => (container.clientWidth < 700 ? V([0, 36, 52], [0, 12, -4]) : V([2, 26, 30], [0, 14, -2])),
    compartimento: () => V([-4, 38, 6], [-10, 21, -16]),
    lambda: () => V([20, 36, 8], [13, 21, -16]),
    estante: () => V([-44, 26, 44], [-50, 6, 8]),
    bancadaDireita: () => V([34, 22, 40], [32, 4, 10]),
  };
  const anims: { t: number; dur: number; update: (k: number) => void; done?: () => void }[] = [];
  function tween(dur: number, update: (k: number) => void) {
    return new Promise<void>((res) => anims.push({ t: 0, dur, update, done: res }));
  }
  function irPara(v: Visao, dur = 0.8) {
    const p0 = camera.position.clone();
    const t0 = controls.target.clone();
    return tween(dur, (k) => {
      const kk = easeIO(k);
      camera.position.lerpVectors(p0, v.pos, kk);
      controls.target.lerpVectors(t0, v.alvo, kk);
    });
  }
  function focar(nome: string, dur = 0.8) {
    if (nome === 'cubeta') {
      const c = cub.grupo.position.clone().add(new THREE.Vector3(0, 2.4, 0));
      return irPara({ pos: c.clone().add(new THREE.Vector3(1.5, 2.2, 10)), alvo: c.clone().add(new THREE.Vector3(2.2, 0, 0)) }, dur); // de frente: o feixe cruza a tela
    }
    return irPara((VISOES[nome] ?? VISOES.geral)(), dur);
  }
  const v0 = VISOES.geral();
  camera.position.copy(v0.pos);
  controls.target.copy(v0.alvo);

  // ---------------- toque, clique e arraste do λ ----------------
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let aoTocar: (a: Alvo) => void = () => {};
  let aoArrastarLambda: (passos: number) => void = () => {};
  function acharAlvo(ev: PointerEvent): Alvo | null {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    for (const h of ray.intersectObjects(pickaveis, true)) {
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.alvo) o = o.parent;
      if (o && o.visible) return o.userData.alvo as Alvo;
    }
    return null;
  }
  let inicio: { x: number; y: number; lambda: boolean; ultimo: number } | null = null;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => {
    const a = acharAlvo(e);
    inicio = { x: e.clientX, y: e.clientY, lambda: a === 'lambda', ultimo: 0 };
    if (a === 'lambda') {
      controls.enabled = false; // girar o botão, não a câmera
      el.setPointerCapture(e.pointerId);
    }
  });
  el.addEventListener('pointermove', (e) => {
    if (inicio?.lambda) {
      const passos = Math.round((e.clientX - inicio.x) / 14); // 14 px ≈ 5 nm
      if (passos !== inicio.ultimo) {
        aoArrastarLambda(passos - inicio.ultimo);
        inicio.ultimo = passos;
      }
      return;
    }
    if (!e.buttons) el.style.cursor = acharAlvo(e) ? 'pointer' : 'grab';
  });
  el.addEventListener('pointerup', (e) => {
    if (!inicio) return;
    const dist = Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y);
    const eraLambda = inicio.lambda;
    inicio = null;
    controls.enabled = true;
    if (dist < 6) {
      const a = acharAlvo(e);
      if (a) aoTocar(a);
    } else if (eraLambda) aoTocar('lambda');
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
  function laco() {
    quadro = requestAnimationFrame(laco);
    const agora = performance.now();
    const dt = Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    if (!visivel || document.hidden) return;
    tempo += dt;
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
    ap.atualizar(dt);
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

  // ---------------- estado vindo da tela ----------------
  let cubetaNoAparelho = false;
  let movendo = Promise.resolve();
  async function moverCubeta(paraAparelho: boolean) {
    if (paraAparelho === cubetaNoAparelho) return;
    cubetaNoAparelho = paraAparelho;
    const de = cub.grupo.position.clone();
    const ate = paraAparelho ? NO_APARELHO.clone() : POUSO.clone();
    const alto = 30;
    ap.setTampa(true);
    await tween(0.35, () => {});
    await tween(0.45, (k) => cub.grupo.position.set(de.x, de.y + (alto - de.y) * easeIO(k), de.z));
    await tween(0.6, (k) => cub.grupo.position.set(de.x + (ate.x - de.x) * easeIO(k), alto, de.z + (ate.z - de.z) * easeIO(k)));
    await tween(0.5, (k) => cub.grupo.position.set(ate.x, alto + (ate.y - alto) * easeIO(k), ate.z));
    if (paraAparelho) ap.setTampa(false);
    else ap.setTampa(false);
  }

  return {
    aparelho: ap,
    pecas: ap.pecas.map(({ n, texto }) => ({ n, texto })),
    ancoraLupa,
    aoTocar(cb: (a: Alvo) => void) {
      aoTocar = cb;
    },
    aoArrastarLambda(cb: (passos: number) => void) {
      aoArrastarLambda = cb;
    },
    destacar,
    focar,
    /** padrões preparados: concentração (texto já formatado) e cor calculada */
    setPadroes(lista: { texto: string; cor: string }[]) {
      baloes.forEach((b, k) => {
        const p = lista[k];
        b.grupo.visible = !!p;
        if (!p) return;
        b.setNivel(1);
        b.setCor(p.cor);
        rotBaloes[k].innerHTML = `<b>${p.texto}</b>`; // só o número: a unidade está no rótulo da estante
      });
    },
    setAmostra(texto: string, cor: string) {
      balaoAmostra.setNivel(1);
      balaoAmostra.setCor(cor);
      rotAmostra.innerHTML = texto;
    },
    /** conteúdo da cubeta e posição (no aparelho ou na bancada); T no λ atual */
    setCubeta(c: { texto: string; cor: string | null; noAparelho: boolean; T: number }) {
      cub.setNivel(c.cor ? 1 : 0);
      if (c.cor) cub.setCor(c.cor, c.texto.startsWith('etanol') ? 0.22 : 0.7);
      rotCubeta.innerHTML = `cubeta: <b>${c.texto}</b>`;
      movendo = movendo.then(() => moverCubeta(c.noAparelho));
      ap.setCubeta(c.noAparelho, c.T);
      return movendo;
    },
    setRaioX(on: boolean) {
      ap.setRaioX(on);
      ap.setLuz(on);
      rotInternos.forEach((o) => (o.visible = on));
    },
    mostrarLupa(on: boolean) {
      objLupa.visible = on;
    },
    destruir() {
      cancelAnimationFrame(quadro);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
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
    },
  };
}

export type Cena = ReturnType<typeof criarCena>;
