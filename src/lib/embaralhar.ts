// embaralhar.ts — ordem fixa por questão (a mesma em toda construção), para a resposta certa não ficar sempre na primeira posição.
function semente(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function embaralhar<T>(lista: readonly T[], chave: string): T[] {
  let s = semente(chave);
  const sorteio = () => {
    s = (s + 0x6d2b79f5) | 0; // mulberry32
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(sorteio() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

const numero = (t: string) => (/^[+\-−]?\d+(?:[.,]\d+)?$/.test(t.trim()) ? Number(t.trim().replace('−', '-').replace(',', '.')) : NaN);

/** Opções só de números ficam em ordem crescente; as outras são embaralhadas. */
export function ordenarOpcoes(opcoes: readonly string[], chave: string): string[] {
  return opcoes.every((o) => !Number.isNaN(numero(o))) ? [...opcoes].sort((a, b) => numero(a) - numero(b)) : embaralhar(opcoes, chave);
}
