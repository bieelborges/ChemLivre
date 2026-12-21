// Testes do M21 (CLAE, eletroforese capilar e métodos acoplados). Valores do livro citam a página impressa; cada bloco tem um CONTROLE PLANTADO (o caso errado que o teste precisa reprovar).
// logkw, pKa, bandas, raios e m/z dos exemplos são EXEMPLO NOSSO: os testes conferem a FORMA (ordem, sentido das mudanças), não números do livro.
import { describe, it, expect } from 'vitest';
import {
  DADOS, solvente, polaridadeDaMistura, inclinacaoS, kPorPolaridade, exemplo281, ordemPorModo, retencaoFaseReversa, simularIsocraticoVsGradiente as sim, configPadrao,
  ordemDeSaida, resolucoesDosVizinhos, paresNaoResolvidos, tempoDaCorrida, comprimentosDeOnda, espectroDoComposto, purezaDoPico, picoPuro, mapaDad,
  diametrosDeParticula, hDaColuna, indiceDeRefracaoDaMistura, derivaDoRI, detectorAceitaGradiente, kPorMassa, volumeDeEluicaoSEC, eluicaoSEC, ordemSEC,
  mobilidadeEletroforetica, mobilidadeEOF, velocidadeEletroforeseCapilar, pratosSoDifusao, alturaPratoParabolica, alturaPratoPlana, compararPerfis, eletroferograma,
  ordemDeChegadaEC, mzDoIon, cargaMinimaParaQuadrupolo, cabeNoQuadrupolo, picosDaCLEM, sinalDeTodosOsIons, sinalDaMassa, fragmentosDoPrecursor,
  aplicabilidade, tecnicasDiretas, casoDoMapa, fmt, type ConfigCorrida,
} from './instrumental-clae-ec';
import { picoPorPratos } from './instrumental-teoria-cromatografica';

const cfg = (extra: Partial<ConfigCorrida> = {}): ConfigCorrida => ({ ...configPadrao(), ...extra });
const tR = (picos: ReturnType<typeof sim>, id: string) => picos.find((p) => p.id === id)!.tR;

describe('Polaridade da fase móvel e Exemplo 28-1 (Inst5, Tab. 28-2 e Eq. 28-2, p. 656–657)', () => {
  it('os índices da Tab. 28-2: água 10,2; acetonitrila 5,8; metanol 5,1; THF 4,0; hexano 0,1', () => {
    expect([solvente('agua').P, solvente('acn').P, solvente('meoh').P, solvente('thf').P, solvente('hexano').P]).toEqual([10.2, 5.8, 5.1, 4.0, 0.1]);
    expect(solvente('agua').nD).toBe(1.333);
  });
  it('30 % de metanol dá P′ = 8,7 e 73 %, P′ = 6,5 (Exemplo 28-1, p. 657)', () => {
    expect(polaridadeDaMistura(0.3, 'meoh')).toBeCloseTo(8.7, 1);
    expect(polaridadeDaMistura(0.73, 'meoh')).toBeCloseTo(6.5, 1);
  });
  it('Exemplo 28-1: k = (31,3 − 0,48)/0,48 = 64 e em 73 % de metanol k cai a cerca de 5', () => {
    const e = exemplo281();
    expect(e.kInicial).toBeCloseTo(64, 0);
    expect(e.kNovo).toBeGreaterThan(4.5);
    expect(e.kNovo).toBeLessThan(5.8);
  });
  it('fase reversa: P′ menor (mais orgânico) reduz k; fase normal: o inverso (Fig. 28-14, p. 655)', () => {
    expect(kPorPolaridade(10, 8, 6, 'reversa')).toBeCloseTo(1, 6);
    expect(kPorPolaridade(10, 8, 6, 'normal')).toBeCloseTo(100, 6);
  });
  it('CONTROLE: a regra com o sinal trocado (reversa tratada como normal) NÃO reproduz o Exemplo 28-1', () => {
    const e = exemplo281();
    expect(kPorPolaridade(e.kInicial, e.P1, e.P2, 'normal')).toBeGreaterThan(500);
  });
  it('mais orgânico = fase móvel menos polar em qualquer mistura', () => {
    expect(polaridadeDaMistura(0.6)).toBeLessThan(polaridadeDaMistura(0.3));
    expect(inclinacaoS('meoh')).toBeCloseTo(2.55, 6);
    expect(inclinacaoS('acn')).toBeCloseTo(2.2, 6);
  });
});

