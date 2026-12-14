// ============================================================
// quadroParede.ts — quadro (lousa) preso à parede de azulejos da cena.
// Desenhado em canvas, estilo giz à mão (nunca foto). Tocável: a fábrica emite
// o toque com o nome do alvo (ex.: 'quadro-1'); a tela mostra o texto ampliado
// (QuadroAmpliado.svelte). Unidade: cm. A parede fica em z = -40.
// ============================================================
import * as THREE from 'three';
import { canvasTex, caixaArred, fosco } from './base';
import type { Peca } from './fabrica';
import { formulaUnicode } from '../../lib/formula-unicode';

export interface OpcoesQuadro {
  titulo: string;
  /** texto curto; aceita \ce{...} e $...$ (viram texto simples no quadro; a versão ampliada usa KaTeX) */
  texto: string;
  largura: number;
  altura: number;
  /** [x, y] na parede (centro do quadro) ou [x, y, z] */
  posicao: [number, number] | [number, number, number];
  /** nome do alvo tocável, p.ex. 'quadro-1' */
  alvo: string;
  /** 'negro' (giz claro em fundo escuro) ou 'branco' (caneta em fundo claro) */
  tipo?: 'negro' | 'branco';
}

/** \ce{H2O} -> H₂O; $x^2$ -> x²; remove marcas restantes. Lógica pura (testada). */
export function textoParaQuadro(t: string): string {
  const sup: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };
  return t
    .replace(/\\ce\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g, (_m, f: string) => formulaUnicode(f.replace(/\^\{?([0-9+-]+)\}?/g, (_x, c: string) => [...c].map((k) => sup[k] ?? k).join('')).replace(/->/g, '→').replace(/\s+/g, ' ')))
    .replace(/\$([^$]*)\$/g, (_m, f: string) => f.replace(/\\cdot/g, '·').replace(/\\times/g, '×').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\^\{?([0-9+-]+)\}?/g, (_x, c: string) => [...c].map((k) => sup[k] ?? k).join('')).replace(/_\{?([0-9]+)\}?/g, (_x, c: string) => formulaUnicode(c)).replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, ''))
    .replace(/\s+/g, ' ')
    .trim();
}

/** Quebra o texto em linhas que cabem em `max` px (medida injetável: testável sem canvas). */
export function quebrarLinhas(texto: string, max: number, medir: (s: string) => number): string[] {
  const linhas: string[] = [];
  let atual = '';
  for (const p of texto.split(' ')) {
    const t = atual ? atual + ' ' + p : p;
    if (medir(t) <= max || !atual) atual = t;
    else {
      linhas.push(atual);
      atual = p;
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

export function quadroNaParede(o: OpcoesQuadro): Peca {
  const negro = (o.tipo ?? 'negro') === 'negro';
  const px = 1024;
  const py = Math.round((px * o.altura) / o.largura);
  const giz = negro ? '#f3f1e8' : '#1f2a44';
  const { tex } = canvasTex(px, py, (ctx, w, h) => {
    ctx.fillStyle = negro ? '#2f4a3f' : '#f7f8fa';
    ctx.fillRect(0, 0, w, h);
    // poeira de giz
    ctx.globalAlpha = 0.06;
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = negro ? '#fff' : '#9aa';
      ctx.beginPath();
      ctx.ellipse(((i * 197) % w), ((i * 89) % h), 90, 14, (i % 7) * 0.4, 0, 6.3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const fonte = '"Bradley Hand", "Segoe Print", "Comic Sans MS", "Chalkboard SE", cursive';
    ctx.fillStyle = giz;
    ctx.textBaseline = 'top';
    const mx = w * 0.06;
    ctx.font = `bold ${Math.round(h * 0.15)}px ${fonte}`;
    ctx.fillText(o.titulo, mx, h * 0.07, w - 2 * mx);
    ctx.strokeStyle = giz;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(mx, h * 0.25);
    ctx.bezierCurveTo(w * 0.3, h * 0.27, w * 0.6, h * 0.23, w - mx, h * 0.25);
    ctx.stroke();
    const tam = Math.round(h * 0.105);
    ctx.font = `${tam}px ${fonte}`;
    const linhas = quebrarLinhas(textoParaQuadro(o.texto), w - 2 * mx, (s) => ctx.measureText(s).width);
    linhas.slice(0, Math.floor((h * 0.62) / (tam * 1.25))).forEach((l, i) => ctx.fillText(l, mx, h * 0.31 + i * tam * 1.25));
    ctx.font = `${Math.round(h * 0.065)}px ${fonte}`;
    ctx.globalAlpha = 0.7;
    ctx.textAlign = 'right';
    ctx.fillText('toque para ampliar ⤢', w - mx, h * 0.91);
  });
  const g = new THREE.Group();
  const esp = 1.2;
  const moldura = new THREE.Mesh(caixaArred(o.largura + 3, esp, o.altura + 3, 0.5, 0.2), fosco(negro ? '#8a6a45' : '#c4c9d0', 0.6, negro ? 0 : 0.5));
  moldura.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(o.largura, o.altura), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.position.z = esp + 0.04;
  g.add(moldura, face);
  const [x, y, z = -39.95] = o.posicao;
  g.position.set(x, y, z);
  return { grupo: g, alvos: { [o.alvo]: g }, destruir: () => tex.dispose() };
}
