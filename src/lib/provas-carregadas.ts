// provas-carregadas.ts — lê a coleção de provas oficiais uma vez e devolve as questões de cada prova.
import { getCollection } from 'astro:content';
import { PROVAS, questoesDaProva, type Prova, type QuestaoOficial, type Transcricao } from './provas-oficiais';

export async function carregarProvas(): Promise<{ p: Prova; questoes: QuestaoOficial[] }[]> {
  const t = new Map((await getCollection('provas-oficiais')).map((e) => [e.data.prova, e.data as Transcricao]));
  return PROVAS.map((p) => ({ p, questoes: questoesDaProva(p.id, t) }));
}
