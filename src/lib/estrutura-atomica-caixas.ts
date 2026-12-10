// ============================================================
// estrutura-atomica-caixas.ts — a química do "diagrama de caixas" do módulo 1 (cena "ordem de preenchimento").
//
// O componente genérico DiagramaCaixas (src/components/visuais/DiagramaCaixas.svelte) só DESENHA caixas e setas;
// quem decide se o preenchimento está certo é este arquivo. Assim os módulos 4, 10 e 11 reaproveitam o desenho
// com as suas próprias regras.
//
// As três regras (Miessler, 5ª ed., 2.2.3, p. 26–28; ordem n + ℓ na p. 29, Fig. 2.9):
//   - Pauli: no mesmo orbital (caixa), no máximo dois elétrons, e com spins opostos (↑↓);
//   - Hund: em subníveis de mesma energia (as 3 caixas do p, as 5 do d), os elétrons se ESPALHAM com spins
//     paralelos antes de emparelhar;
//   - Aufbau: enche-se primeiro o subnível de menor n + ℓ; no empate, o de menor n (por isso 4s antes de 3d).
// A configuração "observada" de cada elemento vem de src/data/estrutura-atomica.json (CRC 84ª ed., p. 1-19/1-20).
// Onde a ordem n + ℓ e a observada discordam (Cr e Cu, até Z = 36), a figura mostra as duas: a exceção também ensina
// (Miessler, p. 34–35: "semipreenchido" é explicação incompleta; pesam troca e repulsão).
//
// Analogia: um ônibus. Cada fileira é um subnível, cada banco de dois lugares é um orbital. Pauli: no mesmo banco,
// dois passageiros "virados para lados opostos". Hund: enquanto há banco vazio na fileira, ninguém senta ao lado de
// ninguém. Aufbau: as fileiras da frente (mais baixa energia) enchem primeiro.
// ============================================================
import type { Ocupacao, Orbital, Vaga } from './diagrama-energia';
import { CAPACIDADE, comSobrescritos, nomeSubnivel, porZ, subniveis, type Letra, type Subnivel } from './estrutura-atomica';

const LETRAS: Letra[] = ['s', 'p', 'd', 'f'];
/** Número de orbitais (caixas) de cada tipo de subnível: 2ℓ + 1. */
export const ORBITAIS_POR_SUBNIVEL: Record<Letra, number> = { s: 1, p: 3, d: 5, f: 7 };

export const PAGINAS = {
  pauli: 'Miessler, 5ª ed., p. 26–28',
  hund: 'Miessler, 5ª ed., p. 26–28 (Tab. 2.6)',
  aufbau: 'Miessler, 5ª ed., p. 29 (Fig. 2.9)',
  excecao: 'Miessler, 5ª ed., p. 34–35; configuração observada: CRC 84ª ed., p. 1-19/1-20',
} as const;

/**
 * Ordem de preenchimento pela regra n + ℓ (Klechkowsky, como o Miessler a apresenta na p. 29):
 * menor n + ℓ primeiro; empate → menor n. Devolve os subníveis até n = nMax.
 */
export function ordemDePreenchimento(nMax = 7): { n: number; l: Letra }[] {
  const lista: { n: number; l: Letra }[] = [];
  for (let n = 1; n <= nMax; n++) for (let k = 0; k < Math.min(n, 4); k++) lista.push({ n, l: LETRAS[k] });
  return lista.sort((a, b) => a.n + LETRAS.indexOf(a.l) - (b.n + LETRAS.indexOf(b.l)) || a.n - b.n);
}

/** Configuração "esperada" só pela ordem n + ℓ (sem exceções), para Z elétrons. */
export function configuracaoAufbau(Z: number): Subnivel[] {
  const subs: Subnivel[] = [];
  let resta = Z;
  for (const s of ordemDePreenchimento()) {
    if (resta <= 0) break;
    const e = Math.min(resta, CAPACIDADE[s.l]);
    subs.push({ n: s.n, l: s.l, eletrons: e });
    resta -= e;
  }
  return subs;
}

/** Escreve uma lista de subníveis na ordem de preenchimento: "1s² 2s² 2p⁶ 3s¹". */
export function escrever(subs: Subnivel[]): string {
  const ordem = ordemDePreenchimento().map(nomeSubnivel);
  return comSobrescritos(
    [...subs]
      .filter((s) => s.eletrons > 0)
      .sort((a, b) => ordem.indexOf(nomeSubnivel(a)) - ordem.indexOf(nomeSubnivel(b)))
      .map((s) => `${nomeSubnivel(s)}${s.eletrons}`)
      .join(' '),
  );
}

/** Configuração observada do elemento (lida do JSON), expandida. */
export const configuracaoObservada = (Z: number): Subnivel[] => subniveis(porZ(Z)!.configuracao);

