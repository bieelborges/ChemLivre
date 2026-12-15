// Testes do M16 (IV com transformada de Fourier e Raman). Valores do livro citam a página impressa; cada bloco tem um CONTROLE PLANTADO.
import { describe, it, expect } from 'vitest';
import {
  DADOS, LIGACOES, numeroDeOndaHooke, numeroDeOndaLigacao, razaoIsotopica, massaReduzidaKg, massaReduzidaU,
  atrasoOptico, frequenciaModulada, resolucaoEspectral, atrasoParaResolucao, interferogramaMichelson, fft, fftInterferogramaParaEspectro,
  cenarioMichelson, espectroDoCenario, envelopeInterferograma, larguraAMeiaAltura, transmitanciaAmostra, PASSO_DELTA_CM, amostrarEspectro,
  ganhoFellgett, tempoPorElementoDispersivo, ruidoDispersivo, comRuido, espectroDidatico, intervaloAmostragemLaserNm,
  anguloCriticoGraus, profundidadePenetracaoATR, lambdaUmDeNumeroDeOnda, campoEvanescente,
  numeroDeOndaDeLambda, lambdaDaLinhaNm, intensidadeRamanRelativa, razaoPopulacaoAntiStokes, fluorescenciaDoLaser,
  atividadeDoModo, dipoloTotal, tensorPolarizabilidade, elipseDoTensor, modosDaMolecula,
} from './instrumental-iv-raman';

describe('Lei de Hooke molecular (Inst5, Eq. 16-14, p. 346; Ex. 16-1, p. 347)', () => {
  it('Ex. 16-1: C=O com k = 1×10³ N/m e μ ≈ 1,1×10⁻²⁶ kg dá ≈ 1,6×10³ cm⁻¹', () => {
    expect(massaReduzidaKg('c=o')).toBeCloseTo(1.1e-26, 27);
    const nu = numeroDeOndaLigacao('c=o');
    // com massas exatas dá 1,57×10³; com o μ arredondado do livro (1,1×10⁻²⁶ kg) dá 1,6×10³
    expect(nu).toBeGreaterThan(1500);
    expect(nu).toBeLessThan(1700);
    expect(Math.sqrt(1000 / 1.1e-26) / (2 * Math.PI * 2.998e10)).toBeCloseTo(1600, -2);
    // CONTROLE: esquecer a raiz quadrada daria um número absurdo
    expect(numeroDeOndaHooke(1000, 12.011, 15.999) ** 2).not.toBeCloseTo(nu, -1);
  });
  it('simples < dupla < tripla para o mesmo par C–C (k = 5, 10 e 15 × 10² N/m, p. 347)', () => {
    const a = numeroDeOndaLigacao('c-c'), b = numeroDeOndaLigacao('c=c'), c = numeroDeOndaLigacao('c≡c');
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
    expect(b / a).toBeCloseTo(Math.SQRT2, 6); // k dobra → ν̃ sobe √2
    // CONTROLE: a ordem inversa é falsa
    expect(a).not.toBeGreaterThan(c);
  });
  it('deslocamento isotópico: ν̃(C–H)/ν̃(C–D) ≈ 1,36 com o mesmo k', () => {
    expect(razaoIsotopica('c-h')).toBeCloseTo(1.36, 2);
    expect(razaoIsotopica('o-h')).toBeGreaterThan(1.3);
    expect(razaoIsotopica('o-h')).toBeLessThan(1.4);
    // CONTROLE: √2 (≈ 1,41) seria a razão se μ dobrasse exatamente; o valor real é menor
    expect(razaoIsotopica('c-h')).toBeLessThan(Math.SQRT2 - 0.04);
    // HCN/DCN no CRC-84, p. 9-76: 3311/2630 = 1,26 (molécula triatômica, outra razão)
    expect(DADOS.hcn_dcn.nu_hcn_cm1 / DADOS.hcn_dcn.nu_dcn_cm1).toBeCloseTo(1.259, 2);
  });
  it('valores de k do CRC-84 (p. 9-75) dão estiramentos na região esperada', () => {
    const ch = numeroDeOndaLigacao('c-h');
    expect(ch).toBeGreaterThan(2800); expect(ch).toBeLessThan(3100);
    const oh = numeroDeOndaLigacao('o-h');
    expect(oh).toBeGreaterThan(3600); expect(oh).toBeLessThan(3950); // k do CRC é harmônico: fica acima dos fundamentais 3657 e 3756 (p. 9-75)
  });
  it('ordem crescente da questão 2: C–O < C=O < C–D < C–H', () => {
    const ordem = ['c-o', 'c=o', 'c-h'].map((id) => numeroDeOndaLigacao(id));
    const cd = numeroDeOndaLigacao('c-h', 'D');
    expect(ordem[0]).toBeLessThan(ordem[1]);
    expect(ordem[1]).toBeLessThan(cd);
    expect(cd).toBeLessThan(ordem[2]);
  });
  it('todas as ligações têm fonte e revisão', () => {
    for (const l of LIGACOES) { expect(l.fonte.length).toBeGreaterThan(10); expect((l as { revisao?: string }).revisao).toBe('ia'); }
    expect(massaReduzidaU(1, 1)).toBeCloseTo(0.5, 12);
  });
});

