// ============================================================
// navegacao.ts — a lista de seções do menu, num lugar só.
// O cabeçalho e a barra inferior do celular leem daqui.
// ============================================================

export interface ItemMenu {
  rotulo: string;
  caminho: string;
  /** Outras seções que também deixam este item marcado no menu. */
  tambem?: string[];
  /** Subtópicos (menu lateral): abrem sob o item. */
  filhos?: ItemMenu[];
  /** Grupo sem página própria: o nome leva à página da seção de cima e não fica marcado como página atual. */
  semGeral?: boolean;
  /** Id do trecho da página para onde o nome leva (ex.: a área dentro de /laboratorio). */
  ancora?: string;
}

const TRILHAS = ['/inorganica', '/analitica', '/instrumental', '/quimica-geral', '/organica', '/fisico-quimica', '/bioquimica'];

/** Menu principal (cabeçalho). */
export const menuPrincipal: ItemMenu[] = [
  { rotulo: 'Trilhas', caminho: '/trilhas', tambem: TRILHAS },
  { rotulo: 'Laboratório', caminho: '/laboratorio' },
  { rotulo: 'Equipamentos', caminho: '/equipamentos' },
  { rotulo: 'Questões', caminho: '/questoes' },
  { rotulo: 'Biblioteca', caminho: '/biblioteca' },
  { rotulo: 'Sobre', caminho: '/sobre' },
];

/** Barra inferior do celular: 4 itens, cada um com o nome do ícone. */
export const menuCelular: (ItemMenu & { icone: 'inicio' | 'trilhas' | 'lab' | 'perfil' })[] = [
  { rotulo: 'Início', caminho: '/', icone: 'inicio' },
  { rotulo: 'Trilhas', caminho: '/trilhas', tambem: TRILHAS, icone: 'trilhas' },
  { rotulo: 'Lab', caminho: '/laboratorio', icone: 'lab' },
  { rotulo: 'Perfil', caminho: '/progresso', icone: 'perfil' },
];

/** Barra lateral do desktop: grupos de seções. Só entram páginas que existem. */
export interface GrupoMenu {
  titulo: string;
  itens: ItemMenu[];
}
export const menuLateral: GrupoMenu[] = [
  {
    titulo: 'Estudar',
    itens: [
      { rotulo: 'Trilhas', caminho: '/trilhas', tambem: TRILHAS },
      { rotulo: 'Laboratório', caminho: '/laboratorio' },
      { rotulo: 'Equipamentos', caminho: '/equipamentos' },
    ],
  },
  {
    titulo: 'Praticar',
    itens: [
      { rotulo: 'Questões', caminho: '/questoes' },
      { rotulo: 'Biblioteca', caminho: '/biblioteca' },
      { rotulo: 'Processos seletivos', caminho: '/processos-seletivos' },
      { rotulo: 'Trilha por ementa', caminho: '/trilha-por-ementa' },
    ],
  },
  {
    titulo: 'Comunidade',
    itens: [
      { rotulo: 'Dados reais', caminho: '/dados-reais' },
      { rotulo: 'Correções', caminho: '/correcoes' },
      { rotulo: 'Sobre', caminho: '/sobre' },
    ],
  },
  {
    titulo: 'Minha área',
    itens: [
      { rotulo: 'Progresso', caminho: '/progresso' },
      { rotulo: 'Conta', caminho: '/conta' },
    ],
  },
];