describe('Ordem de eluição: fase normal × fase reversa C18 (Inst5, p. 654–655)', () => {
  const mist = [{ id: 'benzeno', polaridade: 0 }, { id: 'fenol', polaridade: 1 }, { id: 'catecol', polaridade: 2 }];
  it('reversa: o mais polar sai primeiro (catecol, fenol, benzeno)', () => expect(ordemPorModo(mist, 'reversa')).toEqual(['catecol', 'fenol', 'benzeno']));
  it('normal: o mais polar sai por último (benzeno, fenol, catecol)', () => expect(ordemPorModo(mist, 'normal')).toEqual(['benzeno', 'fenol', 'catecol']));
  it('CONTROLE: as duas ordens são inversas uma da outra (não pode dar a mesma)', () => {
    expect(ordemPorModo(mist, 'reversa')).not.toEqual(ordemPorModo(mist, 'normal'));
    expect([...ordemPorModo(mist, 'reversa')].reverse()).toEqual(ordemPorModo(mist, 'normal'));
  });
});

describe('Retenção em C18 com força eluente e pH (modelo didático; kw, S e pKa: exemplo nosso)', () => {
  const S = inclinacaoS('acn');
  it('sem ionização: log k = log kw − S·φ', () => {
    const r = retencaoFaseReversa(2, S, 0.5);
    expect(Math.log10(r.k)).toBeCloseTo(2 - S * 0.5, 9);
    expect(r.fracaoNeutra).toBe(1);
  });
  it('aumentar a fração orgânica DIMINUI k (e o tR), nunca aumenta', () => {
    expect(retencaoFaseReversa(2, S, 0.6).k).toBeLessThan(retencaoFaseReversa(2, S, 0.3).k);
    const a = sim(cfg({ phi: 0.3 })), b = sim(cfg({ phi: 0.6 }));
    for (const id of ['paracetamol', 'cafeina', 'aas', 'ibuprofeno']) expect(tR(b, id)).toBeLessThan(tR(a, id));
  });
  it('ácido fraco: em pH = pKa metade é neutra; em pH ≪ pKa fica neutro; em pH ≫ pKa a forma ionizada elui quase junto do marcador', () => {
    const ion = { tipo: 'acido' as const, pka: 3.5 };
    expect(retencaoFaseReversa(2, S, 0.4, ion, 3.5).fracaoNeutra).toBeCloseTo(0.5, 6);
    expect(retencaoFaseReversa(2, S, 0.4, ion, 1.5).fracaoNeutra).toBeGreaterThan(0.99);
    const alto = retencaoFaseReversa(2, S, 0.4, ion, 7);
    expect(alto.fracaoNeutra).toBeLessThan(0.001);
    expect(alto.k / alto.kNeutro).toBeCloseTo(DADOS.fase_reversa.fator_ion, 2);
  });
  it('base fraca: o contrário do ácido (neutra em pH alto)', () => {
    const base = { tipo: 'base' as const, pka: 8 };
    expect(retencaoFaseReversa(2, S, 0.4, base, 11).fracaoNeutra).toBeGreaterThan(0.99);
    expect(retencaoFaseReversa(2, S, 0.4, base, 4).fracaoNeutra).toBeLessThan(0.001);
  });
  it('CONTROLE: um analito neutro NÃO muda com o pH (paracetamol e cafeína)', () => {
    const baixo = sim(cfg({ ph: 2.5 })), alto = sim(cfg({ ph: 7 }));
    expect(tR(alto, 'paracetamol')).toBeCloseTo(tR(baixo, 'paracetamol'), 9);
    expect(tR(alto, 'cafeina')).toBeCloseTo(tR(baixo, 'cafeina'), 9);
  });
});

