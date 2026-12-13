// Testes do modelo do módulo 15 (lantanídeos e actinídeos).
// Cada valor aponta a página IMPRESSA da fonte; a principal é Housecroft & Sharpe,
// Inorganic Chemistry, 2ª ed. (2005), cap. 24 (impressa = PDF − 37).
// Cada bloco tem um CONTROLE PLANTADO: um caso errado que o teste precisa reprovar.
import { describe, expect, it } from 'vitest';
import dados from '../data/lantanideos.json';
import {
  ACTINIDEOS,
  LANTANIDEOS,
  MAGNETISMO,
  MS_F,
  ZR_HF,
  configuracaoExibida,
  configuracaoLegivel,
  contracao,
  eletronsF,
  estadosActinideo,
  gLande,
  integralNaEsfera,
  momentoJ,
  momentoSpinOnly,
  orbitalF,
  raio,
  raios,
  temD,
  termoFundamental,
} from './lantanideos';

describe('raios de Ln³⁺ e contração lantanídica (Housecroft Tab. 24.1, p. 742; CRC p. 12-14/12-15)', () => {
  it('La³⁺ 116 pm e Lu³⁺ 98 pm em NC 8: contração de 18 pm', () => {
    expect(raio('La')).toBe(116);
    expect(raio('Lu')).toBe(98);
    const c = contracao('ln3_NC8_housecroft');
    expect(c.primeiro.simbolo).toBe('La');
    expect(c.ultimo.simbolo).toBe('Lu');
    expect(c.diferencaPm).toBe(18);
  });

  it('o raio nunca sobe de La a Lu (Housecroft p. 743: queda contínua)', () => {
    const r = raios().map((p) => p.r as number);
    for (let i = 1; i < r.length; i++) expect(r[i]).toBeLessThanOrEqual(r[i - 1]);
  });

  it('a conferência do CRC (Shannon) bate com o Housecroft em NC 8 com até 1 pm de diferença', () => {
    const crc = raios('ln3_NC8_crc');
    raios().forEach((p, i) => {
      if (crc[i].r !== null) expect(Math.abs((crc[i].r as number) - (p.r as number))).toBeLessThanOrEqual(1);
    });
    expect(raio('Ho', 'ln3_NC8_crc')).toBeNull(); // Ho não está na tabela do CRC
    expect(contracao('ln3_NC8_crc').diferencaPm).toBe(19); // 1,16 − 0,97 Å
  });

  it('CONTROLE PLANTADO: trocar o NC (NC 6 do CRC no lugar do NC 8) muda o raio e a contração', () => {
    expect(raio('Nd', 'ln3_NC6_crc')).toBe(98);
    expect(raio('Nd', 'ln3_NC6_crc')).not.toBe(raio('Nd')); // 98 ≠ 111
    expect(contracao('ln3_NC6_crc').diferencaPm).not.toBe(18); // dá 17
    // e misturar NC na mesma série inventa "contração": La em NC 8 menos Lu em NC 6 = 30 pm
    expect((raio('La') as number) - (raio('Lu', 'ln3_NC6_crc') as number)).not.toBe(contracao().diferencaPm);
  });

  it('actinídeos (NC 6, Housecroft Tab. 24.1): de Ac³⁺ 111 a Cf³⁺ 95 pm, o último com valor', () => {
    const c = contracao('an3_NC6_housecroft');
    expect(c.primeiro).toMatchObject({ simbolo: 'Ac', r: 111 });
    expect(c.ultimo).toMatchObject({ simbolo: 'Cf', r: 95 });
    expect(c.diferencaPm).toBe(16);
  });

  it('Zr⁴⁺ 72 × Hf⁴⁺ 71 pm (CRC, NC 6) e metais 160 × 159 pm (Housecroft Tab. 22.1, p. 650)', () => {
    const [zr, hf] = ZR_HF;
    expect([zr.ionPm, hf.ionPm]).toEqual([72, 71]);
    expect([zr.metalPm, hf.metalPm]).toEqual([160, 159]);
    expect(Math.abs(zr.ionPm - hf.ionPm)).toBeLessThanOrEqual(1);
  });
});

