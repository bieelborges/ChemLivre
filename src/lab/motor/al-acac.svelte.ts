// ============================================================
// al-acac.svelte.ts — o MOTOR da bancada I-1 ([Al(acac)3]).
// Estado, etapas, modos (tutorial, sozinho, livre, demonstração) e estrelas.
// A química vem de src/lab/modelos/al-acac-*.ts; os números, de
// src/data/lab/al-acac3-bancada.json (provisórios, [PENDENTE_FONTE]).
// O aluno só vê o pH lido no papel indicador (passo de 0,5), nunca o valor do modelo.
// ============================================================
import d from '../../data/lab/al-acac3-bancada.json';
import { geradorAleatorio, normal } from '../modelos/instrumento';
import { MM, RHO_HACAC, recristalizar, rendimento, teoricoSintese, volumeBaseEquivalente } from '../modelos/al-acac-sintese';
import { fracaoComplexo, phComBase, phParaFracao, volumeDoSalto, type ParamsBase } from '../modelos/al-acac-equilibrio';
import { COMPARACAO } from '../modelos/al-acac-comparacao';

export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export const SIM = d.simulacao;

export interface Etapa { id: string; titulo: string; instrucao: string }
export const ETAPAS: Etapa[] = [
  { id: 'previsao', titulo: 'Prever antes de ver', instrucao: 'Dissolvido o Al³⁺ e juntado o Hacac, sem nenhuma base: o pH sobe, cai ou fica igual? Escolha antes de ver o gráfico.' },
  { id: 'sintese', titulo: 'Síntese', instrucao: 'Marque os passos na ordem: dissolver, juntar o Hacac, gotejar a amônia até pH 7 a 8, resfriar, filtrar, lavar e secar.' },
  { id: 'salto', titulo: 'Volume do salto de pH', instrucao: 'Com os pontos que você anotou, ache o volume da amônia em que o pH dispara e compare com 3 mol de base por mol de Al.' },
  { id: 'rendimento', titulo: 'Rendimento', instrucao: 'Pese o produto seco e compare com o teórico (reagente limitante).' },
  { id: 'ph', titulo: 'Quando o complexo se forma', instrucao: 'Arraste o pH e ache o menor valor em que quase todo o Al (99%) já está como [Al(acac)₃].' },
  { id: 'comparacao', titulo: 'd⁰ × d⁶', instrucao: 'Compare [Al(acac)₃] e [Co(acac)₃]: qual dos dois ganha energia de estabilização do campo cristalino?' },
  { id: 'seguranca', titulo: 'Segurança e resíduos', instrucao: 'Abra as fichas GHS (PubChem) e destine cada resíduo ao tratamento certo.' },
];