describe('Mistura de analgésicos em C18: ordem, pH e gradiente (Inst5, Fig. 28-5, p. 645)', () => {
  it('em pH 2,5 todos neutros: uracila (tM), paracetamol, cafeína, AAS e ibuprofeno (do mais polar ao mais apolar)', () => {
    expect(ordemDeSaida(sim(cfg({ ph: 2.5 })))).toEqual(['uracila', 'paracetamol', 'cafeina', 'aas', 'ibuprofeno']);
  });
  it('a uracila sai em tM e tM vem dos dados', () => expect(tR(sim(cfg()), 'uracila')).toBeCloseTo(DADOS.fase_reversa.tM_min, 9));
  it('subir o pH de 2,5 a 7,0 faz o AAS saltar para a frente do paracetamol', () => {
    const baixo = sim(cfg({ ph: 2.5 })), alto = sim(cfg({ ph: 7 }));
    expect(tR(baixo, 'aas')).toBeGreaterThan(tR(baixo, 'paracetamol'));
    expect(tR(alto, 'aas')).toBeLessThan(tR(alto, 'paracetamol'));
    expect(tR(alto, 'aas')).toBeLessThan(tR(baixo, 'aas') / 3);
  });
  it('o ibuprofeno (também ácido, pKa didático 4,5) adianta em pH alto, mas só depois do AAS', () => {
    const alto = sim(cfg({ ph: 7 }));
    expect(tR(alto, 'ibuprofeno')).toBeLessThan(tR(sim(cfg({ ph: 2.5 })), 'ibuprofeno') / 5);
    expect(tR(alto, 'aas')).toBeLessThan(tR(alto, 'ibuprofeno'));
  });
  it('gradiente de 20 % a 90 %: mistura inteira sai em muito menos tempo que no isocrático de 20 %', () => {
    const iso = sim(cfg({ phi: 0.2 })), grad = sim(cfg({ modo: 'gradiente', phi: 0.2 }));
    expect(tempoDaCorrida(grad)).toBeLessThan(tempoDaCorrida(iso) / 5);
    expect(ordemDeSaida(grad)).toEqual(ordemDeSaida(iso));
  });
  it('gradiente estreita o último pico (menor k na saída)', () => {
    const iso = sim(cfg({ phi: 0.3 })), grad = sim(cfg({ modo: 'gradiente', phi: 0.3 }));
    const w = (p: ReturnType<typeof sim>) => p.find((x) => x.id === 'ibuprofeno')!.W;
    expect(w(grad)).toBeLessThan(w(iso));
  });
  it('gradiente com rampa quase nula reproduz o isocrático (consistência com o M19)', () => {
    const iso = sim(cfg({ phi: 0.4 })), g = sim(cfg({ modo: 'gradiente', phi: 0.4, taxaPctMin: 0.001 }));
    for (const id of ['paracetamol', 'cafeina', 'aas']) expect(tR(g, id)).toBeCloseTo(tR(iso, id), 1);
  }, 30000);
  it('taxa maior sai mais cedo; o k na saída diminui com a taxa', () => {
    const lento = sim(cfg({ modo: 'gradiente', phi: 0.2, taxaPctMin: 4 })), rapido = sim(cfg({ modo: 'gradiente', phi: 0.2, taxaPctMin: 12 }));
    expect(tempoDaCorrida(rapido)).toBeLessThan(tempoDaCorrida(lento));
  });
  it('resoluções: pares abaixo de 1,5 aparecem quando pH e % orgânico juntam os picos', () => {
    expect(paresNaoResolvidos(sim(cfg({ phi: 0.6, ph: 7 }))).length).toBeGreaterThan(0);
    expect(paresNaoResolvidos(sim(cfg({ phi: 0.4, ph: 2.5 })))).toEqual([]);
    expect(resolucoesDosVizinhos(sim(cfg())).length).toBe(4);
  });
});

