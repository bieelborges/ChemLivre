// indice-questoes.ts — na construção: qual questão é de qual trilha e módulo.
import { getCollection } from 'astro:content';
import type { ItemQuestao } from './respostas';

export const TRILHAS_QUESTOES = [
  { rota: 'quimica-geral', nome: 'Química Geral', area: 'solidos' },
  { rota: 'organica', nome: 'Química Orgânica', area: 'estrutura' },
  { rota: 'fisico-quimica', nome: 'Físico-Química', area: 'redox' },
  { rota: 'bioquimica', nome: 'Bioquímica', area: 'acidos' },
  { rota: 'inorganica', nome: 'Química Inorgânica', area: 'coordenacao' },
  { rota: 'analitica', nome: 'Química Analítica', area: 'quimiometria' },
  { rota: 'instrumental', nome: 'Análise Instrumental', area: 'elementos' },
] as const;

export async function indiceQuestoes(): Promise<ItemQuestao[]> {
  const trilhaDe = new Map<string, string>();
  for (const t of TRILHAS_QUESTOES) for (const m of await getCollection(t.rota)) trilhaDe.set(m.id, t.rota);
  return (await getCollection('questoes'))
    .filter((q) => trilhaDe.has(q.data.modulo))
    .map((q) => ({ id: q.id, trilha: trilhaDe.get(q.data.modulo)!, modulo: q.data.modulo, tipo: q.data.tipo }));
}
