// Roda a demonstração do motor da bancada I-3 (carboxilatos de cobre) do início ao fim.
import { describe, expect, it } from 'vitest';
import { BancadaCobre, ETAPAS, SIM, TEORICO_VERDADEIRO, V_NAOH_mL } from './cobre.svelte';
import { fracaoCuPrevista } from '../modelos/cobre-carboxilato';

describe('Motor da bancada de carboxilatos de cobre', () => {
  it('demonstração completa: R² > 0,99, erro < 5%, fórmula confere, rendimento esperado', () => {
    const b = new BancadaCobre(2026);
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.pontos).toHaveLength(4);
    expect(b.gravimetria!.reta.r2).toBeGreaterThan(0.99);
    expect(b.erroCuPct!).toBeLessThan(5);
    const real = fracaoCuPrevista(2, 2);
    expect(Math.abs(b.wCuMedida! - real) / real).toBeLessThan(0.05);
    expect(b.formulaOk).toBe(true);
    expect(b.rendimentoPct!).toBeGreaterThan(73);
    expect(b.rendimentoPct!).toBeLessThan(77);
    expect(TEORICO_VERDADEIRO.limitante).toBe('Cu²⁺');
    expect(V_NAOH_mL).toBeCloseTo(20.3, 1);
    expect(SIM.hidratacao_verdadeira).toBe(2);
    expect(b.estrelas).toBe(3);
  });
  it('passo fora de ordem é recusado', () => {
    const b = new BancadaCobre(1);
    b.fazerPasso('filtrar');
    expect(b.passosFeitos).toEqual([]);
    expect(b.mensagem?.tipo).toBe('erro');
  });
  it('previsão errada da base não avança', () => {
    const b = new BancadaCobre(1);
    b.registrarPrevisaoBase(7);
    expect(b.previsaoBaseOk).toBe(false);
    expect(b.etapa).toBe(0);
  });
  it('sem massa constante o cadinho não vira ponto da reta', () => {
    const b = new BancadaCobre(1);
    b.iniciarCalcinacao(1);
    b.calcinarCiclo();
    b.registrarCadinho();
    expect(b.pontos).toHaveLength(0);
    expect(b.mensagem?.tipo).toBe('erro');
  });
  it('fórmula errada não confirma; rendimento só depois da fórmula', () => {
    const b = new BancadaCobre(1);
    b.calcularRendimento();
    expect(b.rendimentoVisto).toBe(false);
    expect(b.mensagem?.tipo).toBe('erro');
  });
  it('cobre na pia não conclui a etapa final', () => {
    const b = new BancadaCobre(1);
    b.lerFichas();
    b.destinar('filtrado', 'pia');
    expect(b.cumprida('seguranca')).toBe(false);
    expect(b.mensagem?.tipo).toBe('aviso');
  });
  it('pedir ajuda reduz as estrelas', () => {
    const b = new BancadaCobre(1);
    b.pedirAjuda(); b.pedirAjuda(); b.pedirAjuda();
    expect(b.estrelas).toBe(1);
  });
});
