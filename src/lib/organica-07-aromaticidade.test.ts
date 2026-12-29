import { describe, expect, it } from 'vitest';
import { andares, bolinhas12, classe, contarN, dados, encher, especie, estabilizacao, esperadoTrieno, grupos, sozinhos } from './organica-07-aromaticidade';

describe('andares do anel', () => {
  it('um sozinho embaixo e pares acima; o topo é único só nos anéis pares', () => {
    expect(grupos(5).map((g) => g[1])).toEqual([1, 2, 2]); expect(grupos(6).map((g) => g[1])).toEqual([1, 2, 2, 1]); expect(grupos(8).map((g) => g[1])).toEqual([1, 2, 2, 2, 1]);
    expect(andares(6)[0]).toBeCloseTo(-2, 9);
  });
  it('4n + 2 fecha os andares em qualquer anel; 4n deixa dois sozinhos', () => {
    for (const n of [3, 4, 5, 6, 7, 8]) for (const e of [2, 6]) if (e <= n + 2) expect(sozinhos(n, e)).toBe(0);
    for (const [n, e] of [[4, 4], [5, 4], [8, 8]]) { expect(sozinhos(n, e)).toBe(2); expect(classe(e)).toBe('antiaromático'); }
    expect(encher(6, 6)).toEqual([2, 2, 2, 0, 0, 0]);
  });
  it('controle: 4 elétrons no anel de 5 não são aromáticos, 6 são', () => { expect(classe(4)).not.toBe(classe(6)); expect(especie(5, 6)!.nome).toContain('ânion'); expect(especie(7, 6)!.nome).toContain('cátion'); });
});
describe('energia', () => it('benzeno: 354 esperados pela conta exata, 148 a menos medidos', () => { expect(esperadoTrieno).toBe(354); expect(estabilizacao).toBe(148); expect(dados.hidrogenacao_kJ_mol.ciclo_hexadieno).toBeLessThan(2 * 118); }));
describe('HBr', () => it('14 de 20 no frio, 3 no morno', () => expect([bolinhas12('frio'), bolinhas12('morno')]).toEqual([14, 3])));
describe('nitrogênio', () => it('par fora na piridina, dentro no pirrol: 6 nos dois', () => { expect(contarN('piridina', false)).toBe(6); expect(contarN('pirrol', true)).toBe(6); expect(classe(contarN('piridina', true))).toBe('antiaromático'); expect(classe(contarN('pirrol', false))).toBe('antiaromático'); }));
