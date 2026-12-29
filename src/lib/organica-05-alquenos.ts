// Modelo do módulo 5 de Orgânica: cátions, migração 1,2 e adições a alcenos. Números e páginas em src/data/organica-05-alquenos.json.
import dados from '../data/organica-05-alquenos.json';
export { dados };

/** Esqueleto só de carbonos (numerados a partir de 1), com ligações simples. */
export interface Esqueleto { n: number; ligacoes: number[][] }
export interface Alceno extends Esqueleto { id: string; nome: string; dupla: number[] }
export const CLASSES = ['metila', 'primário', 'secundário', 'terciário'] as const;
export type Classe = (typeof CLASSES)[number];

export const alceno = (id: string) => {
  const a = dados.alcenos.find((x) => x.id === id);
  if (!a) throw new Error(`Alceno "${id}" fora dos dados.`);
  return a;
};
export const reacao = (id: string) => {
  const r = dados.reacoes.find((x) => x.id === id);
  if (!r) throw new Error(`Reação "${id}" fora dos dados.`);
  return r;
};
export const vizinhos = (e: Esqueleto, c: number) => e.ligacoes.flatMap(([a, b]) => (a === c ? [b] : b === c ? [a] : []));

/** Quantos carbonos estão presos ao carbono positivo: 0 a 3. */
export function classeCarbocation(e: Esqueleto, c: number): Classe {
  const k = vizinhos(e, c).length;
  if (k > 3) throw new Error(`C${c} tem quatro carbonos: não pode ser um cátion.`);
  return CLASSES[k];
}
export const ordem = (c: Classe) => CLASSES.indexOf(c);

/** H⁺ num carbono da dupla deixa a carga no outro. O preferido é o mais estável; no empate, null. */
export function protonar(a: Alceno) {
  const [i, j] = a.dupla;
  const caminhos = [{ hEm: i, cation: j, classe: classeCarbocation(a, j) }, { hEm: j, cation: i, classe: classeCarbocation(a, i) }];
  const d = ordem(caminhos[0].classe) - ordem(caminhos[1].classe);
  return { caminhos, preferido: d === 0 ? null : caminhos[d > 0 ? 0 : 1] };
}

/** O que acontece se um H ou um CH₃ de `de` passar, com seu par de elétrons, para o carbono positivo. */
export function migrar(e: Esqueleto, cation: number, de: number, grupo: 'H' | 'CH3') {
  const viz = vizinhos(e, de);
  if (!viz.includes(cation)) throw new Error('Só migra grupo do carbono vizinho.');
  const antes = classeCarbocation(e, cation);
  let novo: Esqueleto = { n: e.n, ligacoes: e.ligacoes };
  if (grupo === 'H') { if (viz.length > 3) throw new Error(`C${de} não tem H.`); }
  else {
    const metila = viz.find((m) => m !== cation && vizinhos(e, m).length === 1);
    if (!metila) throw new Error(`C${de} não tem CH₃.`);
    novo = { n: e.n, ligacoes: [...e.ligacoes.filter((l) => !(l.includes(de) && l.includes(metila))), [cation, metila]] };
  }
  const depois = classeCarbocation(novo, de);
  return { antes, depois, melhora: ordem(depois) > ordem(antes), cation: de, esqueleto: novo };
}

/** Migração 1,2 que melhora o cátion, ou null se nenhuma melhora. */
export function rearranjar(e: Esqueleto, cation: number) {
  for (const grupo of ['H', 'CH3'] as const) {
    for (const de of vizinhos(e, cation)) {
      try { const m = migrar(e, cation, de, grupo); if (m.melhora) return { ...m, grupo, de }; } catch { /* esse grupo não existe ali */ }
    }
  }
  return null;
}

/** Cloretos formados com HCl: captura direta e, se houver, a do cátion rearranjado. */
export function adicionarHCl(id: string) {
  const a = alceno(id), nomes = a.produtos_hcl as Record<string, string | undefined>;
  const p = protonar(a).preferido;
  if (!p) throw new Error('Os dois cátions empatam.');
  const r = rearranjar(a, p.cation);
  return [{ carbono: p.cation, nome: nomes[p.cation]!, rearranjado: false }, ...(r ? [{ carbono: r.cation, nome: nomes[r.cation]!, rearranjado: true }] : [])];
}

export type Estereo = 'sin' | 'anti' | 'sem' | 'quebra';
/** Dois grupos que entram num anel: mesma face dá cis; faces opostas, trans. */
export const relacaoNoAnel = (e: Estereo) => (e === 'sin' ? 'cis' : e === 'anti' ? 'trans' : null);

export interface Centro { cunha?: string; traco?: string; plano?: string }
/** Produto do 1-metilciclopenteno visto de cima. C1 leva o CH₃ em cunha quando a face importa; o que entra em C1 vem por baixo. */
export function produtoNoAnel(id: string): { c1: Centro; c2: Centro; epoxido: boolean; aberto: boolean } {
  const r = reacao(id), e = r.estereo as Estereo, x = r.entra;
  if (e === 'quebra') return { c1: { plano: 'CH₃' }, c2: { plano: 'H' }, epoxido: false, aberto: true };
  if (id === 'epoxidacao') return { c1: { cunha: 'CH₃' }, c2: { cunha: 'H' }, epoxido: true, aberto: false };
  const g2 = x.menos_substituido;
  if (e === 'sem' || g2 === 'H') return { c1: x.mais_substituido === 'H' ? { plano: 'CH₃' } : { cunha: 'CH₃', traco: x.mais_substituido }, c2: {}, epoxido: false, aberto: false };
  return { c1: { cunha: 'CH₃', traco: x.mais_substituido }, c2: e === 'sin' ? { traco: g2 } : { cunha: g2 }, epoxido: false, aberto: false };
}

export const calor = (id: string) => {
  const c = dados.calores_hidrogenacao.find((x) => x.id === id);
  if (!c) throw new Error(`Sem calor de hidrogenação para "${id}".`);
  return -c.dH_kJ_mol;
};