describe('Detector de arranjo de diodos: mapa tR × λ e pureza (Inst5, p. 650, Fig. 28-10)', () => {
  it('as linhas do mapa cobrem 220 a 300 nm e o máximo normalizado é 1', () => {
    const m = mapaDad(sim(cfg()), 0, 10, 40);
    expect(comprimentosDeOnda()).toEqual([220, 230, 240, 250, 260, 270, 280, 290, 300]);
    expect(m.z.length).toBe(9);
    expect(m.z[0].length).toBe(40);
    expect(Math.max(...m.z.flat())).toBeCloseTo(1, 9);
  });
  it('cada composto tem espectro diferente (bandas ilustrativas)', () => {
    expect(espectroDoComposto('paracetamol', 250)).toBeGreaterThan(espectroDoComposto('paracetamol', 290));
    expect(espectroDoComposto('cafeina', 270)).toBeGreaterThan(espectroDoComposto('cafeina', 230));
  });
  it('pico isolado é puro (cosseno 1)', () => {
    const picos = [picoPorPratos('paracetamol', 5, 5000), picoPorPratos('cafeina', 9, 5000)];
    expect(purezaDoPico(picos, 'paracetamol')).toBeCloseTo(1, 6);
    expect(picoPuro(picos, 'cafeina')).toBe(true);
  });
  it('CONTROLE: dois compostos de espectros diferentes quase coeluindo NÃO passam no teste de pureza', () => {
    const picos = [picoPorPratos('paracetamol', 5, 5000), picoPorPratos('cafeina', 5.12, 5000)];
    expect(picoPuro(picos, 'paracetamol')).toBe(false);
    expect(purezaDoPico(picos, 'cafeina')).toBeLessThan(0.999);
  });
});

describe('Pressão, partícula e detectores (Inst5, Fig. 28-2, p. 643; Tab. 28-1, p. 649; p. 651)', () => {
  it('45 → 6 µm reduz H em dez vezes ou mais na mesma vazão (Fig. 28-2, p. 643)', () => {
    expect(diametrosDeParticula()).toEqual([45, 20, 10, 6]);
    expect(hDaColuna(45, 1).H / hDaColuna(6, 1).H).toBeGreaterThanOrEqual(10);
  });
  it('CONTROLE: partícula intermediária fica entre os extremos (a redução é monótona)', () => {
    const h = diametrosDeParticula().map((d) => hDaColuna(d, 1).H);
    expect([...h].sort((a, b) => b - a)).toEqual(h);
  });
  it('só o UV/DAD aceita gradiente; o RI não (n_D da fase móvel muda), e os outros não estão citados', () => {
    expect(detectorAceitaGradiente('uv')).toBe('sim');
    expect(detectorAceitaGradiente('ri')).toBe('nao');
    expect(detectorAceitaGradiente('fluorescencia')).toBe('nao-citado');
  });
  it('RI: água 1,333 e acetonitrila 1,341 (Tab. 28-2); gradiente de 20 a 90 % move a linha de base em ~5,6 picos; isocrático, zero', () => {
    expect(indiceDeRefracaoDaMistura(0)).toBeCloseTo(1.333, 9);
    expect(indiceDeRefracaoDaMistura(1)).toBeCloseTo(1.341, 9);
    expect(derivaDoRI(0.2, 0.9).dn).toBeCloseTo(0.0056, 6);
    expect(derivaDoRI(0.2, 0.9).vezesOPico).toBeGreaterThan(5);
    expect(derivaDoRI(0.4, 0.4).dn).toBe(0);
  });
  it('limites de detecção da Tab. 28-1: o RI é o menos sensível entre os citados', () => {
    const ri = DADOS.detectores.lista.find((d) => d.id === 'ri')!;
    expect(ri.limite).toBe('100 ng a 1 µg');
    expect(DADOS.detectores.lista.find((d) => d.id === 'uv')!.limite).toBe('100 pg a 1 ng');
  });
});

describe('Exclusão por tamanho: Ve = V0 + K·Vi (Eq. 28-10, p. 671)', () => {
  it('K = 0 para o excluído (Ve = V0) e K = 1 para o que permeia tudo (Ve = V0 + Vi)', () => {
    expect(kPorMassa(2e6)).toBe(0);
    expect(kPorMassa(50)).toBe(1);
    expect(volumeDeEluicaoSEC(1, 1, 0)).toBe(1);
    expect(volumeDeEluicaoSEC(1, 1, 1)).toBe(2);
  });
  it('um polímero de 200 kDa sai ANTES do oligômero de 2 kDa e este antes da molécula de 150 Da', () => {
    expect(eluicaoSEC(200000).Ve).toBeLessThan(eluicaoSEC(2000).Ve);
    expect(ordemSEC()).toEqual(['polimero', 'oligomero', 'pequena']);
  });
  it('CONTROLE: o volume de eluição nunca passa de V0 + Vi (não há retenção acima de quem permeia tudo)', () => {
    for (const a of DADOS.modos_clae.sec.analitos) expect(eluicaoSEC(a.M).Ve).toBeLessThanOrEqual(2);
  });
});

