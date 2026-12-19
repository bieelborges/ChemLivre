import { describe, expect, it } from 'vitest';
import { geradorAleatorio, normal } from './instrumento';
import { ANALITOS, naFrente, cNoEluato, cPadrao, curva, integrar, posicoes, pressaoBar, PRESSAO_CORTE, resolucoes, resultadoDoAnalito, rsMinimo, SIM, TM_MIN, type Condicoes } from './clae-analgesicos';

const OK: Condicoes = { phi: 0.3, ph: 2.5, nPratos: SIM.n_pratos_filtrado };
const zero = () => 0;

describe('A-5: posições e resolução', () => {
  it('ordem de saída: paracetamol < cafeína < AAS e tR > tM', () => {
    const p = posicoes(OK);
    expect(p[0].tR).toBeLessThan(p[1].tR);
    expect(p[1].tR).toBeLessThan(p[2].tR);
    expect(p[0].tR).toBeGreaterThan(TM_MIN);
  });
  it('mais acetonitrila: todos os tR diminuem (k cai com φ)', () => {
    const a = posicoes(OK), b = posicoes({ ...OK, phi: 0.6 });
    a.forEach((x, i) => expect(b[i].tR).toBeLessThan(x.tR));
  });
  it('condição padrão resolve tudo (Rs ≥ 1,5); φ muito alto aproxima os picos', () => {
    expect(rsMinimo(posicoes(OK))).toBeGreaterThanOrEqual(1.5);
    expect(rsMinimo(posicoes({ ...OK, phi: 0.8 }))).toBeLessThan(rsMinimo(posicoes(OK)));
  });
  it('pH 7: o AAS vira ânion, sai muito antes e cola na frente do solvente', () => {
    const p = posicoes({ ...OK, ph: 7 });
    expect(p[2].tR).toBeLessThan(posicoes(OK)[2].tR / 2);
    expect(p[2].fracaoNeutra).toBeLessThan(0.1);
    expect(naFrente(p[2])).toBe(true);
  });
  it('coluna suja (menos pratos) alarga os picos e reduz Rs', () => {
    expect(rsMinimo(posicoes({ ...OK, phi: 0.5, nPratos: SIM.n_pratos_sujo }))).toBeLessThan(rsMinimo(posicoes({ ...OK, phi: 0.5 })));
    expect(resolucoes(posicoes(OK)).length).toBe(2);
  });
});

describe('A-5: áreas e curva', () => {
  it('área proporcional à concentração (sem ruído, picos resolvidos)', () => {
    const a1 = integrar(OK, { paracetamol: cPadrao('paracetamol', 0.5) }, 0, zero).find((p) => p.id === 'paracetamol')!.area;
    const a2 = integrar(OK, { paracetamol: cPadrao('paracetamol', 1.0) }, 0, zero).find((p) => p.id === 'paracetamol')!.area;
    expect(a2 / a1).toBeCloseTo(2, 2);
  });
  it('pico colado à frente do solvente (pH 7 no AAS) tem área inflada', () => {
    const concs = { aas: cPadrao('aas', 1) };
    const ruim = integrar({ ...OK, ph: 7 }, concs, 0, zero).find((p) => p.id === 'aas')!.area;
    const bom = integrar(OK, concs, 0, zero).find((p) => p.id === 'aas')!.area;
    expect(ruim).toBeGreaterThan(bom * 1.2);
  });
  it('picos sobrepostos (φ alto e coluna suja): a área medida do vizinho inclui a cauda', () => {
    const c = { phi: 0.7, ph: 2.5, nPratos: 400 };
    const concs = { paracetamol: cPadrao('paracetamol', 1), cafeina: cPadrao('cafeina', 1), aas: cPadrao('aas', 1) };
    expect(rsMinimo(posicoes(c))).toBeLessThan(1.5);
    const ac = (l: ReturnType<typeof integrar>) => l.find((p) => p.id === 'cafeina')!.area;
    expect(ac(integrar(c, concs, 0, zero))).toBeGreaterThan(ac(integrar(c, { cafeina: concs.cafeina }, 0, zero)) * 1.02);
  });
  it('curva: sem frasco é linha de base; com frasco tem 3 máximos', () => {
    expect(Math.max(...curva(OK, null, 10).map((q) => q.y))).toBe(0);
    const y = curva(OK, { paracetamol: 100, cafeina: 26, aas: 100 }, 14, 700).map((q) => q.y);
    let pk = 0;
    for (let i = 1; i < y.length - 1; i++) if (y[i] > y[i - 1] && y[i] >= y[i + 1] && y[i] > 0.05 * Math.max(...y)) pk++;
    expect(pk).toBe(3);
  });
  it('ruído com semente fixa repete', () => {
    const f = () => { const r = geradorAleatorio(7); return integrar(OK, { cafeina: 26 }, 0.01, () => normal(r)).map((p) => p.area); };
    expect(f()).toEqual(f());
  });
});

describe('A-5: pressão e preparo', () => {
  it('pressão mais alta com água; coluna suja passa do corte', () => {
    expect(pressaoBar(0.1, false)).toBeGreaterThan(pressaoBar(0.8, false) * 0.9 - 1);
    expect(pressaoBar(0.3, false)).toBeLessThan(PRESSAO_CORTE);
    expect(pressaoBar(0.3, true, 3)).toBeGreaterThan(PRESSAO_CORTE);
  });
  it('padrão 100% = amostra com o declarado; sem condicionar o SPE perde 40%', () => {
    expect(cPadrao('paracetamol', 1)).toBeCloseTo(100, 6);
    const ok = cNoEluato('paracetamol', SIM.massa_comprimido_mg, SIM.recuperacao_spe_ok);
    const mal = cNoEluato('paracetamol', SIM.massa_comprimido_mg, SIM.recuperacao_spe_sem_condicionar);
    expect(mal / ok).toBeCloseTo(SIM.recuperacao_spe_sem_condicionar / SIM.recuperacao_spe_ok, 6);
  });
});

describe('A-5: resultado', () => {
  it('fluxo ideal recupera o teor verdadeiro (recuperação 98,5% dá ≈ 1,5% de erro) para os 3 analitos', () => {
    for (const a of ANALITOS) {
      const padr = SIM.niveis_padrao.map((n) => ({ nivel: n, area: integrar(OK, { [a.id]: cPadrao(a.id as 'aas', n) }, 0, zero).find((p) => p.id === a.id)!.area }));
      const am = integrar(OK, { [a.id]: cNoEluato(a.id as 'aas', SIM.massa_comprimido_mg, SIM.recuperacao_spe_ok) }, 0, zero).find((p) => p.id === a.id)!.area;
      const r = resultadoDoAnalito(a.id as 'aas', padr, am, SIM.massa_comprimido_mg);
      expect(r.erroPct).toBeLessThan(2);
      expect(r.r2).toBeGreaterThan(0.9999);
    }
  });
  it('a massa pesada diferente de 600 mg é normalizada (mg por comprimido)', () => {
    const padr = SIM.niveis_padrao.map((n) => ({ nivel: n, area: integrar(OK, { aas: cPadrao('aas', n) }, 0, zero).find((p) => p.id === 'aas')!.area }));
    const am = integrar(OK, { aas: cNoEluato('aas', 540, 1) }, 0, zero).find((p) => p.id === 'aas')!.area;
    expect(resultadoDoAnalito('aas', padr, am, 540).mgPorComprimido).toBeCloseTo(247, 0);
  });
});
