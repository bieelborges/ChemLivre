import { describe, expect, it } from 'vitest';
import { KI, KM, VMAX } from '../modelos/cinetica-enzimatica';
import { BancadaCinetica, ETAPAS, SIM } from './cinetica-enzimatica.svelte';

const ate = (id: string, semente = 2026) => {
  const b = new BancadaCinetica(semente);
  for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); }
  return b;
};

describe('bancada de cinética enzimática', () => {
  it('a demonstração cumpre as etapas, uma a uma, sem erro', () => {
    const b = ate('fim');
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.erros).toEqual([]);
    expect(b.km! / KM).toBeGreaterThan(0.95);
    expect(b.km! / KM).toBeLessThan(1.05);
    expect(Math.abs(b.ajusteA!.vmax / VMAX - 1)).toBeLessThan(0.05);
    expect(Math.abs(b.resultado!.ki / KI - 1)).toBeLessThan(0.15);
  });
  it('sem zerar o aparelho não se pipeta, e o branco exige 405 nm e 0% T', () => {
    const b = new BancadaCinetica();
    b.pipetar(100);
    b.fazerBranco();
    expect(b.cubetas).toHaveLength(0);
    expect(b.brancoFeito).toBe(false);
    b.ajustarLambda(405); b.fazerZero(); b.fazerBranco();
    expect(b.aparelhoPronto).toBe(true);
    b.ajustarLambda(500);
    expect(b.brancoFeito).toBe(false);
  });
  it('pede a previsão antes, e uma leitura por vez', () => {
    const b = ate('primeira');
    expect(b.porEnzima('a', 0)).toBe(false);
    b.prever('reta');
    expect(b.porEnzima('a', 0)).toBe(true);
    expect(b.porEnzima('a', 1)).toBe(false);
    b.avancar(0.5);
    expect(b.tracoVisivel.length).toBeGreaterThan(20);
    expect(b.corrida).not.toBeNull();
    b.avancar(1);
    expect(b.corrida).toBeNull();
    expect(b.mensagem?.texto).toContain('Não foi dessa vez');
  });
  it('trecho longo é recusado; o curto dá a velocidade inicial', () => {
    const b = ate('janela');
    b.marcarJanela();
    expect(b.erros).toEqual(['janela']);
    b.moverJanela(60); b.marcarJanela();
    expect(b.primeira!.v0).toBeGreaterThan(6.4);
    expect(b.atual.id).toBe('serie');
  });
  it('pH 6: nada amarela, e só cubetas novas resolvem', () => {
    const b = ate('pipetar');
    b.trocarTampao('ph6');
    b.pipetarResto(); b.prever('curva');
    b.porEnzima('a', 0); b.avancar(1);
    expect(b.erros).toEqual(['ph6']);
    expect(Math.abs(b.absorbanciaDe('a', 0))).toBeLessThan(0.02);
    b.novasCubetas();
    expect(b.tampao).toBe('ph98');
    expect(b.atual.id).toBe('pipetar');
  });
  it('enzima fora do frio derruba Vmáx', () => {
    const b = ate('serie');
    b.guardarEnzima(false);
    for (let k = 1; k < 6; k++) { b.porEnzima('a', k); b.avancar(1); }
    expect(b.erros).toEqual(['enzimaMorna']);
    expect(b.ajusteA!.vmax).toBeLessThan(VMAX * 0.75);
  });
  it('só [S] alto: avisa que o Km fica sem apoio', () => {
    const b = ate('pipetar');
    for (const v of [500, 600, 700, 800, 900, 1000]) b.pipetar(v);
    expect(b.erros).toEqual(['soAlto']);
  });
  it('a primeira medida é a longa mesmo fora de ordem, e volumes repetidos são recusados', () => {
    const b = ate('pipetar');
    b.pipetar(100); b.pipetar(100);
    expect(b.cubetas).toHaveLength(1);
    b.pipetarResto();
    expect(b.completa('a')).toBe(true);
    b.prever('curva'); b.porEnzima('a', 3); b.avancar(1);
    expect(b.primeira).toBe(b.daSerie('a')[3]);
  });
  it('a pia é recusada e recomeçar limpa tudo', () => {
    const b = ate('residuos');
    b.destinar('pia');
    expect(b.destino).toBeNull();
    b.destinar('organico');
    expect(b.concluido).toBe(true);
    b.recomecar();
    expect([b.etapa, b.cubetas.length, b.erros.length, SIM.volumes_a_uL.length]).toEqual([0, 0, 0, 6]);
  });
});