/** Se o elemento foge da ordem n + ℓ, devolve as duas configurações (para a figura mostrar). */
export function excecao(Z: number): { esperada: string; observada: string } | null {
  const a = configuracaoAufbau(Z);
  const o = configuracaoObservada(Z);
  const chave = (l: Subnivel[]) => escrever(l);
  return chave(a) === chave(o) ? null : { esperada: escrever(a), observada: escrever(o) };
}

/** Um subnível como o DiagramaCaixas o recebe. */
export interface SubnivelCaixas {
  id: string;
  rotulo: string;
  orbitais: number;
  /** posição na ordem de preenchimento (0 = 1s): o componente usa para desenhar a "escada" de energia */
  ordem: number;
}

/**
 * Subníveis mostrados para o elemento: todos, na ordem n + ℓ, até o último que a configuração observada OU a
 * ordem n + ℓ ocupam, mais o seguinte (uma fileira vazia, para o aluno poder errar "para cima").
 */
export function subniveisDoDiagrama(Z: number): SubnivelCaixas[] {
  const ordem = ordemDePreenchimento();
  const usados = new Set([...configuracaoObservada(Z), ...configuracaoAufbau(Z)].map(nomeSubnivel));
  let ultimo = 0;
  ordem.forEach((s, k) => { if (usados.has(nomeSubnivel(s))) ultimo = k; });
  return ordem.slice(0, Math.min(ordem.length, ultimo + 2)).map((s, k) => ({
    id: nomeSubnivel(s),
    rotulo: nomeSubnivel(s),
    orbitais: ORBITAIS_POR_SUBNIVEL[s.l],
    ordem: k,
  }));
}

/** Ocupação vazia (todas as caixas livres) para os subníveis do diagrama. */
export function ocupacaoVaziaDoElemento(Z: number): Ocupacao {
  const o: Ocupacao = {};
  for (const s of subniveisDoDiagrama(Z)) o[s.id] = Array.from({ length: s.orbitais }, () => [0, 0] as Orbital);
  return o;
}

/** Distribui k elétrons em m caixas pela regra de Hund: primeiro um ↑ em cada caixa, depois os ↓. */
export function distribuirHund(k: number, m: number): Orbital[] {
  const caixas: Orbital[] = Array.from({ length: m }, () => [0, 0] as Orbital);
  for (let e = 0; e < k; e++) {
    if (e < m) caixas[e][0] = 1;
    else caixas[e - m][1] = -1;
  }
  return caixas;
}

/** A ocupação do estado fundamental (configuração observada + Hund), que é a "resposta". */
export function ocupacaoFundamental(Z: number): Ocupacao {
  const o = ocupacaoVaziaDoElemento(Z);
  for (const s of configuracaoObservada(Z)) {
    const id = nomeSubnivel(s);
    if (o[id]) o[id] = distribuirHund(s.eletrons, ORBITAIS_POR_SUBNIVEL[s.l]);
  }
  return o;
}

// ---------------------------------------------------------------
// Conferência: devolve os problemas, cada um preso a um subnível (o cartão abre colado a ele).
// ---------------------------------------------------------------
export type Regra = 'pauli' | 'hund' | 'aufbau' | 'excecao' | 'contagem';
export interface Problema {
  /** id do subnível onde o cartão abre (null = problema do conjunto, preso ao contador de elétrons) */
  subnivel: string | null;
  regra: Regra;
  texto: string;
}

const contar = (orb: Orbital) => orb.filter((v) => v !== 0).length;
const eletronsDe = (orbs: Orbital[] | undefined) => (orbs ?? []).reduce((t, o) => t + contar(o), 0);

