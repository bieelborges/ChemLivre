import { describe, expect, it } from 'vitest';
import { BancadaCrioscopia, ETAPAS, M_REAL } from './crioscopia.svelte';

const ate = (id: string, semente = 2026) => {
  const b = new BancadaCrioscopia(semente);
  for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); }
  return b;
};
const correr = (b: BancadaCrioscopia) => { expect(b.mergulhar()).toBe(true); b.avancar(1); };

describe('bancada de crioscopia', () => {
  it('a demonstração cumpre tudo, com as duas massas molares a menos de 5%', () => {
    for (let s = 1; s <= 60; s++) {
      const b = ate('fim', s);
      expect(b.etapa).toBe(ETAPAS.length);
      expect(b.erros).toEqual([]);
      for (const t of ['naftaleno', 'desconhecido'] as const) expect(Math.abs(b.M(t)! / M_REAL[t] - 1)).toBeLessThan(0.05);
    }
  });
  it('a ordem é cobrada: fichas, solvente, puro, soluto', () => {
    const b = new BancadaCrioscopia();
    expect(b.pesarSolvente()).toBe(false);
    b.lerFichas();
    expect(b.mergulhar()).toBe(false);
    expect(b.pesarSoluto('naftaleno', 0.2)).toBe(false);
    b.pesarSolvente();
    expect(b.atual.id).toBe('curva-puro');
  });
  it('sem agitar: sobrefusão funda, e derreter devolve à etapa', () => {
    const b = ate('agitar');
    correr(b);
    expect(b.erros).toEqual(['semAgitar']);
    const e = b.ensaios.puro!;
    expect(Math.min(...e.curva.map((p) => p.T))).toBeLessThan(e.Treal - 2.5);
    expect(b.lendo).toBe(false);
    b.aquecer();
    expect([b.atual.id, b.erros.length, b.ensaios.puro]).toEqual(['curva-puro', 0, undefined]);
  });
  it('parede suja: a queda encolhe; lavar e repetir resolve', () => {
    const b = ate('lavar');
    b.prever('igual');
    correr(b);
    expect(b.erros).toEqual(['parede']);
    b.aquecer();
    expect(b.atual.id).toBe('soluto');
    b.lavarParede(); correr(b); b.lerBem();
    expect(Math.abs(b.M('naftaleno')! / 128.171 - 1)).toBeLessThan(0.05);
  });
  it('soluto demais: não congela, e só o descarte resolve', () => {
    const b = ate('soluto');
    b.aquecer(); b.pesarSoluto('naftaleno', 0.9); b.juntar(); b.lavarParede(); b.prever('desce');
    correr(b);
    expect(b.erros).toEqual(['demais']);
    b.aquecer();
    expect(b.mergulhar()).toBe(false);
    expect(b.esvaziar('organico')).toBe(true);
    expect(b.atual.id).toBe('soluto');
    b.pesarSolvente(); b.pesarSoluto('naftaleno', 0.2); b.juntar(); b.lavarParede(); correr(b); b.lerBem();
    expect(b.marcado('naftaleno')).toBe(true);
  });
  it('nenhuma massa deixa o aluno preso: ou dá para ler, ou dá para descartar', () => {
    for (let k = 5; k <= 100; k += 5) {
      const b = ate('soluto', k);
      b.aquecer(); b.pesarSoluto('naftaleno', k / 100); b.juntar(); b.lavarParede(); b.prever('desce');
      correr(b); b.lerBem();
      if (!b.marcado('naftaleno')) { b.aquecer(); expect([k, b.podeDescartar]).toEqual([k, true]); }
    }
  });
  it('as retas: as duas no líquido ou no fim da curva não valem', () => {
    for (let s = 1; s <= 20; s++) {
      const b = ate('ler-quebra', s), tn = b.emFoco!.congelou!;
      b.marcar();
      expect(b.marcado('naftaleno')).toBe(false);
      b.moverMarca('a', tn - 48); b.moverMarca('b', 460); b.marcar();
      expect([b.marcado('naftaleno'), b.erros]).toEqual([false, ['fim']]);
    }
  });
  it('segunda reta no lugar e primeira longe: a dica fala da primeira', () => {
    const b = ate('ler-quebra', 3), tn = b.emFoco!.congelou!;
    b.moverMarca('a', 20); b.moverMarca('b', tn + 60); b.marcar();
    expect(b.marcado('naftaleno')).toBe(false);
    expect(b.mensagem?.texto).toContain('primeira reta');
  });
  it('a fração só fecha em g/mol', () => {
    const b = ate('conta');
    b.fecharConta();
    expect(b.contaFeita).toBe(false);
    b.virar('dT'); b.virar('solvente');
    expect(b.montada).toMatchObject({ K: 0, kg: 0, g: 1, mol: -1 });
    expect(b.montada!.valor).toBeCloseTo(b.M('naftaleno')!, 6);
    b.fecharConta();
    expect(b.contaFeita).toBe(true);
  });
  it('cicloexano não vai para a pia, e o candidato errado não passa', () => {
    const b = ate('identificar');
    b.identificar('naftaleno');
    expect(b.identificado).toBe(false);
    b.identificar('bifenila'); b.aquecer();
    expect(b.esvaziar('pia')).toBe(false);
    expect(b.erros).toEqual(['pia']);
    expect(b.esvaziar('organico')).toBe(true);
    expect(b.concluido).toBe(true);
  });
  it('recomeçar limpa tudo', () => {
    const b = ate('fim');
    b.recomecar();
    expect([b.etapa, Object.keys(b.ensaios).length, b.solvente, b.contaFeita]).toEqual([0, 0, null, false]);
  });
});
