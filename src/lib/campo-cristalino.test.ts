// ============================================================
// campo-cristalino.test.ts — confere o modelo do campo cristalino contra o LIVRO.
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), cap. 10; página impressa = PDF − 15.
//   · Tabela 10.7 (p. 366): EECC, pares e trocas de d¹ a d¹⁰ (NÃO a 10.5, que é só o diagrama);
//   · Tabela 10.3 (p. 353): μ só de spin;
//   · Tabela 10.6 (p. 365): Δo e P dos íons aquosos;
//   · p. 384–385: Jahn–Teller forte/fraco/nenhum;
//   · p. 372: Δt = 4/9 Δo; Tab. 10.12 (p. 382): Δo = 3eσ − 4eπ.
// Os números da tabela também estão ESCRITOS aqui (não só lidos do JSON): se alguém mexer no JSON, o teste acusa.
// Controles plantados (precisam reprovar o caso errado):
//   · critério invertido (Δo < P → spin baixo, o erro de tradução da p. 365);
//   · fatores trocados (+0,4 / −0,6 no lugar de −0,4 / +0,6);
//   · um valor alterado numa CÓPIA do JSON.
// ============================================================
import { describe, expect, it } from 'vitest';
import dados from '../data/campo-cristalino.json';
import {
  COMPLEXOS_AOM,
  E_EG,
  E_T2G,
  GEOMETRIAS,
  IONS_AQUOSOS,
  GAMMA_PI,
  GAMMA_SIGMA,
  ORBITAIS_DO_METAL,
  RAZAO_DT_DO,
  TABELA_OH,
  comentarPalpite,
  configuracao,
  deltaNoDiagrama,
  niveisOM,
  reduzir,
  somaDeIrreps,
  corModeloD1,
  deltaAOM,
  desdobramento,
  eecc,
  ganhoJahnTeller,
  jahnTeller,
  lambdaDeDelta,
  momentoSpinOnly,
  preenchimento,
  type Spin,
} from './campo-cristalino';

// Tabela 10.7 (p. 366), escrita à mão a partir do livro: [dⁿ, EECC fraco, pares fraco, EECC forte, pares forte] em Δo.
const TAB_10_7: [number, number, number, number, number][] = [
  [1, -0.4, 0, -0.4, 0],
  [2, -0.8, 0, -0.8, 0],
  [3, -1.2, 0, -1.2, 0],
  [4, -0.6, 0, -1.6, 1],
  [5, 0.0, 0, -2.0, 2],
  [6, -0.4, 1, -2.4, 3],
  [7, -0.8, 2, -1.8, 3],
  [8, -1.2, 3, -1.2, 3],
  [9, -0.6, 4, -0.6, 4],
  [10, 0.0, 5, 0.0, 5],
];

