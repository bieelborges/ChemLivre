// Testes do modelo dos módulos 14a e 14b. Cada valor aponta a página IMPRESSA do
// Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (pt-BR), 2014.
// Cada bloco tem um CONTROLE PLANTADO: um caso errado que o teste precisa reprovar.
import { describe, expect, it } from 'vitest';
import {
  CICLOS,
  COMPLEXOS,
  CO_LIVRE,
  HEXACARBONILAS,
  LIGANTES,
  NU_CO,
  TIPOS_DE_ETAPA,
  ciclo,
  comparar18,
  complexo,
  complexoDoLivro,
  conferirCiclo,
  configuracaoD,
  contarEletrons,
  estadoDeOxidacao,
  etapa,
  formulaDaComposicao,
  formulaLegivel,
  funcaoCLC,
  hapticidade,
  metodoADisponivel,
  modosCompativeis,
  nc,
  quedaDoNu,
  sitios,
  totalDeEletrons,
  type Composicao,
  type Ligante,
  type TipoDeEtapa,
} from './organometalica';
import { CHAVES_RECONTADAS, contaDoPasso, percursoDoCiclo } from './organometalica';

const comp = (metal: string, carga: number, ligantes: [string, number][], mm = 0): Composicao => ({
  metal,
  carga,
  ligantes,
  ligacoes_MM: mm,
});

describe('Tab. 13.1 (p. 473–474): coerência entre os dois métodos', () => {
  it('para todo ligante com carga formal, B = A + carga (o íon "devolve" ao neutro)', () => {
    for (const l of LIGANTES) {
      if (l.carga_A === null) continue;
      expect(l.B, l.id).toBe(l.A + l.carga_A);
    }
  });
  it('valores da tabela: Cp doa 6 (A, como C₅H₅⁻) e 5 (B); NO linear 2 (NO⁺) e 3; NO angular 2 (NO⁻) e 1', () => {
    const l = (id: string) => LIGANTES.find((x) => x.id === id)!;
    expect([l('Cp5').A, l('Cp5').carga_A, l('Cp5').B]).toEqual([6, -1, 5]);
    expect([l('NO_lin').A, l('NO_lin').carga_A, l('NO_lin').B]).toEqual([2, 1, 3]);
    expect([l('NO_ang').A, l('NO_ang').carga_A, l('NO_ang').B]).toEqual([2, -1, 1]);
    expect([l('C7H7').A, l('C7H7').carga_A, l('C7H7').B]).toEqual([6, 1, 7]);
  });
  it('carbino: o livro não dá a carga do método A, então o A não é calculado', () => {
    const c = comp('Cr', 0, [['carbino', 1], ['CO', 4], ['Cl', 1]]);
    expect(metodoADisponivel(c)).toBe(false);
    expect(() => contarEletrons(c, 'A')).toThrow();
    expect(contarEletrons(c, 'B').total).toBe(6 + 3 + 8 + 1);
  });
});

