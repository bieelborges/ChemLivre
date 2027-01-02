import { describe, expect, it } from 'vitest';
import { gruposLaboratorio } from './catalogo-laboratorio';
import { EXPERIMENTOS, experimentoReal, lerNumero, mediana, problema, resultado, resultadosDe, semestres, type DadoPublico } from './dados-reais';

const e = (slug: string) => experimentoReal(slug)!;

describe('dados reais', () => {
  it('cada experimento tem uma bancada no site', () => {
    const slugs = new Set(gruposLaboratorio.flatMap((g) => g.bancadas.map((b) => b.slug)));
    for (const x of EXPERIMENTOS) expect(slugs.has(x.slug), x.slug).toBe(true);
  });
  it('reproduz o rendimento publicado do [Co(acac)₃] (3,6 g → 3,4 g, 95%; Bauer e Drinkard, 1960)', () => {
    expect(resultado(e('co-acac3'), { partida: 3.6, produto: 3.4 })).toBeCloseTo(95, -0.5);
  });
  it('100% é a massa teórica', () => {
    expect(resultado(e('sintese-aas'), { partida: 138.121, produto: 180.158 })).toBeCloseTo(100);
    expect(resultado(e('aldolica-cruzada'), { partida: 2 * 106.122, produto: 234.292 })).toBeCloseTo(100);
    expect(resultado(e('ciclo-do-cobre'), { partida: 0.25, produto: 0.2 })).toBeCloseTo(80);
  });
  it('lê vírgula e recusa o que não é número', () => {
    expect([lerNumero('3,02'), lerNumero(' 0.25 '), lerNumero('3 g'), lerNumero('0'), lerNumero('-1'), lerNumero('1e9')]).toEqual([3.02, 0.25, null, null, null, null]);
  });
  it('avisa massa ausente, exagerada ou impossível', () => {
    expect(problema(e('sintese-aas'), { partida: 3, produto: null })).toMatch(/Falta/);
    expect(problema(e('sintese-aas'), { partida: 3000, produto: 3 })).toMatch(/gramas/);
    expect(problema(e('sintese-aas'), { partida: 3, produto: 30 })).toMatch(/Confira/);
    expect(problema(e('sintese-aas'), { partida: 3, produto: 3.1 })).toBeNull();
  });
  it('ignora linha estragada e ordena as outras', () => {
    const d = (valores: unknown, experimento = 'ciclo-do-cobre') => ({ experimento, valores, semestre: '2026/2', credito: null }) as DadoPublico;
    const r = resultadosDe(e('ciclo-do-cobre'), [d({ partida: 1, produto: 0.9 }), d(null), d({ partida: 'x' }), d({ partida: 1, produto: 0.5 }), d({ partida: 1, produto: 1 }, 'outro')]);
    expect(r.map((x) => Math.round(x.pct))).toEqual([50, 90]);
  });
  it('semestres e mediana', () => {
    expect(semestres(new Date(2027, 0, 2), 3)).toEqual(['2027/1', '2026/2', '2026/1']);
    expect([mediana([1, 2, 9]), mediana([1, 2, 4, 9])]).toEqual([2, 3]);
  });
});
