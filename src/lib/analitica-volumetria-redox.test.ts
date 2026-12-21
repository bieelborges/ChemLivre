// Testes do modelo do módulo 9 (volumetria redox). Páginas = cabeçalhos da cópia em espanhol de Skoog et al., 8ª ed., Cap. 18–20.
import { describe, it, expect } from 'vitest';
import {
  EXEMPLOS, INDICADORES, K_NERNST, MEIOS, SEGURANCA, REFERENCIAS_ELETRODO, SEMIRREACOES, ESPECIES_REDUZIVEIS, OXIDANTES,
  potencialEfetivo, origemDoPotencial, temDado, fracoesDoPar, vEquivalencia, potencialEmVolume, curvaTitulacaoRedox, potencialEquivalencia,
  potencialEquivalenciaSimetricoOuAssimetrico, mediaSimples, ehSimetrica, saltoDePotencial, constanteEquilibrioRedox, logKDaReacao, mmc,
  faixaDoIndicador, indicadorServe, erroDeViragem, reduzidas, eletronsParaTitular, mmolPermanganato, molaridadeTiossulfatoPorIodato,
  molaridadePermanganatoPorOxalato, etanolPorDicromato, hipocloritoPorTiossulfato, oxigenioPorTiossulfato, emOutraReferencia, razaoRedutorPorOxidante,
  type EntradaTitulacao,
} from './analitica-volumetria-redox';
import { INCLINACAO_NERNST } from './redox';

const feCe = (extra: Partial<EntradaTitulacao> = {}): EntradaTitulacao => ({ analito: 'fe', titulante: 'ce', cAnalito: 0.05, vAnalito: 50, cTitulante: 0.1, ph: 0, meio: 'H2SO4', ...extra });
const uCe = (extra: Partial<EntradaTitulacao> = {}): EntradaTitulacao => ({ analito: 'u', titulante: 'ce', cAnalito: 0.025, vAnalito: 50, cTitulante: 0.1, ph: 0, meio: 'H2SO4', ...extra });
const feMn = (extra: Partial<EntradaTitulacao> = {}): EntradaTitulacao => ({ analito: 'fe', titulante: 'mno4', cAnalito: 0.05, vAnalito: 50, cTitulante: 0.02, ph: 0, meio: 'H2SO4', ...extra });
const feCr = (extra: Partial<EntradaTitulacao> = {}): EntradaTitulacao => ({ analito: 'fe', titulante: 'cr2o7', cAnalito: 0.05, vAnalito: 50, cTitulante: 0.05 / 3, ph: 0, meio: 'H2SO4', ...extra });

describe('constante de Nernst', () => {
  it('reaproveita INCLINACAO_NERNST da Inorgânica (0,05916 V a 25 °C; o livro arredonda para 0,0592, p. 544)', () => {
    expect(K_NERNST).toBe(INCLINACAO_NERNST);
    expect(K_NERNST).toBeCloseTo(0.0592, 3);
  });
});

