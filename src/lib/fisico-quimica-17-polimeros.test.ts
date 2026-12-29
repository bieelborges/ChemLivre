import { describe, expect, it } from 'vitest';
import { acaso, comprimento, dados, extensao, medias, mediasPorMassa, ordem, passeio, puxada } from './fisico-quimica-17-polimeros';
describe('crescimento em etapas (Atkins, p. 836)', () => {
  it('metade das mãos: 2; 90%: 10; 99%: 100', () => { expect(comprimento(0.5)).toBe(2); expect(comprimento(0.9)).toBeCloseTo(10, 6); expect(comprimento(0.99)).toBeCloseTo(100, 6); });
  it('a ordem dos vãos não repete nem perde nenhum', () => expect([...ordem(99)].sort((a, b) => a - b)).toEqual(Array.from({ length: 99 }, (_, i) => i)));
});
describe('médias', () => {
  it('PVC do livro: 13 e 16 kg/mol', () => { const r = mediasPorMassa(dados.pvc.M, dados.pvc.m); expect(Math.round(r.n)).toBe(13); expect(Math.round(r.w)).toBe(16); });
  it('iguais só quando todas as cadeias são iguais', () => { expect(medias([20, 20]).d).toBe(1); expect(medias([20, 60]).d).toBeGreaterThan(1); });
  it('dá para chegar a dispersidade 2 na cena', () => expect(medias([20, 20, 20, 20, 60, 5, 5, 5, 5, 5, 5]).d).toBeGreaterThan(2));
});
it('novelo: quatro vezes mais elos, o dobro do tamanho', () => {
  const r = acaso(3), rms = (N: number) => Math.sqrt(Array.from({ length: 1500 }, () => { const p = passeio(N, r)[N]; return p[0] ** 2 + p[1] ** 2; }).reduce((a, x) => a + x, 0) / 1500);
  expect(rms(100)).toBeGreaterThan(9); expect(rms(100)).toBeLessThan(11); expect(rms(400) / rms(100)).toBeGreaterThan(1.8); expect(rms(400) / rms(100)).toBeLessThan(2.2);
});
it('borracha: aquecer encolhe, mais peso estica', () => { expect(extensao(1, 400)).toBeLessThan(extensao(1, 300)); expect(extensao(2, 300)).toBeGreaterThan(extensao(1, 300)); });
it('controle errado: sem nós, a amostra não volta', () => expect(puxada(0).volta).toBe(false));
