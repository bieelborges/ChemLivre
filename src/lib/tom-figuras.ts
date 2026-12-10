// ============================================================
// tom-figuras.ts — MODELO PURO das figuras do módulo 4 (TLV e TOM), formato "visual primeiro".
//
// O tom.ts guarda as regras da TOM (níveis, Aufbau/Pauli/Hund, ordem de ligação). Este arquivo guarda o que
// as FIGURAS precisam além disso: o texto do cartão de cada nível, HOMO/LUMO, a estrutura de Lewis do
// contraste com o O₂, os valores "com fonte" da grade de diatômicas, as energias dos orbitais atômicos
// e a matemática da animação de sobreposição.
//
// Regra de ouro (igual à do tom.ts): nenhum número químico é digitado aqui. Os valores vêm de
// src/data/tlv-e-tom.json (bibliógrafo, com fonte e página). O que é só matemática (as funções dos
// orbitais, a integral de sobreposição) é calculado; o que é esquema (a curva de energia × distância)
// é chamado de esquema e não tem unidade.
// ============================================================
import dados from '../data/tlv-e-tom.json';
import {
  especie as buscarEspecie,
  niveis,
  preenchimentoCerto,
  contagemDeLigacao,
  magnetismo,
  valoresDeReferencia,
  eletronsDeValenciaDoAtomo,
  atomos,
  carga,
  type Especie,
  type Nivel,
  type Ocupacao,
} from './tom';
import { eletronsNoNivel, eletronsNoOrbital } from './diagrama-energia';
import { FUNCOES_ATOMICAS, ORBITAIS, type Funcao } from './tom-orbitais';
import { tamanhoDaCasa } from './estrutura-atomica';

const comoEspecie = (e: string | Especie) => (typeof e === 'string' ? buscarEspecie(e) : e);

// ============================================================
// 1. O CARTÃO DE UM NÍVEL (âncora: clicar no rótulo do nível)
// ============================================================
export interface InfoDoNivel {
  titulo: string;
  /** frase curta sobre o tipo (ligante, antiligante, não ligante), com página */
  tipo: string;
  /** id do orbital em ORBITAIS (tom-orbitais.ts) para desenhar o corte; null = não há forma calculada */
  corte: string | null;
  /** texto extra do livro (ex.: "2px, 2py do F, não ligantes") */
  detalhe?: string;
}

/** O que o cartão diz de cada tipo de orbital molecular (Miessler, 5ª ed., p. 118–122). */
export const TEXTO_DO_TIPO: Record<Nivel['tipo'], string> = {
  ligante:
    'Ligante: energia mais baixa que a dos orbitais atômicos que o formam; a densidade eletrônica se acumula entre os núcleos (Miessler, p. 118–120).',
  antiligante:
    'Antiligante: energia mais alta que a dos orbitais atômicos; tem um plano nodal entre os núcleos. Ele existe mesmo vazio e, quando ocupado, enfraquece a ligação (Miessler, p. 118–120).',
  'nao-ligante':
    'Não ligante: não encontrou parceiro de simetria e energia compatíveis; fica com a energia do orbital atômico de origem (Miessler, p. 120–122).',
};

/** Texto do cartão do nível. O corte só existe para os OM das homonucleares (no catálogo de formas). */
export function infoDoNivel(n: Nivel): InfoDoNivel {
  return {
    titulo: n.rotulo,
    tipo: TEXTO_DO_TIPO[n.tipo],
    corte: n.simbolo in ORBITAIS ? n.simbolo : null,
    detalhe: n.detalhe,
  };
}

// ============================================================
// 2. HOMO e LUMO
// ============================================================
/**
 * HOMO = nível ocupado mais alto; LUMO = nível TOTALMENTE vazio mais baixo acima dele.
 * (Num nível semipreenchido, como o π*2p do O₂, o HOMO é esse nível e o LUMO é o seguinte vazio.)
 * Os níveis devem vir do tom.ts (energia = posição na fila).
 */