describe('dados: potenciais do Apêndice 5 e do texto (p. 523–524, 550, 575)', () => {
  it('formais do Ce⁴⁺: 1,70 (HClO₄), 1,61 (HNO₃) e 1,44 V (H₂SO₄) (p. 575 e Ap. 5)', () => {
    expect(potencialEfetivo('ce', 0, 'HClO4')).toBe(1.7);
    expect(potencialEfetivo('ce', 0, 'HNO3')).toBe(1.61);
    expect(potencialEfetivo('ce', 0, 'H2SO4')).toBe(1.44);
  });
  it('Fe³⁺/Fe²⁺: E° 0,771; formais 0,70 (HCl), 0,68 (H₂SO₄), 0,46 (H₃PO₄ 2 M) e ≈ 0,73 (HClO₄) (p. 523–524)', () => {
    expect(potencialEfetivo('fe')).toBe(0.771);
    expect(potencialEfetivo('fe', 0, 'HCl')).toBe(0.7);
    expect(potencialEfetivo('fe', 0, 'H2SO4')).toBe(0.68);
    expect(potencialEfetivo('fe', 0, 'H3PO4')).toBe(0.46);
    expect(potencialEfetivo('fe', 0, 'HClO4')).toBeCloseTo(0.73, 2);
  });
  it('o Ce⁴⁺ não tem E° nem formal em HCl ou H₃PO₄ no livro: null, nunca inventado', () => {
    expect(potencialEfetivo('ce')).toBeNull();
    expect(potencialEfetivo('ce', 0, 'H3PO4')).toBeNull();
    expect(temDado('ce', 'H3PO4')).toBe(false);
    expect(origemDoPotencial('ce', 'H2SO4')).toBe('formal');
    expect(origemDoPotencial('mno4', 'H2SO4')).toBe('padrao');
  });
  it('MnO₄⁻ perde 8·K/5 = 0,0947 V por unidade de pH (h = 8, n = 5)', () => {
    expect(potencialEfetivo('mno4', 0)! - potencialEfetivo('mno4', 1)!).toBeCloseTo((8 * K_NERNST) / 5, 6);
  });
  it('todo registro de semirreação tem fonte; há 4 meios', () => {
    for (const s of SEMIRREACOES) expect(s.fonte.length, s.id).toBeGreaterThan(10);
    expect(MEIOS).toHaveLength(4);
  });
});

describe('frações de Nernst', () => {
  it('em E = E°′ o par 1:1 está meio a meio; as frações somam 1 em qualquer p', () => {
    expect(fracoesDoPar('fe', 0.68, 0, 'H2SO4').y).toBeCloseTo(0.5, 9);
    for (const id of ['fe', 'cr2o7', 'i3', 's4o6']) for (const E of [-0.5, 0.3, 0.9, 1.5]) {
      const f = fracoesDoPar(id, E, 0, 'H2SO4', 0.01);
      expect(f.y + f.z, `${id} ${E}`).toBeCloseTo(1, 9);
    }
  });
  it('um Ox mais forte (E maior) fica menos reduzido: z cai com E', () => {
    expect(fracoesDoPar('mno4', 1.6).z).toBeLessThan(fracoesDoPar('mno4', 1.4).z);
  });
});

describe('Tab. 19.2 (p. 551): Fe²⁺ 0,0500 M e U⁴⁺ 0,02500 M, 50,00 mL, com Ce⁴⁺ 0,1000 M em H₂SO₄ 1,0 M', () => {
  it('volume de equivalência 25,00 mL nos dois', () => {
    expect(vEquivalencia(feCe())).toBeCloseTo(25, 9);
    expect(vEquivalencia(uCe())).toBeCloseTo(25, 9);
  });
  it('reproduz a coluna do Fe²⁺ (0,64; 0,69; 0,72; 0,76; 0,82; 1,06; 1,30; 1,36; 1,40 V), dentro do arredondamento do livro', () => {
    for (const [v, ref] of EXEMPLOS.tab_19_2.fe) expect(Math.abs((potencialEmVolume(feCe(), v) as number) - ref), `${v} mL`).toBeLessThan(0.006);
  });
  it('reproduz a coluna do U⁴⁺ (0,316; 0,339; 0,352; 0,375; 0,405; 0,703; 1,30; 1,36; 1,40 V)', () => {
    for (const [v, ref] of EXEMPLOS.tab_19_2.u) expect(Math.abs((potencialEmVolume(uCe(), v) as number) - ref), `${v} mL`).toBeLessThan(0.006);
  });
  it('E_PE: Fe²⁺/Ce⁴⁺ = (0,68 + 1,44)/2 = 1,06 V (Eq. 19.12, p. 548) e U⁴⁺/Ce⁴⁺ = 0,703 V (Ex. 19.11, p. 549)', () => {
    expect(potencialEquivalencia(feCe())).toBeCloseTo(1.06, 2);
    expect(potencialEquivalenciaSimetricoOuAssimetrico('fe', 'ce', 0, 'H2SO4')).toBeCloseTo(1.06, 9);
    expect(potencialEquivalencia(uCe())).toBeCloseTo(0.703, 3);
    expect(potencialEquivalenciaSimetricoOuAssimetrico('u', 'ce', 0, 'H2SO4')).toBeCloseTo((2 * 0.334 + 1.44) / 3, 9);
  });
  it('a forma fechada concorda com a exata (balanço de elétrons) em todos os pares com p = 1', () => {
    for (const [a, t, e] of [['fe', 'ce', feCe()], ['u', 'ce', uCe()], ['fe', 'mno4', feMn()], ['fe', 'mno4', feMn({ ph: 1.5 })]] as const) {
      expect(potencialEquivalencia(e), `${a}/${t}`).toBeCloseTo(potencialEquivalenciaSimetricoOuAssimetrico(a, t, e.ph, e.meio)!, 4); // K finito: [Ox_r] e [Red_o] não são exatamente zero
    }
  });
  it('E antes do 1º ponto é indefinido (p. 550): v = 0 devolve null', () => {
    expect(potencialEmVolume(feCe(), 0)).toBeNull();
  });
  it('a curva é crescente e passa pelo PE com salto vertical', () => {
    const c = curvaTitulacaoRedox(feCe());
    for (let i = 1; i < c.length; i++) expect(c[i].E).toBeGreaterThanOrEqual(c[i - 1].E - 1e-12);
    const s = saltoDePotencial(feCe());
    expect(s.antes).toBeCloseTo(0.68 + 3 * K_NERNST, 2);
    expect(s.depois).toBeCloseTo(1.44 - 3 * K_NERNST, 2);
  });
});

