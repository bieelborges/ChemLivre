// ============================================================
// funilBuchner.ts — filtração a vácuo: funil de Büchner de porcelana sobre
// kitassato, com adaptador de borracha, mangueira e bomba simbólica; piseta.
// Medidas em src/data/lab/pecas-filtracao-estufa.json (todas sem fonte conferida,
// proporção aproximada). Unidade: cm; base do kitassato em y = 0.
// ============================================================
import * as THREE from 'three';
import type { Peca } from './fabrica';
import { fosco, liquidoMat, metal, vidro } from './base';

const mm = (v: number) => v / 10;

export interface DadosBuchner {
  buchner: { placa_diametro_mm: number; funil_externo_mm: number; altura_copo_mm: number; haste_externa_mm: number; haste_comprimento_mm: number; papel_diametro_mm: number };
  kitassato: { diametro_base_mm: number; altura_mm: number; gargalo_externo_mm: number; saida_lateral_altura_mm: number; saida_lateral_comprimento_mm: number };
  adaptador_borracha: { diametro_topo_mm: number; altura_mm: number };
  mangueira_vacuo: { diametro_externo_mm: number };
}

// ---------- lógica pura (testável sem WebGL) ----------
/** Espessura da torta sobre o papel (cm): cresce com a massa, com teto de 0,9 cm. */
export function alturaTorta(massaRelativa: number): number {
  const m = Math.min(1, Math.max(0, massaRelativa));
  return m === 0 ? 0 : 0.12 + 0.78 * m;
}
/** Papel de filtro: seco = branco; úmido = cinza-azulado translúcido. */
export function estiloPapel(estado: 'seco' | 'umido') {
  return estado === 'seco' ? { cor: '#f7f5ee', opacidade: 1 } : { cor: '#cfd6dc', opacidade: 0.82 };
}
/** Nível do filtrado no kitassato (cm): até 70% da altura do corpo cônico. */
export function alturaFiltrado(nivel: number, alturaCorpo: number): number {
  return Math.min(1, Math.max(0, nivel)) * alturaCorpo * 0.7;
}

