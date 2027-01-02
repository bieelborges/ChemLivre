// Toda página principal precisa estar no menu e na página inicial. Página nova fora da lista reprova aqui.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { equipamentos } from './catalogo-equipamentos';
import { gruposLaboratorio } from './catalogo-laboratorio';
import { caminhoAtivo, caminhosDe, fimDoMenu, menuCelular, minhaArea, secoes, secoesDeConteudo } from './navegacao';

const ler = (arquivo: string) => readFileSync(arquivo, 'utf8');
const paginas = (readdirSync('src/pages', { recursive: true }) as string[])
  .filter((p) => p.endsWith('.astro') && !p.includes('['))
  .map((p) => `/${p.replaceAll('\\', '/').replace(/\.astro$/, '').replace(/(^|\/)index$/, '')}`);

/** Páginas que não são seções: o motivo fica escrito, para a exceção ser uma escolha. */
const FORA: Record<string, string> = {
  '/': 'é a própria página inicial',
  '/404': 'página de erro',
  '/estilo': 'guia interno de estilo',
  '/equipe': 'só para a equipe, com atalho em /conta',
  '/creditos': 'no rodapé',
  '/privacidade': 'no rodapé',
  '/questoes/provas/anuladas': 'dentro de Provas oficiais',
};
const doCatalogo = new Set([
  ...gruposLaboratorio.flatMap((g) => g.bancadas.map((b) => `/laboratorio/${b.slug}`)),
  ...equipamentos.map((e) => `/equipamentos/${e.slug}`),
]);
const principais = paginas.filter((p) => !(p in FORA) && !doCatalogo.has(p));
const noMenu = new Set(caminhosDe([...secoes, ...fimDoMenu]));

describe('navegação', () => {
  it('toda página principal está no menu, e o menu só leva a páginas que existem', () => {
    expect(principais.filter((p) => !noMenu.has(p))).toEqual([]);
    expect([...noMenu].filter((c) => !paginas.includes(c))).toEqual([]);
    expect(Object.keys(FORA).filter((p) => !paginas.includes(p))).toEqual([]);
  });

  it('toda página principal está na página inicial', () => {
    const inicial = ler('src/pages/index.astro');
    const rodape = ler('src/components/Rodape.astro');
    // A inicial desenha estas listas inteiras; Sobre e Correções vêm no rodapé, que está em todas as páginas.
    for (const lista of ['secoesDeConteudo.map(', 'minhaArea.itens.map(', 'AREAS.map(', "s.itens.filter((i) => !i.area).map("]) expect(inicial).toContain(lista);
    const naInicial = new Set(caminhosDe([...secoesDeConteudo, minhaArea]));
    expect(principais.filter((p) => !naInicial.has(p) && !rodape.includes(`url('${p}')`))).toEqual([]);
  });

  it('cabeçalho, menu lateral e barra do celular usam a lista única', () => {
    for (const c of ['Cabecalho', 'BarraLateral']) for (const nome of ['secoes', 'fimDoMenu']) expect(ler(`src/components/${c}.astro`)).toMatch(new RegExp(`\\b${nome}\\.map\\(`));
    expect(menuCelular.map((i) => i.rotulo)).toEqual(['Início', 'Trilhas', 'Lab', 'Perfil']);
  });

  it('a página inicial não tem quantidade digitada', () => {
    expect(ler('src/pages/index.astro').split('<style>')[0]).not.toMatch(/\d+\s+(módulos|bancadas|equipamentos|questões|provas|obras|clássicos|conceitos|trilhas|áreas)/i);
  });

  it('todo recurso tem uma frase para a página inicial', () => {
    expect(secoes.flatMap((s) => s.itens).filter((i) => !i.resumo).map((i) => i.rotulo)).toEqual([]);
  });

  it('marca o item mais específico', () => {
    const c = [...noMenu];
    expect(caminhoAtivo('/questoes/', c)).toBe('/questoes');
    expect(caminhoAtivo('/questoes/provas/enade-2021/', c)).toBe('/questoes/provas');
    expect(caminhoAtivo('/organica/alquenos/', c)).toBe('/organica');
    expect(caminhoAtivo('/trilha-por-ementa/', c)).toBe('/trilha-por-ementa');
    expect(caminhoAtivo('/', c)).toBeUndefined();
  });
});