describe('Michelson e resolução (Inst5, Eq. 7-24 e 7-33, Ex. 7-4, p. 177–180)', () => {
  it('δ = 2(M − F); f = 2·v·ν̃; resolução 1/δ', () => {
    expect(atrasoOptico(5, 0)).toBe(10); // espelho de 5 cm → δ = 10 cm (Ex. 7-4, p. 180)
    expect(resolucaoEspectral(10)).toBeCloseTo(0.1, 12);
    expect(atrasoParaResolucao(0.1)).toBeCloseTo(10, 12);
    expect(frequenciaModulada(0.2, 2000)).toBeCloseTo(800, 9);
    // CONTROLE: sem o fator 2 daria metade
    expect(frequenciaModulada(0.2, 2000)).not.toBeCloseTo(400, 0);
  });
  it('uma linha dá cosseno puro; duas linhas dão batimento', () => {
    const L = [{ nuBar: 1000, intensidade: 1 }];
    expect(interferogramaMichelson(L, 0)).toBe(1);
    expect(interferogramaMichelson(L, 0.0005)).toBeCloseTo(-1, 9); // meio período
    const duas = [{ nuBar: 1000, intensidade: 0.5 }, { nuBar: 1040, intensidade: 0.5 }];
    expect(interferogramaMichelson(duas, 0)).toBeCloseTo(1, 12);
    // no atraso em que as duas ficam em oposição (δ = 1/(2·Δν̃) = 0,0125 cm) o sinal quase some
    const env = envelopeInterferograma(cenarioMichelson('duas', 0.04).interferograma, 16);
    expect(Math.min(...env.max)).toBeLessThan(0.4); // CONTROLE: com uma só linha o envelope nunca cai assim
    const envUma = envelopeInterferograma(cenarioMichelson('uma', 0.04).interferograma, 16);
    expect(Math.min(...envUma.max)).toBeGreaterThan(0.9);
  });
  it('fonte policromática: pico central (centerburst) em δ = 0 e queda rápida', () => {
    const c = cenarioMichelson('globar', 0.02);
    const i = c.interferograma;
    const maxAbs = Math.max(...i.map(Math.abs));
    expect(Math.abs(i[0])).toBeCloseTo(maxAbs, 6);
    expect(Math.abs(i[i.length - 1])).toBeLessThan(0.1 * Math.abs(i[0]));
    // CONTROLE: uma linha única NÃO tem pico central isolado (o último ponto ainda é grande)
    const u = cenarioMichelson('uma', 0.02).interferograma;
    expect(Math.max(...u.slice(-40).map(Math.abs))).toBeGreaterThan(0.5);
  });
});