describe('configurações (Housecroft Tab. 24.1, p. 742; CRC p. 1-20)', () => {
  it('lê subcamadas e conta elétrons f', () => {
    expect(eletronsF('[Xe]4f7 6s2 5d1')).toBe(7);
    expect(eletronsF('[Xe]6s2 5d1')).toBe(0);
    expect(configuracaoLegivel('[Xe]4f14 6s2 5d1')).toBe('[Xe] 4f¹⁴ 6s² 5d¹');
  });

  it('M³⁺ é 4fⁿ com n = Z − 57, de La a Lu', () => {
    for (const ln of LANTANIDEOS) {
      expect(eletronsF(ln.M3)).toBe(ln.n4f);
      expect(ln.n4f).toBe(ln.Z - 57);
    }
  });

  it('só La, Ce, Gd e Lu têm 5d¹ no átomo neutro', () => {
    const comD = LANTANIDEOS.filter((l) => temD(l.atomo)).map((l) => l.simbolo);
    expect(comD).toEqual(['La', 'Ce', 'Gd', 'Lu']);
  });

  it('Lr: a tela mostra 7s² 7p¹ (CRC/NIST) e avisa que o Housecroft dá 6d¹', () => {
    const lr = configuracaoExibida('Lr');
    expect(lr.config).toBe('[Rn]5f14 7s2 7p1');
    expect(lr.nota).toContain('6d¹');
    // CONTROLE PLANTADO: o JSON do Housecroft para o Lr NÃO é o que a tela mostra
    expect(ACTINIDEOS.find((a) => a.simbolo === 'Lr')?.atomo).not.toBe(lr.config);
  });

  it('estados de oxidação: U +3 a +6 (+4 e +6 mais estáveis); Pa sem destaque (Housecroft Tab. 24.2, p. 743)', () => {
    expect(estadosActinideo('U')).toEqual({ estados: [3, 4, 5, 6], maisEstaveis: [4, 6] });
    expect(estadosActinideo('Pa').maisEstaveis).toEqual([]); // a tabela impressa não marca nenhum: não inventamos
  });
});

describe('termo fundamental pelas regras de Hund (Housecroft Tab. 24.3, p. 745)', () => {
  it('reproduz os 15 termos da tabela (termo, S, L, J)', () => {
    for (const it of dados.magnetismo_ln3.itens) {
      const t = termoFundamental(it.n_eletrons_f);
      expect(t.simbolo, it.simbolo).toBe(it.termo_fundamental);
      expect(t.L).toBe(it.L);
    }
  });

  it('casos da página: Nd³⁺ ⁴I₉/₂, Gd³⁺ ⁸S₇/₂, Tb³⁺ ⁷F₆, Eu³⁺ ⁷F₀', () => {
    expect(termoFundamental(3).legivel).toBe('⁴I₉/₂');
    expect(termoFundamental(7).simbolo).toBe('8S7/2');
    expect(termoFundamental(8).simbolo).toBe('7F6');
    expect(termoFundamental(6).J).toBe(0);
  });

  it('CONTROLE PLANTADO: J = L + S para menos da metade daria o termo errado no Nd³⁺', () => {
    const t = termoFundamental(3);
    expect(t.L + t.S).toBe(7.5); // ⁴I₁₅/₂, que NÃO é o fundamental
    expect(t.J).not.toBe(t.L + t.S);
  });

  it('recusa n fora de 0–14', () => {
    expect(() => termoFundamental(15)).toThrow();
  });
});

