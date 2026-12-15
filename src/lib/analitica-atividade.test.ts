import { describe, it, expect } from 'vitest';
import dados from '../data/analitica-atividade.json';
import {
  forcaIonica, gammaDebyeHuckel, gammaLeiLimite, gammaDoIon, gammaDaTabela, IONS, MU_TABELA, salPorId, solubilidadeComAtividade,
  fracoesDeProtonacao, solubilidadeVsPh, sistemaPh, oxalatoEmAguaPura, janelaSeparacaoPrecipitacao, hidroxidoPorId, phDeOH,
  balancoDeCarga, solucoesDaBalanca, tampaoAcetico, cientifico, logConcentracaoRestante,
} from './analitica-atividade';

describe('força iônica (Skoog-Fund8, Eq. 10.1, p. 273; Tab. 10.1, p. 274)', () => {
  it('Exemplo 10.1: KNO3 0,1 M dá 0,1 M e Na2SO4 0,1 M dá 0,3 M', () => {
    expect(forcaIonica([{ c: 0.1, z: 1 }, { c: 0.1, z: -1 }])).toBeCloseTo(0.1, 12);
    expect(forcaIonica([{ c: 0.2, z: 1 }, { c: 0.1, z: -2 }])).toBeCloseTo(0.3, 12);
  });
  it('Exemplo 10.2: 0,05 M KNO3 + 0,1 M Na2SO4 dá 0,35 M', () => {
    const mu = forcaIonica([{ c: 0.05, z: 1 }, { c: 0.05, z: -1 }, { c: 0.2, z: 1 }, { c: 0.1, z: -2 }]);
    expect(mu).toBeCloseTo(0.35, 12);
  });
  it('Tab. 10.1: μ = c, 3c, 6c e 4c para sais 1:1, 1:2, 1:3 e 2:2', () => {
    const c = 0.01;
    expect(forcaIonica([{ c, z: 1 }, { c, z: -1 }])).toBeCloseTo(c, 12);
    expect(forcaIonica([{ c: 2 * c, z: 1 }, { c, z: -2 }])).toBeCloseTo(3 * c, 12);
    expect(forcaIonica([{ c: 3 * c, z: 1 }, { c, z: -3 }])).toBeCloseTo(6 * c, 12);
    expect(forcaIonica([{ c, z: 2 }, { c, z: -2 }])).toBeCloseTo(4 * c, 12);
  });
  it('controle plantado: esquecer o quadrado da carga erra o MgSO4 (daria 0,05 e não 0,20)', () => {
    const semQuadrado = 0.5 * (0.05 * 2 + 0.05 * 2);
    expect(semQuadrado).not.toBeCloseTo(forcaIonica([{ c: 0.05, z: 2 }, { c: 0.05, z: -2 }]), 3);
  });
});

describe('Debye–Hückel (Eq. 10.5, p. 277) contra a Tab. 10.2 (p. 278)', () => {
  it('H3O+ com α = 0,9 nm: 0,967 em 0,001 M e 0,83 em 0,1 M', () => {
    expect(gammaDebyeHuckel(1, 0.9, 0.001).gamma).toBeCloseTo(0.967, 3);
    expect(gammaDebyeHuckel(1, 0.9, 0.1).gamma).toBeCloseTo(0.83, 2);
  });
  it('todos os íons da tabela batem com a equação (tolerância de 0,006: o livro arredonda)', () => {
    for (const ion of IONS) {
      MU_TABELA.forEach((mu, k) => {
        const eq = gammaDoIon(ion.id, mu).gamma;
        expect(Math.abs(eq - ion.gamma[k]), `${ion.id} em μ = ${mu}`).toBeLessThan(0.006);
      });
    }
  });
  it('gammaDaTabela devolve o valor impresso só nos μ da tabela', () => {
    expect(gammaDaTabela('Ba2+', 0.1)).toBe(0.38);
    expect(gammaDaTabela('Ba2+', 0.085)).toBeNull();
  });
  it('Exemplo 10.3: íon 2+ de 0,5 nm em μ = 0,085 M dá 0,397 ≈ 0,40', () => {
    expect(gammaDebyeHuckel(2, 0.5, 0.085).gamma).toBeCloseTo(0.397, 3);
  });
  it('carga alta derruba γ: Fe³⁺ < Ca²⁺ < Ag⁺ na mesma μ, e γ → 1 quando μ → 0', () => {
    const mu = 0.05;
    expect(gammaDoIon('Fe3+', mu).gamma).toBeLessThan(gammaDoIon('Ca2+', mu).gamma);
    expect(gammaDoIon('Ca2+', mu).gamma).toBeLessThan(gammaDoIon('Ag+', mu).gamma);
    expect(gammaDebyeHuckel(3, 0.9, 1e-12).gamma).toBeGreaterThan(0.9999);
  });
  it('μ > 0,1 M liga o aviso de fora de faixa', () => {
    expect(gammaDebyeHuckel(1, 0.3, 0.1).acimaDoLimite).toBe(false);
    expect(gammaDebyeHuckel(1, 0.3, 0.12).acimaDoLimite).toBe(true);
    expect(gammaLeiLimite(1, 0.2).acimaDoLimite).toBe(true);
  });
  it('lei limite: perto de μ = 0,001 M quase não difere da equação; em 0,1 M subestima γ do Fe³⁺ (controle)', () => {
    expect(gammaLeiLimite(1, 0.001).gamma).toBeCloseTo(gammaDebyeHuckel(1, 0.3, 0.001).gamma, 2);
    expect(gammaLeiLimite(3, 0.05).gamma).toBeLessThan(0.15);
    expect(gammaDebyeHuckel(3, 0.9, 0.05).gamma).toBeGreaterThan(0.2);
  });
});

