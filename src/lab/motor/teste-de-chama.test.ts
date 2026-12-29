import { describe, expect, it } from 'vitest';
import { BancadaChama } from './teste-de-chama.svelte';

describe('BancadaChama (motor reativo)', () => {
  it('conclui toda a demonstração com zero erros e 3 estrelas', () => {
    const b = new BancadaChama();
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.concluido).toBe(true);
    expect(b.erros).toEqual([]);
    expect(b.vermelhasResolvidas).toBe(true);
    expect(b.misturaResolvida).toBe(true);
    expect(b.destino).toBe('metais');
    expect(b.gasLigado).toBe(false);
  });

  it('registra erro de alça suja e chama amarela quando o aluno pula preparo', () => {
    const b = new BancadaChama();
    b.lerFichas();
    b.ligarGas(true);
    b.molharAmostra('k');
    b.levarAChama();
    expect(b.erros).toContain('chamaAmarela');

    b.ajustarAr(1);
    b.levarAChama();
    expect(b.erros).toContain('alcaSuja');
  });

  it('impede resolver Li × Sr sem apontar o espectroscópio para ambas', () => {
    const b = new BancadaChama();
    b.lerFichas();
    b.ligarGas(true);
    b.ajustarAr(1);
    b.molharHcl();
    b.flambarAlca();
    b.molharAmostra('vermelha-a');
    b.levarAChama();
    b.identificarVermelhas('li', 'sr');
    expect(b.vermelhasResolvidas).toBe(false);
    expect(b.erros).toContain('chuteVermelho');
  });

  it('registra erro ao aproximar frasco da chama ou jogar resíduo na pia', () => {
    const b = new BancadaChama();
    b.aproximarFrascoDaChama();
    b.destinar('pia');
    expect(b.erros).toContain('frascoPerto');
    expect(b.erros).toContain('pia');
    expect(b.destino).toBeNull();
  });
});