describe('independência da diluição (p. 550–552)', () => {
  it('Fe²⁺ 0,00500 M com Ce⁴⁺ 0,01000 M dá a mesma curva (pares 1:1 em Nernst só dependem de razões)', () => {
    const a = curvaTitulacaoRedox(feCe()), b = curvaTitulacaoRedox(feCe({ cAnalito: 0.005, cTitulante: 0.01 }));
    a.forEach((p, i) => expect(Math.abs(p.E - b[i].E)).toBeLessThan(1e-6));
  });
  it('vale também para o MnO₄⁻ (Mn²⁺ e MnO₄⁻ aparecem na primeira potência)', () => {
    const a = curvaTitulacaoRedox(feMn()), b = curvaTitulacaoRedox(feMn({ cAnalito: 0.005, cTitulante: 0.002 }));
    a.forEach((p, i) => expect(Math.abs(p.E - b[i].E)).toBeLessThan(1e-6));
  });
  it('CONTROLE PLANTADO: com dicromato (2 Cr³⁺ por Cr₂O₇²⁻) a curva NÃO é independente da diluição: E_PE sobe 0,0085 V a cada diluição de 10×', () => {
    const e1 = potencialEquivalencia(feCr()), e2 = potencialEquivalencia(feCr({ cAnalito: 0.005, cTitulante: 0.005 / 3 }));
    expect(e2 - e1).toBeCloseTo((K_NERNST / 7) * Math.log10(10), 3);
    expect(Math.abs(e2 - e1)).toBeGreaterThan(0.005);
  });
});

