// ============================================================
// revisao.ts — os estados de revisão do conteúdo (decisão de 27/11/2026).
//
//  ia          conferido com a fonte citada, por IA (nível de partida; nunca dizemos "correto", dizemos "conferido com a fonte")
//  comunidade  revisado por ≥ 2 pessoas, com nome ou usuário público (só depois do site pronto)
//  autor       revisado pelo Gabriel Borges
//
// Por que existe: substitui o antigo `revisado: true/false`. Quem confere um texto escrito por IA tem pontos cegos parecidos,
// então o que protege o leitor é a FONTE com página; o estado só conta quem olhou. Cada dado guarda o seu estado, e o site
// mostra um aviso único e discreto, sem selo em cada seção.
// ============================================================

export const ESTADOS_DE_REVISAO = ['ia', 'comunidade', 'autor'] as const;
export type EstadoDeRevisao = (typeof ESTADOS_DE_REVISAO)[number];

/** Texto curto de cada estado, para o aviso discreto das páginas. */
export const ROTULO: Record<EstadoDeRevisao, string> = {
  ia: 'conferido com as fontes por IA; ainda sem revisão da comunidade nem do autor',
  comunidade: 'revisado pela comunidade; ainda sem revisão do autor',
  autor: 'revisado pelo autor',
};

/** O estado de um conjunto é o do item MENOS revisado (um único `ia` mantém o conjunto em `ia`). */
export function estadoDoConjunto(estados: EstadoDeRevisao[]): EstadoDeRevisao {
  if (estados.length === 0) return 'ia';
  return estados.reduce((menor, e) => (ESTADOS_DE_REVISAO.indexOf(e) < ESTADOS_DE_REVISAO.indexOf(menor) ? e : menor));
}
