// ============================================================
// funcoes-radiais.ts — a parte RADIAL dos orbitais hidrogenoides e a distribuição de probabilidade radial.
// Modelo puro do DistribuicaoRadial (src/components/visuais/DistribuicaoRadial.svelte), módulo 1 (penetração),
// e reaproveitável nos módulos 4 (forma dos orbitais) e 15 (4f × 5s, 5d).
//
// O que é calculado (matemática padrão da mecânica quântica do átomo de um elétron):
//   R_nℓ(r) = N · e^(−ρ/2) · ρ^ℓ · L^(2ℓ+1)_(n−ℓ−1)(ρ),   com ρ = 2Zr / (n a₀)
//   N = √[ (2Z/(n a₀))³ · (n−ℓ−1)! / (2n · (n+ℓ)!) ]
//   P(r) = r² · R(r)²   → a probabilidade de achar o elétron numa casca fina de raio r (por unidade de r).
// L é o polinômio de Laguerre associado (generalizado). r em raios de Bohr (a₀); Z pode ser a carga
// nuclear (hidrogenoide) ou uma Z_ef (aproximação: o orbital "encolhe" por um fator Z).
//
// Analogia: R(r) diz "como a onda do elétron sobe e desce" ao se afastar do núcleo; P(r) é quanto do
// elétron cabe numa casca de cebola de raio r. Cascas de fora são maiores (o fator r²), por isso P(r) começa
// em zero no núcleo mesmo para o orbital s.
//
// Fonte: Miessler, Fischer e Tarr, 5ª ed., Tabela 2.4, p. 20 (funções radiais de 1s a 3d) e Fig. 2.7, p. 22;
// transcrita, com fonte, em src/data/funcoes-radiais.json. A forma geral acima reproduz a tabela (o teste confere
// orbital a orbital). Ressalva: o 2s IMPRESSO traz um fator 2 a mais, que tira a normalização (área 4 em vez de 1);
// usamos o 2s normalizado, que é também o que o gráfico da Fig. 2.7 mostra (campo "erro_de_impressao_2s" do JSON).
// ============================================================

/** Fonte mostrada na figura (vem de src/data/funcoes-radiais.json). */
export const FONTE_RADIAL =
  'Curvas calculadas pelas funções radiais hidrogenoides; conferem com a Tabela 2.4 (p. 20) e a Fig. 2.7 (p. 22) de Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. Ressalva: o 2s impresso na tabela traz um fator 2 a mais (não normalizado); aqui se usa o 2s normalizado, que coincide com o gráfico do livro.';

const LETRAS = ['s', 'p', 'd', 'f'] as const;
export type LetraRadial = (typeof LETRAS)[number];

export interface OrbitalRadial {
  n: number;
  l: number;
  /** nome como "2s", "3d" */
  nome: string;
}

/** Lê "3d" → { n: 3, l: 2 }. Recusa subnível impossível (ℓ ≥ n, como "2d"). */
export function lerOrbital(nome: string): OrbitalRadial {
  const m = nome.trim().match(/^(\d)([spdf])$/);
  if (!m) throw new Error(`"${nome}" não é um orbital (exemplo: 2s, 3d).`);
  const n = Number(m[1]);
  const l = LETRAS.indexOf(m[2] as LetraRadial);
  if (l >= n) throw new Error(`O orbital ${nome} não existe: ℓ precisa ser menor que n.`);
  return { n, l, nome: `${n}${m[2]}` };
}

/** Fatorial (n pequeno: até ~20 é exato em ponto flutuante). */
function fatorial(k: number): number {
  let f = 1;
  for (let i = 2; i <= k; i++) f *= i;
  return f;
}

/** Polinômio de Laguerre associado L^(α)_k(x), pela recorrência de três termos (estável para k pequeno). */
export function laguerre(k: number, alfa: number, x: number): number {
  if (k === 0) return 1;
  let anterior = 1; // L_0
  let atual = 1 + alfa - x; // L_1
  for (let j = 1; j < k; j++) {
    const proximo = ((2 * j + 1 + alfa - x) * atual - (j + alfa) * anterior) / (j + 1);
    anterior = atual;
    atual = proximo;
  }
  return atual;
}

/** R_nℓ(r), em a₀^(−3/2). r em a₀. */
export function radial(n: number, l: number, Z: number, r: number): number {
  if (l < 0 || l >= n) throw new Error(`ℓ = ${l} não é permitido para n = ${n}.`);
  const rho = (2 * Z * r) / n;
  const N = Math.sqrt(((2 * Z) / n) ** 3 * (fatorial(n - l - 1) / (2 * n * fatorial(n + l))));
  return N * Math.exp(-rho / 2) * rho ** l * laguerre(n - l - 1, 2 * l + 1, rho);
}

