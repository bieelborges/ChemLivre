import { describe, expect, it } from 'vitest';
import { DH, DS, EA } from '../modelos/cineticaArrhenius';
import { BancadaArrhenius, ETAPAS, SIM } from './cinetica-arrhenius.svelte';

const ate = (id: string, semente = 2026) => {
  const b = new BancadaArrhenius(semente);
  for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); }
  return b;
};
const correr = (b: BancadaArrhenius, T: number, espera = 30) => {
  expect(b.preparar()).toBe(true); b.ajustarT(T); b.aquecer(espera);
  expect(b.verter()).toBe(true); b.avancar(b.corrida!.dt); return b.parar();
};

describe('bancada de cinética e Arrhenius', () => {
  it('a demonstração cumpre tudo: R² > 0,99 e parâmetros a menos de 5%', () => {
    for (let s = 1; s <= 80; s++) {
      const b = ate('fim', s), r = b.resultado!;
      expect(b.etapa).toBe(ETAPAS.length);
      expect(b.erros).toEqual([]);
      expect(r.r2).toBeGreaterThan(0.99);
      for (const [v, ref] of [[r.Ea, EA], [r.dH, DH], [r.dS, DS]]) expect(Math.abs(v / ref - 1)).toBeLessThan(0.05);
      for (const q of ['I', 'S'] as const) expect(Math.abs(b.ordemMedida(q)! - 1)).toBeLessThan(0.05);
    }
  });
  it('sem fichas ou sem mistura, não verte', () => {
    const b = new BancadaArrhenius();
    expect(b.preparar()).toBe(false);
    expect(b.verter()).toBe(false);
    b.lerFichas();
    expect(b.verter()).toBe(false);
  });
  it('a solução demora a chegar ao banho; verter cedo dá ponto falso, e repetir conserta', () => {
    const b = ate('frio');
    b.prever(4); b.receita = { vI: 5, vS: 5, enche: 'sal' };
    correr(b, 45, 0.5);
    expect(b.erros).toEqual(['frio']);
    expect(b.varredura.length).toBe(1);
    correr(b, 45);
    expect(b.varredura.map((c) => c.T)).toEqual([22, 45]);
    expect(b.corridas.length).toBe(4);
  });
  it('parar antes do azul ou perder o azul não grava corrida', () => {
    const b = ate('padrao');
    b.verter(); b.avancar(10);
    expect(b.parar()).toBe(false);
    expect(b.corridas.length).toBe(0);
    b.preparar(); b.verter(); b.perder();
    expect([b.corridas.length, b.erros]).toEqual([0, ['antes', 'perdeu']]);
    expect(b.preparar()).toBe(true);
  });
  it('sem tiossulfato fica azul na hora', () => {
    const b = ate('preparar');
    b.usarTio(false); b.preparar(); b.verter();
    expect([b.azul, b.corrida, b.erros]).toEqual([true, null, ['semTio']]);
  });
  it('com água, a ordem não sai inteira e não é aceita', () => {
    const b = ate('ordem-i');
    b.dosar('I', 10); b.completar('agua'); correr(b, 22);
    // na corrida de 10 mL de KI, a água só troca o K₂SO₄
    expect(b.par('I')!.defeito).toBe('agua');
    b.dizerOrdem('I', 1);
    expect(b.ordens.I).toBe(null);
    b.completar('sal'); correr(b, 22); b.dizerOrdem('I', 2);
    expect(b.ordens.I).toBe(null);
    b.dizerOrdem('I', 1);
    expect(b.atual.id).toBe('ordem-s');
  });
  it('outra temperatura só depois da previsão', () => {
    const b = ate('frio');
    b.preparar(); b.ajustarT(30); b.aquecer(30);
    expect(b.verter()).toBe(false);
    b.prever(2);
    expect(b.verter()).toBe(true);
  });
  it('reta deitada, subindo ou fora de altura não passa', () => {
    const b = ate('reta'), f = b.ajuste, [x0, x1] = b.X;
    b.fecharReta(); expect(b.retaFeita).toBe(false);
    b.moverPonta('a', f.a + f.b * x0 + 0.4); b.moverPonta('b', f.a + f.b * x1 + 0.4); b.fecharReta();
    expect(b.mensagem!.texto).toContain('desça');
    b.puxarReta(); expect(b.retaFeita).toBe(true);
  });
  it('o azul precisa sumir antes do descarte', () => {
    const b = ate('tratar');
    b.gotejar();
    expect(b.esvaziar('aquoso')).toBe(false);
    for (let i = 0; i < 3; i++) b.gotejar();
    expect(b.esvaziar('pia')).toBe(false);
    expect(b.esvaziar('aquoso')).toBe(true);
    expect(b.concluido).toBe(true);
    expect(SIM.T_pedidas_C.length).toBe(SIM.n_temperaturas);
  });
  it('recomeçar limpa tudo', () => {
    const b = ate('fim'); b.recomecar();
    expect([b.etapa, b.corridas.length, b.residuo, b.retaFeita, b.noBanho]).toEqual([0, 0, 0, false, null]);
  });
});
