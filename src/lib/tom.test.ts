// ============================================================
// tom.test.ts — confere o modelo da TOM contra o LIVRO.
// Fonte: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (página impressa).
// Regra dos dados (bibliógrafo): campo "_livro" = o que o livro afirma (o teste
// cobra o modelo contra ele); campo "_derivado" = o que o modelo deve PRODUZIR
// (o livro não traz; o teste só confere a coerência).
// ============================================================
import { describe, expect, it } from 'vitest';
import {
  ESPECIES,
  niveis,
  preencher,
  preenchimentoCerto,
  ordemDeLigacao,
  contagemDeLigacao,
  magnetismo,
  proximoPasso,
  valoresDeReferencia,
  orbitaisAtomicos,
  ocupacaoAtomica,
  atomos,
  carga,
  temAlternadorDeMistura,
  HIBRIDOS,
  hibrido,
  composicao,
  pQueSobram,
  diferenca2s2p,
  ocupacaoVazia,
  copiarOcupacao,
  totalDeEletrons,
  type Ocupacao,
  paraOAluno,
} from './tom';

describe('ordem de ligação e magnetismo do LIVRO (campos _livro)', () => {
  for (const e of ESPECIES.filter((x) => x.ordem_de_ligacao_livro !== null)) {
    it(`${e.id}: OL = ${e.ordem_de_ligacao_livro} (${e.fonte.slice(0, 60)}…)`, () => {
      expect(ordemDeLigacao(preenchimentoCerto(e.id), e.id)).toBe(e.ordem_de_ligacao_livro);
    });
  }
  for (const e of ESPECIES.filter((x) => x.magnetismo_livro !== null)) {
    it(`${e.id}: ${e.magnetismo_livro}magnético pelo livro`, () => {
      expect(magnetismo(preenchimentoCerto(e.id)).tipo).toBe(e.magnetismo_livro);
    });
  }
  it('casos-chave do contrato: N₂ = 3; O₂ = 2 e para; B₂ = 1 e para; C₂ = 2 e dia (Fig. 5.7, p. 126; p. 127–128)', () => {
    const r = (id: string) => [ordemDeLigacao(preenchimentoCerto(id), id), magnetismo(preenchimentoCerto(id)).tipo];
    expect(r('N2')).toEqual([3, 'dia']);
    expect(r('O2')).toEqual([2, 'para']);
    expect(r('B2')).toEqual([1, 'para']);
    expect(r('C2')).toEqual([2, 'dia']);
  });
  it('elétrons desemparelhados da tabela da Fig. 5.7 (p. 126): Li₂ 0, Be₂ 0, B₂ 2, C₂ 0, N₂ 0, O₂ 2, F₂ 0, Ne₂ 0', () => {
    const fig57: Record<string, number> = { Li2: 0, Be2: 0, B2: 2, C2: 0, N2: 0, O2: 2, F2: 0, Ne2: 0 };
    for (const [id, d] of Object.entries(fig57)) expect(magnetismo(preenchimentoCerto(id)).desemparelhados, id).toBe(d);
  });
  it('CO: quatro pares ligantes e um antiligante, OL 3 (p. 134–135)', () => {
    const c = contagemDeLigacao(preenchimentoCerto('CO'), 'CO');
    expect([c.ligantes, c.antiligantes, c.ordem]).toEqual([8, 2, 3]);
  });
  it('HF: 2px e 2py do F (π) e o σ do 2s ficam não ligantes, OL 1 (Exemplo 5.3, p. 136)', () => {
    const c = contagemDeLigacao(preenchimentoCerto('HF'), 'HF');
    expect([c.ligantes, c.antiligantes, c.naoLigantes, c.ordem]).toEqual([2, 0, 6, 1]);
    expect(niveis('HF').filter((n) => n.tipo === 'nao-ligante').map((n) => n.degenerescencia)).toEqual([1, 2]);
  });
});

