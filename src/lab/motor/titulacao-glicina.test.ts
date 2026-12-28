import { describe, expect, it } from 'vitest';
import { PI, PK1, PK2 } from '../modelos/titulacao-glicina';
import { BancadaGlicina, ETAPAS, SIM, V_PI } from './titulacao-glicina.svelte';

/** roda a demonstração até (sem incluir) o passo `fim`, pulando `pular` */
function ate(b: BancadaGlicina, fim: string, pular: string[] = []) {
  for (const p of b.roteiroNarrado()) {
    if (p.id === fim) return;
    if (!pular.includes(p.id)) p.executar();
  }
}

describe('Motor da titulação da glicina (3D)', () => {
  it('demonstração completa: pKa e pI a ±0,05 do modelo, com qualquer ruído', () => {
    for (const semente of [2026, 1, 2, 3, 4, 5]) {
      const b = new BancadaGlicina(semente);
      for (const p of b.roteiroDemonstracao()) p();
      expect(b.etapa).toBe(ETAPAS.length);
      expect(b.erros).toEqual([]);
      expect(Math.abs(b.salto!.v - V_PI)).toBeLessThan(0.05);
      expect(Math.abs(b.resultado!.pK1! - PK1)).toBeLessThan(0.05);
      expect(Math.abs(b.resultado!.pK2 - PK2)).toBeLessThan(0.05);
      expect(Math.abs(b.resultado!.pI! - PI)).toBeLessThan(0.05);
      expect(b.volume).toBeLessThan(115); // cabe no béquer de 150 mL
    }
  });
  it('sem calibrar: a curva inteira sai deslocada, mas o volume do salto não', () => {
    const b = new BancadaGlicina(1);
    ate(b, 'fita-1', ['calibrar']);
    expect(b.pontos).toEqual([]); // eletrodo sujo não entra
    const c = new BancadaGlicina(1);
    c.lavarEletrodo();
    ate(c, 'fita-1', ['calibrar']);
    expect(c.erros).toContain('semCalibrar');
    expect(c.resultado!.pK2 - PK2).toBeCloseTo(SIM.desvio_phmetro_sem_calibrar, 1);
    expect(Math.abs(c.salto!.v - V_PI)).toBeLessThan(0.05);
  });
  it('em jato no salto: o pI se perde na curva', () => {
    const b = new BancadaGlicina(1);
    ate(b, 'salto');
    while (b.phReal! < 8.5) b.adicionarBase(0.3, true);
    b.adicionarBase(1, true);
    b.marcarSalto();
    expect(b.erros).toContain('salto');
    expect(b.salto!.pH).toBeNull();
    expect(b.cumprida('salto')).toBe(true); // o erro não trava o experimento
  });
  it('sem HCl: não há salto nem pK₁; um béquer novo conserta', () => {
    const b = new BancadaGlicina(1);
    ate(b, 'patamar1', ['hcl']);
    b.adicionarBase(0.5);
    expect(b.erros).toContain('semHcl');
    b.pipetarHcl();
    expect(b.hcl).toBe(false);
    b.marcarSalto();
    expect(b.salto).toBeNull();
    while (b.phReal! < SIM.pH_final) b.adicionarBase(0.2);
    b.lerPkas();
    expect(b.resultado!.pI).toBeNull();
    expect(Math.abs(b.resultado!.pK2 - PK2)).toBeLessThan(0.05);
    b.novoBequer();
    expect(b.erros).toEqual([]);
    expect(b.atual.id).toBe('bureta');
    ate(b, 'fita-1', ['fichas', 'calibrar']);
    expect(Math.abs(b.resultado!.pI! - PI)).toBeLessThan(0.05);
  });
  it('bolha no eletrodo: pontos tremidos', () => {
    const b = new BancadaGlicina(1);
    ate(b, 'eletrodo');
    b.ligarAgitacao(true);
    b.mergulhar(true);
    expect(b.cumprida('preparar')).toBe(false);
    for (let i = 0; i < 30; i++) b.adicionarBase(0.2);
    expect(b.erros).toContain('bolha');
    const quedas = b.pontos.slice(1).filter((p, i) => p.pH < b.pontos[i].pH - 0.05).length;
    expect(quedas).toBeGreaterThan(3);
  });
  it('sem condições a base não entra; depois de pH 11,5 a torneira trava', () => {
    const b = new BancadaGlicina(1);
    b.adicionarBase(1);
    expect(b.vBase).toBe(0);
    expect(b.mensagem?.tipo).toBe('erro');
    ate(b, 'pkas');
    for (let i = 0; i < 200; i++) b.adicionarBase(0.5, true);
    expect(b.phReal!).toBeLessThan(11.7);
  });
  it('resíduo: só sai neutralizado e só para a bombona de aquosos', () => {
    const b = new BancadaGlicina(1);
    ate(b, 'neutralizar');
    b.destinar('aquoso');
    expect(b.destino).toBeNull();
    // a régua anda de 0,25 em 0,25 mL: tem de haver mais de uma posição certa
    let certas = 0;
    for (let v = 0; v <= SIM.hcl_neutralizar_max_mL; v += 0.25) { b.neutralizar(v); if (b.residuoPronto) certas++; }
    expect(certas).toBeGreaterThanOrEqual(2);
    for (let v = 0; !b.residuoPronto; v += 0.25) b.neutralizar(v);
    b.destinar('pia');
    expect(b.destino).toBeNull();
    b.destinar('aquoso');
    expect(b.concluido).toBe(true);
  });
  it('fita: previsão errada ensina e não trava', () => {
    const b = new BancadaGlicina(1);
    b.correrFita(1, 'anodo');
    expect(b.mensagem?.tipo).toBe('erro');
    expect(b.previsoes[1]).toBe('anodo');
  });
});