describe('EECC: Tabela 10.7, Miessler p. 366', () => {
  for (const [n, fraco, pF, forte, pB] of TAB_10_7) {
    it(`d${n}: campo fraco ${fraco} Δo (${pF} pares), campo forte ${forte} Δo (${pB} pares) — Tab. 10.7, p. 366`, () => {
      expect(eecc(n, 'alto').emDeltaO).toBeCloseTo(fraco, 10);
      expect(eecc(n, 'alto').pares).toBe(pF);
      expect(eecc(n, 'baixo').emDeltaO).toBeCloseTo(forte, 10);
      expect(eecc(n, 'baixo').pares).toBe(pB);
    });
  }
  it('o modelo bate com TODAS as células do JSON (EECC, pares, trocas, desemparelhados, t2g, eg) — Tab. 10.7, p. 366', () => {
    for (const linha of dados.eecc.tabela) {
      for (const [campo, spin] of [['campo_fraco', 'alto'], ['campo_forte', 'baixo']] as const) {
        const livro = linha[campo];
        const c = configuracao(linha.dn, spin);
        expect(eecc(linha.dn, spin).emDeltaO, `d${linha.dn} ${campo}`).toBeCloseTo(livro.eecc_delta_o, 10);
        expect([c.t2g, c.eg, c.pares, c.trocas, c.desemparelhados], `d${linha.dn} ${campo}`).toEqual([livro.t2g, livro.eg, livro.pares_Pc, livro.trocas_Pe, livro.desemparelhados]);
      }
    }
  });
  it('a conta passo a passo de d⁴ spin alto é 3 × (−0,4) + 1 × (+0,6) = −0,6 (Fig. 10.11, p. 366)', () => {
    expect(eecc(4, 'alto').conta).toBe('3 × (−0,4) + 1 × (+0,6) = −0,6');
  });
  it('o baricentro se conserva: 3 × (−0,4) + 2 × (+0,6) = 0 (p. 356)', () => {
    expect(3 * E_T2G + 2 * E_EG).toBeCloseTo(0, 12);
  });
  it('CONTROLE PLANTADO: trocar o fator 0,4/0,6 estraga a Tabela 10.7', () => {
    const errado = (n: number, s: Spin) => {
      const c = configuracao(n, s);
      return c.t2g * 0.4 + c.eg * -0.6; // sinais/fatores trocados de propósito
    };
    const bate = TAB_10_7.every(([n, fraco, , forte]) => Math.abs(errado(n, 'alto') - fraco) < 1e-9 && Math.abs(errado(n, 'baixo') - forte) < 1e-9);
    expect(bate).toBe(false);
    const trocados = (n: number, s: Spin) => configuracao(n, s).t2g * -0.6 + configuracao(n, s).eg * 0.4; // 0,6 em t2g e 0,4 em eg
    expect(TAB_10_7.every(([n, fraco]) => Math.abs(trocados(n, 'alto') - fraco) < 1e-9)).toBe(false);
  });
  it('CONTROLE PLANTADO: um valor alterado numa CÓPIA do JSON é pego pela comparação com a tabela escrita aqui', () => {
    const copia = structuredClone(dados.eecc.tabela);
    copia[3].campo_forte.eecc_delta_o = -1.4; // d⁴ campo forte: o livro diz −1,6
    const confere = (tab: typeof copia) => tab.every((l, i) => Math.abs(l.campo_fraco.eecc_delta_o - TAB_10_7[i][1]) < 1e-9 && Math.abs(l.campo_forte.eecc_delta_o - TAB_10_7[i][3]) < 1e-9);
    expect(confere(dados.eecc.tabela)).toBe(true);
    expect(confere(copia)).toBe(false);
  });
});

describe('spin alto × baixo: Δo × P (Miessler p. 363–365, Tab. 10.6)', () => {
  it('Δo > P → spin baixo; Δo < P → spin alto (a p. 365 tem ERRO DE TRADUÇÃO na 2ª frase; usamos a forma correta)', () => {
    expect(preenchimento(6, 30000, 20000).veredito).toBe('baixo');
    expect(preenchimento(6, 10000, 20000).veredito).toBe('alto');
  });
  it('[Fe(H₂O)₆]²⁺, d⁶: Δo 9 350 < P 17 600 cm⁻¹ → spin alto, 4 desemparelhados (Tab. 10.6, p. 365)', () => {
    const fe = IONS_AQUOSOS.find((i) => i.ion === 'Fe²⁺')!;
    expect([fe.delta_o_cm, fe.P_cm]).toEqual([9350, 17600]);
    const p = preenchimento(6, fe.delta_o_cm, fe.P_cm);
    expect([p.veredito, p.desemparelhados, p.t2g, p.eg]).toEqual(['alto', 4, 4, 2]);
  });
  it('[Mn(H₂O)₆]³⁺, d⁴: Δo 15 800 < P 28 000 cm⁻¹ → spin alto (Tab. 10.6, p. 365)', () => {
    const mn = IONS_AQUOSOS.find((i) => i.ion === 'Mn³⁺')!;
    expect([mn.delta_o_cm, mn.P_cm]).toEqual([15800, 28000]);
    expect(preenchimento(4, mn.delta_o_cm, mn.P_cm).veredito).toBe('alto');
  });
  it('[Co(H₂O)₆]³⁺: Δo 16 750 < P 21 000 cm⁻¹ — o modelo diz spin alto, mas o livro diz que é spin baixo (limite do quadro Δo × P, p. 365)', () => {
    const co = IONS_AQUOSOS.find((i) => i.ion === 'Co³⁺')!;
    expect([co.delta_o_cm, co.P_cm]).toEqual([16750, 21000]);
    expect(preenchimento(6, co.delta_o_cm, co.P_cm).veredito).toBe('alto');
    expect(co.observacao).toMatch(/spin baixo/); // a exceção está registrada no dado para a tela avisar
  });
  it('sem P no livro não se inventa: veredito "sem-P"; d¹–d³ e d⁸–d¹⁰ têm arranjo único', () => {
    expect(preenchimento(5, 20000, null).veredito).toBe('sem-P');
    for (const n of [1, 2, 3, 8, 9, 10]) expect(preenchimento(n, 1000, 99999).veredito).toBe('unico');
  });
  it('Δo do [Cr(H₂O)₆]³⁺ diverge entre tabelas: 17 400 (Tab. 10.6, p. 365) × 15 250 cm⁻¹ (Tab. 10.12, p. 382)', () => {
    expect(IONS_AQUOSOS.find((i) => i.ion === 'Cr³⁺')!.delta_o_cm).toBe(17400);
    expect(COMPLEXOS_AOM.find((c) => c.complexo === '[Cr(H₂O)₆]³⁺')!.delta_o_cm).toBe(15250);
  });
  it('CONTROLE PLANTADO: o critério invertido (Δo < P → spin baixo) erra o Fe²⁺ aquoso', () => {
    const invertido = (d: number, P: number): Spin => (d < P ? 'baixo' : 'alto');
    const desemp = configuracao(6, invertido(9350, 17600)).desemparelhados;
    expect(desemp).not.toBe(4); // o livro (Tab. 10.3) mede ≈ 5,1–5,5 μB, isto é, 4 desemparelhados
  });
});

