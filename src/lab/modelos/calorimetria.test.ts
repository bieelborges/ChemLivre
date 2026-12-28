import { describe, expect, it } from 'vitest';
import d from '../../data/lab/calorimetria-neutralizacao.json';
import { DH_NEUTRO, MC, MOL_BASE, base, constanteDoCopo, dhDoAcido, entalpia, naReta, registro, retaDepois, sortearCopo, tEspera, tMistura } from './calorimetria';
import { geradorAleatorio } from './instrumento';

const S = d.simulacao;
const semRuido = () => 0.5; // cos(2π·0,5)·√(2 ln 2): deslocamento constante, que some na diferença

describe('calorimetria', () => {
  it('ΔH° pelas tabelas e o ΔT de 100 g sem copo', () => {
    expect(DH_NEUTRO).toBeCloseTo(-55.815, 3);
    const q = -DH_NEUTRO * 1000 * MOL_BASE;
    expect(q).toBeCloseTo(2791, 0);
    expect(q / (2 * MC)).toBeCloseTo(6.68, 1);
    expect(tMistura(22, 22, 40, q) - 22).toBeLessThan(q / (2 * MC));
  });
  it('ácido acético: −0,41 a mais', () => expect(dhDoAcido('hac')).toBeCloseTo(-56.2, 1));
  it('a constante do copo volta da mistura das águas', () => {
    for (const C of [30, 40, 50]) expect(constanteDoCopo(22, 40, tMistura(22, 40, C))).toBeCloseTo(C, 6);
  });
  it('ΔT e copo certos devolvem ΔH; sem o copo, o módulo cai', () => {
    const dT = tMistura(22, 22, 40, 2790.75) - 22;
    expect(entalpia(dT, 40)).toBeCloseTo(DH_NEUTRO, 3);
    expect(entalpia(dT, 0)).toBeGreaterThan(-52);
  });
  it('a reta recupera o salto com tampa; o ponto mais alto e o copo aberto ficam abaixo', () => {
    const m = { Ti: 22, Tm: 28.1, Tsala: 22 };
    const p = registro({ ...m, tampa: true }, semRuido), q = registro({ ...m, tampa: false }, semRuido);
    const salto = (c: typeof p) => naReta(retaDepois(c), S.mistura_s) - base(c);
    expect(Math.abs(salto(p) / 6.1 - 1)).toBeLessThan(0.005);
    expect(Math.max(...p.map((x) => x.T)) - base(p)).toBeLessThan(6.03);
    expect(salto(q)).toBeLessThan(6.1 * 0.97);
  });
  it('o copo sorteado fica na faixa e o ácido chega à temperatura da sala', () => {
    for (let s = 1; s < 30; s++) { const C = sortearCopo(geradorAleatorio(s)); expect(C >= S.copo_min_J_K && C <= S.copo_max_J_K).toBe(true); }
    expect(tEspera(26, 22, 20) - 22).toBeLessThan(0.1);
  });
});
