import { describe, it, expect } from 'vitest';
import dados from '../data/bioquimica-03-enzimas-michaelis-menten.json';
import {
  velocidadeMichaelisMenten, inibidorPorTipo, vmaxDeKcat, eficienciaCatalitica, kmDeMedida, sParaFracao, pontosLineweaverBurk,
  ajusteNaoLinearMM, preEstacionarioBurst, fracaoAtivaPH, velocidadeHill, KEQ, perfilEnergia, PASSOS_QUIMOTRIPSINA,
} from './bioquimica-03-enzimas-michaelis-menten';

describe('dados: fonte e revisão', () => {
  it('tem "revisao": "ia" e fontes com página', () => {
    expect(dados.revisao).toBe('ia');
    expect(dados.exemplo_pratico_6_1.fonte).toMatch(/p\. 206/);
    expect(dados.km_fonte).toMatch(/p\. 204/);
    expect(dados.kcat_fonte).toMatch(/p\. 205/);
    expect(dados.inibicao.fonte).toMatch(/p\. 212/);
    expect(dados.quimotripsina.fonte).toMatch(/p\. 216/);
  });
  it('Tab. 6-7: catalase é a mais rápida e RecA a mais lenta', () => {
    const k = dados.kcat_s.map((d) => d.kcat_s);
    expect(Math.max(...k)).toBe(40000000);
    expect(Math.min(...k)).toBe(0.5);
  });
});

describe('Michaelis–Menten', () => {
  it('Exemplo Prático 6-1: Vmax = 12 µM/s e Km = 10 µM', () => {
    const vmax = vmaxDeKcat(600, 0.02); // µM/s com E em µM
    expect(vmax).toBeCloseTo(12, 10);
    expect(kmDeMedida(40, 9.6, vmax)).toBeCloseTo(10, 10);
    expect(velocidadeMichaelisMenten(40, vmax, 10).v0).toBeCloseTo(9.6, 10);
  });
  it('em [S] = Km a velocidade é Vmax/2', () => { expect(velocidadeMichaelisMenten(0.25, 120, 0.25).v0).toBeCloseTo(60, 10); });
  it('90 de 120 pede [S] = 3·Km', () => { expect(sParaFracao(0.75, 0.25)).toBeCloseTo(0.75, 10); });
  it('eficiência catalítica: kcat/Km em M⁻¹ s⁻¹', () => { expect(eficienciaCatalitica(600, 10e-6)).toBeCloseTo(6e7, 0); });
});

describe('inibição reversível (Eq. 6-30, p. 212)', () => {
  it('competitiva α = 2: Km,ap = 2Km e Vmax,ap = Vmax', () => {
    const r = velocidadeMichaelisMenten(1, 100, 1, { conc: 2, ki: 2 });
    expect(r.alpha).toBe(2); expect(r.kmAp).toBeCloseTo(2, 10); expect(r.vmaxAp).toBeCloseTo(100, 10);
  });
  it('incompetitiva α\' = 2: Km e Vmax caem pela metade e a razão Km/Vmax se mantém', () => {
    const r = velocidadeMichaelisMenten(1, 100, 1, { conc: 2, kiLinha: 2 });
    expect(r.kmAp).toBeCloseTo(0.5, 10); expect(r.vmaxAp).toBeCloseTo(50, 10); expect(r.kmAp / r.vmaxAp).toBeCloseTo(1 / 100, 10);
  });
  it('não competitiva pura (α = α\'): Km igual e Vmax menor', () => {
    const r = velocidadeMichaelisMenten(1, 100, 1, { conc: 2, ki: 2, kiLinha: 2 });
    expect(r.kmAp).toBeCloseTo(1, 10); expect(r.vmaxAp).toBeCloseTo(50, 10);
  });
  it('questão: Km = 0,40, [I]/KI = 3 → v0 = 16 em [S] = Km', () => {
    const r = velocidadeMichaelisMenten(0.4, 80, 0.4, { conc: 6, ki: 2 });
    expect(r.alpha).toBe(4); expect(r.kmAp).toBeCloseTo(1.6, 10); expect(r.v0).toBeCloseTo(16, 10);
  });
  it('misto: α ≠ α\' altera os dois; "nenhum" não altera nada', () => {
    const r = velocidadeMichaelisMenten(1, 100, 1, inibidorPorTipo('misto', 1));
    expect(r.alpha).toBe(2); expect(r.alphaLinha).toBe(1.25);
    expect(inibidorPorTipo('nenhum', 3)).toBeUndefined();
  });
  it('em [S] muito alto, a velocidade tende a Vmax,ap', () => {
    const r = velocidadeMichaelisMenten(1e6, 100, 1, { conc: 2, kiLinha: 2 });
    expect(r.v0).toBeCloseTo(50, 2);
  });
});

