// ============================================================
// tom.ts — MODELO PURO da Teoria do Orbital Molecular (módulo 4).
//
// A química fica AQUI, fora da tela: o DiagramaOM.svelte só lê estas
// funções. Assim, se a interface mudar, os testes (tom.test.ts) seguem
// garantindo que a química continua batendo com o livro.
//
// Fonte das regras: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed.
// (página impressa): preenchimento p. 123 (Aufbau, Hund, Pauli), ordem de
// ligação p. 124, para/diamagnetismo p. 125, ordem dos OM Fig. 5.7, p. 126.
// Os dados (ordem dos OM, valores do livro) vêm de src/data/tlv-e-tom.json,
// escrito pelo bibliógrafo. Este arquivo NÃO inventa número nenhum.
// ============================================================
import dados from '../data/tlv-e-tom.json';
import {
  type Ocupacao,
  type Orbital,
  type NivelDiagrama,
  ocupacaoVazia,
  copiarOcupacao,
  eletronsNoOrbital,
  eletronsNoNivel,
  totalDeEletrons,
  desemparelhados,
} from './diagrama-energia';

export type { Ocupacao, Orbital } from './diagrama-energia';

// ------------------------------------------------------------
// 1. Os dados de cada espécie (como o bibliógrafo escreveu)
// ------------------------------------------------------------
export interface Especie {
  id: string;
  formula: string;
  eletrons_de_valencia: number;
  /** true = com mistura s–p; false = sem; null = não se aplica (NO: o livro não traz) */
  mistura_sp: boolean | null;
  heteronuclear?: boolean;
  ordem_dos_om: string[];
  ordem_dos_om_nota?: string;
  ordem_de_ligacao_livro: number | null;
  ordem_de_ligacao_derivado?: number;
  magnetismo_livro: 'para' | 'dia' | null;
  magnetismo_derivado?: 'para' | 'dia';
  comprimento_de_ligacao_pm: number | null;
  comprimento_de_ligacao_miessler_pm: number | null;
  fonte_comprimento?: string;
  estado_fundamental_crc?: string;
  fonte: string;
  revisao: string;
}

export const ESPECIES = dados.especies as Especie[];

/** Procura a espécie pelo id ("O2", "NO"...). Erro claro se não existir. */
export function especie(id: string): Especie {
  const e = ESPECIES.find((x) => x.id === id);
  if (!e) throw new Error(`Espécie "${id}" não está em src/data/tlv-e-tom.json`);
  return e;
}
const comoEspecie = (e: string | Especie) => (typeof e === 'string' ? especie(e) : e);

// ------------------------------------------------------------
// 2. Os níveis (orbitais moleculares), do mais baixo ao mais alto
// ------------------------------------------------------------
export type TipoOM = 'ligante' | 'antiligante' | 'nao-ligante';

export interface Nivel extends NivelDiagrama {
  tipo: TipoOM;
  /** só a parte "σ", "π*", "2σ"... (sem a explicação entre parênteses) */
  simbolo: string;
  /** a explicação entre parênteses do dado, se houver (ex.: "2px, 2py do F, não ligantes") */
  detalhe?: string;
}

/**
 * Lê um rótulo do livro ("σ*2p", "1π", "π (2px, 2py do F, não ligantes)")
 * e descobre o tipo e a degenerescência:
 *  - π é duplo (dois orbitais de mesma energia, um em x e um em y); σ é único;
 *  - asterisco = antiligante; "não ligante" escrito no rótulo = não ligante.
 */
