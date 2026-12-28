// grupos-trilhas.ts — os módulos de cada trilha reunidos por assunto, na ordem de estudo.
// Trilha que não está aqui (ainda curta) aparece numa fileira só, sem título de grupo.

export interface GrupoTrilha { nome: string; de: number; ate: number }

export const GRUPOS_TRILHAS: Record<string, GrupoTrilha[]> = {
  inorganica: [
    { nome: 'Estrutura e ligação', de: 1, ate: 4 },
    { nome: 'Ácidos, sólidos, redox e blocos s e p', de: 5, ate: 8 },
    { nome: 'Química de coordenação', de: 9, ate: 13 },
    { nome: 'Organometálica, bloco f e bioinorgânica', de: 14, ate: 16 },
  ],
  analitica: [
    { nome: 'Estatística, calibração e equilíbrios', de: 1, ate: 4 },
    { nome: 'Gravimetria e volumetrias', de: 5, ate: 9 },
  ],
  instrumental: [
    { nome: 'Eletroanalítica', de: 1, ate: 3 },
    { nome: 'Espectroscopia', de: 4, ate: 9 },
    { nome: 'Separações', de: 10, ate: 12 },
  ],
};

/** Divide os módulos (já em ordem) nos grupos da trilha; número fora dos grupos vai para o fim, para nada sumir. */
export function agrupar<T>(rota: string, modulos: T[], numero: (m: T) => number): { nome: string; modulos: T[] }[] {
  const grupos = (GRUPOS_TRILHAS[rota] ?? []).map((g) => ({ nome: g.nome, modulos: modulos.filter((m) => numero(m) >= g.de && numero(m) <= g.ate) }));
  const resto = modulos.filter((m) => !grupos.some((g) => g.modulos.includes(m)));
  if (resto.length) grupos.push({ nome: grupos.length ? 'Outros módulos' : '', modulos: resto });
  return grupos.filter((g) => g.modulos.length);
}
