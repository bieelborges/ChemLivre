import { describe, expect, it } from 'vitest';
import { caraterIonico, cargaFormal, chi, classificar, custoDoEletron, dados, desvioDoPar, eletronsEmVolta, energiaH2, energiaPar, MOLECULAS, paresTotais, situacao, somaDipolos, vazia } from './quimica-geral-06-ligacoes';

const mol = (id: string) => MOLECULAS.find((m) => m.id === id)!;

describe('triângulo de ligação', () => {
  it('casos conhecidos', () => {
    const t = (a: string, b: string) => classificar(a, b).tipo;
    expect([t('Na', 'Cl'), t('Mg', 'O'), t('Na', 'Na'), t('Mg', 'Al'), t('Cl', 'Cl'), t('H', 'Cl')]).toEqual(['iônica', 'iônica', 'metálica', 'metálica', 'covalente apolar', 'covalente polar']);
  });
  it('HF passa de 1,7 e mesmo assim é covalente: a regra tem exceção', () => {
    expect(classificar('H', 'F')).toMatchObject({ tipo: 'covalente polar', excecao: true });
    expect(classificar('H', 'Cl').excecao).toBe(false);
  });
  it('controle: Δχ sozinho não separa metal de covalente', () => {
    expect(classificar('Na', 'Na').delta).toBe(classificar('Cl', 'Cl').delta);
    expect(classificar('Na', 'Na').media).toBeLessThan(classificar('Cl', 'Cl').media);
  });
  it('o par vai para o mais eletronegativo', () => {
    expect(desvioDoPar('H', 'Cl')).toBeGreaterThan(0);
    expect(desvioDoPar('Cl', 'H')).toBeLessThan(0);
    expect(desvioDoPar('O', 'O')).toBe(0);
    expect(() => chi('Xx')).toThrow();
  });
});

describe('par Na⁺Cl⁻', () => {
  it('passar o elétron custa 147 kJ/mol; juntos, −412 na distância medida', () => {
    expect(custoDoEletron).toBe(147);
    expect(energiaPar(1e7)).toBeCloseTo(147, 0);
    expect(energiaPar(236.09)).toBeCloseTo(-412.1, 1);
  });
  it('236 pm é o mínimo, e o empate com os átomos neutros fica perto de 945 pm', () => {
    expect(energiaPar(230)).toBeGreaterThan(energiaPar(236.09));
    expect(energiaPar(243)).toBeGreaterThan(energiaPar(236.09));
    expect(Math.abs(energiaPar(945))).toBeLessThan(1);
  });
});

describe('H₂', () => {
  it('fundo em 74 pm; 458 − 26 = 432', () => {
    expect(energiaH2(74)).toBeCloseTo(-458, 6);
    expect(dados.h2.fundo_kJ - dados.h2.vibracao_kJ).toBe(dados.h2.ligacao_kJ);
    expect(energiaH2(600)).toBeGreaterThan(-1);
    expect(energiaH2(35)).toBeGreaterThan(energiaH2(74));
  });
});

describe('Lewis', () => {
  it('pares de valência', () => expect(['agua', 'co2', 'n2'].map((i) => paresTotais(mol(i)))).toEqual([4, 8, 5]));
  it('estruturas certas fecham', () => {
    expect(situacao(mol('agua'), { ligs: [1, 1], livres: [0, 2, 0] })).toBe('pronta');
    expect(situacao(mol('co2'), { ligs: [2, 2], livres: [2, 0, 2] })).toBe('pronta');
    expect(situacao(mol('n2'), { ligs: [3], livres: [1, 1] })).toBe('pronta');
  });
  it('controles: só simples no CO₂ deixa o carbono com 4; tripla + simples separa cargas', () => {
    const m = mol('co2'), simples = { ligs: [1, 1], livres: [3, 0, 3] }, torta = { ligs: [3, 1], livres: [1, 0, 3] };
    expect(eletronsEmVolta(m, simples, 1)).toBe(4);
    expect(situacao(m, simples)).toBe('camada incompleta');
    expect(situacao(m, torta)).toBe('cargas separadas');
    expect([0, 1, 2].map((i) => cargaFormal(m, torta, i))).toEqual([1, 0, -1]);
    expect(situacao(m, vazia(m))).toBe('faltam pares');
  });
});

describe('dipolos', () => {
  it('180° anula; o ângulo da água dá o valor medido', () => {
    expect(somaDipolos(180)).toBeCloseTo(0, 6);
    expect(somaDipolos(104.5)).toBeCloseTo(1.8546, 6);
    expect(somaDipolos(120)).toBeLessThan(somaDipolos(104.5));
  });
  it('caráter iônico: HCl 18%, HF 41%, NaCl 79%', () => {
    const c = (k: 'HF' | 'HCl' | 'NaCl') => Math.round(caraterIonico(dados.dipolos[k].mu_D, dados.dipolos[k].r_pm));
    expect([c('HCl'), c('HF'), c('NaCl')]).toEqual([18, 41, 79]);
  });
});