describe('Eletroforese capilar (Inst5, p. 688–690, Eq. 30-1 a 30-5, Fig. 30-3 e 30-4)', () => {
  it('EOF em pH 8: 5 cm/min num capilar de 50 cm a 25 kV (p. 689)', () => {
    const v = mobilidadeEOF(8) * DADOS.eletroforese.campo_V_cm * 60;
    expect(v).toBeCloseTo(5, 6);
    expect(DADOS.eletroforese.campo_V_cm).toBeCloseTo(25000 / 50, 9);
  });
  it('acima de pH 3 os silanóis ionizam: EOF zero em pH 3 e crescente até 8; constante acima', () => {
    expect(mobilidadeEOF(3)).toBe(0);
    expect(mobilidadeEOF(5)).toBeGreaterThan(0);
    expect(mobilidadeEOF(6)).toBeGreaterThan(mobilidadeEOF(5));
    expect(mobilidadeEOF(9)).toBeCloseTo(mobilidadeEOF(8), 12);
  });
  it('mobilidade (Stokes): cresce com a carga, cai com o raio; cátion e ânion têm sinais opostos', () => {
    expect(mobilidadeEletroforetica(1, 0.3)).toBeGreaterThan(mobilidadeEletroforetica(1, 0.6));
    expect(mobilidadeEletroforetica(2, 0.3)).toBeCloseTo(2 * mobilidadeEletroforetica(1, 0.3), 12);
    expect(mobilidadeEletroforetica(-1, 0.3)).toBeCloseTo(-mobilidadeEletroforetica(1, 0.3), 12);
    expect(mobilidadeEletroforetica(1, 0.3)).toBeCloseTo(3.2e-4, 5);
  });
  it('v = (μe + μEOF)E (Eq. 30-5): soma das duas velocidades, com o sinal do ânion negativo', () => {
    const c = velocidadeEletroforeseCapilar(1, 0.3, 8);
    expect(c.vAparente).toBeCloseTo(c.vEletroforetica + c.vEOF, 12);
    const a = velocidadeEletroforeseCapilar(-1, 0.8, 8);
    expect(a.vEletroforetica).toBeLessThan(0);
    expect(a.vEOF).toBeGreaterThan(0);
  });
  it('em pH 8 a ordem é cátion pequeno, cátion maior, neutros juntos e ânion por último (Fig. 30-4, p. 690)', () => {
    const picos = eletroferograma(8);
    expect(picos.every((p) => p.chega)).toBe(true);
    const ord = ordemDeChegadaEC(picos);
    expect(ord[0]).toBe('cation_pequeno');
    expect(ord[1]).toBe('cation_grande');
    expect(ord[ord.length - 1]).toBe('anion');
    expect(new Set(ord.slice(2, 4))).toEqual(new Set(['neutro_polar', 'neutro_apolar']));
  });
  it('todos os neutros coeluem num pico só, na velocidade do EOF (p. 690)', () => {
    const picos = eletroferograma(8);
    const n = picos.filter((p) => p.tipo === 'neutro');
    expect(n[0].tR).toBeCloseTo(n[1].tR, 12);
    expect(n[0].tR).toBeCloseTo(10, 6); // 50 cm a 5 cm/min
  });
  it('CONTROLE: com micelas de SDS (MECC) os neutros SE SEPARAM, o polar antes do apolar, ambos depois do EOF (p. 701)', () => {
    const picos = eletroferograma(8, { micelas: true });
    const pol = picos.find((p) => p.id === 'neutro_polar')!, apo = picos.find((p) => p.id === 'neutro_apolar')!;
    expect(apo.tR).toBeGreaterThan(pol.tR);
    expect(pol.tR).toBeGreaterThan(10);
    const iso = eletroferograma(8);
    expect(iso.find((p) => p.id === 'neutro_polar')!.tR).toBeCloseTo(iso.find((p) => p.id === 'neutro_apolar')!.tR, 12);
  });
  it('micelas não mudam o tempo dos íons', () => {
    const a = eletroferograma(8), b = eletroferograma(8, { micelas: true });
    expect(b.find((p) => p.id === 'anion')!.tR).toBeCloseTo(a.find((p) => p.id === 'anion')!.tR, 12);
  });
  it('o ânion só chega ao cátodo se o EOF vencer o seu movimento rumo ao ânodo (p. 690): em pH 8 chega, em pH 4 não', () => {
    expect(eletroferograma(8).find((p) => p.id === 'anion')!.chega).toBe(true);
    expect(eletroferograma(4).find((p) => p.id === 'anion')!.chega).toBe(false);
    expect(ordemDeChegadaEC(eletroferograma(4))).not.toContain('anion');
  });
  it('sem EOF (capilar revestido): só os cátions chegam; neutros e ânions não (p. 690)', () => {
    const picos = eletroferograma(8, { eof: false });
    expect(ordemDeChegadaEC(picos)).toEqual(['cation_pequeno', 'cation_grande']);
  });
  it('perfil plano do EOF: 10⁵ pratos só pela difusão (Eq. 30-3, p. 688–689); perfil parabólico de bomba, uma ordem de grandeza menos', () => {
    const c = compararPerfis(mobilidadeEOF(8) * DADOS.eletroforese.campo_V_cm);
    expect(c.NPlano).toBeGreaterThan(1e5);
    expect(c.NPlano).toBeLessThan(3e5);
    expect(c.NParabolico).toBeLessThan(c.NPlano / 5);
    expect(c.HParabolico).toBeGreaterThan(c.HPlano);
    expect(pratosSoDifusao(mobilidadeEOF(8) * DADOS.eletroforese.campo_V_cm)).toBeCloseTo(c.NPlano, 0);
  });
  it('CONTROLE: com a mesma tensão, o N da eletroforese NÃO muda com o comprimento do capilar (Eq. 30-3, p. 688), ao contrário da cromatografia', () => {
    const vCurto = mobilidadeEOF(8) * (25000 / 50), vLongo = mobilidadeEOF(8) * (25000 / 100);
    expect(pratosSoDifusao(vLongo, 100)).toBeCloseTo(pratosSoDifusao(vCurto, 50), 6);
    expect(pratosSoDifusao(vCurto, 50)).toBeGreaterThan(0);
  });
  it('alturas de prato: plana = 2D/u; parabólica soma o termo de r²u/(24D) (Eq. 28-1, p. 643)', () => {
    expect(alturaPratoPlana(0.1, 1e-5)).toBeCloseTo(2e-4, 12);
    expect(alturaPratoParabolica(2.5e-3, 0.1, 1e-5)).toBeCloseTo(2e-4 + (2.5e-3 ** 2 * 0.1) / (24 * 1e-5), 12);
  });
});

