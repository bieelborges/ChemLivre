// ============================================================
// conceitos.ts — lê o glossário (src/data/conceitos.json) para o <Termo> e para a página /conceitos.
//
// Analogia: conceitos.json é o "índice remissivo" do site. Cada verbete diz o que o conceito é, de onde veio
// a definição (livro e página) e em que módulo ele é tratado a fundo. O <Termo> e a página /conceitos só LEEM
// esse índice; nenhum deles guarda texto próprio, então corrigir uma definição é mexer num lugar só.
// ============================================================
import dados from '../../data/conceitos.json';
import { url } from '../../lib/caminhos';

/** Um lugar do site: o módulo (slug do arquivo .mdx) e, se houver, a cena (id da <Cena>). */
/** Trilhas com módulos (cada uma é uma coleção em src/content/). Sem `trilha`, vale a inorgânica. */
export type Trilha = 'inorganica' | 'analitica' | 'instrumental' | 'quimica-geral' | 'organica' | 'fisico-quimica' | 'bioquimica';
export type Lugar = { modulo: string; cena?: string; trilha?: Trilha };

/** Um verbete do glossário (o formato está explicado no campo "_leia" do JSON). */
export type Conceito = {
  id: string;
  nome: string;
  definicao: string;
  fonte: string;
  revisao: string;
  modulo_principal: string;
  /** trilha do módulo principal (padrão: inorganica) */
  trilha?: Trilha;
  cena?: string;
  tambem_em: Lugar[];
};

export const CONCEITOS: Conceito[] = dados.conceitos as Conceito[];

/**
 * Procura um conceito pelo id. Se não existir, PARA a construção do site com uma mensagem clara
 * (é melhor o build falhar do que publicar um termo clicável que abre um cartão vazio).
 */
export function conceito(id: string, onde = ''): Conceito {
  const c = CONCEITOS.find((x) => x.id === id);
  if (!c) {
    const conhecidos = CONCEITOS.map((x) => x.id).join(', ');
    throw new Error(
      `<Termo id="${id}">${onde ? ` em ${onde}` : ''}: o conceito "${id}" não existe em src/data/conceitos.json. ` +
        `Acrescente o verbete lá (com definição e fonte com página) ou corrija o id. Ids existentes: ${conhecidos}.`,
    );
  }
  return c;
}

/**
 * Um id único para ligar um botão ao cartão/janela que ele abre (aria-controls, popovertarget).
 * O contador vive enquanto o site é construído, então nunca repete, nem entre páginas.
 */
let contador = 0;
export function proximoId(prefixo: string): string {
  contador += 1;
  return `${prefixo}-${contador}`;
}

/** Endereço de um lugar: /<trilha>/<modulo>/#<cena> (a cena vira âncora da página). */
export function linkDoLugar(l: Lugar): string {
  return url(`/${l.trilha ?? 'inorganica'}/${l.modulo}`) + (l.cena ? `#${l.cena}` : '');
}