/** P(r) = r² R(r)²: probabilidade radial, em 1/a₀. */
export function probabilidadeRadial(n: number, l: number, Z: number, r: number): number {
  const R = radial(n, l, Z, r);
  return r * r * R * R;
}

/** Até onde vale a pena integrar/desenhar: bem depois do último máximo (a cauda exponencial já é desprezível). */
export function alcance(n: number, Z: number): number {
  return ((n * n * 3 + 10 * n) / Z) * 1.2;
}

/** Integral numérica pela regra de Simpson (passos par). */
export function integrar(f: (r: number) => number, a: number, b: number, passos = 4000): number {
  const m = passos % 2 === 0 ? passos : passos + 1;
  const h = (b - a) / m;
  let s = f(a) + f(b);
  for (let i = 1; i < m; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

/** Área total sob P(r): tem de dar 1 (o elétron está em algum lugar). */
export const areaTotal = (n: number, l: number, Z = 1) => integrar((r) => probabilidadeRadial(n, l, Z, r), 0, alcance(n, Z));

/** Probabilidade de o elétron estar DENTRO da esfera de raio R (∫₀^R P dr). */
export const probabilidadeDentro = (n: number, l: number, Z: number, R: number) =>
  R <= 0 ? 0 : integrar((r) => probabilidadeRadial(n, l, Z, r), 0, R, 2000);

/** Distância média ⟨r⟩ = ∫ r P(r) dr, em a₀. */
export const raioMedio = (n: number, l: number, Z = 1) => integrar((r) => r * probabilidadeRadial(n, l, Z, r), 0, alcance(n, Z));

/** Raios (em a₀) onde R(r) troca de sinal = os nós radiais (sem contar r = 0). */
export function nosRadiais(n: number, l: number, Z = 1, amostras = 6000): number[] {
  const fim = alcance(n, Z);
  const nos: number[] = [];
  let rAnt = fim / amostras;
  let vAnt = radial(n, l, Z, rAnt);
  for (let i = 2; i <= amostras; i++) {
    const r = (i * fim) / amostras;
    const v = radial(n, l, Z, r);
    if (vAnt !== 0 && Math.sign(v) !== Math.sign(vAnt) && v !== 0) {
      // refina por bissecção
      let a = rAnt, b = r;
      for (let k = 0; k < 50; k++) {
        const c = (a + b) / 2;
        if (Math.sign(radial(n, l, Z, c)) === Math.sign(radial(n, l, Z, a))) a = c; else b = c;
      }
      nos.push((a + b) / 2);
    }
    rAnt = r;
    vAnt = v;
  }
  return nos;
}

export interface Maximo {
  r: number;
  p: number;
}

/** Máximos locais de P(r), em ordem de r (o primeiro do 2s é o "pico pequeno" interno). */
export function maximos(n: number, l: number, Z = 1, amostras = 6000): Maximo[] {
  const fim = alcance(n, Z);
  const h = fim / amostras;
  const P = (r: number) => probabilidadeRadial(n, l, Z, r);
  const achados: Maximo[] = [];
  for (let i = 1; i < amostras; i++) {
    const a = P((i - 1) * h), b = P(i * h), c = P((i + 1) * h);
    if (b > a && b >= c && b > 1e-9) {
      // refina pela seção áurea no intervalo [r − h, r + h]
      let x0 = (i - 1) * h, x1 = (i + 1) * h;
      const g = (Math.sqrt(5) - 1) / 2;
      for (let k = 0; k < 60; k++) {
        const m1 = x1 - g * (x1 - x0), m2 = x0 + g * (x1 - x0);
        if (P(m1) < P(m2)) x0 = m1; else x1 = m2;
      }
      const r = (x0 + x1) / 2;
      achados.push({ r, p: P(r) });
    }
  }
  return achados;
}

/** Pico principal (o mais alto) de P(r). */
export function picoPrincipal(n: number, l: number, Z = 1): Maximo {
  return maximos(n, l, Z).reduce((m, x) => (x.p > m.p ? x : m));
}

/** Pontos (r, P) para desenhar a curva, de 0 a rMax. */
export function curvaRadial(n: number, l: number, Z: number, rMax: number, pontos = 240): [number, number][] {
  const lista: [number, number][] = [];
  for (let i = 0; i <= pontos; i++) {
    const r = (i * rMax) / pontos;
    lista.push([r, probabilidadeRadial(n, l, Z, r)]);
  }
  return lista;
}
