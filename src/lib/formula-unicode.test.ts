import { describe, expect, it } from 'vitest';
import { formulaUnicode } from './formula-unicode';

describe('formulaUnicode', () => {
  it('põe subscritos nos números das fórmulas', () => {
    expect(formulaUnicode('H2O')).toBe('H₂O');
    expect(formulaUnicode('C6H6')).toBe('C₆H₆');
    expect(formulaUnicode('H2C=CClBr')).toBe('H₂C=CClBr');
  });
  it('trata o número depois do colchete como carga em sobrescrito', () => {
    expect(formulaUnicode('[B12H12]2-')).toBe('[B₁₂H₁₂]²⁻');
    expect(formulaUnicode('[Fe(CN)6]4-')).toBe('[Fe(CN)₆]⁴⁻');
    expect(formulaUnicode('[Ag(NH3)2]+')).toBe('[Ag(NH₃)₂]⁺');
  });
  it('controle plantado: a carga NÃO pode virar subscrito', () => {
    expect(formulaUnicode('[B12H12]2-')).not.toBe('[B₁₂H₁₂]₂-');
  });
});