export function homoLumo(lista: Nivel[], ocupacao: Ocupacao): { homo: string | null; lumo: string | null } {
  const ordem = [...lista].sort((a, b) => a.energia - b.energia);
  let homo: Nivel | null = null;
  for (const n of ordem) if (eletronsNoNivel(ocupacao[n.id]) > 0) homo = n;
  const lumo = ordem.find((n) => (!homo || n.energia > homo.energia) && eletronsNoNivel(ocupacao[n.id]) === 0) ?? null;
  return { homo: homo?.id ?? null, lumo: lumo?.id ?? null };
}

// ============================================================
// 3. HETERONUCLEARES: QUEM CONTRIBUI MAIS PARA CADA OM (qualitativo)
// ============================================================
/**
 * Escala de 5 passos, sem número: o livro dá só a ideia ("o orbital atômico mais próximo em energia contribui
 * mais", Miessler, p. 133), nunca o coeficiente. A figura mostra uma régua com o marcador nesta posição.
 *  -2 = só do átomo A · −1 = mais de A · 0 = igual · +1 = mais de B · +2 = só de B
 */
export type Peso = -2 | -1 | 0 | 1 | 2;
export interface Contribuicao {
  peso: Peso;
  /** por que, com página */
  porque: string;
}
// A = primeiro átomo da fórmula (C no CO, H no HF); B = o segundo (O, F).
// Leitura do Miessler, 5ª ed.: CO p. 134–135 (Fig. 5.13); HF Exemplo 5.3, p. 136; regra geral p. 133 e 135.
export const CONTRIBUICOES: Record<string, Record<string, Contribuicao>> = {
  CO: {
    '2σ': { peso: 1, porque: 'Mais do 2s do O, o orbital atômico mais próximo dele em energia (p. 135).' },
    '2σ*': { peso: -1, porque: 'Mais do 2s do C; o 2pz do O também contribui, e o livro avisa que esta forma não é fácil de prever (p. 135).' },
    '1π': { peso: 1, porque: 'Lóbulos maiores do lado do O, mais eletronegativo (p. 135).' },
    '3σ': { peso: -1, porque: 'HOMO com lóbulo grande no C: recebe o 2s e o 2pz do C e só o 2pz do O (p. 135). É por isso que o CO se liga a metais pelo C.' },
    '1π*': { peso: -1, porque: 'LUMO com lóbulos maiores no C (p. 135).' },
    '3σ*': { peso: -1, porque: 'O livro não descreve este orbital; pela regra geral, o antiligante se parece com o orbital atômico mais alto, o do C (p. 135).' },
  },
  HF: {
    'σ(2s do F, quase não ligante)': { peso: 2, porque: 'O 2s do F está mais de 26 eV abaixo do 1s do H: quase não interage e fica no F (Exemplo 5.3, p. 136).' },
    σ: { peso: 1, porque: 'Ligante do 1s do H com o 2pz do F; parece-se mais com o orbital mais baixo, o do F (p. 135–136).' },
    'π (2px, 2py do F, não ligantes)': { peso: 2, porque: 'O 2px e o 2py do F não têm parceiro de simetria no H: pares isolados do F (Exemplo 5.3, p. 136).' },
    'σ*': { peso: -1, porque: 'Antiligante: parece-se mais com o orbital mais alto, o 1s do H (p. 135–136).' },
  },
};

/** A contribuição qualitativa de um OM de heteronuclear; null se a espécie ou o nível não tiverem leitura do livro. */
export function contribuicao(especieId: string, nivelId: string): (Contribuicao & { a: string; b: string }) | null {
  const c = CONTRIBUICOES[especieId]?.[nivelId];
  if (!c) return null;
  const [a, b] = atomos(especieId);
  return { ...c, a, b };
}

