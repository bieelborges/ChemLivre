// Roda a demonstração do motor da bancada A-2 do início ao fim e testa os erros de bancada.
import { describe, expect, it } from 'vitest';
import { regressaoLinearMQO } from '../../lib/analitica-calibracao';
import { BancadaTitulacao, ETAPAS, M_KHP, SIM, V1_TEORICO } from './titulacao-acido-base.svelte';

function ate(b: BancadaTitulacao, id: string) {
  const g = b.roteiroNarrado();
  for (const p of g) { if (p.id === id) return; p.executar(); }
}

describe('Motor da bancada A-2 (3D)', () => {
  it('demonstração completa: c(NaOH) e c(H₃PO₄) com erro < 5%, curva com R² > 0,99', () => {
    const b = new BancadaTitulacao(2026);
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(Math.abs(b.cNaOH! - SIM.c_naoh_real_mol_L) / SIM.c_naoh_real_mol_L).toBeLessThan(0.01);
    expect(b.resultado!.erroPct).toBeLessThan(SIM.erro_aceitavel_pct);
    expect(Math.abs(b.analise!.v1 - V1_TEORICO) / V1_TEORICO).toBeLessThan(0.02);
    expect(Math.abs(b.analise!.v2 - 2 * V1_TEORICO) / (2 * V1_TEORICO)).toBeLessThan(0.02);
    expect(b.erros).toEqual([]);
    expect(b.estrelas).toBe(3);
    // massa de KHP × volume gasto: reta pela origem (R² > 0,99)
    const r = regressaoLinearMQO(b.replicas.map((x) => x.V), b.replicas.map((x) => x.m));
    expect(r.r2).toBeGreaterThan(0.99);
    expect((r.m * 1000) / M_KHP).toBeCloseTo(SIM.c_naoh_real_mol_L, 2);
    expect(b.pontos.length).toBeGreaterThan(40);
  });
  it('bolha na ponta e paralaxe superestimam V e deixam rastro nos erros', () => {
    const b = new BancadaTitulacao(1);
    ate(b, 'padronizar-1');
    b.encherBureta(); // sem soltar o ar
    b.verterAgua(); b.juntarPP();
    for (let i = 0; i < 2000 && b.phReal! < 8.8; i++) b.adicionarBase(0.1);
    b.olharDe('baixo');
    b.anotarPadronizacao();
    expect(b.erros).toContain('bolha');
    expect(b.erros).toContain('paralaxe');
    const real = (b.massas[0] / M_KHP / SIM.c_naoh_real_mol_L) * 1000;
    expect(b.replicas[0].V).toBeGreaterThan(real + SIM.erro_bolha_mL);
    expect(b.replicas[0].c).toBeLessThan(SIM.c_naoh_real_mol_L);
  });
  it('frasco de NaOH aberto: V₂ deixa de ser 2·V₁', () => {
    const b = new BancadaTitulacao(1);
    const g = b.roteiroNarrado();
    g[0].executar(); g[1].executar(); g[2].executar();
    b.ambientar(); b.encherBureta(); b.soltarAr(); // não tampou
    expect(b.erros).toContain('carbonato');
    b.ligarAgitacao(true);
    for (const p of g.slice(5)) { if (p.id === 'alicuota') break; p.executar(); }
    for (const p of g.slice(g.findIndex((x) => x.id === 'alicuota'))) p.executar();
    expect(b.v2Vis! / b.v1Vis!).toBeGreaterThan(2.05);
    expect(b.resultado!.cV1).toBeGreaterThan(0); 
  });
  it('sem calibrar: o visor sai deslocado, os volumes dos saltos não', () => {
    const b = new BancadaTitulacao(1);
    const g = b.roteiroNarrado();
    for (const p of g) { if (p.id === 'calibrar') continue; if (p.id === 'curva') break; p.executar(); }
    expect(b.erros).toContain('semCalibrar');
    b.analisarCurva();
    expect(Math.abs(b.analise!.v1 - V1_TEORICO) / V1_TEORICO).toBeLessThan(0.03);
  });
  it('passar do ponto final e dosar sem condições', () => {
    const b = new BancadaTitulacao(1);
    ate(b, 'padronizar-1');
    b.verterAgua(); b.juntarPP();
    for (let i = 0; i < 400; i++) b.adicionarBase(0.2); // muito além do ponto
    b.anotarPadronizacao();
    expect(b.erros).toContain('passou');
    const c = new BancadaTitulacao(1);
    c.adicionarBase(1);
    expect(c.vBase).toBe(0);
    expect(c.mensagem?.tipo).toBe('erro');
  });
  it('resíduo só vai à bombona A em pH 6–8', () => {
    const b = new BancadaTitulacao(2026);
    const g = b.roteiroNarrado();
    for (const p of g) { if (p.id === 'residuos') break; p.executar(); }
    b.destinar('titulado', 'aquoso');
    expect(b.residuos.titulado).toBeUndefined();
    while (b.phResiduo! > SIM.ph_residuo_max) b.neutralizar(-1);
    b.destinar('titulado', 'aquoso');
    expect(b.residuos.titulado).toBe('aquoso');
  });
  it('previsão errada não avança no modo guiado', () => {
    const b = new BancadaTitulacao(1);
    b.prever('tres');
    expect(b.cumprida('previsao')).toBe(false);
    expect(b.mensagem?.tipo).toBe('erro');
  });
});