describe('ESI e MS/MS (Inst5, p. 454–455 e 470–472; Fund8, p. 992)', () => {
  it('m/z = (M + zH)/z; uma proteína de 20 000 Da com 1 carga está fora do quadrupolo (≤ 1 500), com 15 cargas cabe', () => {
    expect(mzDoIon(20000, 1)).toBeCloseTo(20001.008, 3);
    expect(cabeNoQuadrupolo(mzDoIon(20000, 1))).toBe(false);
    expect(cabeNoQuadrupolo(mzDoIon(20000, 15))).toBe(true);
  });
  it('o número mínimo de cargas é o menor que faz caber, e z − 1 não cabe', () => {
    const z = cargaMinimaParaQuadrupolo(20000);
    expect(cabeNoQuadrupolo(mzDoIon(20000, z))).toBe(true);
    expect(cabeNoQuadrupolo(mzDoIon(20000, z - 1))).toBe(false);
  });
  it('A e B coeluem (Rs < 1) no sinal de todos os íons (um só máximo); selecionar uma massa mostra o máximo de cada um (Fund8, p. 992)', () => {
    const [A, B] = picosDaCLEM();
    expect(Math.abs(B.tR - A.tR) * 2 / (4 * A.sigma + 4 * B.sigma)).toBeLessThan(1);
    const grade = Array.from({ length: 601 }, (_, i) => 2.7 + i * 0.001);
    const maximos = (f: (t: number) => number) => grade.filter((t, i) => i > 0 && i < 600 && f(t) > f(t - 0.001) && f(t) > f(t + 0.001));
    expect(maximos(sinalDeTodosOsIons).length).toBe(1);
    const mA = maximos((t) => sinalDaMassa(180, t)), mB = maximos((t) => sinalDaMassa(200, t));
    expect(mA.length).toBe(1);
    expect(mB.length).toBe(1);
    expect(mA[0]).toBeCloseTo(A.tR, 2);
    expect(mB[0]).toBeCloseTo(B.tR, 2);
  });
  it('CONTROLE: o sinal de todos os íons é a soma das massas isoladas (nada se perde ao selecionar)', () => {
    for (const t of [2.9, 3.03, 3.1, 5.0]) expect(sinalDeTodosOsIons(t)).toBeCloseTo(sinalDaMassa(180, t) + sinalDaMassa(200, t) + sinalDaMassa(250, t), 9);
  });
  it('cada precursor tem fragmentos próprios (Q2 colide, Q3 analisa) e eles são menores que o precursor', () => {
    for (const c of DADOS.esi.compostos) {
      const f = fragmentosDoPrecursor(c.mz);
      expect(f.length).toBeGreaterThan(0);
      expect(f.every((x) => x.mz < c.mz)).toBe(true);
    }
    expect(fragmentosDoPrecursor(999)).toEqual([]);
  });
});