export function conferirCaixas(Z: number, oc: Ocupacao): { certo: boolean; problemas: Problema[] } {
  const problemas: Problema[] = [];
  const ordem = subniveisDoDiagrama(Z);

  // 1. Pauli: cada caixa com no máximo 2 elétrons, e não com o mesmo spin
  for (const s of ordem) {
    (oc[s.id] ?? []).forEach((orb, k) => {
      const v = orb.filter((x) => x !== 0);
      if (v.length > 2) problemas.push({ subnivel: s.id, regra: 'pauli', texto: `Uma caixa do ${s.id} tem ${v.length} elétrons: cada orbital comporta no máximo dois (Pauli; ${PAGINAS.pauli}).` });
      else if (v.length === 2 && v[0] === v[1]) problemas.push({ subnivel: s.id, regra: 'pauli', texto: `Na caixa ${k + 1} do ${s.id} os dois elétrons têm o mesmo spin (${v[0] > 0 ? '↑↑' : '↓↓'}). Dois elétrons no mesmo orbital precisam de spins opostos, ↑↓, senão teriam os quatro números quânticos iguais (Pauli; ${PAGINAS.pauli}).` });
    });
  }

  // 2. Hund: subnível com mais de uma caixa, parcialmente cheio
  for (const s of ordem) {
    const orbs = oc[s.id] ?? [];
    if (orbs.length < 2) continue;
    const e = eletronsDe(orbs);
    if (e === 0 || e >= 2 * orbs.length) continue;
    const vazias = orbs.filter((o) => contar(o) === 0).length;
    const cheias = orbs.filter((o) => contar(o) === 2).length;
    if (cheias > 0 && vazias > 0) {
      problemas.push({ subnivel: s.id, regra: 'hund', texto: `No ${s.id} há caixa com par (↑↓) e caixa vazia. As caixas têm a mesma energia: os elétrons se espalham, um em cada, antes de emparelhar, porque emparelhar custa repulsão (Hund; ${PAGINAS.hund}).` });
      continue;
    }
    const sozinhos = orbs.filter((o) => contar(o) === 1).map((o) => o.find((x) => x !== 0)!);
    if (new Set(sozinhos).size > 1) problemas.push({ subnivel: s.id, regra: 'hund', texto: `No ${s.id}, os elétrons desemparelhados estão com spins diferentes. No estado fundamental eles ficam PARALELOS (todos ↑ ou todos ↓): é o arranjo de maior multiplicidade (Hund; ${PAGINAS.hund}).` });
  }

  // 3. Contagem por subnível × configuração observada (Aufbau e exceções)
  const observada = configuracaoObservada(Z);
  const aufbau = configuracaoAufbau(Z);
  const obs = (id: string) => observada.find((x) => nomeSubnivel(x) === id)?.eletrons ?? 0;
  const auf = (id: string) => aufbau.find((x) => nomeSubnivel(x) === id)?.eletrons ?? 0;
  const total = ordem.reduce((t, s) => t + eletronsDe(oc[s.id]), 0);
  const ex = excecao(Z);

  if (total !== Z) {
    problemas.push({ subnivel: null, regra: 'contagem', texto: total < Z ? `Faltam ${Z - total} elétron(s): o átomo neutro tem Z = ${Z} elétrons.` : `Há ${total - Z} elétron(s) a mais: o átomo neutro tem Z = ${Z} elétrons.` });
  } else {
    const contagemIgualAufbau = ordem.every((s) => eletronsDe(oc[s.id]) === auf(s.id));
    if (ex && contagemIgualAufbau) {
      // o aluno seguiu a regra n + ℓ, mas este elemento é uma exceção: não é "erro de regra", é dado experimental
      const id = ordem.find((s) => auf(s.id) !== obs(s.id))!.id;
      problemas.push({ subnivel: id, regra: 'excecao', texto: `Você seguiu a ordem n + ℓ à risca (${ex.esperada}), mas o ${porZ(Z)!.simbolo} é uma exceção: o observado é ${ex.observada}. Atenção: "subnível semipreenchido ou cheio é mais estável" é uma explicação incompleta; pesam a energia de troca e a repulsão entre os elétrons (${PAGINAS.excecao}).` });
    } else {
      // elétron num subnível de cima com um de baixo ainda incompleto (ordem n + ℓ)
      for (let k = 0; k < ordem.length; k++) {
        const s = ordem[k];
        if (eletronsDe(oc[s.id]) === obs(s.id)) continue;
        if (eletronsDe(oc[s.id]) > obs(s.id)) {
          const abaixoIncompleto = ordem.slice(0, k).find((b) => eletronsDe(oc[b.id]) < obs(b.id));
          problemas.push({
            subnivel: s.id,
            regra: 'aufbau',
            texto: abaixoIncompleto
              ? `Há elétron no ${s.id} enquanto o ${abaixoIncompleto.id}, de energia menor, ainda tem lugar. Enche-se primeiro o subnível de menor n + ℓ; no empate, o de menor n (Aufbau; ${PAGINAS.aufbau}).`
              : `O ${s.id} tem elétrons demais para o ${porZ(Z)!.simbolo}: confira a ordem n + ℓ (Aufbau; ${PAGINAS.aufbau}).`,
          });
          break;
        }
      }
    }
  }

  // o certo exige contagem igual à observada E nenhuma regra violada
  const contagemCerta = total === Z && ordem.every((s) => eletronsDe(oc[s.id]) === obs(s.id));
  return { certo: contagemCerta && problemas.length === 0, problemas };
}

/**
 * Modo guiado: onde vai o PRÓXIMO elétron (na ordem n + ℓ do estado observado, com Hund: ↑ em cada caixa, depois ↓).
 * Parte do que já está certo; devolve null quando o átomo está completo.
 */
export function proximoEletron(Z: number, oc: Ocupacao): { subnivel: string; orbital: number; vaga: number; spin: Vaga } | null {
  const alvo = ocupacaoFundamental(Z);
  for (const s of subniveisDoDiagrama(Z)) {
    const certo = alvo[s.id];
    const atual = oc[s.id] ?? [];
    // passo 1: os ↑ (vaga 0), caixa a caixa; passo 2: os ↓ (vaga 1)
    for (const vaga of [0, 1]) {
      for (let k = 0; k < certo.length; k++) {
        if (certo[k][vaga] !== 0 && (atual[k]?.[vaga] ?? 0) !== certo[k][vaga]) return { subnivel: s.id, orbital: k, vaga, spin: certo[k][vaga] };
      }
    }
  }
  return null;
}