describe('μ só de spin: Tabela 10.3, Miessler p. 353', () => {
  const TAB_10_3: [number, number][] = [
    [1, 1.73],
    [2, 2.83],
    [3, 3.87],
    [4, 4.9],
    [5, 5.92],
  ];
  for (const [n, mu] of TAB_10_3) {
    it(`${n} desemparelhado(s): μ = ${mu} μB (Tab. 10.3, p. 353)`, () => expect(momentoSpinOnly(n)).toBeCloseTo(mu, 2));
  }
  it('bate com todos os íons do JSON', () => {
    for (const m of dados.momentos.itens) expect(momentoSpinOnly(m.n_desemparelhados), m.ion).toBeCloseTo(m.mu_spin_only, 2);
  });
  it('CONTROLE PLANTADO: usar √(n(n+1)) não reproduz a tabela', () => {
    expect(TAB_10_3.every(([n, mu]) => Math.abs(Math.sqrt(n * (n + 1)) - mu) < 0.005)).toBe(false);
  });
});

describe('Jahn–Teller: Miessler p. 384–385', () => {
  it('reproduz forte/fraco/nenhum de d¹ a d¹⁰, spin alto e baixo (p. 384)', () => {
    for (const [chave, spin] of [['spin_alto', 'alto'], ['spin_baixo', 'baixo']] as const)
      for (let n = 1; n <= 10; n++) expect(jahnTeller(n, spin), `d${n} ${spin}`).toBe((dados.jahn_teller[chave] as Record<string, string>)[String(n)]);
  });
  it('d⁹ (Cu²⁺) e d⁴ spin alto (Cr²⁺, Mn³⁺): forte, com ganho −½ δ₁ no alongamento (Fig. 10.29, p. 384–385)', () => {
    expect(ganhoJahnTeller(9, 'alto')).toEqual({ delta1: -0.5, delta2: 0 });
    expect(ganhoJahnTeller(4, 'alto')).toEqual({ delta1: -0.5, delta2: 0 });
    expect(jahnTeller(6, 'baixo')).toBe('nenhum');
  });
  it('CONTROLE PLANTADO: com t₂g desigual contando como forte, a tabela não fecha', () => {
    const errado = (n: number, s: Spin) => (ganhoJahnTeller(n, s).delta1 < 0 || ganhoJahnTeller(n, s).delta2 < 0 ? 'forte' : 'nenhum');
    const ok = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((n) => errado(n, 'alto') === (dados.jahn_teller.spin_alto as Record<string, string>)[String(n)]);
    expect(ok).toBe(false);
  });
});