export const ORDEM_SINTESE = d.sintese.passos.map((p) => p.id);
export const TRATAMENTOS = [
  { id: 'aquoso', nome: 'Frasco de resíduo aquoso com orgânicos' },
  { id: 'halogenado', nome: 'Frasco de solvente halogenado' },
  { id: 'organico', nome: 'Frasco de solvente orgânico não halogenado' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
const TRATAMENTO_CERTO: Record<string, string> = { filtrado: 'aquoso', cloroformio: 'halogenado', recristal: 'organico' };
/** Resíduos exigidos na etapa final (a recristalização é opcional, só no modo livre). */
export const RESIDUOS_EXIGIDOS = d.residuos.itens.filter((i) => i.id !== 'recristal');

const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
const R = d.sintese.reagentes;
export const ENTRADA = { mSal_g: R[0].massa_g!, vHacac_mL: R[1].volume_mL! };
export const TEORICO = teoricoSintese(ENTRADA);
export const V0_mL = R[0].volume_agua_mL! + R[1].volume_mL!;
export const C_NH3 = R[2].c_mol_L!;
export const V_EQ_mL = volumeBaseEquivalente(TEORICO.nAl, C_NH3);

/** Parâmetros "verdadeiros" do modelo (didáticos) para a mistura do roteiro. */
export const PARAMS: ParamsBase = {
  pKa: SIM.pKa_Hacac_didatico, log_beta3: SIM.log_beta3_didatico,
  cAl: TEORICO.nAl / (V0_mL / 1000), cL: TEORICO.nHacac / (V0_mL / 1000),
  V0_mL, cNH3: C_NH3, pKaNH4: d.equilibrio.pKa_NH4.valor,
};
/** pH em que 99% do Al é [Al(acac)3] (na mistura final do roteiro). */
export const PH_99 = phParaFracao(0.99, { ...PARAMS, cAl: PARAMS.cAl * V0_mL / (V0_mL + V_EQ_mL), cL: PARAMS.cL * V0_mL / (V0_mL + V_EQ_mL) });
export const PH_SEM_BASE = phComBase(0, PARAMS);

export type Previsao = 'sobe' | 'cai' | 'igual';

export class BancadaAlAcac {
  modo = $state<Modo>('tutorial');
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<{ tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null>(null);

  previsao = $state<Previsao | null>(null);
  passosFeitos = $state<string[]>([]);
  vBase = $state(0);
  pontos = $state<{ v: number; pH: number }[]>([{ v: 0, pH: 0 }]); // pH lido no papel (0,5)
  saltoOk = $state(false);
  saltoMedido = $state<number | null>(null);
  massaProduto = $state<number | null>(null);
  phOk = $state(false);
  respostaComp = $state<string | null>(null);
  fichasLidas = $state(false);
  residuos = $state<Record<string, string>>({});
  massaRecristalizada = $state<number | null>(null);

  private aleatorio: () => number;
  constructor(semente = 2026) {
    this.aleatorio = geradorAleatorio(semente);
    this.pontos = [{ v: 0, pH: this.lerPapel(PH_SEM_BASE) }];
  }

  /** Papel indicador universal: lê com passo de 0,5 e um pouco de incerteza. */
  private lerPapel(pH: number) { return Math.round((pH + normal(this.aleatorio) * 0.08) * 2) / 2; }

  // ---------- etapas ----------
  get atual(): Etapa { return ETAPAS[Math.min(this.etapa, ETAPAS.length - 1)]; }
  get concluido() { return this.etapa >= ETAPAS.length; }
  cumprida(id: string): boolean {
    switch (id) {
      case 'previsao': return this.previsao === 'cai';
      case 'sintese': return this.passosFeitos.length === ORDEM_SINTESE.length;
      case 'salto': return this.saltoOk;
      case 'rendimento': return this.massaProduto !== null;
      case 'ph': return this.phOk;
      case 'comparacao': return this.respostaComp === 'Co';
      case 'seguranca': return this.fichasLidas && RESIDUOS_EXIGIDOS.every((i) => this.residuos[i.id] === TRATAMENTO_CERTO[i.id]);
      default: return false;
    }
  }
  conferir() {
    if (this.modo === 'livre') return;
    while (!this.concluido && this.cumprida(this.atual.id)) { this.etapa++; this.ajudaVisivel = false; }
  }
  pedirAjuda() { this.ajudas++; this.ajudaVisivel = true; }
  get estrelas() { return this.ajudas === 0 ? 3 : this.ajudas <= 2 ? 2 : 1; }
  trocarModo(m: Modo) { this.modo = m; this.ajudaVisivel = m === 'tutorial'; }

  // ---------- previsão ----------
  prever(p: Previsao) {
    this.previsao = p;
    this.mensagem = p === 'cai'
      ? { tipo: 'certo', texto: `Isso: cada acac⁻ que se liga ao Al libera um H⁺ (Al³⁺ + 3 Hacac ⇌ [Al(acac)₃] + 3 H⁺). Sem base para consumi-lo, o pH fica ácido (≈ ${fmt(PH_SEM_BASE, 1)} no modelo) e o equilíbrio para antes de completar.` }
      : { tipo: 'erro', texto: 'Pense no balanço de prótons: o ligante entra como Hacac (ácido) e sai como acac⁻. Para onde vai o próton?' };
    this.conferir();
  }

  // ---------- síntese ----------
  fazerPasso(id: string) {
    const prox = ORDEM_SINTESE[this.passosFeitos.length];
    if (prox === undefined || this.passosFeitos.includes(id)) return;
    if (id !== prox) {
      this.mensagem = { tipo: 'erro', texto: 'Fora de ordem: o Hacac só entra depois de dissolver o sal; a base só depois do Hacac; resfriar, filtrar, lavar e secar vêm depois da precipitação.' };
      return;
    }
    if (id === 'base') {
      const pH = phComBase(this.vBase, PARAMS);
      if (pH < 7) { this.mensagem = { tipo: 'aviso', texto: 'Ainda ácido: pingue mais amônia (use o papel indicador) até pH entre 7 e 8.' }; return; }
      if (pH > 8) { this.mensagem = { tipo: 'aviso', texto: 'Passou de pH 8: base demais. Use "Refazer a adição" e vá mais devagar perto do salto.' }; return; }
    }
    this.passosFeitos = [...this.passosFeitos, id];
    this.mensagem = null;
    this.conferir();
  }
  private get prontoParaBase() { return this.passosFeitos.includes('hacac') && !this.passosFeitos.includes('base'); }
  adicionarBase(mL: number) {
    if (!this.prontoParaBase) { this.mensagem = { tipo: 'erro', texto: 'Dissolva o sal e junte o Hacac antes de pingar a amônia (e não depois de concluir a precipitação).' }; return; }
    this.vBase = Math.round((this.vBase + mL) * 1000) / 1000;
    const pH = phComBase(this.vBase, PARAMS);
    this.pontos = [...this.pontos, { v: this.vBase, pH: this.lerPapel(pH) }];
    this.mensagem = null;
  }
  refazerBase() {
    if (this.passosFeitos.includes('base')) return;
    this.vBase = 0;
    this.pontos = [{ v: 0, pH: this.lerPapel(PH_SEM_BASE) }];
    this.mensagem = null;
  }
  /** pH verdadeiro (só para a cor da solução e a validação do passo). */
  get phReal() { return phComBase(this.vBase, PARAMS); }
  get fracaoReal() { return fracaoComplexo(this.phReal, { ...PARAMS, cAl: PARAMS.cAl * V0_mL / (V0_mL + this.vBase), cL: PARAMS.cL * V0_mL / (V0_mL + this.vBase) }); }
  get phLido() { return this.pontos[this.pontos.length - 1].pH; }

  // ---------- salto ----------
  analisarSalto() {
    if (this.pontos.length < 6) { this.mensagem = { tipo: 'aviso', texto: 'Poucos pontos: adicione mais base e anote o pH perto do salto.' }; return; }
    const v = volumeDoSalto(this.pontos);
    this.saltoMedido = v;
    const erro = Math.abs(v - V_EQ_mL) / V_EQ_mL;
    this.saltoOk = erro < 0.05;
    this.mensagem = this.saltoOk
      ? { tipo: 'certo', texto: `Salto em ≈ ${fmt(v, 2)} mL; a conta dá ${fmt(V_EQ_mL, 2)} mL (3 × ${fmt(TEORICO.nAl * 1000, 2)} mmol ÷ ${fmt(C_NH3, 1)} mol/L). Cada Al libera 3 H⁺.` }
      : { tipo: 'erro', texto: `Salto em ≈ ${fmt(v, 1)} mL, longe do esperado (${fmt(V_EQ_mL, 1)} mL): faltam pontos perto do salto ou o passo foi grande demais.` };
    this.conferir();
  }

  // ---------- rendimento ----------
  get massaVerdadeiraProduto() { return TEORICO.teorico_g * SIM.rendimento_didatico; }
  pesarProduto() {
    if (this.passosFeitos.length < ORDEM_SINTESE.length) { this.mensagem = { tipo: 'erro', texto: 'Conclua a secagem antes de pesar.' }; return; }
    const lido = this.massaVerdadeiraProduto + normal(this.aleatorio) * SIM.incerteza_balanca_g;
    this.massaProduto = Math.round(lido * 1e4) / 1e4;
    this.mensagem = { tipo: 'certo', texto: `Rendimento = ${fmt(this.massaProduto, 3)} g ÷ ${fmt(TEORICO.teorico_g, 3)} g = ${fmt(rendimento(this.massaProduto, TEORICO.teorico_g), 1)}% (limitante: ${TEORICO.limitante}).` };
    this.conferir();
  }
  get rendimentoPct() { return this.massaProduto === null ? null : rendimento(this.massaProduto, TEORICO.teorico_g); }

  /** Só no modo livre: recristalização (solvente do artigo [PENDENTE_FONTE]; recuperação didática). */
  recristalizarProduto() {
    if (this.modo !== 'livre') return;
    if (this.massaProduto === null) { this.mensagem = { tipo: 'erro', texto: 'Obtenha e pese o produto antes de recristalizar.' }; return; }
    this.massaRecristalizada = Math.round(recristalizar(this.massaProduto, SIM.recuperacao_recristalizacao) * 1e4) / 1e4;
    this.mensagem = { tipo: 'certo', texto: `Após recristalizar sobram ${fmt(this.massaRecristalizada, 3)} g: a pureza sobe, o rendimento global cai (${fmt(rendimento(this.massaRecristalizada, TEORICO.teorico_g), 1)}%).` };
  }

  // ---------- pH × fração ----------
  fracaoEmPh(pH: number) {
    const f = V0_mL / (V0_mL + V_EQ_mL);
    return fracaoComplexo(pH, { ...PARAMS, cAl: PARAMS.cAl * f, cL: PARAMS.cL * f });
  }
  marcarPh(pH: number) {
    this.phOk = Math.abs(pH - PH_99) <= 0.5;
    this.mensagem = this.phOk
      ? { tipo: 'certo', texto: `Perto: a partir de pH ≈ ${fmt(PH_99, 1)} o complexo neutro domina (modelo simplificado, constantes provisórias).` }
      : { tipo: 'erro', texto: pH < PH_99 ? 'Ainda há muito Al³⁺ livre: o acac⁻ é pouco com o pH baixo (Hacac é ácido fraco).' : 'Dá para ir mais baixo: já havia complexo suficiente antes.' };
    this.conferir();
  }

  // ---------- comparação ----------
  responder(id: string) {
    this.respostaComp = id;
    const c = COMPARACAO.find((x) => x.id === 'Co')!;
    this.mensagem = id === 'Co'
      ? { tipo: 'certo', texto: `Co(III) d⁶ de baixo spin: t₂g⁶, EECC = ${fmt(c.eecc_Do, 1)} Δo, diamagnético e colorido. O Al(III) d⁰ tem EECC = 0 e não tem transição d–d: é incolor.` }
      : { tipo: 'erro', texto: 'Sem elétrons d não há ocupação t₂g/e_g que estabilize: conte os elétrons de cada íon.' };
    this.conferir();
  }

  // ---------- segurança e resíduos ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  destinar(id: string, tratamento: string) {
    this.residuos = { ...this.residuos, [id]: tratamento };
    this.mensagem = tratamento === TRATAMENTO_CERTO[id] ? null : { tipo: 'aviso', texto: 'Esse destino não serve: pense no que o resíduo contém (Hacac, solvente halogenado, sal de amônio).' };
    this.conferir();
  }

  recomecar() {
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, previsao: null, passosFeitos: [], vBase: 0,
      pontos: [{ v: 0, pH: this.lerPapel(PH_SEM_BASE) }], saltoOk: false, saltoMedido: null, massaProduto: null, phOk: false,
      respostaComp: null, fichasLidas: false, residuos: {}, massaRecristalizada: null,
    });
  }

  // ---------- modo demonstração ----------
  roteiroDemonstracao(): (() => void)[] {
    const p: (() => void)[] = [];
    p.push(() => this.prever('cai'));
    p.push(() => this.fazerPasso('dissolver'));
    p.push(() => this.fazerPasso('hacac'));
    for (let k = 0; k < 20; k++) p.push(() => this.adicionarBase(0.5)); // 0 a 10 mL, rápido
    // perto do salto, gota a gota (0,1 mL) até o papel dar 7–8
    for (let k = 0; k < 40; k++) p.push(() => { if (!this.passosFeitos.includes('base') && this.phReal < 7) this.adicionarBase(0.1); });
    p.push(() => this.fazerPasso('base'));
    p.push(() => this.analisarSalto());
    for (const id of ['resfriar', 'filtrar', 'lavar', 'secar']) p.push(() => this.fazerPasso(id));
    p.push(() => this.pesarProduto());
    p.push(() => this.marcarPh(PH_99));
    p.push(() => this.responder('Co'));
    p.push(() => this.lerFichas());
    for (const i of RESIDUOS_EXIGIDOS) p.push(() => this.destinar(i.id, TRATAMENTO_CERTO[i.id]));
    return p;
  }
}
void MM;
