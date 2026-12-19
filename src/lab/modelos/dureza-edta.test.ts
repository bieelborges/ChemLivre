import { describe, expect, it } from 'vitest';
import { azulPuro, classeDeDureza, concentracaoEdta, corDoEbt, livresNoVolume, volumeEquivalencia, type Frasco } from './dureza-edta';

const amostra = (pH: number): Frasco => ({ v0_mL: 52, vAliquota_mL: 50, cCa: 1.6e-3, cMg: 0.55e-3, mgEdta_mmol: 0, pH });
const padrao = (mg: number): Frasco => ({ v0_mL: 47, vAliquota_mL: 20, cCa: 0.01, cMg: 0, mgEdta_mmol: mg, pH: 10 });
const C = 0.01043;
describe('modelo da dureza (EBT)', () => {
  it('amostra em pH 10: vinho até o ponto final e azul puro logo depois', () => {
    const f = amostra(10);
    const ve = volumeEquivalencia(f, C);
    expect(corDoEbt(f, C, 0.5 * ve, true).rotulo).toBe('vinho');
    expect(corDoEbt(f, C, 0.97 * ve, true).rotulo).toBe('vinho');
    expect(azulPuro(f, C, 0.99 * ve)).toBe(false);
    expect(azulPuro(f, C, 1.02 * ve)).toBe(true);
  });
  it('padrão de Ca²⁺ sem Mg-EDTA vira cedo; com Mg-EDTA vira no ponto', () => {
    const sem = padrao(0);
    const com = padrao(0.01);
    const ve = volumeEquivalencia(sem, C);
    expect(corDoEbt(sem, C, 0.95 * ve, true).rotulo).toBe('arroxeado'); // viragem arrastada, começa antes do ponto
    expect(corDoEbt(com, C, 0.95 * ve, true).rotulo).toBe('vinho');
    expect(azulPuro(com, C, 1.02 * ve)).toBe(true);
  });
  it('sem tampão (pH efetivo 4,5) não há azul; pH 11,6 fica alaranjado', () => {
    const f = amostra(4.5);
    const ve = volumeEquivalencia(f, C);
    expect(azulPuro(f, C, 1.3 * ve)).toBe(false);
    expect(corDoEbt(amostra(11.6), C, 1.3 * ve, true).rotulo).toBe('alaranjado');
  });
  it('contas: c(EDTA), classe', () => {
    expect(concentracaoEdta(0.25, 250, 20, 19.2)).toBeGreaterThan(0.0103);
    expect(classeDeDureza(215)).toBe('muito dura');
    expect(livresNoVolume(amostra(10), C, 0).ca).toBeCloseTo(1.6e-3 * 50 / 52, 6);
  });
});