describe('solubilidade com atividade (Exemplo 10.4, p. 279–280)', () => {
  const ba = salPorId('Ba(IO3)2');
  it('em água pura sem eletrólito: S = (Kps/4)^(1/3) = 7,3 × 10⁻⁴ M (Kps = 1,57 × 10⁻⁹) e razão ≈ 1,2 por causa do próprio sal', () => {
    const r0 = solubilidadeComAtividade(ba, 0);
    expect(r0.sIdeal).toBeCloseTo(7.32e-4, 6);
    expect(r0.razaoAumento).toBeGreaterThan(1);
    expect(r0.iteracoes).toBeGreaterThan(1);
  });
  it('Exemplo 10.4: em Mg(IO3)2 0,033 M (μ = 0,099), K′ = 6,97 × 10⁻⁹ com γ da tabela e S = 1,60 × 10⁻⁶ M', () => {
    const kAp = 1.57e-9 / (0.38 * 0.77 ** 2);
    expect(kAp / 6.97e-9).toBeCloseTo(1, 2);
    expect((kAp / 0.066 ** 2)).toBeCloseTo(1.6e-6, 7);
    const r = solubilidadeComAtividade(ba, 0.099, { cAnionComum: 0.066 });
    expect(r.sReal / 1.6e-6).toBeGreaterThan(0.95);
    expect(r.sReal / 1.6e-6).toBeLessThan(1.05);
    expect(r.sIdeal).toBeCloseTo(3.6e-7, 9); // sem atividade: 1,57e-9/0,066² = 3,60e-7
  });
  it('controle plantado: ignorar γ no Exemplo 10.4 subestima a solubilidade em ≈ 77% (erro de −77%)', () => {
    const r = solubilidadeComAtividade(ba, 0.099, { cAnionComum: 0.066 });
    const erro = ((r.sIdeal - r.sReal) / r.sReal) * 100;
    expect(erro).toBeLessThan(-75);
    expect(erro).toBeGreaterThan(-79);
    expect(Math.abs(erro)).toBeGreaterThan(50); // um erro "zero" seria reprovado
  });
  it('μ inerte maior ⇒ solubilidade maior, e o efeito cresce com a carga (1:1 < 2:1 < 3:1) em μ = 0,1 M', () => {
    const r1 = solubilidadeComAtividade(salPorId('AgCl'), 0.1).razaoAumento;
    const r2 = solubilidadeComAtividade(ba, 0.1).razaoAumento;
    const r3 = solubilidadeComAtividade(salPorId('La(IO3)3'), 0.1).razaoAumento;
    expect(r1).toBeGreaterThan(1);
    expect(r1).toBeLessThan(r2);
    expect(r2).toBeLessThan(r3);
    expect(solubilidadeComAtividade(ba, 0.05).sReal).toBeLessThan(solubilidadeComAtividade(ba, 0.1).sReal);
  });
  it('Fig. 10.2 (p. 273): em KNO3 0,02 M a solubilidade sobe ≈ 1,25× no Ba(IO3)2 e ≈ 1,2× no AgCl (leitura de gráfico, tolerância 0,1)', () => {
    for (const [id, fator] of [['Ba(IO3)2', 1.25], ['AgCl', 1.2]] as const) {
      const sal = salPorId(id);
      const razao = solubilidadeComAtividade(sal, 0.02).sReal / solubilidadeComAtividade(sal, 0).sReal;
      expect(Math.abs(razao - fator)).toBeLessThan(0.1);
    }
  });
  it('efeito salino × íon comum: KNO3 0,05 M eleva S; KIO3 0,05 M derruba (mas fica acima do ideal)', () => {
    const agua = solubilidadeComAtividade(ba, 0).sReal;
    const kno3 = solubilidadeComAtividade(ba, 0.05).sReal;
    const kio3 = solubilidadeComAtividade(ba, 0.05, { cAnionComum: 0.05 });
    expect(kno3).toBeGreaterThan(agua);
    expect(kio3.sReal).toBeLessThan(agua / 100);
    expect(kio3.sReal).toBeGreaterThan(kio3.sIdeal);
    expect(kio3.sIdeal / (1.57e-9 / 0.05 ** 2)).toBeCloseTo(1, 2); // aproximação 2S << 0,05 do livro
  });
});