// ============================================================
// 4. ESTRUTURA DE LEWIS (cena "O₂: Lewis × TOM")
// ============================================================
/**
 * Lewis de uma diatômica homonuclear neutra, contando pares: ligações = ordem de ligação do livro e o resto dos
 * elétrons de valência de cada átomo em pares isolados: (valência − ligações) / 2. O₂: (6 − 2)/2 = 2 pares; N₂: 1.
 * Na estrutura de Lewis todos os elétrons ficam em PARES: por isso ela prevê molécula diamagnética (Miessler, p. 122 e 128).
 * Devolve null quando a conta não fecha em pares inteiros (íons, OL fracionária, heteronuclear).
 */
export function lewisDiatomica(e: string | Especie): { ligacoes: number; paresIsolados: number; desemparelhados: 0 } | null {
  const esp = comoEspecie(e);
  const [a, b] = atomos(esp);
  const ol = esp.ordem_de_ligacao_livro;
  if (a !== b || carga(esp) !== 0 || ol === null || !Number.isInteger(ol) || ol < 1) return null;
  const pares = (eletronsDeValenciaDoAtomo(a) - ol) / 2;
  if (!Number.isInteger(pares) || pares < 0) return null;
  return { ligacoes: ol, paresIsolados: pares, desemparelhados: 0 };
}

// ============================================================
// 5. VALORES COM FONTE (para mapas: o que não tem fonte NUNCA vira valor)
// ============================================================
export interface ValorComFonte<T> {
  valor: T | null;
  /** de onde veio, para o cartão (vazio quando não há valor) */
  fonte: string;
}

/** Ordem de ligação só quando o LIVRO a afirma (derivada = sem dado no mapa; o cartão pode dizer a derivada à parte). */
export function ordemComFonte(e: string | Especie): ValorComFonte<number> {
  const esp = comoEspecie(e);
  return esp.ordem_de_ligacao_livro !== null ? { valor: esp.ordem_de_ligacao_livro, fonte: esp.fonte } : { valor: null, fonte: '' };
}

/**
 * Magnetismo com fonte: primeiro o que o livro afirma; senão, o estado fundamental medido (CRC, tabela de diatômicas):
 * singleto = nenhum elétron desemparelhado (diamagnético); dubleto e tripleto = 1 e 2 desemparelhados (paramagnético).
 * Sem nenhum dos dois: sem dado.
 */
export function magnetismoComFonte(e: string | Especie): ValorComFonte<'para' | 'dia'> & { origem: 'livro' | 'CRC' | null } {
  const esp = comoEspecie(e);
  if (esp.magnetismo_livro) return { valor: esp.magnetismo_livro, fonte: esp.fonte, origem: 'livro' };
  const termo = esp.estado_fundamental_crc ?? '';
  const pagina = esp.fonte_comprimento?.match(/p\. 9-\d+/)?.[0];
  const crc = `estado fundamental ${termo.split(' ')[0]} (CRC Handbook, 84ª ed.${pagina ? `, ${pagina}` : ''})`;
  if (/singleto/.test(termo)) return { valor: 'dia', fonte: crc, origem: 'CRC' };
  if (/dubleto|tripleto/.test(termo)) return { valor: 'para', fonte: crc, origem: 'CRC' };
  return { valor: null, fonte: '', origem: null };
}

/** Comprimento de ligação: CRC primeiro, senão o do Miessler (o cartão avisa qual); null = nenhuma fonte traz. */
export function comprimentoComFonte(e: string | Especie): ValorComFonte<number> & { origem: 'CRC' | 'Miessler' | null } {
  const esp = comoEspecie(e);
  const r = valoresDeReferencia(esp).comprimento;
  return { valor: r.pm, origem: r.origem, fonte: r.pm === null ? '' : (esp.fonte_comprimento ?? '') };
}

/** Configuração dos OM no estado fundamental, em texto ("(σ2s)² (σ*2s)² (π2p)⁴ …"), pela ordem do livro. */
export function configuracaoOM(e: string | Especie): string {
  const esp = comoEspecie(e);
  const oc = preenchimentoCerto(esp);
  const sobrescrito = (n: number) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
  return niveis(esp)
    .map((n) => ({ n, q: eletronsNoNivel(oc[n.id]) }))
    .filter((x) => x.q > 0)
    .map((x) => `(${x.n.rotulo})${sobrescrito(x.q)}`)
    .join(' ');
}