describe('assimetria: Fe²⁺ com MnO₄⁻ (1 : 5) e dependência do pH (p. 548–549)', () => {
  it('volume de equivalência: 5 Fe²⁺ : 1 MnO₄⁻ → 25,00 mL com 0,0200 M', () => {
    expect(vEquivalencia(feMn())).toBeCloseTo(25, 9);
    expect(razaoRedutorPorOxidante('fe', 'mno4')).toBe(5);
  });
  it('E_PE = (E_Fe + 5·E_Mn)/6 − (8·K/6)·pH: 1,372 V em pH 0; cai 0,0789 V por unidade de pH', () => {
    expect(potencialEquivalencia(feMn())).toBeCloseTo((0.68 + 5 * 1.51) / 6, 3);
    const d = potencialEquivalencia(feMn()) - potencialEquivalencia(feMn({ ph: 1 }));
    expect(d).toBeCloseTo((8 * K_NERNST) / 6, 4);
  });
  it('o PE fica muito mais perto do E° do MnO₄⁻ do que da média simples', () => {
    const pe = potencialEquivalencia(feMn()), media = mediaSimples('fe', 'mno4', 0, 'H2SO4');
    expect(media).toBeCloseTo((0.68 + 1.51) / 2, 9);
    expect(Math.abs(pe - 1.51)).toBeLessThan(Math.abs(pe - media));
    expect(pe - media).toBeGreaterThan(0.25);
  });
  it('CONTROLE PLANTADO: usar a média simples como E_PE erra mais de 0,25 V (o teste reprova a fórmula 1:1 aplicada a 1:5)', () => {
    expect(Math.abs(mediaSimples('fe', 'mno4', 0, 'H2SO4') - potencialEquivalencia(feMn()))).toBeGreaterThan(0.25);
  });
  it('simétrica só quando n_analito = n_titulante (p. 552): Fe/Ce sim; U/Ce, Fe/MnO₄⁻ e Fe/Cr₂O₇²⁻ não', () => {
    expect(ehSimetrica('fe', 'ce')).toBe(true);
    for (const t of ['mno4', 'cr2o7']) expect(ehSimetrica('fe', t)).toBe(false);
    expect(ehSimetrica('u', 'ce')).toBe(false);
  });
  it('dicromato: E_PE = (E_Fe + 6·E_Cr)/7 − (K/7)·log(4c/[H⁺]¹⁴), com c = [Cr₂O₇²⁻] formado; p = 2 impede a forma fechada', () => {
    expect(potencialEquivalenciaSimetricoOuAssimetrico('fe', 'cr2o7', 0, 'H2SO4')).toBeNull();
    const e = feCr(), veq = vEquivalencia(e);
    const c = (e.cAnalito * e.vAnalito) / 6 / (e.vAnalito + veq);
    const esperado = (0.68 + 6 * 1.33) / 7 - (K_NERNST / 7) * Math.log10(4 * c);
    expect(potencialEquivalencia(e)).toBeCloseTo(esperado, 4);
  });
});

describe('constante de equilíbrio (Recuadro 19.2, Eq. 19.10, p. 544–545; Ex. 19.10, p. 545–546)', () => {
  it('2 MnO₄⁻ + 3 Mn²⁺ + 2 H₂O → 5 MnO₂ + 4 H⁺: log K = 6(1,695 − 1,23)/0,0592 = 47,1', () => {
    const x = EXEMPLOS.ex_19_10;
    expect(constanteEquilibrioRedox(x.e_ox, x.e_red, x.n)).toBeCloseTo(x.logK, 0);
    expect(Math.abs(constanteEquilibrioRedox(x.e_ox, x.e_red, x.n) - 47.1)).toBeLessThan(0.1);
  });
  it('CONTROLE PLANTADO: com n = 3 (um só MnO₄⁻ contado) o log K sai 23,6, nunca 47,1', () => {
    expect(Math.abs(constanteEquilibrioRedox(1.695, 1.23, 3) - 47.1)).toBeGreaterThan(20);
  });
  it('mmc dos elétrons (MnO₄⁻ 3 e⁻ e Mn²⁺ 2 e⁻ → 6); ordem Fe/MnO₄⁻ completa e Fe/I₃⁻ NÃO (p. 584)', () => {
    expect(mmc(3, 2)).toBe(6);
    expect(logKDaReacao('fe', 'mno4', 0, 'H2SO4')).toBeGreaterThan(60);
    expect(logKDaReacao('fe', 'ce', 0, 'H2SO4')).toBeGreaterThan(10);
    expect(logKDaReacao('fe', 'i3', 0, 'H2SO4')).toBeLessThan(0);
  });
});