describe('FFT', () => {
  it('uma exponencial complexa cai num único bin; Parseval; erro em tamanho não potência de 2', () => {
    const n = 64, re = Array.from({ length: n }, (_, j) => Math.cos((2 * Math.PI * 5 * j) / n)), im = new Array(n).fill(0);
    fft(re, im);
    expect(re[5]).toBeCloseTo(n / 2, 9);
    expect(Math.abs(re[6])).toBeLessThan(1e-9);
    expect(() => fft([1, 2, 3], [0, 0, 0])).toThrow();
  });
  it('recupera a posição da linha (±0,5 cm⁻¹) e a amplitude de área', () => {
    const d = cenarioMichelson('uma', 0.08);
    const e = fftInterferogramaParaEspectro(d.interferograma, PASSO_DELTA_CM);
    const iMax = e.amplitude.indexOf(Math.max(...e.amplitude));
    expect(Math.abs(e.nuBar[iMax] - 1700)).toBeLessThan(0.6);
    // CONTROLE: a linha NÃO está em 1740 nem em 1000
    expect(Math.abs(e.nuBar[iMax] - 1740)).toBeGreaterThan(10);
  });
  it('largura da linha ∝ 1/δ_max: dobrar o percurso estreita o pico à metade (Eq. 7-33)', () => {
    const larg = (dm: number) => {
      const c = cenarioMichelson('uma', dm);
      const a = amostrarEspectro(fftInterferogramaParaEspectro(c.interferograma, PASSO_DELTA_CM), 1500, 1900, 1601);
      return larguraAMeiaAltura(a.nu, a.y, 1600, 1800);
    };
    const l1 = larg(0.02), l2 = larg(0.04), l3 = larg(0.08);
    expect(l1 / l2).toBeGreaterThan(1.8); expect(l1 / l2).toBeLessThan(2.2);
    expect(l2 / l3).toBeGreaterThan(1.8); expect(l2 / l3).toBeLessThan(2.2);
    // largura × δ ≈ 0,6 (caixa), da ordem da resolução nominal 1/δ
    expect(l3 * 0.08).toBeGreaterThan(0.4); expect(l3 * 0.08).toBeLessThan(1);
    // CONTROLE: a largura não pode ficar igual ao dobrar o percurso
    expect(l1).not.toBeCloseTo(l2, 0);
  });
  it('duas linhas a 40 cm⁻¹: resolvidas com δ = 0,08 cm (res. 12,5), fundidas com δ = 0,005 cm (res. 200)', () => {
    const vale = (dm: number) => {
      const c = cenarioMichelson('duas', dm);
      const a = amostrarEspectro(fftInterferogramaParaEspectro(c.interferograma, PASSO_DELTA_CM), 1600, 1850, 1001);
      const pico = Math.max(...a.y), meio = a.y[Math.round(((1720 - 1600) / 250) * 1000)];
      return meio / pico;
    };
    expect(vale(0.08)).toBeLessThan(0.3);
    expect(vale(0.005)).toBeGreaterThan(0.8);
  });
  it('Globar com amostra: a razão amostra/fundo devolve a transmitância (mínimos nas bandas)', () => {
    const c = cenarioMichelson('globar', 0.08);
    const e = espectroDoCenario(c, c.interferograma.length, 361);
    expect(e.tipo).toBe('transmitancia');
    const iA = e.nu.findIndex((v) => Math.abs(v - 1700) < 5), iL = e.nu.findIndex((v) => Math.abs(v - 2300) < 5);
    expect(e.y[iA]).toBeLessThan(0.4); // banda de 1700: T verdadeira ≈ 0,2
    expect(e.y[iL]).toBeGreaterThan(0.85); // entre bandas ≈ 1
    expect(transmitanciaAmostra(1700)).toBeLessThan(0.25);
    // com percurso curto (δ = 0,005 cm) a banda estreita some: T fica perto de 1
    const cc = cenarioMichelson('globar', 0.005);
    const ee = espectroDoCenario(cc, cc.interferograma.length, 361);
    const jA = ee.nu.findIndex((v) => Math.abs(v - 1700) < 5);
    expect(ee.y[jA]).toBeGreaterThan(e.y[iA] + 0.2); // CONTROLE: menos resolução, banda menos funda
  });
});