describe('cor no modelo d¹ (Ti³⁺, Tab. 10.6, p. 365)', () => {
  it('[Ti(H₂O)₆]³⁺: Δo 18 800 cm⁻¹ → λ = 10⁷/18 800 ≈ 532 nm (verde, absorvido)', () => {
    const ti = IONS_AQUOSOS.find((i) => i.ion === 'Ti³⁺')!;
    expect(ti.delta_o_cm).toBe(18800);
    expect(lambdaDeDelta(ti.delta_o_cm!)).toBeCloseTo(531.9, 1);
    const c = corModeloD1(18800);
    expect(c.visivel).toBe(true);
    // a luz absorvida é verde (G domina) e a que sobra é púrpura (R e B acima de G)
    expect(c.absorvida[1]).toBeGreaterThan(c.absorvida[0]);
    expect(c.observada[0]).toBeGreaterThan(c.observada[1]);
    expect(c.observada[2]).toBeGreaterThan(c.observada[1]);
    expect(c.aviso).toMatch(/d¹/);
  });
  it('CONTROLE PLANTADO: confundir λ = 10⁷/Δo com λ = 10⁴/Δo não dá nm visível', () => {
    const errado = 1e4 / 18800;
    expect(errado >= 380 && errado <= 780).toBe(false);
  });
});

describe('outras geometrias e campo ligante', () => {
  it('Δt / Δo = 4/9 pela sobreposição angular (t₂ = 4/3 eσ; Δo = 3eσ) — p. 372', () => {
    const o = GEOMETRIAS.find((g) => g.id === 'octaedrica')!;
    const t = GEOMETRIAS.find((g) => g.id === 'tetraedrica')!;
    expect(desdobramento(t) / desdobramento(o)).toBeCloseTo(RAZAO_DT_DO, 12);
    expect(dados.geometrias.tetraedrica.fator_texto).toBe('4/9');
  });
  it('quadrado plano fica marcado como derivado (o livro não dá fator em Δo; dx²−y² = 3eσ e dz² = 1eσ pela Tab. 10.10, p. 375)', () => {
    expect(GEOMETRIAS.find((g) => g.id === 'quadrado-plana')!.derivado).toBe(true);
  });
  it('Δo = 3eσ − 4eπ reproduz as 10 linhas da Tab. 10.12 (p. 382), ex.: [Cr(CN)₆]³⁻ 26 310 cm⁻¹', () => {
    for (const c of COMPLEXOS_AOM) expect(deltaAOM(c.e_sigma_cm, c.e_pi_cm), c.complexo).toBe(c.delta_o_cm);
    expect(deltaAOM(7530, -930)).toBe(26310);
  });
  it('CONTROLE PLANTADO: Δo = 3eσ + 4eπ não reproduz a Tab. 10.12', () => {
    expect(COMPLEXOS_AOM.every((c) => 3 * c.e_sigma_cm + 4 * (c.e_pi_cm ?? 0) === c.delta_o_cm)).toBe(false);
  });
});

describe('auxiliares da tela', () => {
  it('a soma parcial da EECC termina no valor da Tab. 10.7 (d⁶ spin baixo: −2,4 Δo, p. 366)', async () => {
    const { energiaDe, ordemDeEntrada } = await import('./campo-cristalino');
    expect(energiaDe(ordemDeEntrada(6, 'baixo'))).toBeCloseTo(-2.4, 10);
    expect(energiaDe(ordemDeEntrada(6, 'baixo').slice(0, 3))).toBeCloseTo(-1.2, 10);
  });
  it('as frases dos elétrons de d⁴ falam de Δo × P só no 4º elétron', async () => {
    const { descreverEletron } = await import('./campo-cristalino');
    expect(descreverEletron(4, 4, 'alto')).toMatch(/subir.*Δo.*P/);
    expect(descreverEletron(4, 4, 'baixo')).toMatch(/emparelhar.*P/);
    expect(descreverEletron(4, 8, 'baixo')).toMatch(/um só/);
  });
});

// ============================================================
// Achado 7 da revisão (10/12/2026): as tabelas que aparecem na tela ficam ESCRITAS aqui, conferidas na imagem do livro.
// ============================================================

