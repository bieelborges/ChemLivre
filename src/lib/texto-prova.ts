// texto-prova.ts — transforma a transcrição das provas oficiais em HTML (na construção).
// Marcas: _{ } e ^{ } fora de $ = índice e expoente; $…$ e $$…$$ = KaTeX; \ce{…} = mhchem;
// linhas com "|" = tabela (a primeira é o cabeçalho); "• " = lista; [figura] = lugar da figura.
import katex from 'katex';
import 'katex/contrib/mhchem';

const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const desenhar = (tex: string, grande = false) => katex.renderToString(tex, { throwOnError: false, output: 'htmlAndMathml', strict: 'ignore', displayMode: grande });
/** Guarda o cifrão de dinheiro (R$, US$), que não abre fórmula. */
const CIFRAO = '\u0001';

function indices(s: string): string {
  let html = escapar(s);
  for (let antes = ''; antes !== html; ) {
    antes = html;
    html = html.replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>').replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>');
  }
  return html;
}

/** Uma linha (ou célula, ou alternativa) em HTML. */
export function linhaDeProva(texto: string): string {
  return texto
    .replace(/(R|US)\$/g, `$1${CIFRAO}`)
    .split(/(\$\$[^$]+\$\$|\$[^$]+\$|\\ce\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})/)
    .map((p, i) => (i % 2 === 0 ? indices(p) : p.startsWith('$$') ? desenhar(p.slice(2, -2), true) : p.startsWith('$') ? desenhar(p.slice(1, -1)) : desenhar(p)))
    .join('')
    .replaceAll(CIFRAO, '$');
}

const celulas = (l: string) => l.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map((c) => c.trim());

function tabela(linhas: string[]): string {
  const [cab, ...corpo] = linhas.map(celulas);
  const cel = (tag: string) => (c: string) => `<${tag}>${linhaDeProva(c)}</${tag}>`;
  const colunas = Math.max(cab.length, ...corpo.map((l) => l.length));
  const completa = (l: string[]) => [...l, ...Array<string>(colunas - l.length).fill('')];
  return `<div class="rolagem" tabindex="0" role="region" aria-label="Tabela da questão"><table><thead><tr>${completa(cab).map(cel('th')).join('')}</tr></thead><tbody>${corpo.map((l) => `<tr>${completa(l).map(cel('td')).join('')}</tr>`).join('')}</tbody></table></div>`;
}

/** Texto inteiro (enunciado ou texto de apoio) em blocos de HTML. */
export function textoDeProva(texto: string, figuras: string[] = []): string {
  const saida: string[] = [];
  const linhas = texto.split('\n');
  let nFigura = 0;
  for (let i = 0; i < linhas.length; i++) {
    const l = linhas[i].trim();
    if (!l) continue;
    if (l.startsWith('|')) {
      const bloco = [l];
      while (linhas[i + 1]?.trim().startsWith('|')) bloco.push(linhas[++i].trim());
      saida.push(tabela(bloco));
    } else if (l.startsWith('• ')) {
      const itens = [l];
      while (linhas[i + 1]?.trim().startsWith('• ')) itens.push(linhas[++i].trim());
      saida.push(`<ul>${itens.map((x) => `<li>${linhaDeProva(x.slice(2))}</li>`).join('')}</ul>`);
    } else if (l === '[figura]') saida.push(figuras[nFigura++] ?? '');
    else saida.push(`<p>${linhaDeProva(l)}</p>`);
  }
  return saida.join('');
}
