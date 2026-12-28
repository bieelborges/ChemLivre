// Questões de uma trilha já em HTML. A página de praticar só baixa as trilhas de que precisa.
import { getCollection } from 'astro:content';
import { TRILHAS_QUESTOES, indiceQuestoes } from '../../lib/indice-questoes';
import { questaoEmHtml } from '../../lib/questao-html';

export const getStaticPaths = () => TRILHAS_QUESTOES.map((t) => ({ params: { trilha: t.rota } }));

export async function GET({ params }: { params: { trilha: string } }) {
  const ids = new Set((await indiceQuestoes()).filter((i) => i.trilha === params.trilha).map((i) => i.id));
  const questoes = (await getCollection('questoes')).filter((q) => ids.has(q.id));
  return new Response(JSON.stringify(Object.fromEntries(questoes.map((q) => [q.id, questaoEmHtml(q)]))), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
