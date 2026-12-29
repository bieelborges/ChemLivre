import { describe, expect, it } from 'vitest';
import { dados, encontro, face, metilas, pontasIguais } from './organica-15-acoplamentos-e-periciclicas';
describe('eletrocíclicas (McMurry, Tabela 30.1, p. 1186)', () => {
  for (const c of dados.eletrociclicas.casos) it(`${c.eletrons} elétrons, ${c.luz ? 'luz' : 'calor'}: ${c.giro}`, () => {
    for (const [a, b] of [[90, 90], [-90, -90], [90, -90], [-90, 90]]) { const r = encontro(c.eletrons, c.luz, a, b); expect(r.liga).toBe(r.giro === c.giro); if (r.liga) expect(metilas(a, b)).toBe(c.metilas); }
  });
});
describe('cicloadições (Tabela 30.2, p. 1190)', () => {
  for (const c of dados.cicloadicoes.casos) it(`${c.par}, ${c.luz ? 'luz' : 'calor'}`, () => expect(face(c.par.startsWith('dieno') ? 4 : 2, 2, c.luz).pontas.every(Boolean)).toBe(c.anda));
});
it('HOMO do hexatrieno tem pontas iguais; o do butadieno, não (p. 1183–1184)', () => { expect(pontasIguais(6, 3)).toBe(true); expect(pontasIguais(4, 2)).toBe(false); });