describe('contagem dos complexos do livro (p. 472–477, 482, 497, 547)', () => {
  it('A e B dão o mesmo total e reproduzem os totais e estados de oxidação dos dados', () => {
    for (const c of COMPLEXOS) {
      const a = contarEletrons(c, 'A');
      const b = contarEletrons(c, 'B');
      expect(a.total, c.id).toBe(b.total);
      expect(a.total, c.id).toBe(c.A);
      expect(b.total, c.id).toBe(c.B);
      expect(estadoDeOxidacao(c), c.id).toBe(c.ox);
      expect(a.estadoDeOxidacao, c.id).toBe(c.ox);
    }
  });
  it('Ex. 13.1 (p. 472–473): (η⁵-C₅H₅)Fe(CO)₂Cl = 18, Fe(II); A = 6 + 6 + 4 + 2', () => {
    const c = complexo('CpFeCO2Cl');
    const a = contarEletrons(c, 'A');
    expect(a.parcelas.map((p) => p.valor)).toEqual([6, 6, 4, 2]);
    expect(a.total).toBe(18);
    const b = contarEletrons(c, 'B');
    expect(b.parcelas.map((p) => p.valor)).toEqual([8, 5, 4, 1]);
  });
  it('Ex. 13.2 (p. 474): [Re(CO)₅(PF₃)]⁺ = 18; no B a carga + tira 1 e⁻; [Ti(CO)₆]²⁻ = 18 com Ti(−II)', () => {
    const re = contarEletrons(complexo('ReCO5PF3'), 'B');
    expect(re.parcelas.at(-1)!.valor).toBe(-1);
    expect(re.total).toBe(18);
    expect(estadoDeOxidacao(complexo('TiCO6'))).toBe(-2);
    expect(totalDeEletrons(complexo('TiCO6'), 'A')).toBe(18);
  });
  it('p. 473: Mn₂(CO)₁₀ = 7 + 10 + 1 por Mn, nos dois métodos', () => {
    expect(totalDeEletrons(complexo('Mn2CO10'), 'A')).toBe(18);
    expect(totalDeEletrons(complexo('Mn2CO10'), 'B')).toBe(18);
  });
  it('exceções do livro: V(CO)₆ 17 (p. 482), Cp₂Co 19 e Cp₂Ni 20 (Tab. 13.4, p. 497), [Zn(en)₃]²⁺ 22 e [TiF₆]²⁻ 12 (p. 476), Wilkinson e Vaska 16 (p. 477–478)', () => {
    expect(totalDeEletrons(complexo('VCO6'))).toBe(17);
    expect(totalDeEletrons(complexo('Cp2Co'))).toBe(19);
    expect(totalDeEletrons(complexo('Cp2Ni'))).toBe(20);
    expect(totalDeEletrons(complexo('Znen3'))).toBe(22);
    expect(totalDeEletrons(complexo('TiF6'))).toBe(12);
    expect(totalDeEletrons(complexo('Wilkinson'))).toBe(16);
    expect(totalDeEletrons(complexo('Vaska'))).toBe(16);
    expect(comparar18(16)).toBe('menos');
    expect(comparar18(18)).toBe('igual');
    expect(comparar18(22)).toBe('mais');
  });
  it('quadrado plano d⁸: Wilkinson Rh(I) e Vaska Ir(I) são d⁸ (p. 477)', () => {
    expect(configuracaoD(complexo('Wilkinson'))).toBe(8);
    expect(configuracaoD(complexo('Vaska'))).toBe(8);
  });
  it('NO linear e angular dão o mesmo total nos dois métodos (CpNiNO e [IrCl(NO)(CO)(PPh₃)₂]⁺, calculados)', () => {
    expect(complexo('CpNiNO').no_livro).toBe('calculado');
    expect(totalDeEletrons(complexo('CpNiNO'), 'A')).toBe(totalDeEletrons(complexo('CpNiNO'), 'B'));
    expect(totalDeEletrons(complexo('IrNOang'), 'A')).toBe(16);
  });
  it('CONTROLE: misturar os métodos (A com as doações do B) dá o total errado para ClMn(CO)₅', () => {
    // tabela plantada: no método A usa-se a doação do ligante neutro (erro clássico do aluno)
    const errada: Ligante[] = LIGANTES.map((l) => ({ ...l, A: l.B }));
    const c = complexo('ClMnCO5');
    expect(totalDeEletrons(c, 'A', errada)).not.toBe(18); // 6 + 1 + 10 = 17
    expect(totalDeEletrons(c, 'A', errada)).toBe(17);
    expect(totalDeEletrons(c, 'A')).toBe(18);
  });
});