describe('valores DERIVADOS (o livro não traz: o modelo os produz)', () => {
  for (const e of ESPECIES) {
    const esperadoOL = e.ordem_de_ligacao_livro ?? e.ordem_de_ligacao_derivado;
    const esperadoMag = e.magnetismo_livro ?? e.magnetismo_derivado;
    it(`${e.id}: o modelo reproduz o valor registrado (OL ${esperadoOL}, ${esperadoMag})`, () => {
      const o = preenchimentoCerto(e.id);
      expect(ordemDeLigacao(o, e.id)).toBe(esperadoOL);
      expect(magnetismo(o).tipo).toBe(esperadoMag);
    });
  }
  it('NO: OL 2,5 e paramagnético (derivado; o termo ²Π do CRC, p. 9-83, corrobora 1 desemparelhado)', () => {
    const o = preenchimentoCerto('NO');
    expect(ordemDeLigacao(o, 'NO')).toBe(2.5);
    expect(magnetismo(o).desemparelhados).toBe(1);
    expect(valoresDeReferencia('NO').ordem.origem).toBe('derivado');
  });
  it('a tela sabe a origem de cada valor (livro × derivado × sem dado)', () => {
    expect(valoresDeReferencia('O2').ordem.origem).toBe('livro');
    expect(valoresDeReferencia('He2+').ordem).toEqual({ valor: 0.5, origem: 'derivado' });
    expect(valoresDeReferencia('O2+').magnetismo).toEqual({ valor: 'para', origem: 'derivado' });
  });
  it('comprimento de ligação null (Be₂, Ne₂, He₂⁺) é tratado como "sem dado", sem quebrar', () => {
    for (const id of ['Be2', 'Ne2', 'He2+']) expect(valoresDeReferencia(id).comprimento).toEqual({ pm: null, origem: null });
    expect(valoresDeReferencia('O2+').comprimento).toEqual({ pm: 111.6, origem: 'Miessler' });
    expect(valoresDeReferencia('N2').comprimento.origem).toBe('CRC');
  });
});

describe('ordem dos OM e o alternador de mistura s–p (Fig. 5.7, p. 126)', () => {
  const ordem = (id: string, m?: boolean) => niveis(id, m).map((n) => n.id);
  it('Li₂ a N₂: π2p abaixo de σ2p; O₂ a Ne₂: σ2p abaixo de π2p', () => {
    for (const id of ['Li2', 'Be2', 'B2', 'C2', 'N2']) expect(ordem(id).indexOf('π2p')).toBeLessThan(ordem(id).indexOf('σ2p'));
    for (const id of ['O2', 'F2', 'Ne2']) expect(ordem(id).indexOf('σ2p')).toBeLessThan(ordem(id).indexOf('π2p'));
  });
  it('o alternador troca só π2p e σ2p, e o padrão é o do livro', () => {
    expect(ordem('N2', false)).toEqual(['σ2s', 'σ*2s', 'σ2p', 'π2p', 'π*2p', 'σ*2p']);
    expect(ordem('O2', true)).toEqual(['σ2s', 'σ*2s', 'π2p', 'σ2p', 'π*2p', 'σ*2p']);
    expect(ordem('N2', true)).toEqual(ordem('N2'));
    expect(ordem('O2', false)).toEqual(ordem('O2'));
  });
  it('B₂ SEM mistura s–p seria diamagnético (é o argumento do livro, p. 127)', () => {
    expect(magnetismo(preenchimentoCerto('B2', false)).tipo).toBe('dia');
    expect(magnetismo(preenchimentoCerto('B2', true)).tipo).toBe('para');
  });
  it('a ordem de ligação não depende da mistura (só a ordem dos OM ligantes muda)', () => {
    for (const id of ['B2', 'C2', 'N2', 'O2']) {
      expect(ordemDeLigacao(preenchimentoCerto(id, false), id, false)).toBe(ordemDeLigacao(preenchimentoCerto(id, true), id, true));
    }
  });
  it('só homonucleares do 2º período têm alternador (NO tem mistura_sp null; H₂ não tem 2p)', () => {
    expect(temAlternadorDeMistura('N2')).toBe(true);
    expect(temAlternadorDeMistura('NO')).toBe(false);
    expect(temAlternadorDeMistura('CO')).toBe(false);
    expect(temAlternadorDeMistura('H2')).toBe(false);
    expect(niveis('NO', true).map((n) => n.id)).toEqual(niveis('NO').map((n) => n.id));
  });
  it('tipos e degenerescência: σ é único, π é duplo; asterisco = antiligante', () => {
    const o2 = niveis('O2');
    expect(o2.map((n) => n.degenerescencia)).toEqual([1, 1, 1, 2, 2, 1]);
    expect(o2.map((n) => n.tipo)).toEqual(['ligante', 'antiligante', 'ligante', 'ligante', 'antiligante', 'antiligante']);
    expect(niveis('CO').map((n) => n.tipo)).toEqual(['ligante', 'antiligante', 'ligante', 'ligante', 'antiligante', 'antiligante']);
  });
});

