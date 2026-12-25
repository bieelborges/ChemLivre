import { describe, expect, it, vi } from 'vitest';
import { destinoDoResiduo } from '../cena/ux3d';
import { fmt, tex } from '../formato';
import { MotorBancada, type Etapa } from '../motor/base.svelte';
import { textoCSV } from './csv';
import { Demonstracao } from './demonstracao';
import { JanelaAcoes, rotulosDaVez, type CenaComFoco } from './janelaAcoes.svelte';
import { QuadrosDaParede } from './quadros.svelte';

class Teste extends MotorBancada {
  protected readonly etapas: Etapa[] = ['a', 'b', 'c'].map((id) => ({ id, titulo: id, instrucao: '' }));
  feitas = new Set<string>();
  recomecos = 0;
  cumprida(id: string) { return this.feitas.has(id); }
  recomecar() { this.recomecos++; }
  executadas: string[] = [];
  roteiroNarrado() { return ['a', 'b'].map((id) => ({ id, executar: () => void this.executadas.push(id) })); }
}

describe('motor base', () => {
  it('avança por todas as etapas já cumpridas e para na primeira que falta', () => {
    const m = new Teste();
    m.feitas = new Set(['a', 'b']);
    m.conferir();
    expect([m.atual.id, m.concluido]).toEqual(['c', false]);
    m.feitas.add('c');
    m.conferir();
    expect([m.atual.id, m.concluido]).toEqual(['c', true]);
  });
  it('na bancada livre não avança; estrelas caem com as ajudas', () => {
    const m = new Teste();
    m.trocarModo('livre');
    m.feitas.add('a');
    m.conferir();
    expect(m.etapa).toBe(0);
    const estrelas = [0, 1, 2, 3].map((k) => { if (k) m.pedirAjuda(); return m.estrelas; });
    expect(estrelas).toEqual([3, 2, 2, 1]);
  });
});

describe('demonstração', () => {
  it('não repete passo feito; voltar ao primeiro recomeça', () => {
    const m = new Teste();
    const [p1, p2] = new Demonstracao(m, { a: { legenda: 'A', cam: 'x' } }).passos();
    expect([p1.legenda, p1.camera, p2.legenda]).toEqual(['A', 'x', 'b']);
    p1.executar(); p2.executar(); p2.executar();
    expect([m.executadas, m.recomecos]).toEqual([['a', 'b'], 0]);
    p1.executar();
    expect([m.executadas, m.recomecos]).toEqual([['a', 'b', 'a'], 1]);
  });
});

describe('destino do resíduo solto', () => {
  const bombonas = [{ id: 'aquoso', x: 22, z: -12 }, { id: 'organico', x: 39, z: -12 }];
  const pia = { x: 76, z: 20 };
  it('escolhe a bombona mais próxima, a pia ou nenhum', () => {
    expect(destinoDoResiduo({ x: 29, z: -10 }, bombonas, pia)).toBe('aquoso');
    expect(destinoDoResiduo({ x: 33, z: -10 }, bombonas, pia)).toBe('organico');
    expect(destinoDoResiduo({ x: 70, z: 10 }, bombonas, pia)).toBe('pia');
    expect(destinoDoResiduo({ x: 0, z: 26 }, bombonas, pia)).toBeNull();
  });
  it('respeita o alcance da bancada', () => {
    expect(destinoDoResiduo({ x: 9, z: -12 }, bombonas, pia)).toBeNull();
    expect(destinoDoResiduo({ x: 9, z: -12 }, bombonas, pia, 15)).toBe('aquoso');
  });
});

describe('janela de ações', () => {
  function montar(cobre: (h: number) => boolean, ajuste?: 'recuar') {
    const cena: CenaComFoco = {
      focarObjeto: vi.fn(async () => {}), focar: vi.fn(), anticolisaoRotulos: vi.fn(), liberarTransparencias: vi.fn(),
      posicaoJanelaAcoes: vi.fn((_n: string, j?: { w: number; h: number }) => ({ left: 5, top: 6, lado: 'direita' as const, cobre: cobre(j!.h) })),
    };
    const aoQuadro = vi.fn();
    const jan = new JanelaAcoes({ cena: () => cena, palco: () => ({ clientWidth: 1000, clientHeight: 600 }) as HTMLElement, nomeNaCena: (a) => `n-${a}`, margem: () => 2, aoQuadro, semJanela: () => false, ajuste });
    jan.el = { scrollWidth: 300, scrollHeight: 400, getBoundingClientRect: () => ({ width: 300 }) } as unknown as HTMLDivElement;
    return { jan, cena, aoQuadro };
  }
  it('encolhe até caber ao lado do objeto', async () => {
    const { jan, cena } = montar((h) => h > 300);
    await jan.escolher('x');
    expect(cena.focarObjeto).toHaveBeenCalledWith('n-x', 2, 'lado');
    expect(jan.janela).toEqual({ left: 5, top: 6, maxH: 300, maxW: 300 });
  });
  it('no ajuste "recuar", afasta a câmera antes de encolher', async () => {
    const { jan, cena } = montar(() => (cena.focarObjeto as ReturnType<typeof vi.fn>).mock.calls.length < 3, 'recuar');
    await jan.escolher('x');
    expect(cena.focarObjeto).toHaveBeenCalledTimes(3);
    expect(jan.janela?.maxH).toBe(406);
  });
  it('descarta o foco antigo se outro objeto foi tocado; quadro não vira seleção', async () => {
    const { jan, cena, aoQuadro } = montar(() => false);
    await Promise.all([jan.escolher('x'), jan.escolher('y')]);
    expect(jan.sel).toBe('y');
    expect(cena.posicaoJanelaAcoes).toHaveBeenCalledTimes(1);
    await jan.escolher('quadro-1');
    expect(aoQuadro).toHaveBeenCalledWith('quadro-1');
    jan.fechar();
    expect([jan.sel, jan.janela, jan.estilo]).toEqual([null, null, '']);
  });
  it('rótulos: os da etapa e o do objeto; livre mostra todos', () => {
    const b = { modo: 'tutorial', atual: { id: 'pesar' } };
    expect(rotulosDaVez(b, 'bureta', { pesar: ['bal'] }, { bureta: 'bur' })).toEqual(['bal', 'bur']);
    expect(rotulosDaVez({ ...b, modo: 'livre' }, undefined, {}, {})).toBeNull();
  });
});

describe('textos', () => {
  it('números em pt-BR', () => {
    expect([fmt(-1.5, 2), tex(1.5, 1)]).toEqual(['−1,50', '1{,}5']);
  });
  it('CSV começa com BOM e quadros juntam texto e fonte', () => {
    expect(textoCSV(['água;1', 'b;−2,5'])).toBe('\ufeffágua;1\nb;-2,5');
    const q = new QuadrosDaParede([{ alvo: 'q1', titulo: 'A', texto: 'ta', fonte: 'fa' }, { alvo: 'q2', titulo: 'B', texto: 'tb', fonte: 'fb' }]);
    q.abrir('q2');
    expect([q.aberto, q.atual.titulo, q.texto]).toEqual([true, 'B', 'tb\nFonte: fb']);
  });
});