describe('Tab. 13.9 (p. 512): CLC do ferro, NC e dⁿ', () => {
  const fe = {
    FeCO5: comp('Fe', 0, [['CO', 5]]),
    FeCO2Cp_menos: comp('Fe', -1, [['CO', 2], ['Cp5', 1]]),
    FedppeCp: comp('Fe', 0, [['PR3', 2], ['Cp5', 1]]), // dppe = 2 fósforos doadores
    Cp2Fe: comp('Fe', 0, [['Cp5', 2]]),
    FeMisto: comp('Fe', 0, [['CO', 2], ['PR3', 2], ['CH3', 1], ['Cl', 1]]), // Br conta como Cl (Tab. 13.1)
    Cp2Fe_mais: comp('Fe', 1, [['Cp5', 2]]),
  };
  it('CE da tabela: 18, 18, 17, 18, 18, 17', () => {
    expect(totalDeEletrons(fe.FeCO5)).toBe(18);
    expect(totalDeEletrons(fe.FeCO2Cp_menos)).toBe(18);
    expect(totalDeEletrons(fe.FedppeCp)).toBe(17);
    expect(totalDeEletrons(fe.Cp2Fe)).toBe(18);
    expect(totalDeEletrons(fe.FeMisto)).toBe(18);
    expect(totalDeEletrons(fe.Cp2Fe_mais)).toBe(17);
  });
  it('NLL = NC da tabela (Cp ocupa 3 sítios, ferroceno hexacoordenado): 5, 5, 5, 6, 6, 6', () => {
    expect([fe.FeCO5, fe.FeCO2Cp_menos, fe.FedppeCp, fe.Cp2Fe, fe.FeMisto, fe.Cp2Fe_mais].map(nc)).toEqual([5, 5, 5, 6, 6, 6]);
    expect(sitios('Cp5')).toBe(3);
    expect(sitios('C6H6')).toBe(3);
    expect(sitios('alil3')).toBe(2);
    expect(sitios('en')).toBe(2);
  });
  it('dⁿ = m − EO: d⁸, d⁸, d⁷, d⁶, d⁶, d⁵', () => {
    expect([fe.FeCO5, fe.FeCO2Cp_menos, fe.FedppeCp, fe.Cp2Fe, fe.FeMisto, fe.Cp2Fe_mais].map(configuracaoD)).toEqual([8, 8, 7, 6, 6, 5]);
  });
  it('funções do CLC só onde o livro escreve (p. 511): Cp = L₂X, benzeno = L₃, CO = L, H = X; NH₃ sem classificação', () => {
    expect(funcaoCLC('Cp5')).toBe('L₂X');
    expect(funcaoCLC('C6H6')).toBe('L₃');
    expect(funcaoCLC('CO')).toBe('L');
    expect(funcaoCLC('H')).toBe('X');
    expect(funcaoCLC('NH3')).toBeNull();
    expect(hapticidade('Cp5')).toBe(5);
    expect(hapticidade('CO')).toBe(1);
  });
  it('CONTROLE: Fe(CO)₅ não pode dar ≠ 18; tomar o Fe como d⁶ (m = 6) no método B dá 16, e Fe(CO)₄ tem 16', () => {
    expect(totalDeEletrons(fe.FeCO5)).toBe(18);
    // erro plantado: usar os 6 elétrons do Fe²⁺ como se fossem o m do metal neutro
    const mErrado = 6 + 5 * 2;
    expect(mErrado).not.toBe(totalDeEletrons(fe.FeCO5));
    expect(totalDeEletrons(comp('Fe', 0, [['CO', 4]]))).not.toBe(18);
  });
});

describe('rótulos e reconhecimento do complexo montado', () => {
  it('fórmulas legíveis', () => {
    expect(formulaLegivel('(η5-C5H5)Fe(CO)2Cl')).toBe('(η⁵-C₅H₅)Fe(CO)₂Cl');
    expect(formulaLegivel('[Ti(CO)6]2−')).toBe('[Ti(CO)₆]²⁻');
    expect(formulaLegivel('[Re(CO)5(PF3)]+')).toBe('[Re(CO)₅(PF₃)]⁺');
    expect(formulaDaComposicao(comp('Cr', 0, [['CO', 6]]))).toBe('[Cr(CO)₆]');
    expect(formulaDaComposicao(comp('Ti', -2, [['CO', 6]]))).toBe('[Ti(CO)₆]²⁻');
  });
  it('reconhece um complexo do livro montado em outra ordem', () => {
    const c = comp('Fe', 0, [['Cl', 1], ['CO', 2], ['Cp5', 1]]);
    expect(complexoDoLivro(c)?.id).toBe('CpFeCO2Cl');
    expect(complexoDoLivro(comp('Fe', 0, [['CO', 3], ['Cp5', 1], ['Cl', 1]]))).toBeNull();
  });
});