// Tabela 10.6 (p. 365, conferida na imagem): [íon, dⁿ, Δo (cm⁻¹), P (cm⁻¹)]; null = o livro não traz.
const TAB_10_6: [string, number, number | null, number | null][] = [
  ['Ti³⁺', 1, 18800, null],
  ['V³⁺', 2, 18400, null],
  ['V²⁺', 3, 12300, null],
  ['Cr³⁺', 3, 17400, null],
  ['Cr²⁺', 4, 9250, 23500],
  ['Mn³⁺', 4, 15800, 28000],
  ['Mn²⁺', 5, 7850, 25500],
  ['Fe³⁺', 5, 14000, 30000],
  ['Fe²⁺', 6, 9350, 17600],
  ['Co³⁺', 6, 16750, 21000],
  ['Co²⁺', 7, 8400, 22500],
  ['Ni³⁺', 7, null, 27000],
  ['Ni²⁺', 8, 8600, null],
  ['Cu²⁺', 9, 7850, null],
  ['Zn²⁺', 10, 0, null],
];
type Ion = { ion: string; dn: number; delta_o_cm: number | null; P_cm: number | null };
const confereTab106 = (ions: Ion[]) =>
  ions.length === TAB_10_6.length && TAB_10_6.every(([ion, dn, d, P], k) => ions[k].ion === ion && ions[k].dn === dn && ions[k].delta_o_cm === d && ions[k].P_cm === P);

// Série espectroquímica (p. 379–380, conferida na imagem): ordem e tipo (sublistas do livro).
const SERIE_LIVRO: [string, string][] = [
  ['CO', 'π-receptor'],
  ['CN⁻', 'π-receptor'],
  ['phen', 'π-receptor'],
  ['NO₂⁻', 'π-receptor'],
  ['en', 'σ-doador'],
  ['NH₃', 'σ-doador'],
  ['NCS⁻', 'π-receptor'],
  ['H₂O', 'π-doador'],
  ['F⁻', 'π-doador'],
  ['RCO₂⁻', 'π-doador'],
  ['OH⁻', 'π-doador'],
  ['Cl⁻', 'π-doador'],
  ['Br⁻', 'π-doador'],
  ['I⁻', 'π-doador'],
];
type Lig = { ligante: string; tipo: string };
const confereSerie = (s: Lig[]) => s.length === SERIE_LIVRO.length && SERIE_LIVRO.every(([l, t], k) => s[k].ligante.replace(/\s*\(.*\)$/, '') === l && s[k].tipo === t);

// Tabela 10.3 (p. 353, conferida na imagem): coluna "observado" (μB).
const OBSERVADO_10_3: [string, string][] = [
  ['V⁴⁺', '1,7–1,8'],
  ['Cu²⁺', '1,7–2,2'],
  ['V³⁺', '2,6–2,8'],
  ['Ni²⁺', '2,8–4,0'],
  ['Cr³⁺', '~3,8'],
  ['Co²⁺', '4,1–5,2'],
  ['Fe²⁺', '5,1–5,5'],
  ['Co³⁺', '~5,4'],
  ['Mn²⁺', '~5,9'],
  ['Fe³⁺', '~5,9'],
];
type Mom = { ion: string; mu_observado: string };
const confereObservado = (m: Mom[]) => m.length === OBSERVADO_10_3.length && OBSERVADO_10_3.every(([ion, mu], k) => m[k].ion === ion && m[k].mu_observado === mu);

