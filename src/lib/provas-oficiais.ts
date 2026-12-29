// provas-oficiais.ts — junta a transcrição (src/content/provas-oficiais) com o catálogo e o gabarito
// definitivo (ferramentas/provas-oficiais) e decide o que pode aparecer no site.
import catalogo from '../../ferramentas/provas-oficiais/provas.json';
import indice from '../../ferramentas/provas-oficiais/indice.json';

export interface Prova {
  id: string; banca: string; prova: string; ano: number; cargo: string; uso: string;
  linkProva?: string; linkGabarito?: string; linkJustificativas?: string; paginaOficial?: string; avisoPublico?: string;
}
export interface ItemIndice {
  prova: string; numero: number; pagina: number; gabarito: string | null; situacao: 'valida' | 'anulada' | 'alterada';
  gabaritoPreliminar?: string; motivoOficial?: string | null; igualA?: string;
}
export interface Alternativa { letra: string; texto: string }
export interface QuestaoTranscrita {
  numero: number; pagina?: number; grupo?: string; enunciado?: string; alternativas?: Alternativa[];
  comentarioOficial?: Record<string, string>; fora?: string; igualA?: string;
}
export interface Transcricao {
  prova: string; textos: Record<string, string>; questoes: QuestaoTranscrita[];
  figurasPendentes?: Record<string, string>; adaptacoes?: Record<string, string>; notas?: Record<string, string>;
}
export type Espera = 'figura' | 'copia';
export interface QuestaoOficial {
  prova: string; numero: number; pagina: number; apoio: string; enunciado: string; alternativas: Alternativa[];
  gabarito: string | null; situacao: ItemIndice['situacao']; gabaritoPreliminar?: string; motivoOficial?: string | null;
  comentarios?: Record<string, string>; adaptacoes: string[]; notas: string[]; repeteDe?: string;
  /** Por que ainda não aparece: falta desenhar a figura ou o PDF oficial está ilegível. */
  espera?: Espera;
}

export const PROVAS = (catalogo as Prova[]).filter((p) => p.uso === 'liberada');
const chave = (prova: string, n: number) => `${prova}#${n}`;
const INDICE = new Map((indice as ItemIndice[]).map((i) => [chave(i.prova, i.numero), i]));

/** Todas as questões de uma prova, já com o texto da questão repetida no lugar. */
export function questoesDaProva(id: string, transcricoes: Map<string, Transcricao>): QuestaoOficial[] {
  const t = transcricoes.get(id);
  if (!t) throw new Error(`Prova sem transcrição: ${id}`);
  return t.questoes.map((q) => {
    const item = INDICE.get(chave(id, q.numero));
    if (!item) throw new Error(`Questão fora do índice: ${chave(id, q.numero)}`);
    let origem = t;
    let texto = q;
    if (q.igualA) {
      const [prova, n] = q.igualA.split('#');
      origem = transcricoes.get(prova)!;
      texto = origem.questoes.find((x) => x.numero === Number(n))!;
    }
    const alvos = [String(texto.numero), ...(texto.grupo ? [texto.grupo] : [])];
    const buscar = (m?: Record<string, string>) => alvos.flatMap((a) => (m?.[a] ? [m[a]] : []));
    return {
      prova: id, numero: q.numero, pagina: item.pagina,
      apoio: texto.grupo ? (origem.textos[texto.grupo] ?? '') : '',
      enunciado: texto.enunciado ?? '', alternativas: texto.alternativas ?? [],
      gabarito: item.gabarito, situacao: item.situacao, gabaritoPreliminar: item.gabaritoPreliminar, motivoOficial: item.motivoOficial,
      // A justificativa foi escrita para o gabarito preliminar: só vale quando ele não mudou.
      comentarios: item.situacao === 'valida' ? texto.comentarioOficial : undefined,
      adaptacoes: buscar(origem.adaptacoes), notas: buscar(origem.notas), repeteDe: q.igualA,
      espera: texto.fora ? 'copia' : buscar(origem.figurasPendentes).length ? 'figura' : undefined,
    };
  });
}

/** Itens de certo ou errado não trazem alternativas na prova. */
export const alternativasDe = (q: QuestaoOficial): Alternativa[] =>
  q.alternativas.length ? q.alternativas : [{ letra: 'C', texto: 'Certo' }, { letra: 'E', texto: 'Errado' }];

export const nomeDaProva = (p: Prova) => `${p.prova} ${p.ano}`;
export const linkDaProva = (p: Prova) => p.linkProva ?? '';
export const linkDoGabarito = (p: Prova) => p.linkGabarito ?? '';