describe('ν(CO) (p. 479–481, 516)', () => {
  it('CO livre 2143 cm⁻¹ (p. 479)', () => {
    expect(CO_LIVRE).toBe(2143);
  });
  it('hexacarbonilas isoeletrônicas (p. 480): carga mais negativa → ν menor; [Fe(CO)₆]²⁺ passa do CO livre', () => {
    const ord = [...HEXACARBONILAS].sort((a, b) => a.carga_formal_metal - b.carga_formal_metal);
    for (let i = 1; i < ord.length; i++) expect(ord[i].nu).toBeGreaterThan(ord[i - 1].nu);
    expect(HEXACARBONILAS.find((h) => h.complexo === 'Cr(CO)6')!.nu).toBe(2000);
    expect(quedaDoNu(2204)).toBeLessThan(0);
    expect(quedaDoNu(1748)).toBe(395);
  });
  it('as cinco hexacarbonilas têm 18 e⁻ (isoeletrônicas)', () => {
    const metais: [string, number][] = [['Ti', -2], ['V', -1], ['Cr', 0], ['Mn', 1], ['Fe', 2]];
    for (const [m, q] of metais) expect(totalDeEletrons(comp(m, q, [['CO', 6]]))).toBe(18);
  });
  it('Fe₂(CO)₉ (Fig. 13.14, p. 481): 1829 está na faixa do μ₂ e os terminais na do terminal (Tab. 13.2)', () => {
    const ex = NU_CO.modos_de_ponte.exemplo_Fe2CO9;
    expect(modosCompativeis(ex.nu_ponte)).toContain('μ2-CO simétrico');
    for (const t of ex.nu_terminal) expect(modosCompativeis(t)).toContain('M–CO terminal');
    // CONTROLE: a ponte NÃO cai na faixa do terminal (1850–2120)
    expect(modosCompativeis(ex.nu_ponte)).not.toContain('M–CO terminal');
    expect(modosCompativeis(1650)).toEqual(['μ3-CO simétrico', 'μ4-CO']);
  });
  it('Tab. 13.11 (p. 516): ν(CO) cai de PF₃ a PMe₃ nas duas bandas', () => {
    const f = NU_CO.fosfinas_em_Mo.itens;
    for (let i = 1; i < f.length; i++) {
      expect(f[i].nu[0]).toBeLessThan(f[i - 1].nu[0]);
      expect(f[i].nu[1]).toBeLessThan(f[i - 1].nu[1]);
    }
  });
});

describe('etapas elementares (p. 535, 540, 544, 547)', () => {
  const s = { NC: 4, EO: 1, CE: 16 };
  it('adição oxidativa: +2 no NC, no EO e na CE; eliminação redutiva: −2 nas três (p. 535)', () => {
    expect(etapa(s, 'adicao_oxidativa')).toEqual({ NC: 6, EO: 3, CE: 18 });
    expect(etapa({ NC: 6, EO: 3, CE: 18 }, 'eliminacao_redutiva')).toEqual(s);
  });
  it('inserção 1,2 e migração da alquila não mudam o EO; eliminação β é o inverso da inserção 1,2', () => {
    expect(etapa({ NC: 5, EO: 1, CE: 18 }, 'insercao_1_2').EO).toBe(1);
    expect(etapa({ NC: 5, EO: 1, CE: 18 }, 'migracao_alquila')).toEqual({ NC: 4, EO: 1, CE: 16 });
    const ida = etapa({ NC: 5, EO: 1, CE: 18 }, 'insercao_1_2');
    expect(etapa(ida, 'eliminacao_beta')).toEqual({ NC: 5, EO: 1, CE: 18 });
  });
  it('tipo sem Δ no modelo (Wacker) dá erro, não um palpite', () => {
    expect(() => etapa(s, 'substituicao_de_ligante')).toThrow();
  });
});

describe('ciclos do cap. 14.3 fecham (p. 546–552)', () => {
  it.each(['hidroformilacao_Co', 'monsanto_Rh', 'wilkinson_Rh', 'deuteracao_Ta'])('%s: todo passo confere e o ciclo fecha', (id) => {
    const r = conferirCiclo(ciclo(id));
    for (const p of r.passos.slice(1)) expect(p.situacao, `${id} passo ${p.n}`).toBe('confere');
    expect(r.fecha).toBe(true);
  });
  it('hidroformilação: CE alterna 18/16 como nas caixas da Fig. 14.18 (p. 547)', () => {
    expect(ciclo('hidroformilacao_Co').passos.map((p) => p.CE)).toEqual([18, 16, 18, 16, 18, 16, 18, 16]);
  });
  it('Monsanto: o Rh vai de +1 a +3 na adição oxidativa do CH₃I e volta a +1 (Fig. 14.20, p. 550)', () => {
    const eo = ciclo('monsanto_Rh').passos.map((p) => p.EO);
    expect(eo).toEqual([1, 3, 3, 3, 1]);
  });
  it('Wacker: passos fora do modelo (substituição, ataque da água, passo 4) e o fechamento não é conferido', () => {
    const r = conferirCiclo(ciclo('wacker_Pd'));
    expect(r.passos.filter((p) => p.situacao === 'fora_do_modelo').map((p) => p.n)).toEqual([1, 2, 3, 4]);
    expect(r.fecha).toBeNull();
  });
  it('metátese e Ziegler–Natta são qualitativos: sem números, sem conferência', () => {
    expect(conferirCiclo(ciclo('metatese_Chauvin')).fecha).toBeNull();
    const zn = conferirCiclo(ciclo('ziegler_natta_Cossee'));
    expect(zn.passos.slice(1).every((p) => p.situacao === 'sem_numeros')).toBe(true);
    expect(zn.fecha).toBeNull();
  });
  it('CONTROLE: com o sinal do Δ(EO) da adição oxidativa trocado, a hidroformilação e o Monsanto deixam de fechar', () => {
    const plantados: TipoDeEtapa[] = TIPOS_DE_ETAPA.map((t) => (t.tipo === 'adicao_oxidativa' ? { ...t, d_EO: -2 } : t));
    for (const id of ['hidroformilacao_Co', 'monsanto_Rh']) {
      const r = conferirCiclo(ciclo(id), plantados);
      expect(r.passos.some((p) => p.situacao === 'nao_confere'), id).toBe(true);
    }
  });
  it('CONTROLE: ciclo com o último passo alterado não fecha', () => {
    const c = structuredClone(ciclo('deuteracao_Ta'));
    c.passos[c.passos.length - 1].EO = 5;
    expect(conferirCiclo(c).fecha).toBe(false);
  });
  it('todos os ciclos dos dados foram lidos', () => {
    expect(CICLOS.map((c) => c.id)).toHaveLength(7);
  });
});