export function conjuntoBuchner(d: DadosBuchner): Peca & {
  setFiltrando(b: boolean): void;
  setPapel(estado: 'seco' | 'umido'): void;
  setSolido(massaRelativa: number, corHex: string): void;
  setFiltrado(nivel: number, corHex: string): void;
  setVacuo(b: boolean): void;
} {
  const k = d.kitassato;
  const H = mm(k.altura_mm);
  const Rb = mm(k.diametro_base_mm) / 2;
  const Rg = mm(k.gargalo_externo_mm) / 2;
  const grupo = new THREE.Group();
  const alvos: Record<string, THREE.Object3D> = {};

  // ---- kitassato: corpo cônico, ombro, gargalo com borda; parede 0,2 cm ----
  const yOmbro = H * 0.72;
  const yGarg = H * 0.82;
  const ext: [number, number][] = [[0.001, 0], [Rb * 0.85, 0], [Rb, 0.25], [Rg * 1.12, yOmbro], [Rg * 1.02, yGarg], [Rg, H - 0.35], [Rg + 0.22, H - 0.12], [Rg + 0.2, H]];
  const parede = 0.2;
  const int = ext.map(([x, y]) => [Math.max(0.001, x - parede), y + (y < 0.1 ? parede : 0)] as [number, number]).reverse();
  const kit = new THREE.Group();
  kit.add(vidro(new THREE.LatheGeometry([...ext, ...int].map(([x, y]) => new THREE.Vector2(x, y)), 48)));
  // saída lateral (oliva) inclinada para cima, como no kitassato comum
  const yS = mm(k.saida_lateral_altura_mm);
  const cS = mm(k.saida_lateral_comprimento_mm);
  const rS = 0.65;
  const olivaPerfil = [[0.001, 0], [rS, 0], [rS, cS - 0.5], [rS + 0.28, cS - 0.35], [rS + 0.28, cS - 0.15], [rS, cS], [rS - 0.2, cS], [rS - 0.2, 0.001]].map(([x, y]) => new THREE.Vector2(x, y));
  const oliva = vidro(new THREE.LatheGeometry(olivaPerfil, 24));
  oliva.rotation.z = -Math.PI / 2 + 0.35; // aponta para +x, 20° acima da horizontal
  oliva.position.set(Rg * 1.1, yS, 0);
  kit.add(oliva);
  const pontaOliva = new THREE.Vector3(Rg * 1.1 + Math.cos(0.35) * cS, yS + Math.sin(0.35) * cS, 0);
  // graduação impressa (traços brancos) a cada 50 mL, como nos kitassatos comuns
  const tracos = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 });
  for (let i = 1; i <= 4; i++) {
    const y = (i / 5) * yOmbro;
    const r = Rb + (Rg * 1.12 - Rb) * (y / yOmbro);
    const t = new THREE.Mesh(new THREE.BoxGeometry(i % 2 ? 0.7 : 1.1, 0.05, 0.02), tracos);
    t.position.set(-r * 0.3, y, r * 0.95);
    kit.add(t);
  }
  grupo.add(kit);
  alvos.kitassato = kit;

  // filtrado dentro do corpo (tronco de cone que acompanha a parede interna)
  const alturaCorpo = yOmbro;
  const matFiltrado = liquidoMat('#eaf2ff', 0.5);
  const filtrado = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 36), matFiltrado);
  filtrado.renderOrder = 3;
  filtrado.visible = false;
  filtrado.scale.setScalar(0.001);
  grupo.add(filtrado);
  const raioEm = (y: number) => Math.max(0.2, Rb - parede - 0.05 + (Rg * 1.12 - Rb) * Math.min(1, y / yOmbro));

  // ---- adaptador de borracha (cone) no gargalo ----
  const a = d.adaptador_borracha;
  const hA = mm(a.altura_mm);
  const adaptador = new THREE.Mesh(
    new THREE.LatheGeometry([[0.001, 0], [Rg * 0.85, 0], [Rg * 0.95, 0.5], [mm(a.diametro_topo_mm) / 2 - 0.1, hA * 0.5], [mm(a.diametro_topo_mm) / 2, hA], [Rg * 0.5, hA], [0.001, hA]].map(([x, y]) => new THREE.Vector2(x, y)), 40),
    fosco('#2a2c30', 0.9),
  );
  adaptador.position.y = H - 1.0;
  grupo.add(adaptador);

  // ---- funil de Büchner de porcelana ----
  const b = d.buchner;
  const Rf = mm(b.funil_externo_mm) / 2;
  const Rp = mm(b.placa_diametro_mm) / 2;
  const rh = mm(b.haste_externa_mm) / 2;
  const hHaste = mm(b.haste_comprimento_mm);
  const hCopo = mm(b.altura_copo_mm);
  const yF0 = H - 1.0 - 0.9; // ponta da haste, dentro do kitassato
  const funil = new THREE.Group();
  funil.position.y = yF0;
  const yPlaca = hHaste + 0.35; // placa perfurada
  const perfilFunil = [
    [rh - 0.18, 0], [rh, 0.05], [rh, hHaste - 0.4], [rh * 1.6, hHaste], [Rf, yPlaca - 0.1], // haste → cone de transição → copo
    [Rf, yPlaca + hCopo - 0.1], [Rf + 0.18, yPlaca + hCopo], [Rf + 0.1, yPlaca + hCopo + 0.12], [Rf - 0.2, yPlaca + hCopo + 0.08],
    [Rf - 0.22, yPlaca + 0.08], [Rp, yPlaca], [rh - 0.18, hHaste - 0.1], [rh - 0.18, 0.001],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const portaMat = new THREE.MeshStandardMaterial({ color: '#f1efe8', roughness: 0.28, metalness: 0.02 });
  const copo = new THREE.Mesh(new THREE.LatheGeometry(perfilFunil, 56), portaMat);
  copo.material.side = THREE.DoubleSide;
  funil.add(copo);
  // placa perfurada: disco com furos em anéis concêntricos
  const placa = new THREE.Group();
  placa.position.y = yPlaca;
  placa.add(new THREE.Mesh(new THREE.CylinderGeometry(Rp, Rp, 0.1, 48), portaMat));
  const furoMat = new THREE.MeshBasicMaterial({ color: '#3b3d42' });
  const furoGeo = new THREE.CircleGeometry(0.1, 8).rotateX(-Math.PI / 2);
  [[0, 1], [0.8, 6], [1.7, 12], [2.5, 18], [3.2, 22]].forEach(([r, n]) => {
    for (let i = 0; i < n; i++) {
      if (r > Rp - 0.25) continue;
      const f = new THREE.Mesh(furoGeo, furoMat);
      const ang = (i / n) * Math.PI * 2;
      f.position.set(Math.cos(ang) * r, 0.056, Math.sin(ang) * r);
      placa.add(f);
    }
  });
  funil.add(placa);
  // papel de filtro circular (um pouco menor que a placa, cobre os furos)
  const matPapel = new THREE.MeshStandardMaterial({ color: estiloPapel('seco').cor, roughness: 0.95, transparent: true });
  const papel = new THREE.Mesh(new THREE.CylinderGeometry(mm(b.papel_diametro_mm) / 2, mm(b.papel_diametro_mm) / 2, 0.03, 48), matPapel);
  papel.position.y = yPlaca + 0.075;
  funil.add(papel);
  // torta de sólido sobre o papel (cresce com a massa)
  const matSolido = new THREE.MeshStandardMaterial({ color: '#7b4fa0', roughness: 0.85 });
  const solido = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 32), matSolido);
  solido.visible = false;
  solido.scale.setScalar(0.001);
  funil.add(solido);
  grupo.add(funil);
  alvos.buchner = funil;
  const yPapelMundo = yF0 + yPlaca + 0.09;
  const yPontaHaste = yF0; // gotas caem daqui

  // ---- mangueira de vácuo (borracha grossa) até a bomba simbólica ----
  const xBomba = Rb + 17;
  const curva = new THREE.CatmullRomCurve3([
    pontaOliva.clone(),
    pontaOliva.clone().add(new THREE.Vector3(2.5, 0.8, 0)),
    new THREE.Vector3(Rb + 6, 3.2, 0.6),
    new THREE.Vector3(xBomba - 5, 1.6, 0),
    new THREE.Vector3(xBomba - 1.5, 5, 0),
  ]);
  const rMang = mm(d.mangueira_vacuo.diametro_externo_mm) / 2;
  const mangueira = new THREE.Mesh(new THREE.TubeGeometry(curva, 48, rMang, 10), fosco('#d9843b', 0.55));
  const vacuo = new THREE.Group();
  vacuo.add(mangueira);
  // bomba simbólica: corpo + cabeça + manômetro (só indica "há vácuo", sem modelo de bomba real)
  const bomba = new THREE.Group();
  bomba.position.set(xBomba, 0, 0);
  const corpoB = new THREE.Mesh(new THREE.CylinderGeometry(4, 4.4, 8, 32), fosco('#4a6b8a', 0.4, 0.2));
  corpoB.position.y = 4;
  const cabeca = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 2.5, 28), metal('#b8c0c9', 0.35));
  cabeca.position.y = 9.2;
  const bocal = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2, 14), metal('#b8c0c9', 0.35));
  bocal.rotation.z = Math.PI / 2;
  bocal.position.set(-3.6, 5, 0);
  const mostrador = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.4, 28), fosco('#f2f4f7', 0.5));
  mostrador.rotation.x = Math.PI / 2;
  mostrador.position.set(0, 5.5, 4.35);
  const ponteiro = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 0.05), new THREE.MeshBasicMaterial({ color: '#c0392b' }));
  ponteiro.position.set(0, 5.5, 4.6);
  ponteiro.geometry.translate(0, 0.5, 0);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshBasicMaterial({ color: '#3a4a3a' }));
  led.position.set(2.4, 7.4, 3.6);
  bomba.add(corpoB, cabeca, bocal, mostrador, ponteiro, led);
  vacuo.add(bomba);
  grupo.add(vacuo);
  alvos.vacuo = vacuo;

  // ---- animação: gotas do filtrado e bolhas na mangueira ----
  const gotaGeo = new THREE.SphereGeometry(0.11, 8, 6);
  const matGota = new THREE.MeshPhysicalMaterial({ color: '#eaf2ff', transparent: true, opacity: 0.8, roughness: 0.05 });
  const gotas = Array.from({ length: 4 }, (_, i) => {
    const g = new THREE.Mesh(gotaGeo, matGota);
    g.visible = false;
    g.userData.fase = i / 4;
    grupo.add(g);
    return g;
  });
  const bolhaMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 });
  const bolhas = Array.from({ length: 5 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), bolhaMat);
    m.visible = false;
    m.userData.fase = i / 5;
    grupo.add(m);
    return m;
  });
  let filtrando = false;
  let vac = false;
  let t = 0;

  function setFiltrado(nivel: number, corHex: string) {
    const h = alturaFiltrado(nivel, alturaCorpo);
    filtrado.visible = h > 0.01;
    const r = raioEm(h / 2);
    filtrado.scale.set(r, Math.max(0.001, h), r);
    filtrado.position.y = 0.4 + h / 2;
    matFiltrado.color.set(corHex);
  }

  return {
    grupo,
    alvos,
    setFiltrando(v) {
      filtrando = v;
      if (!v) [...gotas, ...bolhas].forEach((o) => (o.visible = false));
    },
    setPapel(estado) {
      const e = estiloPapel(estado);
      matPapel.color.set(e.cor);
      matPapel.opacity = e.opacidade;
    },
    setSolido(massaRelativa, corHex) {
      const h = alturaTorta(massaRelativa);
      solido.visible = h > 0;
      const r = mm(b.papel_diametro_mm) / 2 - 0.4;
      solido.scale.set(r, Math.max(0.001, h), r);
      solido.position.y = yPlaca + 0.09 + h / 2;
      matSolido.color.set(corHex);
    },
    setFiltrado,
    setVacuo(v) {
      vac = v;
      (led.material as THREE.MeshBasicMaterial).color.set(v ? '#47d16c' : '#3a4a3a');
      ponteiro.rotation.z = v ? 1.15 : 0; // agulha do manômetro sobe com o vácuo
    },
    atualizar(dt) {
      t += dt;
      if (!filtrando) return;
      const yTopoLiq = filtrado.visible ? filtrado.position.y + filtrado.scale.y / 2 : 0.4;
      for (const g of gotas) {
        const f = (t * 1.6 + g.userData.fase) % 1; // queda acelerada: y cai com f²
        g.visible = true;
        g.position.set(0, yPontaHaste - 0.2 - f * f * (yPontaHaste - yTopoLiq - 0.2), 0);
        g.scale.y = 1 + f * 0.8;
      }
      // bolhas (ar sendo arrastado) só quando há vácuo ligado
      for (const m of bolhas) {
        m.visible = vac;
        if (!vac) continue;
        const f = (t * 0.7 + m.userData.fase) % 1;
        m.position.copy(curva.getPoint(Math.min(1, f)));
        m.scale.setScalar(0.6 + 0.4 * Math.sin(f * Math.PI));
      }
    },
    destruir() {
      grupo.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) m.geometry.dispose();
      });
    },
  };
}

