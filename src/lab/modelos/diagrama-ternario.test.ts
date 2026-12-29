import { describe, expect, it } from 'vitest';
import d from '../../data/lab/diagrama-ternario.json';
import { CURVA, DOMO, MISTURA, alavanca, desvio, fracaoAcido, naCurva, type Comp } from './diagrama-ternario';

const m = d.literatura.mistura, perto = (c: Comp, v: number[]) => c.forEach((x, i) => expect(x).toBeCloseTo(v[i], 3));
describe('diagrama ternário', () => {
  it('os volumes reproduzem as frações da tabela 5 do artigo', () => { perto(CURVA.aq[0], [0, 0.9171, 0.0829]); perto(CURVA.aq[3], [0.1681, 0.6639, 0.168]); perto(CURVA.org[2], [0.137, 0.1298, 0.7332]); perto(CURVA.org[6], [0.2144, 0.403, 0.3826]); });
  it('frações somam 1 e o domo vai de uma base à outra', () => { for (const c of [...DOMO, MISTURA]) expect(c[0] + c[1] + c[2]).toBeCloseTo(1, 12); expect(DOMO[0][0]).toBe(0); expect(DOMO.at(-1)![0]).toBe(0); });
  it('a titulação das fases dá 4,46% e 4,30% de ácido', () => { expect(fracaoAcido(m.aq.NaOH_mL, m.aq.g, m.aq.mL)).toBeCloseTo(0.0446, 3); expect(fracaoAcido(m.org.NaOH_mL, m.org.g, m.org.mL)).toBeCloseTo(0.043, 3); });
  it('a linha passa pela mistura, e a alavanca fica a menos de 5% da balança', () => {
    const c = d.literatura.amarracoes.itens.find((x) => x.id === 'C')!, aq = c.aq as Comp, org = c.org as Comp;
    expect(desvio(aq, org, MISTURA)).toBeLessThan(0.003);
    const f = alavanca(aq, org, MISTURA), b = m.aq.g / (m.aq.g + m.org.g); expect(Math.abs(f / b - 1)).toBeLessThan(0.05);
  });
  it('andar na curva passa pelos pontos medidos', () => { perto(naCurva('aq', 0.2), CURVA.aq[1]); expect(naCurva('org', 0)[0]).toBe(0); });
});