describe('espécies dos ciclos recontadas pela Tab. 13.1 (alquila = CH₃, alceno = C₂H₄, I = Cl)', () => {
  // só as espécies feitas de ligantes da Tab. 13.1 (acila e fenila ficam de fora: não estão na tabela)
  const casos: [string, number, Composicao][] = [
    ['hidroformilacao_Co', 0, comp('Co', 0, [['H', 1], ['CO', 4]])],
    ['hidroformilacao_Co', 1, comp('Co', 0, [['H', 1], ['CO', 3]])],
    ['hidroformilacao_Co', 2, comp('Co', 0, [['H', 1], ['CO', 3], ['C2H4', 1]])],
    ['hidroformilacao_Co', 3, comp('Co', 0, [['CH3', 1], ['CO', 3]])],
    ['hidroformilacao_Co', 4, comp('Co', 0, [['CH3', 1], ['CO', 4]])],
    ['monsanto_Rh', 0, comp('Rh', -1, [['CO', 2], ['Cl', 2]])],
    ['monsanto_Rh', 2, comp('Rh', -1, [['CH3', 1], ['CO', 2], ['Cl', 3]])],
    ['wilkinson_Rh', 0, comp('Rh', 0, [['Cl', 1], ['PR3', 3]])],
    ['wilkinson_Rh', 1, comp('Rh', 0, [['Cl', 1], ['H', 2], ['PR3', 3]])],
    ['wilkinson_Rh', 3, comp('Rh', 0, [['Cl', 1], ['H', 2], ['PR3', 2], ['C2H4', 1]])],
    ['wilkinson_Rh', 4, comp('Rh', 0, [['Cl', 1], ['H', 1], ['CH3', 1], ['PR3', 2]])],
    ['wilkinson_Rh', 5, comp('Rh', 0, [['Cl', 1], ['PR3', 2]])],
    ['deuteracao_Ta', 0, comp('Ta', 0, [['Cp5', 2], ['H', 3]])],
    ['deuteracao_Ta', 1, comp('Ta', 0, [['Cp5', 2], ['H', 1]])],
  ];
  it.each(casos)('%s passo %i: CE, EO e NC batem com o modelo de contagem', (id, n, c) => {
    const p = ciclo(id).passos.find((x) => x.n === n)!;
    expect(totalDeEletrons(c, 'A')).toBe(p.CE);
    expect(estadoDeOxidacao(c)).toBe(p.EO);
    expect(nc(c)).toBe(p.NC);
  });
});

