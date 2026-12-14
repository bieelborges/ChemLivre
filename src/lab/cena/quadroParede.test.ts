import { describe, expect, it } from 'vitest';
import { quebrarLinhas, textoParaQuadro } from './quadroParede';

describe('quadro na parede (lógica pura)', () => {
  it('converte \\ce e $...$ em texto simples com sub/sobrescritos', () => {
    expect(textoParaQuadro('Usamos \\ce{H2C2O4} e \\ce{[Al(C2O4)3]^3-}')).toContain('H₂C₂O₄');
    expect(textoParaQuadro('Usamos \\ce{[Al(C2O4)3]^3-}')).toContain('³⁻');
    expect(textoParaQuadro('$n = m/M$ e $10^{-3}$')).toBe('n = m/M e 10⁻³');
  });
  it('quebra linhas sem passar do máximo e sem perder palavras', () => {
    const medir = (s: string) => s.length * 10;
    const l = quebrarLinhas('um dois tres quatro cinco seis', 100, medir);
    expect(l.every((x) => medir(x) <= 100)).toBe(true);
    expect(l.join(' ')).toBe('um dois tres quatro cinco seis');
    expect(quebrarLinhas('palavra_enorme_demais', 50, medir)).toEqual(['palavra_enorme_demais']);
  });
});