describe('momento magnético: Landé (eq. 20.15, p. 582) × spin-only (eq. 20.17, p. 582)', () => {
  it('Landé reproduz os μ calculados da Tab. 24.3 (p. 745) com tolerância de 0,03 μB', () => {
    // O livro arredonda em Sm (0,84 × 0,85), Dy (10,63 × 10,65) e Ho (10,60 × 10,61): daí a folga.
    for (const linha of MAGNETISMO) expect(Math.abs(linha.landé - linha.livro), linha.simbolo).toBeLessThanOrEqual(0.03);
  });

  it('exemplo resolvido 24.2 (p. 746): Ce³⁺ dá 2,54 μB', () => {
    expect(momentoJ(1)).toBeCloseTo(2.54, 2);
    expect(gLande(termoFundamental(1))).toBeCloseTo(6 / 7, 4);
  });

  it('Nd³⁺: Landé 3,62 μB (Tab. 24.3)', () => {
    expect(momentoJ(3)).toBeCloseTo(3.62, 2);
  });

  it('CONTROLE PLANTADO: usar o spin-only no lugar de Landé reprova no Nd³⁺', () => {
    const spin = momentoSpinOnly(termoFundamental(3).desemparelhados); // √15 = 3,87
    expect(spin).toBeCloseTo(3.87, 2);
    expect(Math.abs(spin - 3.62)).toBeGreaterThan(0.03);
  });

  it('o spin-only falha: Landé fica mais perto do observado em todos os íons com L ≠ 0, exceto Sm³⁺ e Eu³⁺ (p. 745)', () => {
    for (const l of MAGNETISMO) {
      if (l.termo.L === 0 || l.simbolo === 'Sm' || l.simbolo === 'Eu') continue;
      const meio = (l.observado[0] + l.observado[1]) / 2;
      expect(Math.abs(l.landé - meio), l.simbolo).toBeLessThan(Math.abs(l.spinOnly - meio));
    }
  });

  it('Gd³⁺ (L = 0): Landé e spin-only coincidem em 7,94 μB', () => {
    const gd = MAGNETISMO.find((l) => l.simbolo === 'Gd')!;
    expect(gd.landé).toBeCloseTo(7.94, 2);
    expect(gd.spinOnly).toBeCloseTo(gd.landé, 10);
  });

  it('Eu³⁺ (J = 0): Landé dá 0, mas o observado é 3,4–3,6 (estados J excitados populados, p. 745)', () => {
    const eu = MAGNETISMO.find((l) => l.simbolo === 'Eu')!;
    expect(eu.landé).toBe(0);
    expect(eu.observado).toEqual([3.4, 3.6]);
  });
});

describe('orbitais f: harmônicos esféricos reais de ℓ = 3', () => {
  it('cada um dos sete é normalizado na esfera (∫|Y|² dΩ = 1)', () => {
    for (const m of MS_F) {
      const Y = orbitalF(m).angular;
      expect(integralNaEsfera((x, y, z) => Y(x, y, z) ** 2), `m = ${m}`).toBeCloseTo(1, 3);
    }
  });

  it('são ortogonais entre si (amostra de pares)', () => {
    const pares: [number, number][] = [[0, 1], [1, -1], [2, -2], [3, -3], [0, 3], [-2, 1]];
    for (const [a, b] of pares) {
      const A = orbitalF(a).angular;
      const B = orbitalF(b).angular;
      expect(Math.abs(integralNaEsfera((x, y, z) => A(x, y, z) * B(x, y, z)))).toBeLessThan(1e-3);
    }
  });

  it('CONTROLE PLANTADO: a constante do fz³ dobrada tira a normalização (dá 4)', () => {
    const Y = orbitalF(0).angular;
    expect(integralNaEsfera((x, y, z) => (2 * Y(x, y, z)) ** 2)).not.toBeCloseTo(1, 1);
  });

  it('nós: fxyz é zero nos três planos xy, xz e yz; fz³ é zero no plano xy', () => {
    const xyz = orbitalF(-2).angular;
    expect(xyz(1, 1, 0)).toBe(0);
    expect(xyz(1, 0, 1)).toBe(0);
    expect(xyz(0, 1, 1)).toBe(0);
    expect(orbitalF(0).angular(1, 0.5, 0)).toBeCloseTo(0, 12);
    // o fxyz aponta para os vértices do cubo (Housecroft Fig. 24.1, p. 743): |Y| maior em (1,1,1) que no eixo
    expect(Math.abs(xyz(1, 1, 1))).toBeGreaterThan(Math.abs(xyz(1, 0.2, 0.2)));
  });

  it('o corte do fxyz no plano diagonal não é vazio (o plano xz mostraria zero)', () => {
    const f = orbitalF(-2);
    const [x, y, z] = f.corte.mapa(10, 10);
    expect(Math.abs(f.psi(x, y, z))).toBeGreaterThan(0);
    expect(f.psi(10, 0, 10)).toBe(0);
  });

  it('recusa m fora de −3…3', () => {
    expect(() => orbitalF(4)).toThrow();
  });
});
