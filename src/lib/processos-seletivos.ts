// processos-seletivos.ts — categorias de seleção e fontes oficiais; usado em /processos-seletivos e na busca do site.
export const categorias = [
  {
    id: 'pos',
    nome: 'Pós-graduação',
    resumo: 'Seleções de mestrado e doutorado: cada programa publica o próprio edital. Em geral usam o EUQ como prova e somam a prova de títulos (análise de currículo).',
    fontes: [
      { rotulo: 'EUQ: editais abertos em programas de pós (lista atualizada pela SBQ)', href: 'https://euq.sbq.org.br/editais.php' },
      { rotulo: 'Exemplo de edital: PPGQ/UFSC, ingresso em 2027.1', href: 'https://ppgqmc.ufsc.br/2026/08/24/processo-seletivo-ingresso-em-2027-1/' },
      { rotulo: 'Exemplo de edital: PPGQ/UDESC, doutorado 2027/1 (prova escrita, currículo Lattes com tabela de pontos e ementa)', href: 'https://www.udesc.br/arquivos/cct/id_cpmenu/902/Edital_11_2026_PPGQ_2027_01_doutorado_49770_2026_17972761285582_902.pdf' },
      { rotulo: 'CAPES (agência que avalia os programas)', href: 'https://www.gov.br/capes/pt-br' },
      { rotulo: 'CNPq (bolsas e Plataforma Lattes)', href: 'https://www.gov.br/cnpq/pt-br' },
    ],
    trilhas: ['quimica-geral', 'inorganica', 'organica', 'fisico-quimica', 'analitica'],
  },
  {
    id: 'euq',
    nome: 'Exame Unificado de Química (EUQ)',
    resumo: 'Prova única usada por vários programas de pós-graduação em Química como etapa de seleção.',
    fontes: [{ rotulo: 'Página oficial do EUQ (Sociedade Brasileira de Química)', href: 'https://euq.sbq.org.br' }],
    trilhas: ['quimica-geral', 'inorganica', 'organica', 'fisico-quimica', 'analitica'],
  },
  {
    id: 'concursos',
    nome: 'Concursos',
    resumo: 'Perito, docente de instituto federal, Petrobras, Anvisa e outros: o conteúdo programático vem do edital de cada concurso.',
    fontes: [
      { rotulo: 'Anvisa', href: 'https://www.gov.br/anvisa/pt-br' },
      { rotulo: 'Petrobras', href: 'https://petrobras.com.br' },
      { rotulo: 'Exemplo de prova: Professor de Química (FGV), caderno objetivo em PDF', href: 'https://conhecimento.fgv.br/sites/default/files/concursos/professor-de-quimicacns116-tipo-1.pdf' },
      { rotulo: 'Exemplo de prova: Professor de Química (CEV/UECE), 80 questões, em PDF', href: 'https://www.cev.uece.br/wp-content/uploads//2021/10/seduccod13gab2.pdf' },
    ],
    trilhas: ['quimica-geral', 'analitica', 'instrumental', 'organica'],
  },
];
export const nomes: Record<string, string> = {
  'quimica-geral': 'Química Geral',
  inorganica: 'Inorgânica',
  organica: 'Orgânica',
  'fisico-quimica': 'Físico-Química',
  analitica: 'Analítica',
  instrumental: 'Instrumental',
};
