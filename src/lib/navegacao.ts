// ============================================================
// navegacao.ts — a lista de seções do menu, num lugar só.
// O cabeçalho e a barra inferior do celular leem daqui.
// ============================================================

export interface ItemMenu {
  rotulo: string;
  caminho: string;
  /** Outras seções que também deixam este item marcado no menu. */
  tambem?: string[];
}

const TRILHAS = ['/inorganica', '/analitica', '/instrumental', '/quimica-geral', '/organica', '/fisico-quimica', '/bioquimica'];

/** Menu principal (cabeçalho). */
export const menuPrincipal: ItemMenu[] = [
  { rotulo: 'Trilhas', caminho: '/trilhas', tambem: TRILHAS },
  { rotulo: 'Laboratório', caminho: '/laboratorio' },
  { rotulo: 'Equipamentos', caminho: '/equipamentos' },
  { rotulo: 'Questões', caminho: '/questoes' },
  { rotulo: 'Sobre', caminho: '/sobre' },
];

/** Barra inferior do celular: 4 itens, cada um com o nome do ícone. */
export const menuCelular: (ItemMenu & { icone: 'inicio' | 'trilhas' | 'lab' | 'perfil' })[] = [
  { rotulo: 'Início', caminho: '/', icone: 'inicio' },
  { rotulo: 'Trilhas', caminho: '/trilhas', tambem: TRILHAS, icone: 'trilhas' },
  { rotulo: 'Lab', caminho: '/laboratorio', icone: 'lab' },
  { rotulo: 'Perfil', caminho: '/progresso', icone: 'perfil' },
];