describe('solubilidade × pH (Exemplo 11.7, p. 296–297; Recuadro 11.1, p. 298)', () => {
  const ca = sistemaPh('CaC2O4');
  it('pH 4,00: α₀ = 1/2,85 e S = √(2,85 × 1,7 × 10⁻⁹) = 7,0 × 10⁻⁵ M', () => {
    const a = fracoesDeProtonacao([0.056, 5.42e-5], 4);
    expect(1 / a[0]).toBeCloseTo(2.85, 1);
    expect(solubilidadeVsPh(ca, 4).s).toBeCloseTo(7.0e-5, 6);
    expect(a.reduce((x, y) => x + y, 0)).toBeCloseTo(1, 12);
  });
  it('baixar o pH aumenta S; em pH alto S tende a √Kps (4,1 × 10⁻⁵ M); controle: S(pH 2) não é igual a S(pH 12)', () => {
    expect(solubilidadeVsPh(ca, 2).s).toBeGreaterThan(solubilidadeVsPh(ca, 4).s);
    expect(solubilidadeVsPh(ca, 12).s).toBeCloseTo(Math.sqrt(1.7e-9), 7);
    expect(solubilidadeVsPh(ca, 2).s).not.toBeCloseTo(solubilidadeVsPh(ca, 12).s, 5);
  });
  it('hidróxido: cada unidade de pH a menos multiplica S por 100 (Mg(OH)2, n = 2)', () => {
    const mg = sistemaPh('Mg(OH)2');
    expect(solubilidadeVsPh(mg, 9).s / solubilidadeVsPh(mg, 10).s).toBeCloseTo(100, 6);
  });
  it('CaC2O4 em água pura fecha os 6 balanços e o pH fica perto de neutro', () => {
    const o = oxalatoEmAguaPura();
    expect(o.s).toBeCloseTo(o.c2o4 + o.hc2o4 + o.h2c2o4, 12);
    expect(o.h * o.oh).toBeCloseTo(1e-14, 20);
    expect(o.s * o.c2o4).toBeCloseTo(1.7e-9, 14);
    expect(o.h * o.c2o4 / o.hc2o4).toBeCloseTo(5.42e-5, 8);
    expect(2 * o.s + o.h).toBeCloseTo(2 * o.c2o4 + o.hc2o4 + o.oh, 12);
    expect(o.ph).toBeGreaterThan(6);
    expect(o.ph).toBeLessThan(9);
    expect(o.s).toBeGreaterThan(4.1e-5); // um pouco acima de √Kps pela protonação
  });
});

