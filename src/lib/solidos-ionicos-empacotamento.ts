// ============================================================
// solidos-ionicos-empacotamento.ts — modelo PURO do empacotamento compacto (módulo 6).
//
// A ideia: esferas iguais (raio r = 1) numa camada plana formam uma grade triangular; cada esfera
// tem 6 vizinhas no plano. A camada seguinte se encaixa nas "covas" da anterior. Só existem TRÊS
// posições possíveis, vistas de cima: A, B e C. Empilhar ABAB... dá o empacotamento compacto
// hexagonal (ech, em inglês hcp); empilhar ABCABC... dá o cúbico (ecc ou cfc, em inglês ccp).
//
// Nada aqui é "digitado do livro": a figura e os números saem da GEOMETRIA (coordenadas 3D das
// esferas). Os testes (solidos-ionicos-empacotamento.test.ts) conferem se a geometria reproduz
// o que o livro diz — esse é o controle de qualidade do modelo.
//
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), seção 7.1.1,
// p. 216–218 (página impressa = página do PDF − 15).
// ============================================================

export type Letra = 'A' | 'B' | 'C';
export type Empilhamento = 'ech' | 'ecc';

/** O que o livro afirma, com página. Os testes comparam o modelo com ESTES valores. */
export const LIVRO = {
  numeroDeCoordenacao: 12, // 6 na camada + 3 acima + 3 abaixo, nos dois empilhamentos (p. 216)
  tetraedricasPorAtomo: 2, // p. 216 e p. 217
  octaedricasPorAtomo: 1, // p. 216 e p. 217
  fracaoOcupada: 0.74, // "as esferas ocupam 74% do volume total" (p. 217)
  raioTetraedrica: 0.225, // maior esfera que cabe na cavidade tetraédrica, em r (p. 217)
  raioOctaedrica: 0.414, // idem, octaédrica (p. 217)
  fonte: 'Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed., seção 7.1.1, p. 216–218 (Fig. 7.2 e 7.5)',
  revisao: 'ia' as const,
};

// ---------- geometria básica (r = 1, então duas esferas vizinhas distam 2) ----------
const R3 = Math.sqrt(3);
/** vetores da grade triangular de UMA camada (vista de cima) */
export const A1: [number, number] = [2, 0];
export const A2: [number, number] = [1, R3];
/** deslocamento de cada posição: B e C ficam nos centros dos dois tipos de triângulo da grade A */
export const DESLOCAMENTO: Record<Letra, [number, number]> = {
  A: [0, 0],
  B: [1, R3 / 3], // centro do triângulo "de pé"
  C: [2, (2 * R3) / 3], // centro do triângulo "de cabeça para baixo"
};
/** distância vertical entre camadas encostadas: altura do tetraedro de aresta 2 = 2·√(2/3) */
export const ALTURA_CAMADA = 2 * Math.sqrt(2 / 3);

/** a sequência de letras de n camadas */
export function sequencia(tipo: Empilhamento, n: number): Letra[] {
  const ciclo: Letra[] = tipo === 'ech' ? ['A', 'B'] : ['A', 'B', 'C'];
  return Array.from({ length: n }, (_, k) => ciclo[k % ciclo.length]);
}

/** A 3ª camada vai sobre os átomos de A (repete A) ou sobre os buracos C? Isso decide o empilhamento. */
export const empilhamentoPelaTerceira = (terceira: 'A' | 'C'): Empilhamento => (terceira === 'A' ? 'ech' : 'ecc');

/** Pontos (x, y) de uma camada dentro de uma janela retangular, com uma margem para as esferas cortadas na borda. */
export function pontosDaCamada(letra: Letra, largura: number, altura: number, margem = 1): [number, number][] {
  const [dx, dy] = DESLOCAMENTO[letra];
  const pts: [number, number][] = [];
  const nMax = Math.ceil((largura + altura) / 2) + 3;
  for (let i = -nMax; i <= nMax; i++) {
    for (let j = -nMax; j <= nMax; j++) {
      const x = i * A1[0] + j * A2[0] + dx;
      const y = i * A1[1] + j * A2[1] + dy;
      if (x >= -margem && x <= largura + margem && y >= -margem && y <= altura + margem) pts.push([x, y]);
    }
  }
  return pts;
}

/**
 * Cavidades entre duas camadas encostadas (inferior e superior), vistas de cima:
 *  · tetraédricas: sob cada esfera da camada de cima (3 de baixo + 1 de cima) e sobre cada esfera da de baixo
 *    (3 de cima + 1 de baixo) (Miessler, Fig. 7.2, p. 216);
 *  · octaédricas: na terceira posição, a que nenhuma das duas camadas ocupa (3 + 3 esferas, p. 216–217).
 * `z` é a altura da cavidade em frações da distância entre as camadas (0 = centro da de baixo).
 */