// ---------------- piseta de etanol ----------------
export function pissetaEtanol(d: { diametro_mm: number; altura_mm: number } = { diametro_mm: 62, altura_mm: 180 }): Peca {
  const R = mm(d.diametro_mm) / 2;
  const H = mm(d.altura_mm);
  const grupo = new THREE.Group();
  // frasco de polietileno translúcido com etanol visível dentro
  const perfil = [[0.001, 0], [R * 0.8, 0], [R, 0.5], [R, H * 0.68], [R * 0.45, H * 0.86], [R * 0.3, H * 0.9], [R * 0.3, H]].map(([x, y]) => new THREE.Vector2(x, y));
  const corpo = new THREE.Mesh(new THREE.LatheGeometry(perfil, 36), new THREE.MeshPhysicalMaterial({ color: '#f1f5f8', roughness: 0.4, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.1, R - 0.1, H * 0.45, 28), liquidoMat('#eaf2ff', 0.4));
  liq.position.y = 0.3 + H * 0.225;
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.36, R * 0.36, 1.2, 20), fosco('#e8e9ec', 0.5));
  tampa.position.y = H + 0.4;
  // bico curvo
  const bico = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, H + 1, 0), new THREE.Vector3(0, H + 2.6, 0.2), new THREE.Vector3(0, H + 3.4, 1.2), new THREE.Vector3(0, H + 3.3, 2.8)]), 16, 0.3, 8),
    fosco('#e8e9ec', 0.5),
  );
  // rótulo "EtOH" desenhado só se houver <canvas> (navegador)
  grupo.add(corpo, liq, tampa, bico);
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#1b2a41';
    ctx.font = '700 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EtOH', 64, 78);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const rot = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: tex }));
    rot.position.set(0, H * 0.34, R + 0.02);
    grupo.add(rot);
  }
  return { grupo, alvos: { piseta: grupo } };
}
