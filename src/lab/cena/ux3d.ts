// ============================================================
// ux3d.ts — lógica PURA (sem WebGL) de foco, oclusão, etiquetas e janela de ações.
// Usada por fabrica.ts; testada em ux3d.test.ts.
// ============================================================
import * as THREE from 'three';

export interface Ret {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const sobrepoe = (a: Ret, b: Ret, folga = 0) => a.x < b.x + b.w + folga && b.x < a.x + a.w + folga && a.y < b.y + b.h + folga && b.y < a.y + a.h + folga;

export function areaInterseccao(a: Ret, b: Ret): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

export interface ItemRotulo {
  id: string;
  ret: Ret;
  /** maior = mais importante (ativo > próximo da câmera) */
  prioridade: number;
}

/** Devolve os ids a recolher: percorre do mais ao menos importante; quem toca num já mantido some. */
export function resolverAnticolisao(itens: ItemRotulo[], folga = 2): Set<string> {
  const ordem = [...itens].sort((a, b) => b.prioridade - a.prioridade);
  const mantidos: ItemRotulo[] = [];
  const ocultos = new Set<string>();
  for (const it of ordem) {
    if (mantidos.some((m) => sobrepoe(m.ret, it.ret, folga))) ocultos.add(it.id);
    else mantidos.push(it);
  }
  return ocultos;
}

/** prioridade: ativo vale muito mais que qualquer distância; depois, o mais perto da câmera. */
export const prioridadeRotulo = (ativo: boolean, distancia: number) => (ativo ? 1e6 : 0) - distancia;

export type Lado = 'direita' | 'esquerda' | 'abaixo' | 'acima';
export interface PosicaoJanela {
  left: number;
  top: number;
  lado: Lado;
  /** true se não coube sem cobrir o objeto (a tela deve reduzir a janela ou enquadrar o objeto acima) */
  cobre: boolean;
}

/** Escolhe onde pôr a janela (w×h) ao lado do objeto, dentro do palco, sem cobri-lo. */
export function escolherLadoJanela(objeto: Ret, palco: { w: number; h: number }, janela: { w: number; h: number }, margem = 8): PosicaoJanela {
  const cx = (v: number, max: number) => Math.max(margem, Math.min(v, max - margem));
  const centrarY = objeto.y + objeto.h / 2 - janela.h / 2;
  const centrarX = objeto.x + objeto.w / 2 - janela.w / 2;
  const cand: { lado: Lado; left: number; top: number; cabe: boolean }[] = [
    { lado: 'direita', left: objeto.x + objeto.w + margem, top: cx(centrarY, palco.h - janela.h + margem), cabe: objeto.x + objeto.w + margem + janela.w <= palco.w - margem },
    { lado: 'esquerda', left: objeto.x - margem - janela.w, top: cx(centrarY, palco.h - janela.h + margem), cabe: objeto.x - margem - janela.w >= margem },
    { lado: 'abaixo', left: cx(centrarX, palco.w - janela.w + margem), top: objeto.y + objeto.h + margem, cabe: objeto.y + objeto.h + margem + janela.h <= palco.h - margem },
    { lado: 'acima', left: cx(centrarX, palco.w - janela.w + margem), top: objeto.y - margem - janela.h, cabe: objeto.y - margem - janela.h >= margem },
  ];
  // celular (palco estreito): prefere abaixo/acima
  const estreito = palco.w < 700;
  const ordem = estreito ? ['abaixo', 'acima', 'direita', 'esquerda'] : ['direita', 'esquerda', 'abaixo', 'acima'];
  for (const l of ordem) {
    const c = cand.find((x) => x.lado === l)!;
    if (c.cabe) return { left: c.left, top: c.top, lado: c.lado, cobre: false };
  }
  // nada coube inteiro: escolhe o de menor sobreposição com o objeto, preso ao palco
  let melhor = cand[0];
  let pior = Infinity;
  for (const c of cand) {
    const left = Math.max(margem, Math.min(c.left, palco.w - janela.w - margem));
    const top = Math.max(margem, Math.min(c.top, palco.h - janela.h - margem));
    const a = areaInterseccao({ x: left, y: top, w: janela.w, h: janela.h }, objeto);
    if (a < pior) {
      pior = a;
      melhor = { ...c, left, top };
    }
  }
  return { left: melhor.left, top: melhor.top, lado: melhor.lado, cobre: pior > 0 };
}

/** Distância da câmera para a esfera envolvente caber no campo de visão (menor dos eixos). */
export function distanciaParaEnquadrar(raio: number, fovVerticalGraus: number, aspecto: number, margem = 1.25): number {
  const fv = (fovVerticalGraus * Math.PI) / 180;
  const fh = 2 * Math.atan(Math.tan(fv / 2) * aspecto);
  return (raio * margem) / Math.sin(Math.min(fv, fh) / 2);
}

/**
 * Posições candidatas ao redor do alvo: primeiro a atual, depois SOBE a elevação em passos,
 * e em cada degrau tenta girar ±passo no azimute (até `maxGraus` no total). Mantém a distância.
 */
export function candidatasDeOrbita(pos: THREE.Vector3, alvo: THREE.Vector3, maxGraus = 60, passo = 10, elevMax = 80): THREE.Vector3[] {
  const rel = pos.clone().sub(alvo);
  const dist = rel.length();
  const az0 = Math.atan2(rel.x, rel.z);
  const el0 = Math.asin(THREE.MathUtils.clamp(rel.y / dist, -1, 1));
  const out: THREE.Vector3[] = [];
  const mk = (az: number, el: number) => {
    const e = Math.min(el, (elevMax * Math.PI) / 180);
    return new THREE.Vector3(Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e)).multiplyScalar(dist).add(alvo);
  };
  const rad = (g: number) => (g * Math.PI) / 180;
  for (let g = 0; g <= maxGraus; g += passo) {
    out.push(mk(az0, el0 + rad(g)));
    if (g > 0) {
      out.push(mk(az0 + rad(g / 2), el0 + rad(g)));
      out.push(mk(az0 - rad(g / 2), el0 + rad(g)));
    }
  }
  return out;
}

/** Onde o resíduo solto em `p` cai: a bombona mais próxima (até `alcance` cm) ou a pia (até 22 cm); null = lugar nenhum. */
export function destinoDoResiduo(p: { x: number; z: number }, bombonas: { id: string; x: number; z: number }[], pia: { x: number; z: number }, alcance = 12): string | null {
  const perto = [
    ...bombonas.map((b) => ({ id: b.id, d: Math.hypot(p.x - b.x, p.z - b.z), max: alcance })),
    { id: 'pia', d: Math.hypot(p.x - pia.x, p.z - pia.z), max: 22 },
  ].filter((c) => c.d < c.max);
  return perto.sort((a, b) => a.d - b.d)[0]?.id ?? null;
}

/** Velocidade → milissegundos por passo da demonstração (1× = 6 s no mínimo). */
export const MS_PASSO_BASE = 6000;
export const VELOCIDADES = [0.5, 1, 2] as const;
export const msPorPasso = (velocidade: number) => Math.round(MS_PASSO_BASE / Math.max(0.1, velocidade));
