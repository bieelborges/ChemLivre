// ============================================================
// organica-04-sn1-sn2-e1-e2.ts — modelo puro do módulo 4 de Orgânica.
// Matriz qualitativa de decisão SN2/SN1/E2/E1, cinética por ordem e E2 anti-periplanar em ciclo-hexano.
// Dados: src/data/organica-04-sn1-sn2-e1-e2.json. A matriz é regra prática do texto, não cálculo.
// ============================================================
import dados from '../data/organica-04-sn1-sn2-e1-e2.json';

export type Substrato = 'metila' | '1ario' | '2ario' | '3ario' | 'neopentila' | 'vinilico-arilico' | 'alilico-benzilico';
export type Reagente = 'nu-forte-base-fraca' | 'base-forte-pequena' | 'base-forte-impedida' | 'nu-fraco-protico';
export type Solvente = 'aprotico-polar' | 'protico-polar';
export type Temperatura = 'ambiente' | 'aquecimento';
export type Mecanismo = 'SN2' | 'SN1' | 'E2' | 'E1';

export interface Condicao { substrato: Substrato; reagente: Reagente; solvente: Solvente; temperatura: Temperatura }
export interface Previsao {
  principal: Mecanismo | 'sem-reacao';
  secundario?: Mecanismo;
  estereoquimica: string;
  regiosseletividade?: 'Zaitsev' | 'Hofmann';
  etapas: 1 | 2 | null;
  justificativa: string;
}

const ESTEREO: Record<Mecanismo, string> = {
  SN2: 'Inversão de configuração (ataque dorsal, inversão de Walden).',
  SN1: 'Racemização, em geral incompleta, com algum excesso de inversão (pares iônicos; McM7, p. 375).',
  E2: 'H β e grupo abandonador anti-periplanares (180°).',
  E1: 'Carbocátion plano; o alceno mais substituído tende a dominar.',
};
const ETAPAS: Record<Mecanismo, 1 | 2> = { SN2: 1, E2: 1, SN1: 2, E1: 2 };

function resultado(principal: Mecanismo, justificativa: string, secundario?: Mecanismo, reg?: 'Zaitsev' | 'Hofmann'): Previsao {
  return { principal, secundario, estereoquimica: ESTEREO[principal], regiosseletividade: principal === 'E2' || principal === 'E1' ? (reg ?? 'Zaitsev') : undefined, etapas: ETAPAS[principal], justificativa };
}
const nada = (justificativa: string): Previsao => ({ principal: 'sem-reacao', estereoquimica: '—', etapas: null, justificativa });

/** Regra prática (resumo da seção 11.12 do McMurry, faixa do contrato): qual mecanismo domina em cada condição. */
export function preverMecanismoDominante(c: Condicao): Previsao {
  const { substrato: s, reagente: r, solvente: sol, temperatura: t } = c;
  const quente = t === 'aquecimento';
  if (s === 'vinilico-arilico') return nada('Carbono sp²: o ataque dorsal é bloqueado (SN2) e o cátion vinílico/arílico é instável demais (SN1).');
  if (s === 'metila') {
    if (r === 'nu-fraco-protico') return nada('Sem H β para eliminar e o cátion metila é instável demais; com nucleófilo fraco não há reação útil.');
    return resultado('SN2', 'Metila é o substrato menos impedido para o ataque dorsal; não há H β, então não há eliminação.');
  }
  if (s === 'neopentila') {
    if (r === 'nu-fraco-protico') return nada('Primário: não forma cátion; o carbono β quaternário não tem H para E1.');
    return nada('O grupo terc-butila volumoso bloqueia o ataque dorsal (SN2 ≈ 0, Tab. 6.4 de Solomons) e o C β não tem H para a E2.');
  }
  if (r === 'nu-fraco-protico') {
    if (sol === 'aprotico-polar') return nada('Nucleófilo fraco em solvente aprótico: nada estabiliza o cátion nem empurra o ataque.');
    if (s === '1ario') return nada('Primário não ioniza sem ajuda: o cátion primário é instável demais.');
    return quente
      ? resultado('E1', 'Cátion estabilizado em solvente prótico; o aquecimento favorece a eliminação sobre a substituição.', 'SN1')
      : resultado('SN1', 'Ionização unimolecular em solvente prótico ionizante; o E1 acompanha como via secundária.', 'E1');
  }
  if (s === '1ario') {
    if (r === 'base-forte-impedida') return resultado('E2', 'A base volumosa não alcança o carbono; arranca o H β menos impedido.', 'SN2', 'Hofmann');
    return resultado('SN2', 'Primário e pouco impedido: substituição bimolecular.', quente ? 'E2' : undefined);
  }
  if (s === '2ario' || s === 'alilico-benzilico') {
    const ress = s === 'alilico-benzilico' ? ' A ressonância acelera também a ionização (SN1/E1) em solvente prótico.' : '';
    if (r === 'nu-forte-base-fraca') return resultado('SN2', 'Bom nucleófilo pouco básico: SN2 (mais rápido em solvente aprótico polar).' + ress, quente ? 'E2' : undefined);
    if (r === 'base-forte-pequena') return resultado('E2', 'Base forte em substrato secundário: a E2 compete e vence a SN2.' + ress, 'SN2');
    return resultado('E2', 'Base forte e volumosa: não substitui; elimina, pelo H β mais acessível.', undefined, 'Hofmann');
  }
  // terciário
  if (r === 'base-forte-impedida') return resultado('E2', 'Terciário + base forte volumosa: E2, com H β menos impedido.', undefined, 'Hofmann');
  if (r === 'base-forte-pequena') return resultado('E2', 'Terciário não faz SN2; a base forte promove E2 (Zaitsev).');
  return sol === 'protico-polar'
    ? (quente ? resultado('E1', 'Terciário em solvente prótico: ioniza; o calor favorece E1.', 'SN1') : resultado('SN1', 'Terciário em solvente prótico: ioniza com facilidade.', 'E1'))
    : resultado('E2', 'Terciário não faz SN2; sem ionização, o nucleófilo básico elimina.');
}

