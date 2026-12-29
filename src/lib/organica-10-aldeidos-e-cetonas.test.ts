import { describe, expect, it } from 'vitest';
import { acetal, alvoEnona, amina, chegada, dados, hidrato, saida, vImina } from './organica-10-aldeidos-e-cetonas';
describe('carbonila', () => {
  it('chegada a 105° serve; pelo oxigênio ou pelos grupos, não', () => { expect(chegada(105)).toBe('ok'); expect(chegada(-105)).toBe('ok'); expect(chegada(40)).toBe('oxigenio'); expect(chegada(170)).toBe('grupos'); expect(dados.ataque.angulo_com_CO + dados.ataque.angulo_com_o_plano).toBe(180); });
  it('hidratos dos extremos, em qualquer ordem', () => { expect(hidrato('h', 'h')!.hidrato).toBe(99.9); expect(hidrato('me', 'me')!.hidrato).toBe(0.1); expect(hidrato('cl', 'h')!.nome).toBe('cloral'); expect(hidrato('cl', 'cl')).toBeNull(); });
  it('imina: máximo em pH 4,5 e queda dos dois lados', () => { let m = 0, p = 0; for (let x = 0; x <= 9; x += 0.01) if (vImina(x) > m) { m = vImina(x); p = x; } expect(p).toBeCloseTo(dados.imina.pH_max, 1); expect(vImina(2)).toBeLessThan(0.05); expect(vImina(7)).toBeLessThan(0.05); expect(amina(2)).toBeLessThan(0.01); expect(saida(7)).toBeLessThan(0.01); });
  it('enona: Grignard no C2, cuprato e amina no C4', () => { expect(alvoEnona('mg')).toBe('c2'); expect(alvoEnona('cu')).toBe('c4'); expect(alvoEnona('am')).toBe('c4'); });
  it('tirar água empurra para o acetal', () => { expect(acetal(0)).toBe(1); expect(acetal(4)).toBeLessThan(acetal(1)); });
});