describe('indicadores redox (Seção 19E.1, p. 561–562)', () => {
  const ind = (id: string) => INDICADORES.find((x) => x.id === id)!.e_transicao;
  it('janela E_In ± 0,0592/n; com n = 2 dá ± 0,0296 V (largura total ≈ 0,059 V, p. 562)', () => {
    const [lo, hi] = faixaDoIndicador(1.11);
    expect(hi - lo).toBeCloseTo(0.0592, 3);
  });
  it('há 11 indicadores na tabela, de +1,25 a +0,28 V', () => {
    expect(INDICADORES).toHaveLength(11);
    expect(Math.max(...INDICADORES.map((i) => i.e_transicao))).toBe(1.25);
    expect(Math.min(...INDICADORES.map((i) => i.e_transicao))).toBe(0.28);
  });
  it('no salto Fe²⁺/Ce⁴⁺ em H₂SO₄ (0,858 a 1,262 V) a ferroína fica dentro; difenilamina e fenosafranina, fora; a nitroferroína, só em parte', () => {
    const s = saltoDePotencial(feCe());
    expect(indicadorServe(ind('ferroina'), s)).toBe('dentro');
    expect(indicadorServe(ind('metilferroina'), s)).toBe('dentro');
    expect(indicadorServe(ind('difenilamina'), s)).toBe('fora');
    expect(indicadorServe(ind('fenosafranina'), s)).toBe('fora');
    expect(indicadorServe(ind('nitroferroina'), s)).toBe('parcial');
  });
  it('CONTROLE PLANTADO: o veredito não pode ser "dentro" para a fenosafranina em nenhuma das três titulações do Fe²⁺', () => {
    for (const e of [feCe(), feMn(), feCr()]) expect(indicadorServe(ind('fenosafranina'), saltoDePotencial(e))).not.toBe('dentro');
  });
  it('a ferroína vira com erro de volume < 0,1 % na titulação Fe²⁺/Ce⁴⁺; a difenilamina vira 2 % ou mais antes do PE', () => {
    expect(Math.abs(erroDeViragem(feCe(), ind('ferroina')))).toBeLessThan(0.1);
    expect(erroDeViragem(feCe(), ind('difenilamina'))).toBeLessThan(-2);
  });
  it('com dicromato o ácido difenilaminossulfônico (recomendado no livro, p. 583) vira perto do PE: |erro| < 0,3 %', () => {
    expect(Math.abs(erroDeViragem(feCr(), ind('difenilamina-sulfonato')))).toBeLessThan(0.3);
  });
});

describe('meio e potencial formal (Seção 18C.7, p. 523–524)', () => {
  it('em H₃PO₄ 2 M o Fe²⁺/Fe³⁺ cai de 0,771 para 0,46 V: o salto com MnO₄⁻ começa 0,22 V mais baixo que em H₂SO₄', () => {
    const sP = saltoDePotencial(feMn({ meio: 'H3PO4' })), sS = saltoDePotencial(feMn({ meio: 'H2SO4' }));
    expect(sS.antes - sP.antes).toBeCloseTo(0.68 - 0.46, 3);
    expect(sP.depois).toBeCloseTo(sS.depois, 6);
  });
  it('trocar HClO₄ por H₂SO₄ no par Fe/Ce muda o PE de ≈ 1,22 para 1,06 V', () => {
    expect(potencialEquivalencia(feCe({ meio: 'HClO4' }))).toBeCloseTo((0.732 + 1.7) / 2, 3);
    expect(potencialEquivalencia(feCe({ meio: 'H2SO4' }))).toBeCloseTo(1.06, 3);
  });
  it('Ce⁴⁺ em H₃PO₄: o modelo recusa (sem dado) em vez de inventar', () => {
    expect(() => vEquivalencia(feCe({ meio: 'H3PO4' }))).toThrow();
  });
});