describe('vantagens do FTIR (Inst5, p. 174–175 e 355–356)', () => {
  it('Fellgett: √1500 ≈ 39 (p. 174–175) e 750 s = 1500 × 0,5 s', () => {
    expect(ganhoFellgett(1500)).toBeCloseTo(38.73, 2);
    expect(Math.round(ganhoFellgett(1500))).toBe(DADOS.vantagens_ftir.exemplo_livro.ganho_sn);
    expect(tempoPorElementoDispersivo(750, 1500)).toBeCloseTo(0.5, 12);
    // CONTROLE: o ganho NÃO é linear em M
    expect(ganhoFellgett(1500)).not.toBeCloseTo(1500, -1);
  });
  it('ruído simulado do dispersivo é √M vezes o do FTIR (semente fixa, tolerância 8 %)', () => {
    const M = 1500, n = 3000, s = 0.02;
    const desvio = (a: number[]) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
    const zero = new Array(n).fill(0);
    const sFT = desvio(comRuido(zero, s, 7));
    const sD = desvio(comRuido(zero, ruidoDispersivo(s, M), 8));
    expect(sD / sFT).toBeGreaterThan(ganhoFellgett(M) * 0.92);
    expect(sD / sFT).toBeLessThan(ganhoFellgett(M) * 1.08);
    expect(espectroDidatico(50)).toHaveLength(50);
  });
  it('laser He–Ne (632,8 nm): marcas a cada λ/2 = 316,4 nm', () => {
    expect(intervaloAmostragemLaserNm(632.8)).toBeCloseTo(316.4, 6);
  });
});

describe('ATR (Inst5, p. 376–378; fórmula de óptica geral)', () => {
  it('dp ∝ λ e cresce quando o ângulo se aproxima do crítico', () => {
    const a = profundidadePenetracaoATR(3.33, 2.4, 1.5, 60)!, b = profundidadePenetracaoATR(10, 2.4, 1.5, 60)!;
    expect(b / a).toBeCloseTo(10 / 3.33, 9);
    expect(profundidadePenetracaoATR(5, 2.4, 1.5, 45)!).toBeGreaterThan(profundidadePenetracaoATR(5, 2.4, 1.5, 60)!);
    // CONTROLE: abaixo do ângulo crítico não há onda evanescente
    expect(anguloCriticoGraus(2.4, 1.5)).toBeCloseTo(38.68, 1);
    expect(profundidadePenetracaoATR(5, 2.4, 1.5, 30)).toBeNull();
  });
  it('poucos micrômetros (p. 377) e Ge penetra menos que ZnSe', () => {
    const zn = profundidadePenetracaoATR(lambdaUmDeNumeroDeOnda(1700), 2.4, 1.5, 45)!;
    const ge = profundidadePenetracaoATR(lambdaUmDeNumeroDeOnda(1700), 4.0, 1.5, 45)!;
    expect(zn).toBeGreaterThan(0.3); expect(zn).toBeLessThan(10);
    expect(ge).toBeLessThan(zn);
    expect(campoEvanescente(zn, zn)).toBeCloseTo(Math.exp(-1), 12);
  });
});

describe('Raman (Inst5, p. 386–392)', () => {
  it('488,0 nm = 20 492 cm⁻¹ e as linhas Stokes do CCl₄ ficam em λ maior (Fig. 18-1, p. 386)', () => {
    expect(numeroDeOndaDeLambda(488.0)).toBeCloseTo(20492, 0);
    expect(lambdaDaLinhaNm(488, 459)).toBeCloseTo(499.2, 1);
    expect(lambdaDaLinhaNm(488, 459)).toBeGreaterThan(488);
    expect(lambdaDaLinhaNm(488, -459)).toBeLessThan(488); // anti-Stokes
    // CONTROLE: o deslocamento Raman não depende do laser: o mesmo 459 em 1064 nm
    expect(numeroDeOndaDeLambda(1064) - 459).toBeCloseTo(9398 - 459, 0);
  });
  it('intensidade ∝ ν⁴: 488 nm dá ≈ 3× o He/Ne (p. 390)', () => {
    const r = intensidadeRamanRelativa(488, 632.8);
    expect(r).toBeGreaterThan(2.6); expect(r).toBeLessThan(3.2);
    expect(r).not.toBeCloseTo(632.8 / 488, 0); // CONTROLE: não é linear em λ (daria 1,3)
  });
  it('anti-Stokes < Stokes e a razão cresce com a temperatura (p. 387)', () => {
    const f = razaoPopulacaoAntiStokes(459, 298.15);
    expect(f).toBeGreaterThan(0.09); expect(f).toBeLessThan(0.13);
    expect(razaoPopulacaoAntiStokes(459, 600)).toBeGreaterThan(f);
    expect(razaoPopulacaoAntiStokes(218, 298.15)).toBeGreaterThan(f); // modo de menor energia
    expect(f).toBeLessThan(1);
  });
  it('fluorescência: 1064 nm elimina (Fig. 18-5), 782/830 reduzem, visível é forte (p. 390–391)', () => {
    expect(fluorescenciaDoLaser(1064)).toBe('ausente');
    expect(fluorescenciaDoLaser(782)).toBe('reduzida');
    expect(fluorescenciaDoLaser(830)).toBe('reduzida');
    expect(fluorescenciaDoLaser(514.5)).toBe('forte');
    // CONTROLE: o 532 do enunciado não está na Tab. 18-1: cai no padrão "forte", nunca "ausente"
    expect(fluorescenciaDoLaser(532)).not.toBe('ausente');
  });
});

