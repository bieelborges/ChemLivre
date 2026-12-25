// csv.ts — baixa o caderno da bancada como CSV (separador ";" e vírgula decimal, como as planilhas em pt-BR esperam).

/** O BOM no início faz o Excel ler acentos; o "−" tipográfico vira "-", senão a planilha lê o número como texto. */
export const textoCSV = (linhas: string[]) => '\ufeff' + linhas.join('\n').replace(/−(?=\d)/g, '-');

/** @param nome sem extensão, ex.: "caderno-al-acac3" */
export function baixarCSV(nome: string, linhas: string[]) {
  const url = URL.createObjectURL(new Blob([textoCSV(linhas)], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${nome}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