/** Resumo do estado fundamental pelas regras (para o mini-diagrama e o cartão). */
export function estadoFundamental(e: string | Especie) {
  const esp = comoEspecie(e);
  const lista = niveis(esp);
  const oc = preenchimentoCerto(esp);
  return { niveis: lista, ocupacao: oc, contagem: contagemDeLigacao(oc, lista), magnetismo: magnetismo(oc) };
}

// ============================================================
// 6. ENERGIAS DOS ORBITAIS ATÔMICOS (cena "mistura s–p")
// ============================================================
export interface PontoOA {
  simbolo: string;
  Z: number;
  orbital: '2s' | '2p';
  eV: number;
}
/** Pontos 2s e 2p de Li a Ne (Miessler, Tabela 5.2, p. 133). Orbital sem valor na tabela não vira ponto. */
export function pontosDosOrbitaisAtomicos(): PontoOA[] {
  const saida: PontoOA[] = [];
  for (const el of dados.energias_orbitais_atomicos.elementos) {
    for (const orb of ['2s', '2p'] as const) {
      const v = (el as Record<string, unknown>)[`e_${orb}`];
      if (typeof v === 'number') saida.push({ simbolo: el.simbolo, Z: el.Z, orbital: orb, eV: v });
    }
  }
  return saida;
}
export const FONTE_ENERGIAS_OA = dados.energias_orbitais_atomicos.fonte;

/** Raio de um ponto (px), de RAIO_MINIMO a RAIO_MAXIMO, linear no valor (o menor valor = o menor ponto). */
export const RAIO_MINIMO = 6;
export const RAIO_MAXIMO = 30;
export function raiosDosPontos(valores: (number | null)[]): (number | null)[] {
  const v = valores.filter((x): x is number => x !== null && Number.isFinite(x));
  if (!v.length) return valores.map(() => null);
  const min = Math.min(...v);
  const max = Math.max(...v);
  return valores.map((x) => (x === null ? null : max === min ? RAIO_MAXIMO : RAIO_MINIMO + ((RAIO_MAXIMO - RAIO_MINIMO) * (x - min)) / (max - min)));
}

// ============================================================
// 7. SOBREPOSIÇÃO DE DOIS ORBITAIS (cena "formação de OM")
// ============================================================
/**
 * Os quatro pares da animação. O eixo da ligação é z; o átomo A fica em z = −R/2 e o B em z = +R/2.
 * Convenção de sinal (escolhida para a SOMA ser sempre a combinação ligante, como o aluno espera):
 * o pz de B aponta para −z, isto é, para A. O sinal global de um orbital é arbitrário, então isto não
 * muda nada na física; só deixa "+ com +" virar ligante também no par pz–pz (Miessler, p. 119–121).
 */
export type Par = 'ss' | 'pzpz' | 'pxpx' | 'pzpx';
export interface InfoDoPar {
  nome: string;
  /** os dois orbitais atômicos (chaves de FUNCOES_ATOMICAS) */
  a: keyof typeof FUNCOES_ATOMICAS;
  b: keyof typeof FUNCOES_ATOMICAS;
  /** o B aponta para A? (só no pz–pz) */
  inverteB: boolean;
  /** simetria do OM formado; null = não combinam */
  simetria: 'σ' | 'π' | null;
  /** fator da integral no ângulo em torno do eixo: 2π (σ), π (π, pela média de cos²) ou 0 (simetria incompatível) */
  fatorAngular: number;
  /** meia aresta da janela de desenho (a₀) */
  L: number;
  /** fração do maior |ψ| desenhada (como no catálogo de formas) */
  fracao: number;
}
export const PARES: Record<Par, InfoDoPar> = {
  ss: { nome: 's + s', a: '1s', b: '1s', inverteB: false, simetria: 'σ', fatorAngular: 2 * Math.PI, L: 6, fracao: 0.15 },
  pzpz: { nome: 'pz + pz', a: '2pz', b: '2pz', inverteB: true, simetria: 'σ', fatorAngular: 2 * Math.PI, L: 18, fracao: 0.2 },
  pxpx: { nome: 'px + px', a: '2px', b: '2px', inverteB: false, simetria: 'π', fatorAngular: Math.PI, L: 18, fracao: 0.2 },
  pzpx: { nome: 'pz + px', a: '2pz', b: '2px', inverteB: false, simetria: null, fatorAngular: 0, L: 18, fracao: 0.2 },
};