describe('regras de preenchimento (p. 123): Pauli e Aufbau são erro; Hund é aviso', () => {
  const vazio = (id: string) => ocupacaoVazia(niveis(id));
  it('CONTROLE PLANTADO: 3 elétrons no mesmo orbital geram erro de Pauli', () => {
    const o = vazio('H2');
    o['σ1s'][0] = [1, -1, 1];
    const c = preencher('H2', o);
    expect(c.erros.map((e) => e.regra)).toContain('pauli');
    expect(c.completo).toBe(false);
  });
  it('dois elétrons de mesmo spin no mesmo orbital: erro de Pauli', () => {
    const o = vazio('H2');
    o['σ1s'][0] = [1, 1];
    expect(preencher('H2', o).erros[0].regra).toBe('pauli');
  });
  it('elétron em π*2p com σ2p vazio: erro de Aufbau', () => {
    const o = vazio('O2');
    o['σ2s'][0] = [1, -1];
    o['π*2p'][0] = [1, 0];
    const c = preencher('O2', o);
    expect(c.erros.map((e) => e.regra)).toContain('aufbau');
  });
  it('O₂ com os dois elétrons π* emparelhados num só orbital: aviso de Hund (não erro)', () => {
    const o = copiarOcupacao(preenchimentoCerto('O2'));
    o['π*2p'] = [[1, -1], [0, 0]];
    const c = preencher('O2', o);
    expect(c.erros).toEqual([]);
    expect(c.avisos.map((a) => a.regra)).toEqual(['hund']);
    expect(magnetismo(o).tipo).toBe('dia'); // o erro também ensina: emparelhar "apagaria" o paramagnetismo
  });
  it('spins desemparelhados antiparalelos (↑ e ↓) em π*: aviso de Hund', () => {
    const o = copiarOcupacao(preenchimentoCerto('O2'));
    o['π*2p'] = [[1, 0], [-1, 0]];
    expect(preencher('O2', o).avisos[0].regra).toBe('hund');
  });
  it('elétrons a mais: erro de contagem', () => {
    const h2 = copiarOcupacao(preenchimentoCerto('H2'));
    h2['σ*1s'][0] = [1, 0];
    expect(preencher('H2', h2).erros.map((e) => e.regra)).toContain('contagem');
  });
  it('o preenchimento certo de TODAS as espécies passa sem erro nem aviso', () => {
    for (const e of ESPECIES) {
      const c = preencher(e.id, preenchimentoCerto(e.id));
      expect(c.completo, e.id).toBe(true);
      expect(totalDeEletrons(preenchimentoCerto(e.id))).toBe(e.eletrons_de_valencia);
    }
  });
});

describe('modo guiado: o próximo passo', () => {
  it('seguindo os passos a partir do vazio chega ao preenchimento certo (O₂)', () => {
    let o: Ocupacao = ocupacaoVazia(niveis('O2'));
    let passos = 0;
    for (let p = proximoPasso('O2', o); p; p = proximoPasso('O2', o)) {
      o = copiarOcupacao(o);
      o[p.nivel][p.orbital][p.vaga] = p.valor;
      if (++passos > 50) throw new Error('não terminou');
    }
    expect(passos).toBe(12);
    expect(preencher('O2', o).completo).toBe(true);
  });
  it('em π*2p do O₂ o passo cita a regra de Hund', () => {
    const o = copiarOcupacao(preenchimentoCerto('O2'));
    o['π*2p'] = [[1, 0], [0, 0]];
    const p = proximoPasso('O2', o)!;
    expect([p.nivel, p.orbital, p.valor]).toEqual(['π*2p', 1, 1]);
    expect(p.texto).toMatch(/Hund/);
  });
  it('elétron fora do lugar: o passo manda tirar', () => {
    const o = ocupacaoVazia(niveis('H2'));
    o['σ*1s'][0] = [1, 0];
    expect(proximoPasso('H2', o)!.acao).toBe('colocar'); // primeiro falta o σ1s
    const cheio = copiarOcupacao(preenchimentoCerto('H2'));
    cheio['σ*1s'][0] = [1, 0];
    expect(proximoPasso('H2', cheio)!.acao).toBe('tirar');
  });
});