describe('separação por precipitação (Exemplo 11.10, p. 304–305)', () => {
  const fe = hidroxidoPorId('Fe(OH)3');
  const mg = hidroxidoPorId('Mg(OH)2');
  it('Fe³⁺ e Mg²⁺ a 0,10 M, restando 1 em 1000: [OH⁻] ≥ 3 × 10⁻¹² e Mg só precipita acima de 8,4 × 10⁻⁶', () => {
    const j = janelaSeparacaoPrecipitacao(fe, mg, 0.1, 1e-3);
    expect(j.ohCompleto1 / 2.7e-12).toBeGreaterThan(0.95);
    expect(j.ohCompleto1 / 2.7e-12).toBeLessThan(1.05);
    expect(j.ohInicio2 / 8.4e-6).toBeGreaterThan(0.99);
    expect(j.ohInicio2 / 8.4e-6).toBeLessThan(1.01);
    expect(j.separacaoViavel).toBe(true);
    expect(phDeOH(j.ohCompleto1)).toBeCloseTo(j.phCompleto1, 10);
    expect(j.largura).toBeGreaterThan(6);
  });
  it('controle plantado: dois hidróxidos de Kps iguais NÃO se separam', () => {
    expect(janelaSeparacaoPrecipitacao(mg, mg, 0.1, 1e-3).separacaoViavel).toBe(false);
  });
  it('critério mais exigente estreita a janela; Ni/Mg ainda separa com 99,9%, não com 99,999%', () => {
    const ni = hidroxidoPorId('Ni(OH)2');
    const j2 = janelaSeparacaoPrecipitacao(ni, mg, 0.1, 1e-2);
    const j3 = janelaSeparacaoPrecipitacao(ni, mg, 0.1, 1e-3);
    expect(j3.largura).toBeLessThan(j2.largura);
    expect(j3.separacaoViavel).toBe(true);
    expect(janelaSeparacaoPrecipitacao(ni, mg, 0.1, 1e-5).separacaoViavel).toBe(false);
  });
  it('curva de [M] restante: constante em c0 antes de precipitar e igual a c0·critério no pH de término', () => {
    const j = janelaSeparacaoPrecipitacao(fe, mg, 0.1, 1e-3);
    expect(logConcentracaoRestante(fe, 0.1, 0)).toBeCloseTo(-1, 12);
    expect(logConcentracaoRestante(fe, 0.1, j.phCompleto1)).toBeCloseTo(-4, 8);
  });
});

describe('balanço de carga e de massa (Seção 11A, p. 286–289)', () => {
  const sol = solucoesDaBalanca();
  it('toda solução da balança é neutra quando cada espécie vale |z|·c', () => {
    for (const s of sol) expect(balancoDeCarga(s.especies).neutro, s.id).toBe(true);
  });
  it('controle plantado: sem o fator |z| o MgCl2 desequilibra (2[Mg²⁺] virava [Mg²⁺])', () => {
    const mgcl2 = sol.find((s) => s.id === 'mgcl2')!;
    const b = balancoDeCarga(mgcl2.especies, false);
    expect(b.neutro).toBe(false);
    expect(b.negativas).toBeGreaterThan(b.positivas);
  });
  it('neutras não pesam: tirar H2C2O4 ou CH3COOH não muda o balanço de carga', () => {
    for (const id of ['tampao', 'oxalato']) {
      const s = sol.find((x) => x.id === id)!;
      const sem = s.especies.filter((e) => e.z !== 0);
      expect(balancoDeCarga(sem).diferenca).toBeCloseTo(balancoDeCarga(s.especies).diferenca, 15);
    }
  });
  it('balanço de massa: partes somam o total (tampão e oxalato)', () => {
    for (const id of ['tampao', 'oxalato']) {
      const s = sol.find((x) => x.id === id)!;
      const soma = s.massa.partes.reduce((a, p) => a + s.especies.find((e) => e.id === p)!.c, 0);
      expect(soma / s.massa.total).toBeCloseTo(1, 10);
    }
  });
  it('tampão acético 0,100/0,050: pH = pKa + log(0,05/0,10) ≈ 4,46 (Ka = 1,75 × 10⁻⁵)', () => {
    const t = tampaoAcetico(0.1, 0.05);
    expect(t.ph).toBeCloseTo(-Math.log10(1.75e-5) + Math.log10(0.05 / 0.1), 1);
  });
  it('cada solução declara N incógnitas e N equações', () => {
    for (const s of sol) expect(s.equacoes.length).toBe(s.incognitas);
  });
});

describe('formatação e dados', () => {
  it('cientifico escreve em Unicode', () => {
    expect(cientifico(1.57e-9)).toBe('1,57 × 10⁻⁹');
    expect(cientifico(9.999e-5, 1)).toBe('1,0 × 10⁻⁴');
  });
  it('todo sal e hidróxido tem fonte e revisão "ia"', () => {
    for (const s of [...dados.sais, ...dados.hidroxidos]) {
      expect(s.ksp_fonte.length).toBeGreaterThan(10);
      expect(s.revisao).toBe('ia');
    }
  });
});