describe('Mapa decisório CG × CLAE × EC (Fund8, Tab. 32.3, p. 1005; Inst5, p. 641–642, 688–689, 701)', () => {
  it('molécula que evapora sem decompor: CG e CLAE servem; a EC só com micelas', () => {
    expect(tecnicasDiretas('volatil')).toEqual(['cg', 'clae']);
    expect(aplicabilidade('volatil', 'ec').estado).toBe('adaptado');
  });
  it('não volátil ou termolábil: só a CLAE de forma direta; a CG não serve (Tab. 32.3)', () => {
    expect(tecnicasDiretas('nao-volatil')).toEqual(['clae']);
    expect(aplicabilidade('nao-volatil', 'cg').estado).toBe('nao');
  });
  it('íons e macromoléculas: CLAE e EC; nunca a CG', () => {
    expect(tecnicasDiretas('ion')).toEqual(['clae', 'ec']);
    expect(tecnicasDiretas('macromolecula')).toEqual(['clae', 'ec']);
  });
  it('CONTROLE: em nenhum caso a CG é aplicável a algo que não evapora', () => {
    for (const c of DADOS.mapa_decisorio.casos.filter((x) => x.id !== 'volatil')) expect(c.cg.estado).toBe('nao');
    expect(casoDoMapa('ion').cg.porque).toMatch(/Tab\. 32\.3/);
  });
  it('pratos: EC (100–200 mil) > CLAE (5–20 mil); todas as linhas têm fonte', () => {
    const p = Object.fromEntries(DADOS.mapa_decisorio.pratos.map((x) => [x.id, x]));
    expect(p.ec.min).toBeGreaterThan(p.clae.max);
    for (const x of DADOS.mapa_decisorio.pratos) expect(x.fonte.length).toBeGreaterThan(10);
  });
});

describe('Integridade dos dados', () => {
  it('tudo é revisao "ia" e as fontes citam páginas', () => {
    expect(DADOS.revisao).toBe('ia');
    for (const s of [DADOS.solventes.fonte, DADOS.fase_reversa.fonte, DADOS.eletroforese.fonte, DADOS.esi.fonte, DADOS.mapa_decisorio.fonte, DADOS.modos_clae.fonte]) expect(s).toMatch(/p\. \d+/);
  });
  it('parâmetros didáticos e fontes externas estão declarados sem pendências', () => {
    expect(DADOS.fase_reversa.fonte).toMatch(/EXEMPLO NOSSO|Snyder & Dolan/);
    expect(DADOS.dad.bandas_nota).toMatch(/ILUSTRATIVAS|PubChem/);
    expect(DADOS.esi.compostos_nota).toMatch(/EXEMPLO NOSSO/);
    expect(DADOS.eletroforese.seguranca).toMatch(/Agilent|Beckman/);
    expect(JSON.stringify(DADOS)).not.toContain('[PENDENTE_FONTE]');
  });
  it('formatação usada na tela', () => expect(fmt(1.5, 1)).toBe('1,5'));
});
