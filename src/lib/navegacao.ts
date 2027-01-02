// ============================================================
// navegacao.ts — a lista ÚNICA de seções do site.
// O cabeçalho, o menu lateral, o menu e a barra do celular, a página
// inicial e a busca leem daqui. Página principal nova entra só aqui
// (navegacao.test.ts reprova a que ficar de fora).
// ============================================================
import { estaEm } from './caminhos';

export type IconeMenu = 'inicio' | 'trilhas' | 'lab' | 'questoes' | 'biblioteca' | 'perfil';

export interface ItemMenu {
  rotulo: string;
  caminho: string;
  /** Uma frase para a página inicial e para a busca. */
  resumo?: string;
  /** Cor da área (só nas trilhas). */
  area?: string;
  /** Subtópicos (menu lateral): abrem sob o item. */
  filhos?: ItemMenu[];
  /** Grupo sem página própria: o nome leva à página da seção de cima e não fica marcado como página atual. */
  semGeral?: boolean;
  /** Id do trecho da página para onde o nome leva (ex.: a área dentro de /laboratorio). */
  ancora?: string;
}

export interface Secao extends ItemMenu {
  icone: IconeMenu;
  /** Nome na barra inferior do celular, onde cabem poucas letras. */
  curto?: string;
  itens: ItemMenu[];
}

/** As 7 áreas. `nome` é o nome por extenso, usado nos cartões. */
export const AREAS = [
  { rota: 'quimica-geral', area: 'solidos', rotulo: 'Química Geral', nome: 'Química Geral', resumo: 'Matéria, medidas, mol, reações em solução e gases.' },
  { rota: 'organica', area: 'estrutura', rotulo: 'Orgânica', nome: 'Química Orgânica', resumo: 'Estrutura, ressonância, acidez e mecanismos.' },
  { rota: 'fisico-quimica', area: 'redox', rotulo: 'Físico-Química', nome: 'Físico-Química', resumo: 'Gases reais, energia, entropia e equilíbrio de fases.' },
  { rota: 'bioquimica', area: 'acidos', rotulo: 'Bioquímica', nome: 'Bioquímica', resumo: 'Água, tampões, aminoácidos, proteínas e enzimas.' },
  { rota: 'inorganica', area: 'coordenacao', rotulo: 'Inorgânica', nome: 'Química Inorgânica', resumo: 'Da estrutura atômica à bioinorgânica.' },
  { rota: 'analitica', area: 'quimiometria', rotulo: 'Analítica', nome: 'Química Analítica', resumo: 'Estatística, calibração, equilíbrios e volumetrias.' },
  { rota: 'instrumental', area: 'elementos', rotulo: 'Instrumental', nome: 'Análise Instrumental', resumo: 'Eletroanalítica, espectrometria e cromatografia.' },
] as const;

export const secoes: Secao[] = [
  {
    rotulo: 'Trilhas', caminho: '/trilhas', icone: 'trilhas', resumo: 'Módulos visuais em sequência.',
    itens: [
      ...AREAS.map((a) => ({ rotulo: a.rotulo, caminho: `/${a.rota}`, resumo: a.resumo, area: a.area })),
      { rotulo: 'Trilha por ementa', caminho: '/trilha-por-ementa', resumo: 'Abra a ementa ou o edital e veja o que estudar.' },
    ],
  },
  {
    rotulo: 'Laboratório', curto: 'Lab', caminho: '/laboratorio', icone: 'lab', resumo: 'Experimentos para fazer na tela.',
    itens: [
      { rotulo: 'Bancadas', caminho: '/laboratorio', resumo: 'Experimentos em 3D, passo a passo.' },
      { rotulo: 'Equipamentos', caminho: '/equipamentos', resumo: 'O aparelho aberto, peça por peça.' },
      { rotulo: 'Dados reais', caminho: '/dados-reais', resumo: 'Compare com a bancada de verdade e envie o seu.' },
    ],
  },
  {
    rotulo: 'Questões', caminho: '/questoes', icone: 'questoes', resumo: 'Treino com dicas em passos.',
    itens: [
      { rotulo: 'Praticar', caminho: '/questoes', resumo: 'Comentadas, com dicas em passos.' },
      { rotulo: 'Provas oficiais', caminho: '/questoes/provas', resumo: 'Enade e concursos, com o gabarito da banca.' },
      { rotulo: 'Processos seletivos', caminho: '/processos-seletivos', resumo: 'Pós-graduação, EUQ e concursos.' },
    ],
  },
  {
    rotulo: 'Biblioteca', caminho: '/biblioteca', icone: 'biblioteca', resumo: 'Livros e definições.',
    itens: [
      { rotulo: 'Estante', caminho: '/biblioteca', resumo: 'Clássicos traduzidos e os livros de cada trilha.' },
      { rotulo: 'Conceitos', caminho: '/conceitos', resumo: 'Glossário com definição curta e fonte.' },
    ],
  },
  {
    rotulo: 'Minha área', curto: 'Perfil', caminho: '/progresso', icone: 'perfil', resumo: 'Seu estudo.',
    itens: [
      { rotulo: 'Progresso', caminho: '/progresso', resumo: 'O que já estudou e o que revisar hoje.' },
      { rotulo: 'Conta', caminho: '/conta', resumo: 'Opcional: leva o progresso para outros aparelhos.' },
    ],
  },
];

/** Minha área aparece como ícone no cabeçalho e em faixa própria na página inicial. */
export const minhaArea = secoes.find((s) => s.icone === 'perfil')!;
export const secoesDeConteudo = secoes.filter((s) => s !== minhaArea);

/** Fim do menu. */
export const fimDoMenu: ItemMenu[] = [
  { rotulo: 'Sobre', caminho: '/sobre' },
  { rotulo: 'Correções', caminho: '/correcoes' },
];

/** Barra inferior do celular: o início e três seções. */
export const menuCelular: (Pick<Secao, 'caminho' | 'icone'> & { rotulo: string; itens: ItemMenu[] })[] = [
  { rotulo: 'Início', caminho: '/', icone: 'inicio', itens: [] },
  ...secoes.filter((s) => ['trilhas', 'lab', 'perfil'].includes(s.icone)).map((s) => ({ rotulo: s.curto ?? s.rotulo, caminho: s.caminho, icone: s.icone, itens: s.itens })),
];

/** Todos os endereços sob uma lista de itens. Os grupos sem página própria contam só pelos filhos. */
export function caminhosDe(itens: (ItemMenu & { itens?: ItemMenu[] })[]): string[] {
  return itens.flatMap((i) => [...(i.semGeral ? [] : [i.caminho]), ...caminhosDe(i.filhos ?? i.itens ?? [])]);
}

/** O endereço do menu onde a página está: o mais específico (em /questoes/provas vale Provas oficiais, não Praticar). */
export function caminhoAtivo(atual: string, caminhos: string[]): string | undefined {
  return caminhos.filter((c) => estaEm(atual, c)).sort((a, b) => b.length - a.length)[0];
}