/**
 * Raio de Bohr a₀ em pm (CODATA 2018, NIST: https://physics.nist.gov/cgi-bin/cuu/Value?bohrrada0).
 * Serve só para converter o comprimento do H₂ (pm, do JSON) para a₀, a unidade das funções.
 */
export const RAIO_DE_BOHR_PM = 52.9177210903;

const memoDistancia = new Map<Par, number>();
/**
 * Distância "de ligação" do desenho (a₀), sem número digitado:
 *  - s + s: as funções 1s com Z = 1 SÃO as do hidrogênio, então usamos o comprimento real do H₂ (CRC, no JSON);
 *  - pares de 2p: a distância em que a sobreposição pz–pz é MÁXIMA (calculada; Z = 1, então é uma molécula
 *    "de mentira", maior que as reais). Os três pares de 2p usam a mesma, para a comparação ser justa.
 */
export function distanciaDoDesenho(par: Par): number {
  const guardada = memoDistancia.get(par);
  if (guardada !== undefined) return guardada;
  let d: number;
  if (par === 'ss') {
    const h2 = comprimentoComFonte('H2').valor;
    if (h2 === null) throw new Error('Falta o comprimento do H₂ em tlv-e-tom.json');
    d = h2 / RAIO_DE_BOHR_PM;
  } else {
    let melhor = { R: 0, S: -Infinity };
    for (let R = 2; R <= 16; R += 0.25) {
      const S = integralDeSobreposicao('pzpz', R, 100);
      if (S > melhor.S) melhor = { R, S };
    }
    d = melhor.R;
  }
  memoDistancia.set(par, d);
  return d;
}

/** As duas funções atômicas do par, já nos seus núcleos, para a distância R (a₀). */
export function funcoesDoPar(par: Par, R: number): { A: Funcao; B: Funcao } {
  const p = PARES[par];
  const fa = FUNCOES_ATOMICAS[p.a];
  const fb = FUNCOES_ATOMICAS[p.b];
  const s = p.inverteB ? -1 : 1;
  return {
    A: (x, y, z) => fa(x, y, z + R / 2),
    // inverter o pz de B = espelhá-lo no plano do próprio núcleo: o pz só troca de sinal
    B: (x, y, z) => s * fb(x, y, z - R / 2),
  };
}

/** A combinação ψA + sinal·ψB (sinal +1 = soma, −1 = diferença), sem normalizar: o desenho é qualitativo. */
export function combinacao(par: Par, R: number, sinal: 1 | -1): Funcao {
  const { A, B } = funcoesDoPar(par, R);
  return (x, y, z) => A(x, y, z) + sinal * B(x, y, z);
}

/**
 * Combinação NORMALIZADA (revisão de 09/12/2026, achado 3). Sem normalizar, ψA − ψB parece "pequena" perto de ψA + ψB
 * só porque a soma tem mais "massa": a integral de (ψA ± ψB)² vale 2 ± 2S. Dividindo por √(2 ± 2S), as duas passam a ter
 * integral 1 e o desenho compara FORMAS, não tamanhos. Sem isso, o σ* parecia "pequeno", e o livro diz o contrário: ele
 * desestabiliza mais do que o σ estabiliza (Miessler, p. 118, nota I). S vem de `integralDeSobreposicao`, calculada (não é dado medido).
 * Para S = 0 (par sem simetria compatível) as duas ficam divididas por √2.
 */