describe('tabelas do livro escritas no teste (achado 7 da revisão)', () => {
  it('Tabela 10.6 inteira, 15 linhas (p. 365)', () => expect(confereTab106(dados.delta_o.ions_aquosos as Ion[])).toBe(true));
  it('kJ/mol derivados batem com cm⁻¹ ÷ 83,5935 (NIST/CODATA)', () => {
    for (const i of dados.delta_o.ions_aquosos) {
      if (i.delta_o_cm !== null) expect(i.delta_o_kJmol, i.ion).toBeCloseTo(i.delta_o_cm / 83.5935, 1);
      if (i.P_cm !== null) expect(i.P_kJmol, i.ion).toBeCloseTo(i.P_cm / 83.5935, 1);
    }
  });
  it('série espectroquímica: 14 ligantes, ordem e tipo (p. 379–380)', () => expect(confereSerie(dados.serie_espectroquimica.ordem as Lig[])).toBe(true));
  it('Tabela 10.3: coluna "observado" (p. 353)', () => expect(confereObservado(dados.momentos.itens as Mom[])).toBe(true));
  it('constantes de formação do Cu²⁺/NH₃: K₁ 20000, K₂ 4000, K₃ 1000, K₄ 200, K₅ 0,3, K₆ "muito pequeno" (p. 385)', () => {
    expect(dados.jahn_teller.cobre_amonia.K).toEqual({ K1: 20000, K2: 4000, K3: 1000, K4: 200, K5: 0.3, K6: 'muito pequeno' });
  });
  it('nenhum dado ainda marcado "conferir_na_imagem" (tudo conferido na revisão de 10/12/2026)', () => {
    expect(JSON.stringify(dados)).not.toMatch(/conferir_na_imagem/);
  });
  it('CONTROLE PLANTADO: erros numa CÓPIA do JSON são pegos (Co²⁺ 8 500; Ni²⁺ 6 800; Fe³⁺ P 20 000; NH₃↔H₂O; OH⁻ σ; Fe²⁺ 4,1–4,5)', () => {
    const ions = () => structuredClone(dados.delta_o.ions_aquosos) as Ion[];
    const a = ions();
    a[10].delta_o_cm = 8500;
    expect(confereTab106(a)).toBe(false);
    const b = ions();
    b[12].delta_o_cm = 6800;
    expect(confereTab106(b)).toBe(false);
    const c = ions();
    c[7].P_cm = 20000;
    expect(confereTab106(c)).toBe(false);
    const s1 = structuredClone(dados.serie_espectroquimica.ordem) as Lig[];
    [s1[5], s1[7]] = [s1[7], s1[5]];
    expect(confereSerie(s1)).toBe(false);
    const s2 = structuredClone(dados.serie_espectroquimica.ordem) as Lig[];
    s2[10].tipo = 'σ-doador';
    expect(confereSerie(s2)).toBe(false);
    const m = structuredClone(dados.momentos.itens) as Mom[];
    m[6].mu_observado = '4,1–4,5';
    expect(confereObservado(m)).toBe(false);
  });
});

describe('a âncora não pune o spin medido do [Co(H₂O)₆]³⁺ (achado 1; p. 365)', () => {
  const co = IONS_AQUOSOS.find((i) => i.ion === 'Co³⁺')!;
  const p = preenchimento(6, co.delta_o_cm, co.P_cm);
  it('o JSON registra o spin medido: baixo', () => expect(co.spin_medido).toBe('baixo'));
  it('quem prevê spin baixo NÃO recebe "errou"; a tela diz que Δo × P é aproximado', () => {
    const r = comentarPalpite('baixo', p, co, co.delta_o_cm!)!;
    expect(r.tipo).toBe('excecao');
    expect(r.texto).toMatch(/medido é de spin baixo/);
    expect(r.texto).not.toMatch(/mas sai spin/);
  });
  it('com Δo mexido pelo aluno, volta a valer o critério do modelo', () => {
    const p2 = preenchimento(6, 25000, co.P_cm);
    expect(comentarPalpite('baixo', p2, co, 25000)!.tipo).toBe('acertou');
  });
  it('CONTROLE PLANTADO: sem o campo spin_medido, o mesmo palpite seria dado como erro', () => {
    const semMedida = { ...co, spin_medido: undefined };
    expect(comentarPalpite('baixo', p, semMedida, co.delta_o_cm!)!.tipo).toBe('errou');
  });
  it('Fe²⁺ (sem exceção): spin alto confere, spin baixo erra', () => {
    const fe = IONS_AQUOSOS.find((i) => i.ion === 'Fe²⁺')!;
    const pf = preenchimento(6, fe.delta_o_cm, fe.P_cm);
    expect(comentarPalpite('alto', pf, fe, fe.delta_o_cm!)!.tipo).toBe('acertou');
    expect(comentarPalpite('baixo', pf, fe, fe.delta_o_cm!)!.tipo).toBe('errou');
  });
});