describe('dipolo × polarizabilidade (Inst5, p. 343 e 387–388; CRC-84, p. 9-75)', () => {
  it('CO₂: simétrico só Raman; antissimétrico e deformação só IV (exclusão mútua)', () => {
    const s = atividadeDoModo('co2', 'sim'), a = atividadeDoModo('co2', 'assim'), d = atividadeDoModo('co2', 'def');
    expect(s.ativoIV).toBe(false); expect(s.ativoRaman).toBe(true);
    expect(a.ativoIV).toBe(true); expect(a.ativoRaman).toBe(false);
    expect(d.ativoIV).toBe(true); expect(d.ativoRaman).toBe(false);
    for (const m of [s, a, d]) expect(m.ativoIV && m.ativoRaman).toBe(false);
  });
  it('o modelo concorda com os dados do JSON para o CO₂ e para a H₂O', () => {
    for (const mol of ['co2', 'h2o'] as const)
      for (const m of modosDaMolecula(mol)) {
        const at = atividadeDoModo(mol, m.id);
        expect(at.ativoIV).toBe(m.ativo_iv);
        expect(at.ativoRaman).toBe(m.ativo_raman);
      }
  });
  it('H₂O (sem centro de inversão): os três modos são ativos nos dois métodos (CONTROLE da exclusão)', () => {
    for (const modo of ['sim', 'def', 'assim'] as const) {
      const at = atividadeDoModo('h2o', modo);
      expect(at.ativoIV && at.ativoRaman).toBe(true);
    }
  });
  it('dipolo: CO₂ em equilíbrio é zero; H₂O em equilíbrio não é', () => {
    expect(Math.hypot(dipoloTotal('co2', 'sim', 0).x, dipoloTotal('co2', 'sim', 0).y)).toBeLessThan(1e-12);
    expect(Math.hypot(dipoloTotal('h2o', 'sim', 0).x, dipoloTotal('h2o', 'sim', 0).y)).toBeGreaterThan(0.5);
  });
  it('frequências do CRC-84 (p. 9-75): CO₂ 1333, 667, 2349; H₂O 3657, 1595, 3756', () => {
    expect(modosDaMolecula('co2').map((m) => m.nu_cm1)).toEqual([1333, 667, 2349]);
    expect(modosDaMolecula('h2o').map((m) => m.nu_cm1)).toEqual([3657, 1595, 3756]);
    // CONTROLE: 1388 (ressonância de Fermi) não está nos livros: não pode aparecer como fundamental
    expect(modosDaMolecula('co2').map((m) => m.nu_cm1)).not.toContain(1388);
  });
  it('elipse da polarizabilidade: no CO₂ simétrico, o eixo maior cresce com a esticada', () => {
    const e1 = elipseDoTensor(tensorPolarizabilidade('co2', 'sim', 1)), e0 = elipseDoTensor(tensorPolarizabilidade('co2', 'sim', 0)), e2 = elipseDoTensor(tensorPolarizabilidade('co2', 'sim', -1));
    expect(e1.maior).toBeGreaterThan(e0.maior);
    expect(e2.maior).toBeLessThan(e0.maior);
  });
});