describe('Lineweaver–Burk e ajuste não linear', () => {
  const S = [0.5, 1, 2, 4, 8, 16];
  const exatos = S.map((s) => ({ s, v0: velocidadeMichaelisMenten(s, 100, 2).v0 }));
  it('dados exatos devolvem Vmax e Km, com r² = 1', () => {
    const lb = pontosLineweaverBurk(exatos);
    expect(lb.vmaxEstimado).toBeCloseTo(100, 8); expect(lb.kmEstimado).toBeCloseTo(2, 8);
    expect(lb.interceptoX).toBeCloseTo(-0.5, 8); expect(lb.r2).toBeCloseTo(1, 10);
  });
  it('ajuste não linear recupera os mesmos parâmetros', () => {
    const f = ajusteNaoLinearMM(exatos);
    expect(f.vmax).toBeCloseTo(100, 4); expect(f.km).toBeCloseTo(2, 4);
  });
  it('retas competitivas cruzam no eixo 1/v0 (mesmo 1/Vmax)', () => {
    const ps = (inib?: { conc: number; ki: number }) => pontosLineweaverBurk(S.map((s) => ({ s, v0: velocidadeMichaelisMenten(s, 100, 2, inib).v0 })));
    expect(ps({ conc: 3, ki: 1 }).interceptoY).toBeCloseTo(ps().interceptoY, 10);
    expect(ps({ conc: 3, ki: 1 }).inclinacao).toBeGreaterThan(ps().inclinacao);
  });
  it('retas incompetitivas são paralelas', () => {
    const ps = (inib?: { conc: number; kiLinha: number }) => pontosLineweaverBurk(S.map((s) => ({ s, v0: velocidadeMichaelisMenten(s, 100, 2, inib).v0 })));
    expect(ps({ conc: 3, kiLinha: 1 }).inclinacao).toBeCloseTo(ps().inclinacao, 10);
  });
});

describe('burst pré-estacionário (p. 216)', () => {
  it('com k2 >> k3 a amplitude se aproxima de [E]total', () => {
    const r = preEstacionarioBurst(0, 10, 100, 1);
    expect(r.produto).toBeCloseTo(0, 10);
    expect(r.amplitude).toBeGreaterThan(9.7); expect(r.amplitude).toBeLessThanOrEqual(10);
  });
  it('depois do burst, a inclinação é a velocidade estacionária k2k3E/(k2+k3)', () => {
    const a = preEstacionarioBurst(5, 10, 100, 1), b = preEstacionarioBurst(6, 10, 100, 1);
    expect(b.produto - a.produto).toBeCloseTo(a.velocidadeEstacionaria, 6);
  });
  it('se k2 << k3 não há burst grande', () => { expect(preEstacionarioBurst(0, 10, 1, 100).amplitude).toBeLessThan(0.1); });
  it('acil-enzima sobe até k2/(k2+k3) de [E]', () => { expect(preEstacionarioBurst(100, 10, 100, 1).acilEnzima).toBeCloseTo(10 * 100 / 101, 6); });
});

describe('pH, alosteria, energia e mecanismo', () => {
  it('perfil de pH em sino: máximo entre os pKa', () => {
    expect(fracaoAtivaPH(8, 6, 10)).toBeGreaterThan(fracaoAtivaPH(5, 6, 10));
    expect(fracaoAtivaPH(8, 6, 10)).toBeGreaterThan(fracaoAtivaPH(11, 6, 10));
    expect(fracaoAtivaPH(6, 6, 10)).toBeCloseTo(0.5, 3);
  });
  it('Hill com n = 1 é Michaelis–Menten; n > 1 é sigmoide (menos que MM abaixo de K0,5, mais acima)', () => {
    expect(velocidadeHill(3, 2, 1)).toBeCloseTo(velocidadeMichaelisMenten(3, 1, 2).v0, 12);
    expect(velocidadeHill(1, 2, 4)).toBeLessThan(velocidadeHill(1, 2, 1));
    expect(velocidadeHill(4, 2, 4)).toBeGreaterThan(velocidadeHill(4, 2, 1));
    expect(velocidadeHill(2, 2, 4)).toBeCloseTo(0.5, 12);
  });
  it('K\'eq depende só de ΔG\'° e o perfil mantém S e P nos mesmos níveis', () => {
    expect(KEQ(0)).toBeCloseTo(1, 12);
    const a = perfilEnergia('sem'), b = perfilEnergia('complementar-ts'), c = perfilEnergia('complementar-substrato');
    expect([b.G_S, b.G_P]).toEqual([a.G_S, a.G_P]); expect([c.G_S, c.G_P]).toEqual([a.G_S, a.G_P]);
  });
  it('complementar ao TS reduz a barreira; complementar ao substrato a piora (armadilha)', () => {
    expect(perfilEnergia('complementar-ts').dGbarreira).toBeLessThan(perfilEnergia('sem').dGbarreira);
    expect(perfilEnergia('complementar-substrato').dGbarreira).toBeGreaterThan(perfilEnergia('sem').dGbarreira);
  });
  it('mecanismo tem 7 passos, do livre ao produto', () => {
    expect(PASSOS_QUIMOTRIPSINA).toHaveLength(7);
    expect(PASSOS_QUIMOTRIPSINA[0].id).toBe('livre'); expect(PASSOS_QUIMOTRIPSINA[6].id).toBe('produto');
  });
});
