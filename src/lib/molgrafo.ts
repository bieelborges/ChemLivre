// molgrafo.ts — compara a estrutura desenhada pelo aluno (molfile do JSME) com a resposta esperada.
// Grafo com elemento nos vértices e ordem de ligação nas arestas; hidrogênios explícitos são ignorados (os implícitos
// vêm da valência). A carga formal entra no rótulo do vértice (O⁻ ≠ O). Estereoquímica NÃO é comparada aqui (o componente usa o SMILES canônico do JSME).
export interface Grafo { el: string[]; adj: Map<number, number>[] }

/** Lê um molfile V2000 (como o gerado pelo JSME). */
export function lerMolfile(texto: string): Grafo {
  const linhas = texto.split(/\r?\n/);
  const cab = linhas[3] ?? '';
  const nA = parseInt(cab.slice(0, 3), 10), nL = parseInt(cab.slice(3, 6), 10);
  if (!Number.isFinite(nA) || !Number.isFinite(nL)) throw new Error('molfile inválido');
  const bruto: string[] = [];
  for (let i = 0; i < nA; i++) bruto.push((linhas[4 + i] ?? '').slice(31, 34).trim());
  const cargas = new Array<number>(nA).fill(0);
  for (const l of linhas.slice(4 + nA + nL)) {
    if (!l.startsWith('M  CHG')) continue;
    const p = l.trim().split(/\s+/).slice(3);
    for (let k = 0; k + 1 < p.length; k += 2) cargas[parseInt(p[k], 10) - 1] = parseInt(p[k + 1], 10);
  }
  const manter = bruto.map((e) => e !== 'H' && e !== 'D' && e !== 'T');
  const novo = new Map<number, number>();
  const el: string[] = [];
  bruto.forEach((e, i) => { if (manter[i]) { novo.set(i, el.length); el.push(cargas[i] ? `${e}${cargas[i] > 0 ? '+' : ''}${cargas[i]}` : e); } });
  const adj = el.map(() => new Map<number, number>());
  for (let k = 0; k < nL; k++) {
    const l = linhas[4 + nA + k] ?? '';
    const a = parseInt(l.slice(0, 3), 10) - 1, b = parseInt(l.slice(3, 6), 10) - 1, ordem = parseInt(l.slice(6, 9), 10);
    if (!novo.has(a) || !novo.has(b)) continue;
    adj[novo.get(a)!].set(novo.get(b)!, ordem);
    adj[novo.get(b)!].set(novo.get(a)!, ordem);
  }
  return { el, adj };
}

/** Isomorfismo de grafos rotulados (busca com poda por elemento e grau). Com `ordens = false` ignora a ordem das ligações. */
export function iguais(a: Grafo, b: Grafo, ordens = true): boolean {
  if (a.el.length !== b.el.length) return false;
  const n = a.el.length;
  const ass = (g: Grafo) => [...g.el].sort().join('');
  if (ass(a) !== ass(b)) return false;
  const grau = (g: Grafo, i: number) => g.adj[i].size;
  const ligA = a.adj.reduce((s, m) => s + m.size, 0), ligB = b.adj.reduce((s, m) => s + m.size, 0);
  if (ligA !== ligB) return false;
  const mapa = new Array<number>(n).fill(-1), usado = new Array<boolean>(n).fill(false);
  const ordem = [...Array(n).keys()].sort((i, j) => grau(a, j) - grau(a, i)); // vértices de maior grau primeiro
  const passo = (k: number): boolean => {
    if (k === n) return true;
    const i = ordem[k];
    for (let j = 0; j < n; j++) {
      if (usado[j] || a.el[i] !== b.el[j] || grau(a, i) !== grau(b, j)) continue;
      let ok = true;
      for (const [viz, ord] of a.adj[i]) {
        if (mapa[viz] === -1) continue;
        const o2 = b.adj[j].get(mapa[viz]);
        if (o2 === undefined || (ordens && o2 !== ord)) { ok = false; break; }
      }
      if (!ok) continue;
      mapa[i] = j; usado[j] = true;
      if (passo(k + 1)) return true;
      mapa[i] = -1; usado[j] = false;
    }
    return false;
  };
  return passo(0);
}

export type Veredito = 'certo' | 'ligacoes' | 'errado';
/** `certo`: mesma molécula; `ligacoes`: mesmo esqueleto, mas ligações simples/duplas diferentes; `errado`: outra conectividade. */
export function comparar(desenhada: string, esperada: string): Veredito {
  const a = lerMolfile(desenhada), b = lerMolfile(esperada);
  if (iguais(a, b, true)) return 'certo';
  return iguais(a, b, false) ? 'ligacoes' : 'errado';
}
