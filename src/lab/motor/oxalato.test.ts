// Roda a demonstração do motor da bancada 2 do início ao fim.
import { describe, expect, it } from 'vitest';
import { BancadaOxalato, ETAPAS, SIM, TEORICO } from './oxalato.svelte';

describe('Motor da bancada 2', () => {
  it('demonstração completa: R² > 0,99, erro < 5%, fórmula confere', () => {
    const b = new BancadaOxalato(2026);
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.padronizadoPorReta!.reta.r2).toBeGreaterThan(0.99);
    expect(b.erroPadronizacaoPct!).toBeLessThan(5);
    expect(b.formulaOk).toBe(true);
    const wReal = 0.571;
    expect(Math.abs(b.wOxalatoMedida! - wReal) / wReal).toBeLessThan(0.05);
    expect(b.rendimentoPct!).toBeGreaterThan(70);
    expect(b.rendimentoPct!).toBeLessThan(74);
    expect(TEORICO.limitante).toBe('KOH');
    expect(SIM.hidratacao_verdadeira).toBe(3);
    expect(b.estrelas).toBe(3);
  });
  it('sintese fora de ordem é recusada', () => {
    const b = new BancadaOxalato(1);
    b.fazerPasso('oxalico');
    expect(b.passosFeitos).toEqual([]);
    expect(b.mensagem?.tipo).toBe('erro');
  });
  it('a frio não titula; sem rosa não há ponto final', () => {
    const b = new BancadaOxalato(1);
    b.iniciarTitulacao('padrao', 0.125);
    b.adicionar(5);
    expect(b.tit!.vol_mL).toBe(0);
    b.aquecer();
    b.adicionar(5);
    b.anotarPontoFinal();
    expect(b.padroes).toHaveLength(0);
    expect(b.rosa).toBe(false);
  });
  it('destino errado de resíduo não conclui a etapa final', () => {
    const b = new BancadaOxalato(1);
    b.lerFichas();
    b.destinar('acida', 'pia');
    expect(b.cumprida('seguranca')).toBe(false);
  });
  it('pedir ajuda reduz as estrelas', () => {
    const b = new BancadaOxalato(1);
    b.pedirAjuda(); b.pedirAjuda(); b.pedirAjuda();
    expect(b.estrelas).toBe(1);
  });
});
