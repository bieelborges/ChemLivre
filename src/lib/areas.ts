// ============================================================
// areas.ts — as famílias de cor da trilha e o nome de cada uma.
// O valor (ex.: 'redox') é o mesmo usado no CSS: data-area="redox".
// ============================================================

export const AREAS = ['estrutura', 'acidos', 'solidos', 'redox', 'coordenacao', 'elementos', 'quimiometria'] as const;

export type Area = (typeof AREAS)[number];

/** Nome da área como aparece na etiqueta. */
export const NOME_DA_AREA: Record<Area, string> = {
  estrutura: 'Estrutura',
  acidos: 'Ácidos e bases',
  solidos: 'Sólidos',
  redox: 'Redox',
  coordenacao: 'Coordenação',
  elementos: 'Elementos',
  quimiometria: 'Quimiometria',
};

/** Trilhas novas cuja cor-área não diz o assunto: a etiqueta mostra o nome da trilha. */
const ROTULO_DA_TRILHA: Record<string, string> = {
  'quimica-geral': 'Química Geral',
  'fisico-quimica': 'Físico-Química',
  bioquimica: 'Bioquímica',
};
export const etiquetaDoModulo = (area: Area, rota?: string): string => (rota && ROTULO_DA_TRILHA[rota]) || NOME_DA_AREA[area];
