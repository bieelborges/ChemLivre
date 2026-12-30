// questao-html.ts — na construção: transforma uma questão do acervo em HTML com fórmulas prontas para a ilha interativa.
import type { CollectionEntry } from 'astro:content';
import { embaralhar, ordenarOpcoes } from './embaralhar';
import { comFormulas } from './formulas';

const ROTULOS = { autoral: 'Questão autoral', inspirada: 'Questão nova', adaptada: 'Questão adaptada', exemplo: 'Exemplo para testar o motor' };

export function questaoEmHtml({ id, data: d }: Pick<CollectionEntry<'questoes'>, 'id' | 'data'>) {
  const html = { enunciado: comFormulas(d.enunciado), dicas: d.dicas.map(comFormulas), resolucao: comFormulas(d.resolucao) };
  const detalhes =
    d.tipo === 'multipla'
      ? { tipo: d.tipo, alternativas: embaralhar(d.alternativas, id).map((a) => ({ html: comFormulas(a.texto), correta: a.correta, porque: comFormulas(a.porque) })) }
      : d.tipo === 'arrastar'
        ? {
            tipo: d.tipo,
            itens: embaralhar(d.itens, id).map((i) => ({ id: i.id, html: comFormulas(i.texto) })),
            alvos: d.alvos.map((a) => ({ id: a.id, html: comFormulas(a.texto) })),
            resposta: d.resposta,
            respostasEquivalentes: d.respostasEquivalentes,
          }
        : d.tipo === 'slider'
          ? { tipo: d.tipo, min: d.min, max: d.max, passo: d.passo, unidade: d.unidade, resposta: d.resposta, tolerancia: d.tolerancia }
          : { tipo: d.tipo, lacunas: d.lacunas.map((l, k) => ({ rotulo: comFormulas(l.rotulo), opcoes: ordenarOpcoes(l.opcoes, `${id}-${k}`).map((o) => ({ valor: o, html: comFormulas(o) })), correta: l.correta })) };
  const referencia = d.fonte.tipo !== 'autoral' && d.fonte.tipo !== 'exemplo' ? ` · ${d.fonte.referencia}` : '';
  const legenda = `${ROTULOS[d.fonte.tipo]}${referencia}${d.fonte.dados ? ` · Dados: ${d.fonte.dados}` : ''}`;
  return { html, detalhes, legenda };
}
export type QuestaoEmHtml = ReturnType<typeof questaoEmHtml>;
