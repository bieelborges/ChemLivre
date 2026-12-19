// Contrato dos adaptadores de "modelo ao vivo" (um por aparelho) usados por EquipamentoPorDentro.astro.
export interface Contexto {
  raiz: HTMLElement; // a <section data-por-dentro>
  palco: HTMLElement;
  svg: SVGSVGElement;
  geo: any; // data-geo do SVG (projeção e posições, escritas pelo gerador)
  grupos: SVGGElement[]; // todas as peças (.cl-part)
  dados: any; // o JSON do aparelho
  leitura: HTMLElement; // texto do canto da figura
  atualizar(): void; // refaz a legenda aberta (ou o texto do canto) depois de mudar o estado
  ignorarProximoClique(): void; // após arrastar uma peça, o clique que sobra não abre a legenda
  atual(): string | null;
}
export interface ModeloAtivo {
  textoPadrao(): string; // texto do canto quando nenhuma peça está em foco
  extra(id: string): string; // frase que depende do estado e se soma à legenda da peça
}
export type Modelo = (ctx: Contexto) => ModeloAtivo;