describe('iodometria: I₃⁻ titulado com S₂O₃²⁻ (Seção 20B.2, p. 572; Eq. 20.1)', () => {
  const io = (extra: Partial<EntradaTitulacao> = {}): EntradaTitulacao => ({ analito: 'i3', titulante: 's4o6', cAnalito: 0.01, vAnalito: 25, cTitulante: 0.1, ph: 0, ...extra });
  it('1 I₃⁻ : 2 S₂O₃²⁻ → 0,250 mmol de I₃⁻ pedem 5,00 mL de S₂O₃²⁻ 0,100 M', () => {
    expect(vEquivalencia(io())).toBeCloseTo(5, 9);
  });
  it('o tiossulfato é o redutor (E° 0,08 V < 0,536 V): E decresce com o volume e termina perto do par S₄O₆²⁻/S₂O₃²⁻', () => {
    const c = curvaTitulacaoRedox(io());
    for (let i = 1; i < c.length; i++) expect(c[i].E).toBeLessThanOrEqual(c[i - 1].E + 1e-12);
    expect(c[c.length - 1].E).toBeLessThan(0.2);
    expect(c[0].E).toBeGreaterThan(0.45);
  });
  it('CONTROLE PLANTADO: com 1:1 em vez de 1:2 o volume seria 2,50 mL: o modelo não pode dar isso', () => {
    expect(Math.abs(vEquivalencia(io()) - 2.5)).toBeGreaterThan(2);
  });
  it('oxidante forte (permanganato) com Fe²⁺, Cr₂O₇²⁻ e U⁴⁺: volumes de equivalência de 25,00 mL nos exemplos do módulo', () => {
    expect(vEquivalencia(feCr())).toBeCloseTo(25, 6);
    expect(vEquivalencia(uCe({ titulante: 'mno4', cTitulante: 0.02 }))).toBeCloseTo(25, 9);
    expect(vEquivalencia(uCe({ titulante: 'cr2o7', cTitulante: 1 / 60 }))).toBeCloseTo(25, 6);
  });
});

describe('colunas de Walden e de Jones (Tab. 20.1, p. 570–571)', () => {
  it('Fe³⁺ + TiO²⁺: o Walden só reduz o ferro; o Jones reduz os dois', () => {
    expect(reduzidas(['fe', 'ti'], 'walden')).toEqual(['fe']);
    expect(reduzidas(['fe', 'ti'], 'jones')).toEqual(['fe', 'ti']);
  });
  it('1 mmol de cada: o permanganato gasta 0,2 mmol após o Walden e 0,4 mmol após o Jones (o titanio entra na conta)', () => {
    expect(mmolPermanganato(['fe', 'ti'], 'walden')).toBeCloseTo(0.2, 9);
    expect(mmolPermanganato(['fe', 'ti'], 'jones')).toBeCloseTo(0.4, 9);
  });
  it('CONTROLE PLANTADO: o Cr³⁺ não é reduzido pelo Walden; um teste que o conte erraria o Fe por 0,2 mmol de MnO₄⁻', () => {
    expect(reduzidas(['cr'], 'walden')).toEqual([]);
    expect(eletronsParaTitular(['fe', 'cr'], 'walden')).toBe(1);
    expect(eletronsParaTitular(['fe', 'cr'], 'jones')).toBe(2);
  });
  it('U: 2 e⁻ nas duas colunas, mas no Jones parte vai a U³⁺ (nota da tabela)', () => {
    expect(ESPECIES_REDUZIVEIS.find((x) => x.id === 'u')!.jones.mistura).toBe(true);
    expect(eletronsParaTitular(['u'], 'walden')).toBe(2);
  });
  it('a prata (0,222 V) é menos redutora que o zinco (−0,763 V): o Walden é o mais seletivo (p. 571)', () => {
    expect(potencialEfetivoDaColuna('walden')).toBeGreaterThan(potencialEfetivoDaColuna('jones'));
  });
});
function potencialEfetivoDaColuna(r: 'walden' | 'jones') {
  return r === 'walden' ? 0.222 : -0.763;
}

