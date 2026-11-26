// ============================================================
// formulas.ts — transforma texto com fórmulas em HTML (na construção).
// Reconhece $...$ (matemática) e \ce{...} (química, mhchem) e devolve
// HTML pronto do KaTeX. Usado nas questões: o navegador não precisa
// baixar o KaTeX, só recebe o desenho pronto.
// ============================================================
import katex from 'katex';
import 'katex/contrib/mhchem';

const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const desenhar = (tex: string) => katex.renderToString(tex, { throwOnError: false, output: 'htmlAndMathml', strict: 'ignore' });

/** "O \ce{SF4} tem ângulo de $87{,}8^\circ$" -> HTML com as fórmulas desenhadas. */
export function comFormulas(texto: string): string {
  // \ce{...} pode ter chaves internas: conta as chaves até fechar.
  let saida = '';
  let i = 0;
  while (i < texto.length) {
    if (texto.startsWith('\\ce{', i)) {
      let nivel = 0;
      let j = i + 3;
      for (; j < texto.length; j++) {
        if (texto[j] === '{') nivel++;
        else if (texto[j] === '}' && --nivel === 0) break;
      }
      saida += desenhar(texto.slice(i, j + 1));
      i = j + 1;
    } else if (texto[i] === '$') {
      const fim = texto.indexOf('$', i + 1);
      if (fim < 0) {
        saida += escapar(texto.slice(i));
        break;
      }
      saida += desenhar(texto.slice(i + 1, fim));
      i = fim + 1;
    } else {
      const prox = [texto.indexOf('\\ce{', i), texto.indexOf('$', i)].filter((x) => x >= 0);
      const ate = prox.length ? Math.min(...prox) : texto.length;
      saida += escapar(texto.slice(i, ate));
      i = ate;
    }
  }
  return saida;
}
