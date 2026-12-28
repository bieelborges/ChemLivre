import { describe, expect, it } from 'vitest';
import { BancadaBradford, ETAPAS } from './dosagem-de-proteinas.svelte';

const ate = (id: string, semente = 2026) => {
  const b = new BancadaBradford(semente);
  for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); }
  return b;
};
const desvio = (b: BancadaBradford) => b.resultado!.mg_mL / b.verdadeira - 1;

describe('bancada de Bradford', () => {
  it('a demonstração cumpre todas as etapas sem erro', () => {
    const b = ate('fim');
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.erros).toEqual([]);
  });
  it('em 40 sementes, a amostra sai a menos de 5% do valor verdadeiro, e a extrapolação erra mais de 10%', () => {
    for (let s = 1; s <= 40; s++) {
      const b = ate('diluir', s);
      expect(b.naFaixa(b.amostra)).toBe(false);
      b.moverMarca((b.amostra!.a! - b.reta!.a) / b.reta!.b); b.marcarLeitura();
      expect(b.resultado).toBeNull();
      expect(b.erros).toEqual(['extrapolar']);
      expect(b.extrapolado! / b.verdadeira).toBeLessThan(0.9);
      expect(Math.abs(desvio(ate('residuos', s)))).toBeLessThan(0.05);
    }
  });
  it('volume errado não estraga o tubo nem repete padrão', () => {
    const b = ate('padrao');
    expect(b.pipetar()).toBe(false); // 100 µL
    expect(b.padraoPronto).toBe(false);
    b.girarPipeta(50); b.pipetar(); b.trocarPonteira();
    b.pipetar();
    expect(b.pipetar()).toBe(false);
    b.girarPipeta(25);
    expect(b.pipetar()).toBe(false);
    expect(b.padroes).toHaveLength(1);
  });
  it('sem trocar a ponteira, o primeiro padrão leva BSA concentrada e sai da reta', () => {
    const b = ate('ponteira');
    b.pipetarResto();
    expect(b.erros).toEqual(['ponteira']);
    expect(b.padroes[0].c).toBeGreaterThan(1.6 * b.padroes[0].nominal);
    expect(b.padroes[1].c / b.padroes[1].nominal).toBeCloseTo(1, 1);
    for (const p of b.roteiroNarrado().slice(4, 10)) p.executar();
    expect(b.reta!.r2).toBeLessThan(0.99);
  });
  it('ler antes de 10 minutos dá valor baixo', () => {
    const b = ate('esperar');
    b.esperar(2); b.esperar(1);
    expect(b.minutos).toBe(2);
    b.ajustarLambda(595); b.fazerZero(); b.fazerBranco();
    expect(b.ler(4)).toBe(true);
    expect(b.erros).toEqual(['cedo']);
    expect(b.cubetas[4].a!).toBeLessThan(0.55);
  });
  it('branco de água soma a cor do reagente; o de reagente exige o corante', () => {
    const c = ate('reagente');
    c.ajustarLambda(595); c.fazerZero(); c.fazerBranco();
    expect(c.brancoFeito).toBe(false);
    const b = ate('aparelho');
    b.trocarBranco('agua');
    b.ajustarLambda(595); b.fazerZero(); b.fazerBranco();
    b.lerTodas();
    expect(b.erros).toEqual(['brancoAgua']);
    expect(b.padroes[0].a!).toBeGreaterThan(0.45);
  });
  it('diluir demais ou de menos pede outra cubeta', () => {
    const b = ate('diluir');
    for (const [v, ok] of [[150, false], [10, false], [50, true]] as const) {
      b.trocarPonteira(); b.girarPipeta(v);
      expect(b.pipetar()).toBe(true);
      b.porReagente(); b.esperar(10); b.lerTodas();
      expect(b.naFaixa(b.diluida)).toBe(ok);
    }
    expect(b.atual.id).toBe('resultado');
  });
  it('cubetas novas limpam os erros e voltam aos padrões', () => {
    const b = ate('reta');
    b.novasCubetas();
    expect(b.atual.id).toBe('serie');
    expect(b.cubetas).toHaveLength(0);
    expect(b.padraoPronto).toBe(true);
  });
  it('só a bombona de ácidos e bases encerra', () => {
    const b = ate('residuos');
    b.destinar('pia'); b.destinar('organico');
    expect(b.concluido).toBe(false);
    b.destinar('aquoso');
    expect(b.concluido).toBe(true);
  });
});