export function fatorDeNormalizacao(S: number, sinal: 1 | -1): number {
  const n = 2 + 2 * sinal * S;
  if (!(n > 0)) throw new Error('Combinação nula: as duas funções são a mesma (S = ±1).');
  return 1 / Math.sqrt(n);
}
export function combinacaoNormalizada(par: Par, R: number, sinal: 1 | -1, S = integralDeSobreposicao(par, R)): Funcao {
  const f = combinacao(par, R, sinal);
  const k = fatorDeNormalizacao(S, sinal);
  return (x, y, z) => k * f(x, y, z);
}

/**
 * Integral de sobreposição S = ∫ ψA ψB dV, calculada numericamente (regra do ponto médio) em coordenadas
 * cilíndricas em torno do eixo z. Como ψA·ψB só depende do ângulo φ por cos²φ (π) ou por nada (σ), a parte
 * angular sai exata no `fatorAngular`; sobra uma integral dupla em ρ e z. Funções hidrogenoides com Z = 1,
 * distâncias em a₀: é matemática, não um dado medido. S = 0 quer dizer "não combinam" (simetria incompatível).
 */
export function integralDeSobreposicao(par: Par, R: number, passos = 260): number {
  const p = PARES[par];
  if (p.fatorAngular === 0) return 0;
  const { A, B } = funcoesDoPar(par, R);
  const alcance = p.a === '1s' ? 14 : 34; // onde a função já é praticamente zero
  const hr = alcance / passos;
  const z0 = -R / 2 - alcance;
  const z1 = R / 2 + alcance;
  const nz = Math.ceil((z1 - z0) / hr);
  const hz = (z1 - z0) / nz;
  let soma = 0;
  for (let i = 0; i < passos; i++) {
    const rho = (i + 0.5) * hr;
    for (let k = 0; k < nz; k++) {
      const z = z0 + (k + 0.5) * hz;
      // em φ = 0 o ponto é (ρ, 0, z): o fator cos²φ do π já está no fatorAngular
      soma += A(rho, 0, z) * B(rho, 0, z) * rho;
    }
  }
  return soma * hr * hz * p.fatorAngular;
}

/**
 * Curva de energia × distância, ESQUEMÁTICA (forma de Morse, sem unidade). Ligante: poço com mínimo na distância
 * de ligação do desenho; antiligante: só repulsiva. Não é cálculo nem dado: a figura diz "esquema".
 */
export function energiaEsquematica(R: number, Re: number, tipo: 'ligante' | 'antiligante', largura = 1.2): number {
  const x = Math.exp(-(R - Re) / largura);
  return tipo === 'ligante' ? (1 - x) ** 2 - 1 : x;
}

// ============================================================
// 8. GRADE DE DIATÔMICAS (mapa de valores)
// ============================================================
export type Grandeza = 'comprimento' | 'ordem' | 'magnetismo';
export const ESPECIES_DA_GRADE = ['H2', 'Li2', 'Be2', 'B2', 'C2', 'N2', 'O2+', 'O2', 'O2-', 'F2', 'Ne2'];

/** Valor numérico de cada espécie para a grandeza (magnetismo: 1 = para, 0 = dia). null = sem dado com fonte. */
// Escala do TAMANHO da grade com escopo (revisão de 09/12/2026, achado 11). Com todas as espécies, o Li₂ (267 pm) fixa o
// máximo e o bloco p (110–141 pm) fica espremido na faixa de baixo. No escopo 'bloco-p', a escala vai só de B₂ a F₂ e dos
// íons do O₂; as demais (H₂, Li₂) ficam "fora da escala": sem tamanho comparável, e a tela diz isso (não é "sem dado").
export const ESCOPO_BLOCO_P = ['B2', 'C2', 'N2', 'O2+', 'O2', 'O2-', 'F2'];
export type EscopoDaEscala = 'bloco-p' | 'todas';
export function tamanhosComEscopo(
  ids: string[],
  comprimentos: (number | null)[],
  escopo: EscopoDaEscala,
): { tamanhos: (number | null)[]; fora: boolean[] } {
  const dentro = (id: string) => escopo === 'todas' || ESCOPO_BLOCO_P.includes(id);
  // só os que estão dentro entram no cálculo do mínimo e do máximo
  const tamanhos = tamanhoDaCasa(comprimentos.map((c, i) => (dentro(ids[i]!) ? c : null)));
  // "fora" = tem comprimento com fonte, mas ficou de fora da escala escolhida
  const fora = ids.map((id, i) => !dentro(id) && comprimentos[i] !== null);
  return { tamanhos, fora };
}

