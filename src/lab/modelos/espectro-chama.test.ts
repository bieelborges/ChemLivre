import { describe, expect, it } from 'vitest';
import {
  ELEMENTOS,
  composicaoAmostra,
  corDaChama,
  curvaEspectro,
  elemento,
  energiaFoton,
  intensidadeEm,
  transmitanciaCobalto,
} from './espectro-chama';

describe('E = hc/λ (contas de conferência do briefing)', () => {
  it('589,59 nm (Na I) → 3,369×10⁻¹⁹ J e 2,103 eV', () => {
    const e = energiaFoton(589.59);
    expect(e.joules).toBeCloseTo(3.369e-19, 22);
    expect(e.ev).toBeCloseTo(2.103, 3);
  });

  it('670,78 nm (Li I) → 2,961×10⁻¹⁹ J e 1,848 eV', () => {
    const e = energiaFoton(670.78);
    expect(e.joules).toBeCloseTo(2.961e-19, 22);
    expect(e.ev).toBeCloseTo(1.848, 3);
  });

  it('comprimento de onda menor tem energia maior (Ba 553,55 nm > Li 670,78 nm)', () => {
    expect(energiaFoton(553.55).ev).toBeGreaterThan(energiaFoton(670.78).ev);
  });
});

describe('espectro atômico × faixas moleculares', () => {
  it('Li, Na e K têm só linhas atômicas; Ca, Sr, Ba e Cu têm também faixas moleculares', () => {
    for (const id of ['li', 'na', 'k'] as const) {
      expect(elemento(id).faixas.length).toBe(0);
    }
    for (const id of ['ca', 'sr', 'ba', 'cu'] as const) {
      expect(elemento(id).faixas.length).toBeGreaterThan(0);
    }
    expect(ELEMENTOS).toHaveLength(7);
  });

  it('Li e Sr se distinguem no espectroscópio (Sr tem 460,73 nm e faixas largas; Li só 670,78 e 610,36 nm)', () => {
    const li461 = intensidadeEm(460.73, { elementos: composicaoAmostra('vermelha-a') });
    const sr461 = intensidadeEm(460.73, { elementos: composicaoAmostra('vermelha-b') });
    expect(sr461).toBeGreaterThan(20);
    expect(li461).toBeLessThan(0.1);
  });

  it('vidro azul de cobalto bloqueia o 589 nm do Na e preserva o violeta/vermelho extremo do K', () => {
    expect(transmitanciaCobalto(589.59)).toBeLessThan(0.05);
    expect(transmitanciaCobalto(404.41)).toBeGreaterThan(0.7);
    expect(transmitanciaCobalto(766.49)).toBeGreaterThan(0.6);

    const mistura = composicaoAmostra('mistura-na-k');
    const semFiltroNa = intensidadeEm(589.59, { elementos: mistura, cobalto: false });
    const comFiltroNa = intensidadeEm(589.59, { elementos: mistura, cobalto: true });
    const comFiltroK = intensidadeEm(766.49, { elementos: mistura, cobalto: true });
    expect(semFiltroNa).toBeGreaterThan(comFiltroK);
    expect(comFiltroNa).toBeLessThan(comFiltroK * 0.25);
  });

  it('gera curva 380–780 nm e cores hex válidas para todos os elementos', () => {
    for (const el of ELEMENTOS) {
      const c = corDaChama({ elementos: [{ id: el.id, peso: 1 }] });
      expect(c).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(curvaEspectro({ elementos: [{ id: 'na', peso: 1 }] }).length).toBe(201);
  });
});