/** Cinética: SN2 e E2 são de 2ª ordem (RX e Nu); SN1 e E1 são de 1ª ordem (só RX). */
export function perfilCinetico(m: Mecanismo) {
  const bi = m === 'SN2' || m === 'E2';
  return {
    ordemGlobal: bi ? 2 : 1,
    equacaoVelocidade: bi ? 'v = k [RX] [Nu]' : 'v = k [RX]',
    efeitoDobrarNucleofilo: bi ? 2 : 1,
    efeitoDobrarSubstrato: 2,
  };
}
/** Fator na velocidade inicial ao multiplicar [RX] por fS e [Nu] por fN. */
export function fatorVelocidade(m: Mecanismo, fS: number, fN: number): number {
  return perfilCinetico(m).ordemGlobal === 2 ? fS * fN : fS;
}

export type IsomeroE2 = 'neomentila' | 'mentila' | 'cis-4-tBu' | 'trans-4-tBu';
export interface AvaliacaoE2 {
  grupoAbandonadorAxialNaMaisEstavel: boolean;
  requerInversaoDoAnel: boolean;
  hAntiDisponiveis: number;
  produto: string;
  velocidadeRelativa: number | null;
}
/** E2 em ciclo-hexano: o grupo abandonador e o H β precisam ser trans-diaxiais (McM7, Figs. 11.19–11.20, p. 390). */
export function avaliarE2Cicloexano(i: IsomeroE2): AvaliacaoE2 {
  const d = dados.casos_cicloexano_e2;
  if (i === 'neomentila') {
    const x = d.itens[0];
    return { grupoAbandonadorAxialNaMaisEstavel: true, requerInversaoDoAnel: false, hAntiDisponiveis: x.hAntiNaConformacaoEstavel, produto: x.produto, velocidadeRelativa: d.velocidade_neomentila_sobre_mentila };
  }
  if (i === 'mentila') {
    const x = d.itens[1] as typeof d.itens[1] & { hAntiAposInversao: number };
    return { grupoAbandonadorAxialNaMaisEstavel: false, requerInversaoDoAnel: true, hAntiDisponiveis: x.hAntiAposInversao, produto: x.produto, velocidadeRelativa: 1 };
  }
  const cis = i === 'cis-4-tBu';
  const x = dados.tbutil_trava.itens[cis ? 0 : 1];
  return {
    grupoAbandonadorAxialNaMaisEstavel: x.brAxial,
    // O terc-butila trava a cadeira: inverter o anel o poria axial, o que não ocorre na prática.
    requerInversaoDoAnel: !x.brAxial,
    hAntiDisponiveis: x.hAnti,
    produto: '4-terc-butilciclo-hexeno',
    velocidadeRelativa: null,
  };
}

/** Razão entre o maior e o menor valor de uma lista de dados (para as barras logarítmicas). */
export function razaoMaxMin(valores: number[]): number {
  const v = valores.filter((x) => x > 0);
  return Math.max(...v) / Math.min(...v);
}
export const NUCLEOFILOS = dados.nucleofilicidade_tab_11_1.itens;
export const SOLVENTES = dados.solventes_sn2_p371.itens;
export const SUBSTRATOS_SN2 = dados.reatividade_substrato_sn2.itens;
export const SUBSTRATOS_SN1 = dados.reatividade_substrato_sn1.itens;