export function valoresDaGrade(ids: string[], g: Grandeza): (number | null)[] {
  return ids.map((id) => {
    if (g === 'comprimento') return comprimentoComFonte(id).valor;
    if (g === 'ordem') return ordemComFonte(id).valor;
    const m = magnetismoComFonte(id).valor;
    return m === null ? null : m === 'para' ? 1 : 0;
  });
}

/** Quantos elétrons desemparelhados o estado fundamental tem pelas regras (para o cartão; o mapa usa a fonte). */
export const desemparelhadosPelasRegras = (id: string) => {
  const oc = preenchimentoCerto(id);
  return Object.values(oc).reduce((t, orbs) => t + orbs.filter((o) => eletronsNoOrbital(o) === 1).length, 0);
};

// ============================================================
// 9. AUXILIARES DE DESENHO DA SOBREPOSIÇÃO (versão leve, SVG)
// ============================================================
/**
 * Na figura, o eixo da ligação (z) fica na HORIZONTAL e o x na vertical. O traçador de contornos (tom-orbitais.ts)
 * lê a função no plano xz como F(u, 0, v), com u na horizontal; então trocamos x e z: F(a, b, c) = f(c, b, a).
 */
export const noPlanoDaFigura = (f: Funcao): Funcao => (a, b, c) => f(c, b, a);

/** Faixa de distâncias do controle (a₀): perto o bastante para fundir, longe o bastante para "não se enxergarem". */
export function faixaDeDistancia(par: Par): { min: number; max: number } {
  return par === 'ss' ? { min: 0.4, max: 6 } : { min: 2, max: 16 };
}

/** Maior |ψ| do orbital atômico ISOLADO no plano da figura: o limite do contorno é uma fração dele (igual para soma e diferença). */
export function limiteDoContorno(par: Par, n = 80): number {
  const p = PARES[par];
  const f = FUNCOES_ATOMICAS[p.a];
  let m = 0;
  const h = (2 * p.L) / n;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) m = Math.max(m, Math.abs(f(-p.L + i * h, 0, -p.L + j * h)));
  return p.fracao * m;
}

/**
 * Onde escrever "+" e "−": máximos locais de |ψ| acima do limite, no plano da figura (u, v), um por lóbulo.
 * Mesma ideia das marcas do `corte` (tom-orbitais.ts), para uma função qualquer.
 */
export function marcasDeFase(F: Funcao, L: number, iso: number, n = 60): { u: number; v: number; sinal: 1 | -1 }[] {
  const h = (2 * L) / n;
  const val = (i: number, j: number) => F(-L + i * h, 0, -L + j * h);
  const cand: { u: number; v: number; sinal: 1 | -1; a: number }[] = [];
  for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) {
    const x = val(i, j);
    const a = Math.abs(x);
    if (a < iso) continue;
    let max = true;
    for (let di = -1; di <= 1 && max; di++) for (let dj = -1; dj <= 1; dj++) if ((di || dj) && Math.abs(val(i + di, j + dj)) > a) { max = false; break; }
    if (max) cand.push({ u: -L + i * h, v: -L + j * h, sinal: x > 0 ? 1 : -1, a });
  }
  cand.sort((p, q) => q.a - p.a);
  const marcas: { u: number; v: number; sinal: 1 | -1 }[] = [];
  for (const c of cand) if (marcas.every((m) => Math.hypot(m.u - c.u, m.v - c.v) > L * 0.18)) marcas.push({ u: c.u, v: c.v, sinal: c.sinal });
  return marcas.slice(0, 8);
}