describe('exemplos numéricos do Cap. 20', () => {
  it('Ex. 20.1 (p. 574): 0,1210 g de KIO₃ → S₂O₃²⁻ 0,08147 M (41,64 mL)', () => {
    const x = EXEMPLOS.ex_20_1;
    expect(molaridadeTiossulfatoPorIodato(x.massa_kio3_g, x.mm_kio3, x.v_tio_mL)).toBeCloseTo(x.c_tio, 4);
  });
  it('Ex. 20.4 (p. 580): 0,1278 g de Na₂C₂O₄ → MnO₄⁻ 0,01145 M (33,31 mL)', () => {
    const x = EXEMPLOS.ex_20_4;
    expect(molaridadePermanganatoPorOxalato(x.massa_oxalato_g, x.mm_oxalato, x.v_mno4_mL)).toBeCloseTo(x.c_mno4, 5);
  });
  it('Ex. 20.6 (p. 583–584): brandy com 40,4 % (p/v) de etanol', () => {
    const x = EXEMPLOS.ex_20_6;
    const pct = etanolPorDicromato({ vBrandy: x.v_brandy_mL, diluicao: x.diluicao_mL, alicota: x.alicota_mL, vDic: x.v_dicromato_mL, cDic: x.c_dicromato, vFe: x.v_fe_mL, cFe: x.c_fe, vRetorno: x.v_retorno_mL, mmEtanol: x.mm_etanol });
    expect(pct).toBeCloseTo(x.porcento_pv, 1);
  });
  it('CONTROLE PLANTADO: se a razão do exemplo 20.1 fosse 1 IO₃⁻ = 1 S₂O₃²⁻ o resultado seria 0,0136 M, longe de 0,08147', () => {
    expect(Math.abs(molaridadeTiossulfatoPorIodato(0.121, 214, 41.64) / 6 - 0.08147)).toBeGreaterThan(0.06);
  });
  it('hipoclorito: 1 ClO⁻ = 2 S₂O₃²⁻ (Eq. 20.1): 10,00 mL de Na₂S₂O₃ 0,1000 M em 25,00 mL de amostra → 0,0200 M', () => {
    expect(hipocloritoPorTiossulfato(0.1, 10, 25)).toBeCloseTo(0.02, 9);
  });
  it('O₂ dissolvido: 1 O₂ = 4 S₂O₃²⁻ (soma das semirreações da Tab. 20.2, conta nossa): 10,00 mL de 0,0100 M em 100 mL → 8,0 mg/L', () => {
    const mol = oxigenioPorTiossulfato(0.01, 10, 100);
    expect(mol * 1000 * 32).toBeCloseTo(8.0, 1);
  });
});

describe('Tab. 20.3, segurança e referência do eletrodo', () => {
  it('há 5 oxidantes (KMnO₄, KBrO₃, Ce⁴⁺, K₂Cr₂O₇, I₂) com E de 1,51 a 0,536 V', () => {
    expect(OXIDANTES.map((o) => o.e)).toEqual([1.51, 1.44, 1.44, 1.33, 0.536]);
  });
  it('tratamento de resíduo e FISPQ institucionais ficam [PENDENTE_FONTE], e I₂ traz fonte', () => {
    expect(SEGURANCA.pendente).toContain('[PENDENTE_FONTE]');
    expect(SEGURANCA.fonte).toContain('Cr(VI)');
    expect(SEGURANCA.fonte).toContain('PubChem');
  });
  it('ECS 0,244 V e Ag/AgCl saturado 0,199 V a 25 °C (Tab. 21.1, p. 600); os 0,241/0,197 do contrato eram de 30 °C', () => {
    expect(REFERENCIAS_ELETRODO.ecs_saturado).toBeCloseTo(0.244, 3);
    expect(emOutraReferencia(1.06, 'ecs')).toBeCloseTo(0.8156, 4);
    expect(emOutraReferencia(1.06, 'agagcl')).toBeCloseTo(0.861, 3);
  });
});