describe('orbitais atômicos (colunas laterais)', () => {
  it('átomos e carga', () => {
    expect(atomos('O2-')).toEqual(['O', 'O']);
    expect(atomos('CO')).toEqual(['C', 'O']);
    expect(atomos('HF')).toEqual(['H', 'F']);
    expect(carga('O2+')).toBe(1);
    expect(carga('O2-')).toBe(-1);
    expect(carga('N2')).toBe(0);
  });
  it('energias da Tabela 5.2 (p. 133) aparecem nos orbitais atômicos', () => {
    const co = orbitaisAtomicos('CO');
    expect(co.find((a) => a.atomo === 'O' && a.rotulo === '2p')!.energia_eV).toBe(-15.85);
    expect(co.find((a) => a.atomo === 'C' && a.rotulo === '2s')!.energia_eV).toBe(-19.43);
  });
  it('heteronuclear: o orbital do átomo mais eletronegativo fica mais baixo (p. 132–133)', () => {
    const co = orbitaisAtomicos('CO');
    const alt = (s: string, o: string) => co.find((a) => a.atomo === s && a.rotulo === o)!.energia;
    expect(alt('O', '2p')).toBeLessThan(alt('C', '2p'));
    const hf = orbitaisAtomicos('HF');
    expect(hf.find((a) => a.atomo === 'F' && a.rotulo === '2p')!.energia).toBeLessThan(hf.find((a) => a.atomo === 'H')!.energia);
  });
  it('as linhas de correlação ligam a OM que existem; 2s → σ2s/σ*2s', () => {
    for (const e of ESPECIES) {
      const ids = new Set(niveis(e.id).map((n) => n.id));
      for (const ao of orbitaisAtomicos(e.id)) for (const l of ao.ligadoA!) expect(ids.has(l), `${e.id} ${ao.id} → ${l}`).toBe(true);
    }
    expect(orbitaisAtomicos('N2').find((a) => a.rotulo === '2s')!.ligadoA).toEqual(['σ2s', 'σ*2s']);
  });
  it('átomos neutros: O 2s² 2p⁴ (Hund) e C 2s² 2p²', () => {
    const o = ocupacaoAtomica('CO');
    const aos = orbitaisAtomicos('CO');
    const n = (s: string, orb: string) => totalDeEletrons({ x: o[aos.find((a) => a.atomo === s && a.rotulo === orb)!.id] });
    expect([n('C', '2s'), n('C', '2p'), n('O', '2s'), n('O', '2p')]).toEqual([2, 2, 2, 4]);
  });
});

describe('dados de apoio', () => {
  it('diferença 2s–2p da Tabela 5.2 bate com a citada no texto (p. 128), a menos do arredondamento', () => {
    // o texto dá B 5,7; a tabela dá 14,05 − 8,30 = 5,75 (o livro arredondou para baixo): tolerância de 0,06 eV
    const citada = { B: 5.7, C: 8.8, N: 12.4, F: 21.5 };
    for (const [s, v] of Object.entries(citada)) expect(Math.abs(diferenca2s2p(s)! - v), s).toBeLessThan(0.06);
  });
  it('hibridização: número de orbitais = soma dos orbitais atômicos; p que sobram para π', () => {
    for (const h of HIBRIDOS) {
      const c = composicao(h);
      expect(c.s + c.p + c.d).toBe(h.numero_de_orbitais);
    }
    expect([pQueSobram(hibrido('sp')), pQueSobram(hibrido('sp2')), pQueSobram(hibrido('sp3'))]).toEqual([2, 1, 0]);
  });
  it('sp³d e sp³d² trazem o aviso de rigor (não explicar expansão do octeto por orbitais d)', () => {
    for (const id of ['sp3d', 'sp3d2']) expect(hibrido(id).aviso_de_rigor).toMatch(/NÃO|Mesmo aviso/);
  });
});

describe('paraOAluno', () => {
  it('troca marcas de trabalho por frases simples', () => {
    expect(paraOAluno('Be₂ não consta [PENDENTE_FONTE]')).toBe('Be₂ não consta (ainda sem fonte de livro para isto)');
    expect(paraOAluno('DERIVADA por analogia com CO [PENDENTE_FONTE: confirmar em outro livro].')).toBe('Derivada por analogia com CO (ainda sem fonte de livro para isto).');
  });
  it('controle plantado: não deixa a marca crua passar', () => {
    expect(paraOAluno('x [PENDENTE_FONTE y]')).not.toContain('PENDENTE_FONTE');
  });
  it('aceita vazio', () => expect(paraOAluno(undefined)).toBe(''));
});