export function cavidadesEntre(inferior: Letra, superior: Letra) {
  if (inferior === superior) throw new Error('Camadas compactas encostadas nunca têm a mesma letra');
  const terceira = (['A', 'B', 'C'] as Letra[]).find((l) => l !== inferior && l !== superior)!;
  return {
    tetraedricas: [
      { letra: superior, z: 1 / 4 },
      { letra: inferior, z: 3 / 4 },
    ],
    octaedrica: { letra: terceira, z: 1 / 2 },
  };
}

/**
 * Os buracos octaédricos ficam ALINHADOS de uma lacuna para a seguinte (formando canais verticais)?
 * Compara a letra da cavidade octaédrica entre as camadas 1–2 e entre 2–3.
 * O livro: no ech, alinhados; no ecc, deslocados, e nenhum atravessa as três camadas (Fig. 7.2, p. 216).
 */
export function octaedricasAlinhadas(tipo: Empilhamento): boolean {
  const [a, b, c] = sequencia(tipo, 3);
  return cavidadesEntre(a, b).octaedrica.letra === cavidadesEntre(b, c).octaedrica.letra;
}

// ---------- contas em 3D ----------
type P3 = [number, number, number];
const dist = (p: P3, q: P3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

/** Esferas de um bloco de camadas (coordenadas 3D), perto da origem. */
function bloco(letras: Letra[], raio = 7): P3[] {
  const pts: P3[] = [];
  letras.forEach((l, k) => {
    const [dx, dy] = DESLOCAMENTO[l];
    for (let i = -6; i <= 6; i++)
      for (let j = -6; j <= 6; j++) {
        const x = i * A1[0] + j * A2[0] + dx;
        const y = i * A1[1] + j * A2[1] + dy;
        if (Math.hypot(x, y) <= raio) pts.push([x, y, k * ALTURA_CAMADA]);
      }
  });
  return pts;
}

/**
 * Número de coordenação de uma esfera da camada do MEIO, contado na geometria:
 * quantas esferas encostam nela (distância 2, com folga numérica) em cada camada.
 */
export function vizinhos(tipo: Empilhamento) {
  const letras = sequencia(tipo, 3);
  const pts = bloco(letras);
  const centro: P3 = [...DESLOCAMENTO[letras[1]], ALTURA_CAMADA] as P3;
  const toca = pts.filter((p) => Math.abs(dist(p, centro) - 2) < 1e-6);
  const porNivel = (z: number) => toca.filter((p) => Math.abs(p[2] - z) < 1e-6).length;
  const r = { abaixo: porNivel(0), mesmaCamada: porNivel(ALTURA_CAMADA), acima: porNivel(2 * ALTURA_CAMADA) };
  return { ...r, total: r.abaixo + r.mesmaCamada + r.acima };
}

/**
 * Raio da maior esfera que cabe numa cavidade (esferas grandes de raio 1, encostadas):
 * distância do centro da cavidade à esfera mais próxima, menos 1.
 */
export function raioDaCavidade(tipo: 'tetraedrica' | 'octaedrica'): number {
  const pts = bloco(['A', 'B']);
  const cav = cavidadesEntre('A', 'B');
  const alvo = tipo === 'tetraedrica' ? cav.tetraedricas[0] : cav.octaedrica;
  const centro: P3 = [...DESLOCAMENTO[alvo.letra], alvo.z * ALTURA_CAMADA] as P3;
  return Math.min(...pts.map((p) => dist(p, centro))) - 1;
}

/**
 * Cavidades por esfera: na célula da grade (1 esfera por camada), cada lacuna entre duas camadas
 * tem 2 tetraédricas e 1 octaédrica; numa pilha longa há uma lacuna por camada.
 * Contamos de verdade numa pilha de n camadas e dividimos pelo número de esferas por célula.
 */
export function cavidadesPorAtomo(tipo: Empilhamento, nCamadas = 60) {
  const letras = sequencia(tipo, nCamadas);
  let t = 0;
  let o = 0;
  // pilha PERIÓDICA (a última camada encosta de novo na primeira, como num cristal sem fim):
  // n camadas = n esferas por célula e n lacunas. nCamadas precisa ser múltiplo de 6 (fecha AB e ABC).
  if (nCamadas % 6 !== 0) throw new Error('Use um número de camadas múltiplo de 6');
  for (let k = 0; k < letras.length; k++) {
    const c = cavidadesEntre(letras[k], letras[(k + 1) % letras.length]);
    t += c.tetraedricas.length;
    o += 1;
  }
  return { tetraedricas: t / nCamadas, octaedricas: o / nCamadas };
}

/** Fração do volume ocupada pelas esferas: 1 esfera por (área da célula × altura da camada). */
export function fracaoOcupada(altura = ALTURA_CAMADA): number {
  const areaCelula = Math.abs(A1[0] * A2[1] - A1[1] * A2[0]);
  return ((4 / 3) * Math.PI) / (areaCelula * altura);
}

/** Vírgula decimal brasileira, com n casas. */
export const virgula = (x: number, casas: number) => x.toFixed(casas).replace('.', ',');