describe('campo ligante: GOL pela simetria Oh (Miessler, 10.3.1, p. 357–363)', () => {
  it('Γσ = 6 0 0 2 2 0 0 0 4 2 se reduz a A1g + Eg + T1u (p. 357, Exercício 10.4)', () => {
    expect(GAMMA_SIGMA).toEqual([6, 0, 0, 2, 2, 0, 0, 0, 4, 2]);
    expect(somaDeIrreps(reduzir(GAMMA_SIGMA))).toBe('A1g + Eg + T1u');
    expect(reduzir(GAMMA_SIGMA).every((r) => Number.isInteger(r.n))).toBe(true);
  });
  it('Γπ = 12 0 0 0 −4 0 0 0 0 0 se reduz a T1g + T2g + T1u + T2u (p. 360, Exercício 10.5)', () => {
    expect(GAMMA_PI).toEqual([12, 0, 0, 0, -4, 0, 0, 0, 0, 0]);
    expect(somaDeIrreps(reduzir(GAMMA_PI))).toBe('T1g + T2g + T1u + T2u');
  });
  it('a tabela de Oh usada é a do módulo 3: ordem 48, 10 classes, Σ dim² = 48', () => {
    expect(TABELA_OH.ordem).toBe(48);
    expect(TABELA_OH.tamanho_das_classes.reduce((a, b) => a + b, 0)).toBe(48);
    expect(TABELA_OH.irreps.reduce((s, i) => s + i.caracteres[0] ** 2, 0)).toBe(48);
  });
  it('T2g não está em Γσ: dxy, dxz, dyz ficam não ligantes só com σ (p. 358)', () => {
    expect(reduzir(GAMMA_SIGMA).find((r) => r.nome === 'T2g')!.n).toBe(0);
    expect(niveisOM('σ-doador').find((n) => n.id === 't2g')!.carater).toBe('nao-ligante');
  });
  it('ordem da Fig. 10.5 (p. 359): a1g < eg < t1u < t2g < eg* < a1g* < t1u*; 6 orbitais ligantes com os 12 elétrons dos ligantes', () => {
    const n = niveisOM('σ-doador');
    expect(n.map((x) => x.rotulo)).toEqual(dados.campo_ligante_om.ordem_fig_10_5.complexo_de_baixo_para_cima);
    const ligantes = n.filter((x) => x.ocupacao === 'pares-dos-ligantes').reduce((s, x) => s + x.orbitais, 0);
    expect(2 * ligantes).toBe(dados.campo_ligante_om.ordem_fig_10_5.eletrons_dos_ligantes);
    // 15 OM = 6 GOL + 9 orbitais do metal (s, 3 p, 5 d)
    expect(n.reduce((s, x) => s + x.orbitais, 0)).toBe(15);
  });
  it('π-doador encolhe Δo; π-receptor aumenta Δo (p. 361–363, Fig. 10.10)', () => {
    const sigma = deltaNoDiagrama(niveisOM('σ-doador'));
    expect(deltaNoDiagrama(niveisOM('π-doador'))).toBeLessThan(sigma);
    expect(deltaNoDiagrama(niveisOM('π-receptor'))).toBeGreaterThan(sigma);
    // com π há 24 OM no desenho: 15 do σ + 3 do GOL π T2g + 6 do T1g + T2u (não ligantes, Fig. 10.7, p. 360–361).
    // O GOL π de simetria T1u se mistura com o t1u σ e não é desenhado à parte.
    for (const t of ['π-doador', 'π-receptor'] as const) {
      const n = niveisOM(t);
      expect(n.reduce((s, x) => s + x.orbitais, 0), t).toBe(24);
      expect(n.find((x) => x.id === 't1g-t2u')?.carater, t).toBe('nao-ligante');
    }
    expect(niveisOM('σ-doador').some((x) => x.id === 't1g-t2u')).toBe(false);
  });
  it('cada simetria dos OM tem parceiro no metal (p. 358)', () => {
    for (const s of ['A1g', 'Eg', 'T1u', 'T2g']) expect(ORBITAIS_DO_METAL[s], s).toBeTruthy();
  });
  it('CONTROLE PLANTADO: um Γσ errado (3σh = 2 no lugar de 4) não se reduz a números inteiros', () => {
    const errado = [6, 0, 0, 2, 2, 0, 0, 0, 2, 2];
    expect(reduzir(errado).every((r) => Number.isInteger(r.n))).toBe(false);
  });
});
