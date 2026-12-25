// ============================================================
// janelaAcoes.svelte.ts — objeto selecionado, foco da câmera nele e lugar da
// janela de ações (ao lado do objeto, sem cobri-lo). O desenho da janela é
// JanelaDoObjeto.svelte; a geometria pura está em cena/ux3d.ts.
// ============================================================
import { tick } from 'svelte';
import type { PosicaoJanela } from '../cena/ux3d';

/** o que a janela precisa da cena (toda cena de bancadaComum.ts já tem) */
export interface CenaComFoco {
  focarObjeto(nome: string, margem?: number, deslocar?: 'lado' | 'cima' | null): Promise<unknown>;
  focar(nome: string): unknown;
  posicaoJanelaAcoes(nome: string, janela?: { w: number; h: number }): PosicaoJanela | null;
  anticolisaoRotulos(ativos: string[]): void;
  liberarTransparencias(): void;
}
export interface OpcoesJanela {
  cena: () => CenaComFoco | null;
  palco: () => HTMLElement;
  /** id tocado → nome do objeto na cena */
  nomeNaCena: (id: string) => string;
  /** respiro em volta de cada objeto (maior = câmera mais longe; objetos altos pedem menos) */
  margem: (nome: string) => number;
  aoQuadro: (alvo: string) => void;
  /** na demonstração a câmera anda, mas a janela não abre */
  semJanela: () => boolean;
  /**
   * 'deslocar' (padrão): empurra o objeto para o canto e encolhe a janela até caber.
   * 'recuar': mantém o objeto no centro e afasta a câmera até a janela inteira caber (bancadas com aparelho grande).
   */
  ajuste?: 'deslocar' | 'recuar';
}

const LARGURA_MAX = 460;
const ALTURA_MIN = 120;

export class JanelaAcoes {
  /** id do objeto tocado */
  sel = $state<string | null>(null);
  /** null enquanto a janela é medida (fica invisível) */
  janela = $state<{ left: number; top: number; maxH: number; maxW: number } | null>(null);
  el = $state<HTMLDivElement | null>(null);
  private vez = 0; // descarta focos antigos se o aluno tocar em outro objeto no meio do giro

  constructor(private o: OpcoesJanela) {}

  get estilo() {
    const j = this.janela;
    return j ? `left:${j.left}px; top:${j.top}px; max-height:${j.maxH}px; max-width:${j.maxW}px` : '';
  }
  private get celular() { return this.o.palco().clientWidth < 700; }

  escolher = async (id: string | null) => {
    if (id?.startsWith('quadro-')) return this.o.aoQuadro(id);
    if (!id) return this.fechar();
    const minha = ++this.vez;
    this.sel = id;
    this.janela = null;
    const cena = this.o.cena();
    if (!cena) return;
    const nome = this.o.nomeNaCena(id);
    cena.anticolisaoRotulos([nome]);
    const velha = () => minha !== this.vez || this.o.semJanela();
    if (this.o.ajuste !== 'recuar') {
      await cena.focarObjeto(nome, this.o.margem(nome) * (this.celular ? 1.5 : 1), this.celular ? 'cima' : 'lado');
      if (!velha()) await this.posicionar(nome, [1, 0.75, 0.55, 0.4], true);
      return;
    }
    let m = this.o.margem(nome) * (this.celular ? 1.3 : 1);
    for (let t = 0; t < 4; t++) {
      await cena.focarObjeto(nome, m);
      if (velha()) return;
      if (await this.posicionar(nome, t < 3 ? [1] : [1, 0.7, 0.55, 0.4], false)) return;
      if (velha()) return;
      m *= 1.35;
    }
    // último recurso: janela encolhida no canto (rola por dentro)
    const p = this.o.palco();
    if (this.el) this.janela = { left: 8, top: 8, maxH: Math.round(p.clientHeight * 0.5), maxW: Math.min(LARGURA_MAX, p.clientWidth - 16) };
  };

  /** Tenta as frações da altura natural, da maior para a menor; `forcar` aceita a última mesmo cobrindo o objeto. */
  private async posicionar(nome: string, fracoes: number[], forcar: boolean): Promise<boolean> {
    await tick();
    const cena = this.o.cena();
    if (!cena || !this.el) return true;
    const recuar = this.o.ajuste === 'recuar';
    const largura = recuar ? Math.ceil(this.el.getBoundingClientRect().width) + 2 : this.el.scrollWidth;
    const w = Math.min(largura, this.o.palco().clientWidth - 16, LARGURA_MAX);
    const natural = this.el.scrollHeight;
    for (const f of fracoes) {
      const h = Math.max(ALTURA_MIN, Math.round(natural * f) + (recuar ? 6 : 0));
      const p = cena.posicaoJanelaAcoes(nome, { w, h });
      if (p && (!p.cobre || (forcar && f === fracoes[fracoes.length - 1]))) {
        this.janela = { left: p.left, top: p.top, maxH: h, maxW: w };
        return true;
      }
    }
    return false;
  }

  /** só tira a seleção (recomeço e demonstração); a câmera e as transparências ficam como estão */
  limpar = () => {
    this.vez++;
    this.sel = null;
    this.janela = null;
  };
  fechar = () => {
    this.limpar();
    this.o.cena()?.liberarTransparencias();
    this.o.cena()?.anticolisaoRotulos([]);
  };
  /** fecha a janela e leva a câmera a uma visão registrada ('geral', 'quadros'…) */
  verVisao = (visao: string) => {
    this.fechar();
    this.o.cena()?.focar(visao);
  };
}

/** Rótulos vivos a mostrar: os da etapa e o do objeto selecionado; na bancada livre, todos (null). */
export function rotulosDaVez(
  b: { modo: string; atual: { id: string } },
  selecionado: string | undefined,
  porEtapa: Record<string, string[]>,
  porObjeto: Record<string, string>,
): string[] | null {
  if (b.modo === 'livre') return null;
  const ids = new Set(porEtapa[b.atual.id] ?? []);
  if (selecionado && porObjeto[selecionado]) ids.add(porObjeto[selecionado]);
  return [...ids];
}
