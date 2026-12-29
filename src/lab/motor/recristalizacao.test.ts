import { describe, expect, it } from 'vitest';
import { AC, BancadaRecristalizacao, ETAPAS } from './recristalizacao.svelte';

const ate = (id: string) => {
  const b = new BancadaRecristalizacao();
  for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); }
  return b;
};
const agua = (b: BancadaRecristalizacao, V: number) => { b.verter(true); while (b.vertendo && b.V < V) b.passar(0.1); b.verter(false); b.esperar(12); };
/** o resto do caminho, bem feito */
const terminar = (b: BancadaRecristalizacao, de: string) => { let vai = false; for (const p of b.roteiroNarrado()) { if (p.id === de) vai = true; if (vai) p.executar(); } };
const soma = (b: BancadaRecristalizacao) => b.balanco.reduce((s, x) => s + x.g, 0);

describe('bancada de recristalização', () => {
  it('a demonstração cumpre tudo, funde entre 113 e 115 e recupera mais de 80%', () => {
    const b = ate('fim');
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.erros).toEqual([]);
    expect(b.pfFinal!.ini).toBeGreaterThan(113); expect(b.pfFinal!.fim).toBeLessThan(115);
    expect(b.recuperacao!).toBeGreaterThan(0.8); expect(b.recuperacao!).toBeLessThan(b.maxima!);
    expect(soma(b)).toBeCloseTo(AC, 1);
  });
  it('mais água, menos produto', () => {
    const r = [103, 150, 240].map((V) => { const b = ate('agua'); agua(b, V); terminar(b, 'carvao'); expect(b.concluido).toBe(true); return b.recuperacao!; });
    expect(r[0]).toBeGreaterThan(r[1]); expect(r[1]).toBeGreaterThan(r[2]);
  });
  it('pouca água: não dissolve, e a etapa não passa', () => {
    const b = ate('agua'); agua(b, 50);
    expect(b.dissolvidoTudo).toBe(false); expect(b.atual.id).toBe('agua');
    expect(b.porCarvao()).toBe(false);
    agua(b, 100); expect(b.atual.id).toBe('carvao');
  });
  it('carvão fervendo transborda e a massa fecha', () => {
    const b = ate('carvao'); b.porCarvao();
    expect(b.erros).toEqual(['transbordou']);
    b.esperar(5); terminar(b, 'filtrar');
    expect(b.recuperacao!).toBeLessThan(0.7); expect(soma(b)).toBeCloseTo(AC, 1); expect(b.concluido).toBe(true);
  });
  it('funil frio deixa produto no papel', () => {
    const b = ate('filtrar'); b.filtrar();
    expect(b.erros).toEqual(['funilFrio']); expect(b.filtrado!.papel).toBeGreaterThan(1.5);
    terminar(b, 'esfriar'); expect(b.concluido).toBe(true);
  });
  it('direto no gelo: rende igual, mas a faixa alarga', () => {
    const b = ate('esfriar'); b.resfriar('gelo'); b.esperar(12);
    terminar(b, 'buchner');
    expect(b.erros).toEqual(['rapido']);
    expect(b.pfFinal!.fim - b.pfFinal!.ini).toBeGreaterThan(2); expect(b.concluido).toBe(true);
  });
  it('devagar, não cristaliza sozinho: é preciso raspar', () => {
    const b = ate('raspar');
    expect(b.cristais).toBe(0); expect(b.resfriar('gelo')).toBe(false);
    b.raspar(); b.esperar(5); expect(b.cristais).toBe(1);
  });
  it('molhado pesa mais e funde numa faixa larga; secar conserta', () => {
    const b = ate('secar'); b.pesar(); b.medirPF();
    expect(b.pesagem!.g).toBeGreaterThan(5); expect(b.erros).toEqual(['umido']); expect(b.atual.id).toBe('secar');
    b.secar(); b.pesar(); b.medirPF(); expect(b.atual.id).toBe('residuos');
  });
  it('resíduos: cada um no seu lugar', () => {
    const b = ate('residuos');
    expect(b.descartar('papel', 'aquoso')).toBe(false); expect(b.descartar('mae', 'pia')).toBe(false);
    expect(b.descartar('papel', 'solidos')).toBe(true); expect(b.descartar('mae', 'aquoso')).toBe(true);
    expect(b.concluido).toBe(true);
  });
  it('sem ficha nada anda; recomeçar limpa tudo', () => {
    const b = new BancadaRecristalizacao();
    expect(b.verter(true)).toBe(false); expect(b.medirPF()).toBe(null);
    const c = ate('fim'); c.recomecar();
    expect([c.etapa, c.V, c.torta, c.pfFinal, c.erros.length]).toEqual([0, 0, null, null, 0]);
  });
});
