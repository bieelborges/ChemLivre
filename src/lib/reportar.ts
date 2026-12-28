// ============================================================
// reportar.ts — monta o relato de erro do botão "Reportar erro" do rodapé.
//
// Como funciona (decisão de 27/11/2026, sem serviço externo de formulário):
//  • "Abrir no GitHub" abre uma issue já preenchida no repositório público (o relato fica público, com o usuário de quem enviar);
//  • "Enviar por e-mail" abre o e-mail do aluno já preenchido (o relato fica só com o autor).
// Nenhum dado pessoal é pedido. Só entram a página, a categoria e o texto que a pessoa escreve.
// Fica num arquivo à parte para poder ser testado sem navegador.
// ============================================================

export const REPOSITORIO = 'https://github.com/bieelborges/ChemLivre';
export const EMAIL_CONTATO = 'contato@chemlivre.com.br';
/**
 * Pedidos sobre dados pessoais (/privacidade). Sempre um e-mail, nunca issue pública.
 * Enquanto não houver uma caixa própria, usa o contato que já existe; para trocar, mude só esta linha.
 */
export const EMAIL_PRIVACIDADE: string = EMAIL_CONTATO;

export const CATEGORIAS = [
  { id: 'conteudo', rotulo: 'Erro de conteúdo (química, valor, fórmula)', curto: 'Conteúdo' },
  { id: 'texto', rotulo: 'Erro de texto (ortografia, clareza)', curto: 'Texto' },
  { id: 'fonte', rotulo: 'Fonte ou referência (falta, errada, sem página)', curto: 'Fonte' },
  { id: 'tecnico', rotulo: 'Problema técnico (visual, interação, celular)', curto: 'Técnico' },
  { id: 'sugestao', rotulo: 'Sugestão de melhoria (explicação, figura, exercício)', curto: 'Sugestão' },
  { id: 'outro', rotulo: 'Outro assunto', curto: 'Outro' },
] as const;

export type CategoriaId = (typeof CATEGORIAS)[number]['id'];

export interface Relato {
  categoria: CategoriaId;
  texto: string;
  /** Endereço completo da página onde a pessoa estava. */
  pagina: string;
}

/** Limite do texto, para a URL não passar do que os navegadores e o GitHub aceitam. */
const MAX_TEXTO = 3000;

export function montarRelato(r: Relato): { titulo: string; corpo: string } {
  const cat = CATEGORIAS.find((c) => c.id === r.categoria) ?? CATEGORIAS[CATEGORIAS.length - 1];
  const texto = r.texto.trim().slice(0, MAX_TEXTO);
  let caminho = r.pagina;
  try {
    caminho = new URL(r.pagina).pathname;
  } catch {
    /* mantém o texto como veio */
  }
  return {
    titulo: `[${cat.curto}] ${caminho}`,
    corpo: `**Página:** ${r.pagina}\n**Categoria:** ${cat.rotulo}\n\n${texto}\n\n---\n_Enviado pelo botão "Reportar erro" do site._`,
  };
}

/** Endereço de uma issue do GitHub já preenchida. */
export function urlDaIssue(r: Relato): string {
  const { titulo, corpo } = montarRelato(r);
  return `${REPOSITORIO}/issues/new?title=${encodeURIComponent(titulo)}&body=${encodeURIComponent(corpo)}`;
}

/** Endereço `mailto:` já preenchido. */
export function urlDoEmail(r: Relato): string {
  const { titulo, corpo } = montarRelato(r);
  return `mailto:${EMAIL_CONTATO}?subject=${encodeURIComponent('Chem Livre ' + titulo)}&body=${encodeURIComponent(corpo)}`;
}

/** O relato só é enviado se a pessoa escreveu algo de verdade. */
export const relatoValido = (texto: string) => texto.trim().length >= 10;