function lerRotulo(rotulo: string): { simbolo: string; nota?: string; tipo: TipoOM; degenerescencia: number } {
  const m = rotulo.match(/^\s*([^\s(]+)\s*(?:\((.*)\))?\s*$/);
  const simbolo = m ? m[1] : rotulo;
  const nota = m?.[2];
  const naoLigante = /não ligante/.test(rotulo);
  const tipo: TipoOM = naoLigante ? 'nao-ligante' : simbolo.includes('*') ? 'antiligante' : 'ligante';
  return { simbolo, nota, tipo, degenerescencia: simbolo.includes('π') ? 2 : 1 };
}

/** A espécie tem o alternador de mistura s–p? (só as homonucleares do 2º período) */
export function temAlternadorDeMistura(e: string | Especie): boolean {
  const esp = comoEspecie(e);
  return !esp.heteronuclear && esp.ordem_dos_om.includes('π2p') && esp.ordem_dos_om.includes('σ2p');
}

/** A ordem dos OM: a do livro, ou trocando π2p e σ2p se o aluno mexer na mistura s–p. */
function ordemDosOM(esp: Especie, mistura?: boolean): string[] {
  const ordem = [...esp.ordem_dos_om];
  if (mistura === undefined || !temAlternadorDeMistura(esp)) return ordem;
  // Com mistura s–p: π2p ABAIXO de σ2p (Li₂–N₂). Sem mistura: σ2p abaixo de π2p (O₂–Ne₂).
  // (Miessler, Fig. 5.7, p. 126; o motivo, p. 124–125 e 128.)
  const iPi = ordem.indexOf('π2p');
  const iSigma = ordem.indexOf('σ2p');
  const piPrimeiro = iPi < iSigma;
  if (piPrimeiro !== mistura) [ordem[iPi], ordem[iSigma]] = [ordem[iSigma], ordem[iPi]];
  return ordem;
}

/**
 * Os orbitais moleculares da espécie, do mais baixo ao mais alto.
 * `mistura` (opcional) troca a ordem π2p/σ2p; sem ele, vale a ordem do livro.
 * A `energia` é só a POSIÇÃO na fila (0, 1, 2...): o diagrama é qualitativo.
 */
export function niveis(e: string | Especie, mistura?: boolean): Nivel[] {
  const esp = comoEspecie(e);
  return ordemDosOM(esp, mistura).map((rotulo, i) => {
    const r = lerRotulo(rotulo);
    // no diagrama a nota é curta (o tipo); o texto longo do livro fica em `detalhe`.
    // HF tem dois σ: o que vem do 2s do F ganha "(2s)" no rótulo para não confundir.
    const rot = r.nota && /2s/.test(r.nota) ? `${r.simbolo}(2s)` : r.simbolo;
    return {
      id: rotulo,
      rotulo: rot,
      simbolo: r.simbolo,
      nota: r.tipo === 'antiligante' ? 'antiligante' : r.tipo === 'ligante' ? 'ligante' : 'não ligante',
      detalhe: r.nota,
      tipo: r.tipo,
      classe: r.tipo,
      degenerescencia: r.degenerescencia,
      energia: i,
      coluna: 1,
      editavel: true,
    };
  });
}

/** A mistura s–p que o LIVRO usa para a espécie (null se não se aplica). */
export const misturaDoLivro = (e: string | Especie) => comoEspecie(e).mistura_sp;

// ------------------------------------------------------------
// 3. Os orbitais atômicos (colunas da esquerda e da direita)
// ------------------------------------------------------------
type ElementoAO = (typeof dados.energias_orbitais_atomicos.elementos)[number];
const ELEMENTOS = dados.energias_orbitais_atomicos.elementos as ElementoAO[];
const elemento = (s: string) => {
  const x = ELEMENTOS.find((el) => el.simbolo === s);
  if (!x) throw new Error(`Elemento ${s} sem energia de orbital na Tabela 5.2`);
  return x;
};

/** Os dois átomos da espécie: "O2-" → [O, O]; "CO" → [C, O]; "HF" → [H, F]. */
export function atomos(e: string | Especie): [string, string] {
  const id = comoEspecie(e).id;
  const m = id.match(/^([A-Z][a-z]?)(2|[A-Z][a-z]?)/);
  if (!m) throw new Error(`Não sei ler os átomos de ${id}`);
  return [m[1], m[2] === '2' ? m[1] : m[2]];
}

/** Elétrons de valência do átomo NEUTRO: Z para H e He; Z − 2 de Li a Ne (cerne 1s²). */
export function eletronsDeValenciaDoAtomo(s: string) {
  const el = elemento(s);
  return el.Z <= 2 ? el.Z : el.Z - 2;
}

/** Carga da espécie: elétrons dos átomos neutros − elétrons da espécie (+1 = cátion). */
export function carga(e: string | Especie) {
  const esp = comoEspecie(e);
  const [a, b] = atomos(esp);
  return eletronsDeValenciaDoAtomo(a) + eletronsDeValenciaDoAtomo(b) - esp.eletrons_de_valencia;
}

export interface OrbitalAtomico extends NivelDiagrama {
  atomo: string;
  /** energia potencial do orbital (eV), Tabela 5.2 do Miessler (p. 133) */
  energia_eV: number | null;
}

/**
 * Os orbitais atômicos de valência dos dois átomos, com as linhas que os
 * ligam aos OM (o diagrama "de correlação" do livro). A altura é qualitativa:
 * fica entre o OM ligante e o antiligante que o orbital forma; o átomo mais
 * eletronegativo (energia mais baixa na Tabela 5.2) fica um pouco mais baixo.
 */
export function orbitaisAtomicos(e: string | Especie, mistura?: boolean): OrbitalAtomico[] {
  const esp = comoEspecie(e);
  const oms = niveis(esp, mistura);
  const [A, B] = atomos(esp);
  const pos = (id: string) => oms.find((n) => n.id === id)?.energia ?? 0;
  const ids = oms.map((n) => n.id);
  // a que OM cada orbital atômico se liga
  const ligacoes = (simb: string, orb: '1s' | '2s' | '2p'): string[] => {
    if (esp.id === 'HF') {
      // Exemplo 5.3 (p. 136): 1s do H e 2pz do F formam σ e σ*; o 2s do F fica (quase) não ligante; 2px e 2py do F, não ligantes
      if (simb === 'H') return [ids[1], ids[3]];
      if (orb === '2s') return [ids[0]];
      return [ids[1], ids[2], ids[3]];
    }
    if (orb === '1s') return ids.filter((x) => x.includes('1s'));
    if (esp.heteronuclear) return orb === '2s' ? ids.slice(0, 2) : ids.slice(2);
    return ids.filter((x) => x.endsWith(orb.slice(1)) && x.includes(orb.slice(0, 1)));
  };
  const orbitaisDe = (simb: string): ('1s' | '2s' | '2p')[] => (elemento(simb).Z <= 2 ? ['1s'] : ['2s', '2p']);
  const energiaEV = (simb: string, orb: string) => {
    const el = elemento(simb) as Record<string, unknown>;
    const v = el[`e_${orb}`];
    return typeof v === 'number' ? v : null;
  };
  // o átomo "de baixo" é o de orbital de valência mais baixo (mais eletronegativo)
  const topo = (simb: string) => Math.max(...orbitaisDe(simb).map((o) => energiaEV(simb, o) ?? -Infinity));
  const desvio = (simb: string) => (A === B ? 0 : topo(simb) < topo(simb === A ? B : A) ? -0.3 : 0.3);

  const saida: OrbitalAtomico[] = [];
  [A, B].forEach((simb, lado) => {
    for (const orb of orbitaisDe(simb)) {
      const liga = ligacoes(simb, orb);
      const naoLig = liga.map((id) => oms.find((n) => n.id === id)).find((n) => n?.tipo === 'nao-ligante');
      const media = liga.reduce((t, id) => t + pos(id), 0) / Math.max(liga.length, 1);
      const energia = naoLig ? naoLig.energia : media + desvio(simb);
      const eV = energiaEV(simb, orb);
      saida.push({
        id: `${simb}${lado}-${orb}`,
        atomo: simb,
        rotulo: orb,
        nota: `${simb}${eV !== null ? ` · ${String(eV).replace('.', ',').replace('-', '−')} eV` : ''}`,
        energia,
        energia_eV: eV,
        degenerescencia: orb === '2p' ? 3 : 1,
        coluna: lado === 0 ? 0 : 2,
        classe: 'atomico',
        editavel: false,
        ligadoA: liga,
      });
    }
  });
  return saida;
}

/** Elétrons dos átomos NEUTROS nos orbitais atômicos (Aufbau e Hund), só para mostrar. */
export function ocupacaoAtomica(e: string | Especie): Ocupacao {
  const aos = orbitaisAtomicos(e);
  const o = ocupacaoVazia(aos);
  for (const lado of [0, 2]) {
    // orbitaisAtomicos já devolve na ordem de preenchimento: 1s, ou 2s e depois 2p
    const meus = aos.filter((a) => a.coluna === lado);
    let n = eletronsDeValenciaDoAtomo(meus[0].atomo);
    for (const ao of meus) n = encher(o[ao.id], n);
  }
  return o;
}

/** Enche os orbitais de um nível com até n elétrons (Hund: todos ↑ antes de qualquer ↓). Devolve o que sobrou. */
function encher(orbs: Orbital[], n: number): number {
  for (const orb of orbs) if (n > 0) { orb[0] = 1; n--; }
  for (const orb of orbs) if (n > 0) { orb[1] = -1; n--; }
  return n;
}

// ------------------------------------------------------------
// 4. Conferir o preenchimento do aluno (Aufbau, Pauli, Hund)
// ------------------------------------------------------------
export type Regra = 'pauli' | 'aufbau' | 'contagem' | 'hund';
export interface Mensagem {
  regra: Regra;
  /** nível em que o problema está (para a tela destacar) */
  nivel?: string;
  /** o PORQUÊ, em português (o erro também ensina) */
  texto: string;
}
export interface Conferencia {
  erros: Mensagem[];
  avisos: Mensagem[];
  total: number;
  esperado: number;
  /** total certo, sem erro nem aviso */
  completo: boolean;
}

const cheio = (orbs: Orbital[] | undefined) => (orbs ?? []).every((o) => eletronsNoOrbital(o) >= 2);

/**
 * Confere uma ocupação. Regras (Miessler, p. 123):
 *  - PAULI (erro): no máximo dois elétrons por orbital, e com spins opostos;
 *  - AUFBAU (erro): não pode haver elétron num nível se um nível mais baixo ainda tem vaga;
 *  - CONTAGEM (erro): mais elétrons do que a espécie tem;
 *  - HUND (aviso): em orbitais de mesma energia, um elétron em cada (spins paralelos) antes de emparelhar.
 */
export function preencher(e: string | Especie, ocupacao: Ocupacao, mistura?: boolean): Conferencia {
  const esp = comoEspecie(e);
  const lista = niveis(esp, mistura);
  const erros: Mensagem[] = [];
  const avisos: Mensagem[] = [];

  // PAULI
  for (const n of lista) {
    for (const [k, orb] of (ocupacao[n.id] ?? []).entries()) {
      const q = eletronsNoOrbital(orb);
      const qual = n.degenerescencia > 1 ? `um dos orbitais ${n.rotulo} (o ${k + 1}º)` : `o orbital ${n.rotulo}`;
      // com a preposição: "no orbital σ2s" / "num dos orbitais π2p" (nunca "em o orbital")
      const noQual = n.degenerescencia > 1 ? `num dos orbitais ${n.rotulo} (o ${k + 1}º)` : `no orbital ${n.rotulo}`;
      if (q > 2) {
        erros.push({ regra: 'pauli', nivel: n.id, texto: `Princípio de exclusão de Pauli: ${qual} tem ${q} elétrons, mas um orbital comporta no máximo dois. Um terceiro elétron teria os quatro números quânticos iguais aos de um dos outros dois.` });
      } else if (q === 2) {
        const [a, b] = orb.filter((v) => v !== 0);
        if (a === b) erros.push({ regra: 'pauli', nivel: n.id, texto: `Princípio de exclusão de Pauli: ${noQual}, os dois elétrons estão com o mesmo spin (${a === 1 ? '↑↑' : '↓↓'}). No mesmo orbital, os spins têm de ser opostos (↑↓).` });
      }
    }
  }

  // AUFBAU: o nível ocupado mais alto não pode estar acima de um nível com vaga
  const ocupados = lista.filter((n) => eletronsNoNivel(ocupacao[n.id]) > 0);
  const maisAlto = ocupados[ocupados.length - 1];
  if (maisAlto) {
    const buraco = lista.find((n) => n.energia < maisAlto.energia && !cheio(ocupacao[n.id]));
    if (buraco) {
      erros.push({
        regra: 'aufbau',
        nivel: maisAlto.id,
        texto: `Aufbau: há elétron em ${maisAlto.rotulo}, mas ${buraco.rotulo}, de energia mais baixa, ainda tem vaga. Os elétrons ocupam primeiro os orbitais de menor energia.`,
      });
    }
  }

  // CONTAGEM
  const total = totalDeEletrons(ocupacao);
  if (total > esp.eletrons_de_valencia) {
    erros.push({ regra: 'contagem', texto: `O ${esp.formula} tem ${esp.eletrons_de_valencia} elétrons de valência para distribuir, e há ${total} no diagrama. Tire ${total - esp.eletrons_de_valencia}.` });
  }

  // HUND (só nos níveis com mais de um orbital: π, p atômico...)
  for (const n of lista.filter((x) => x.degenerescencia > 1)) {
    const orbs = ocupacao[n.id] ?? [];
    const contagem = orbs.map(eletronsNoOrbital);
    if (contagem.some((c) => c === 2) && contagem.some((c) => c === 0)) {
      avisos.push({ regra: 'hund', nivel: n.id, texto: `Regra de Hund: os ${n.degenerescencia} orbitais ${n.rotulo} têm a mesma energia. Ponha um elétron em cada antes de emparelhar: assim os elétrons ficam mais afastados e a repulsão é menor.` });
    }
    const sozinhos = orbs.filter((o) => eletronsNoOrbital(o) === 1).map((o) => o.find((v) => v !== 0));
    if (new Set(sozinhos).size > 1) {
      avisos.push({ regra: 'hund', nivel: n.id, texto: `Regra de Hund: os elétrons desemparelhados em ${n.rotulo} ficam com spins paralelos (todos ↑), o estado de maior multiplicidade.` });
    }
  }

  return { erros, avisos, total, esperado: esp.eletrons_de_valencia, completo: total === esp.eletrons_de_valencia && !erros.length && !avisos.length };
}

// ------------------------------------------------------------
// 5. Ordem de ligação e magnetismo (a partir da ocupação)
// ------------------------------------------------------------
export interface ContagemDeLigacao {
  ligantes: number;
  antiligantes: number;
  naoLigantes: number;
  ordem: number;
}

/** Conta elétrons ligantes, antiligantes e não ligantes, e a ordem de ligação. */
export function contagemDeLigacao(ocupacao: Ocupacao, e: string | Especie | Nivel[], mistura?: boolean): ContagemDeLigacao {
  const lista = Array.isArray(e) ? e : niveis(e, mistura);
  const c = { ligantes: 0, antiligantes: 0, naoLigantes: 0 };
  for (const n of lista) {
    const q = eletronsNoNivel(ocupacao[n.id]);
    if (n.tipo === 'ligante') c.ligantes += q;
    else if (n.tipo === 'antiligante') c.antiligantes += q;
    else c.naoLigantes += q;
  }
  // OL = ½ (ligantes − antiligantes) (Miessler, p. 124)
  return { ...c, ordem: (c.ligantes - c.antiligantes) / 2 };
}

/** Ordem de ligação = ½ (elétrons ligantes − elétrons antiligantes) (Miessler, p. 124). */
export const ordemDeLigacao = (ocupacao: Ocupacao, e: string | Especie | Nivel[], mistura?: boolean) =>
  contagemDeLigacao(ocupacao, e, mistura).ordem;

/** Paramagnético se houver elétron desemparelhado; diamagnético se não (Miessler, p. 125). */
export function magnetismo(ocupacao: Ocupacao): { desemparelhados: number; tipo: 'para' | 'dia' } {
  const d = desemparelhados(ocupacao);
  return { desemparelhados: d, tipo: d > 0 ? 'para' : 'dia' };
}

// ------------------------------------------------------------
// 6. O preenchimento certo e o "próximo elétron" (modo guiado)
// ------------------------------------------------------------
/** Distribui os elétrons de valência pelo Aufbau e pela regra de Hund. */
export function preenchimentoCerto(e: string | Especie, mistura?: boolean): Ocupacao {
  const esp = comoEspecie(e);
  const lista = niveis(esp, mistura);
  const o = ocupacaoVazia(lista);
  let n = esp.eletrons_de_valencia;
  for (const nivel of lista) n = encher(o[nivel.id], n);
  return o;
}

export interface Passo {
  acao: 'colocar' | 'tirar' | 'trocar';
  nivel: string;
  orbital: number;
  vaga: 0 | 1;
  /** o que deve ficar na vaga */
  valor: 0 | 1 | -1;
  texto: string;
}

/**
 * Modo guiado: compara com o preenchimento certo e diz o PRÓXIMO passo
 * (na ordem em que o livro preenche: de baixo para cima; num nível com
 * vários orbitais, primeiro um ↑ em cada, depois os ↓). null = terminou.
 */
export function proximoPasso(e: string | Especie, ocupacao: Ocupacao, mistura?: boolean): Passo | null {
  const esp = comoEspecie(e);
  const lista = niveis(esp, mistura);
  const alvo = preenchimentoCerto(esp, mistura);
  for (const n of lista) {
    const atual = ocupacao[n.id] ?? [];
    for (const vaga of [0, 1] as const) {
      for (let k = 0; k < n.degenerescencia; k++) {
        const tem = atual[k]?.[vaga] ?? 0;
        const deve = alvo[n.id][k][vaga];
        if (tem === deve) continue;
        const onde = n.degenerescencia > 1 ? `no ${k + 1}º orbital ${n.rotulo}` : `no orbital ${n.rotulo}`;
        if (deve === 0) return { acao: 'tirar', nivel: n.id, orbital: k, vaga, valor: 0, texto: `Tire o elétron ${onde}: ele não cabe aí no estado fundamental.` };
        const porque =
          vaga === 0 && n.degenerescencia > 1
            ? 'Regra de Hund: um elétron em cada orbital de mesma energia, spins paralelos (↑).'
            : vaga === 1
              ? 'Pauli: o segundo elétron do orbital entra com spin oposto (↓).'
              : 'Aufbau: este é o orbital vago de menor energia.';
        return { acao: tem === 0 ? 'colocar' : 'trocar', nivel: n.id, orbital: k, vaga, valor: deve, texto: `Ponha um elétron ${deve === 1 ? '↑' : '↓'} ${onde}. ${porque}` };
      }
    }
  }
  return null;
}

// ------------------------------------------------------------
// 7. O que o LIVRO afirma × o que o modelo DERIVA
// ------------------------------------------------------------
export interface ValorComOrigem<T> {
  valor: T | null;
  /** 'livro' = afirmado pelo livro (com página no campo fonte); 'derivado' = o livro não traz, sai das regras */
  origem: 'livro' | 'derivado' | 'sem-dado';
}

/** Ordem de ligação e magnetismo como o dado registra (para a tela comparar com o que o aluno montou). */
export function valoresDeReferencia(e: string | Especie) {
  const esp = comoEspecie(e);
  const ol: ValorComOrigem<number> =
    esp.ordem_de_ligacao_livro !== null
      ? { valor: esp.ordem_de_ligacao_livro, origem: 'livro' }
      : esp.ordem_de_ligacao_derivado !== undefined
        ? { valor: esp.ordem_de_ligacao_derivado, origem: 'derivado' }
        : { valor: null, origem: 'sem-dado' };
  const mag: ValorComOrigem<'para' | 'dia'> =
    esp.magnetismo_livro !== null
      ? { valor: esp.magnetismo_livro, origem: 'livro' }
      : esp.magnetismo_derivado !== undefined
        ? { valor: esp.magnetismo_derivado, origem: 'derivado' }
        : { valor: null, origem: 'sem-dado' };
  // comprimento: CRC primeiro (fonte principal do projeto), senão o do Miessler; null = nenhuma fonte traz
  const comprimento: { pm: number | null; origem: 'CRC' | 'Miessler' | null } =
    esp.comprimento_de_ligacao_pm !== null
      ? { pm: esp.comprimento_de_ligacao_pm, origem: 'CRC' }
      : esp.comprimento_de_ligacao_miessler_pm !== null
        ? { pm: esp.comprimento_de_ligacao_miessler_pm, origem: 'Miessler' }
        : { pm: null, origem: null };
  return { ordem: ol, magnetismo: mag, comprimento };
}

// ------------------------------------------------------------
// 8. Hibridização (TLV): só leitura dos dados, com o aviso de rigor
// ------------------------------------------------------------
export interface Hibrido {
  id: string;
  orbitais_atomicos: string;
  numero_de_orbitais: number;
  geometria: string;
  angulo_ideal_graus: number[];
  exemplos: string[];
  nome_no_livro?: string;
  aviso_de_rigor?: string;
  fonte: string;
  revisao: string;
}
export const HIBRIDOS = dados.hibridizacao.itens as Hibrido[];
export function hibrido(id: string): Hibrido {
  const h = HIBRIDOS.find((x) => x.id === id);
  if (!h) throw new Error(`Híbrido "${id}" não está nos dados`);
  return h;
}

/** Lê "1 s + 3 p + 1 d" → { s: 1, p: 3, d: 1 }. */
export function composicao(h: Hibrido): { s: number; p: number; d: number } {
  const c = { s: 0, p: 0, d: 0 };
  for (const m of h.orbitais_atomicos.matchAll(/(\d+)\s*([spd])/g)) c[m[2] as 's' | 'p' | 'd'] += Number(m[1]);
  return c;
}

/** Orbitais p que sobram sem hibridizar (ficam para as ligações π; Miessler, p. 160). */
export const pQueSobram = (h: Hibrido) => 3 - composicao(h).p;

/** Diferença de energia 2s − 2p (eV) pela Tabela 5.2 (p. 133); o texto da p. 128 a usa para explicar a mistura s–p. */
export function diferenca2s2p(simbolo: string): number | null {
  const el = elemento(simbolo);
  return el.e_2s !== null && el.e_2p !== null ? el.e_2p - el.e_2s : null;
}

// reexporta utilidades que a tela usa
export { ocupacaoVazia, copiarOcupacao, totalDeEletrons };

/**
 * Texto de dado para o ALUNO: os arquivos de dados trazem marcas de trabalho ("[PENDENTE_FONTE ...]", "DERIVADA ...") que não
 * devem aparecer cruas na tela. A marca vira uma frase simples e a palavra DERIVADA, minúscula.
 */
export function paraOAluno(texto: string | undefined | null): string {
  if (!texto) return '';
  return texto
    .replace(/\s*\[PENDENTE_FONTE[^\]]*\]/g, ' (ainda sem fonte de livro para isto)')
    .replace(/\bDERIVADA\b/g, 'Derivada')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