describe('percurso do ciclo para a tela (CicloCatalitico, 14b)', () => {
  const chaves = (id: string, anel: boolean) => percursoDoCiclo(ciclo(id)).nos.filter((n) => n.noAnel === anel).map((n) => n.chave);
  it('Monsanto: o passo 5 é o próprio catalisador; a ER chega ao nó 0 levando o CH₃COI (Fig. 14.20, p. 550)', () => {
    const p = percursoDoCiclo(ciclo('monsanto_Rh'));
    expect(p.nos.map((n) => n.chave)).toEqual(['0', '2', '3', '4']);
    const ult = p.transicoes[p.transicoes.length - 1];
    expect(ult).toMatchObject({ de: '4', para: '0', tipo: 'eliminacao_redutiva', fechamento: true, situacao: 'confere', produto: 'CH3COI' });
  });
  it('Wilkinson: ativação 0→1→2 fora do anel; anel 3, 4, 5, R e volta a 3 por coordenação do alceno (Fig. 14.22, p. 552)', () => {
    expect(chaves('wilkinson_Rh', false)).toEqual(['0', '1', '2']);
    expect(chaves('wilkinson_Rh', true)).toEqual(['3', '4', '5', 'R']);
    const t = percursoDoCiclo(ciclo('wilkinson_Rh')).transicoes;
    expect(t.map((x) => `${x.de}>${x.para}`)).toEqual(['0>1', '1>2', '2>3', '3>4', '4>5', '5>R', 'R>3']);
    expect(t.every((x) => x.situacao === 'confere')).toBe(true);
  });
  it('hidroformilação e deuteração: a ativação fica fora do anel e a seta de volta confere (p. 546–547)', () => {
    expect(chaves('hidroformilacao_Co', false)).toEqual(['0', '1']);
    expect(chaves('deuteracao_Ta', false)).toEqual(['0', '1']);
    for (const id of ['hidroformilacao_Co', 'deuteracao_Ta']) {
      const t = percursoDoCiclo(ciclo(id)).transicoes;
      expect(t.every((x) => x.situacao === 'confere'), id).toBe(true);
      expect(t[t.length - 1].fechamento).toBe(true);
    }
  });
  it('Wacker: o passo 4 é só esquema (detalhe, sem números) e as setas ficam fora do modelo', () => {
    const p = percursoDoCiclo(ciclo('wacker_Pd'));
    expect(p.nos.find((n) => n.chave === '4')?.detalhe).toBe(true);
    expect(p.nos.filter((n) => n.detalhe)).toHaveLength(1);
    expect(p.transicoes.every((x) => x.situacao === 'fora_do_modelo')).toBe(true);
  });
  it('metátese e Ziegler–Natta: nenhuma seta "confere" (qualitativos)', () => {
    for (const id of ['metatese_Chauvin', 'ziegler_natta_Cossee']) {
      expect(percursoDoCiclo(ciclo(id)).transicoes.some((x) => x.situacao === 'confere'), id).toBe(false);
    }
  });
  it('CONTROLE: com o Δ(CE) da eliminação redutiva trocado para +2, a última seta do Monsanto deixa de conferir', () => {
    const plantados: TipoDeEtapa[] = TIPOS_DE_ETAPA.map((t) => (t.tipo === 'eliminacao_redutiva' ? { ...t, d_CE: 2 } : t));
    const t = percursoDoCiclo(ciclo('monsanto_Rh'), plantados).transicoes;
    expect(t[t.length - 1].situacao).toBe('nao_confere');
  });
});

describe('recontagem das espécies dos ciclos pela Tab. 13.1 (método A, p. 473–474)', () => {
  it.each(CHAVES_RECONTADAS)('%s: CE, EO e NC da conta batem com os dados do ciclo', (k) => {
    const [id, chave] = k.split(':');
    const c = ciclo(id);
    const alvo = chave === 'R' ? c.retorno! : c.passos.find((p) => String(p.n) === chave)!;
    const conta = contaDoPasso(id, chave)!;
    expect(conta.total).toBe(alvo.CE);
    expect(conta.estadoDeOxidacao).toBe(alvo.EO);
    expect(conta.nc).toBe(alvo.NC);
  });
  it('o iodeto do Monsanto aparece como I⁻ na conta (não como Cl⁻)', () => {
    const r = contaDoPasso('monsanto_Rh', '0')!;
    expect(r.parcelas.map((p) => p.rotulo).join(' ')).toContain('I⁻');
    expect(r.parcelas.map((p) => p.rotulo).join(' ')).not.toContain('Cl⁻');
  });
  it('espécie com acila (fora da Tab. 13.1) não tem recontagem', () => {
    expect(contaDoPasso('monsanto_Rh', '3')).toBeNull();
  });
  it('CONTROLE: com a fosfina doando 1 e⁻ (tabela plantada), o Wilkinson deixa de dar 16', () => {
    const plantada: Ligante[] = LIGANTES.map((l) => (l.id === 'PR3' ? { ...l, A: 1 } : l));
    expect(contaDoPasso('wilkinson_Rh', '0', plantada)!.total).not.toBe(16);
  });
});
