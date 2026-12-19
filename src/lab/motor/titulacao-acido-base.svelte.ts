// ============================================================
// titulacao-acido-base.svelte.ts — o MOTOR da bancada A-2 em 3D:
// padronização do NaOH com KHP (3 réplicas, fenolftaleína) e titulação do H₃PO₄
// (visual: V₁ com verde de bromocresol, V₂ com fenolftaleína; potenciométrica: pH × V e derivadas).
// A química vem de src/lab/modelos/titulacao-acido-base.ts; os números, de
// src/data/lab/titulacao-acido-base.json (escolhas didáticas, revisao: ia).
// ============================================================
import d from '../../data/lab/titulacao-acido-base.json';
import { geradorAleatorio, normal } from '../modelos/instrumento';
import {
  BCG, SISTEMA_H3PO4, SISTEMA_KHP, concentracaoNaOH, emJanelaDoBCG, equivalenciasPotenciometricas, mediaDesvio, phNoVolume, rosaVisivel, type PontoPH,
} from '../modelos/titulacao-acido-base';

export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export const SIM = d.simulacao;
export const M_KHP = d.reagentes.khp.massa_molar_g_mol;
const ALIQ = SIM.volume_alicuota_h3po4_mL;
const V0_H = ALIQ + SIM.agua_h3po4_mL;
const C0 = SIM.c_naoh_real_mol_L;
const F = SIM.fracao_naoh_carbonatado;
export const V_BURETA_mL = SIM.volume_bureta_mL;
export const N_REPLICAS = 3;
export const V1_TEORICO = (ALIQ * SIM.c_h3po4_mol_L) / C0;
export const V2_TEORICO = 2 * V1_TEORICO;
export const PH_BCG = BCG.pk_in;

export interface Etapa { id: string; titulo: string; instrucao: string }
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Antes de abrir qualquer frasco: leia as fichas (links do PubChem nos rótulos) e confirme óculos, jaleco e luvas.' },
  { id: 'calibrar', titulo: 'Calibrar o pHmetro', instrucao: 'Calibre com os tampões 7,00 e 4,01: sem isso o visor sai deslocado em relação ao pH real.' },
  { id: 'pesar', titulo: 'Pesar o KHP (3 réplicas)', instrucao: 'Tare a balança com o vidro de relógio e pese 3 porções de KHP, cada uma entre 0,70 e 0,95 g (gasta 35–45 mL de NaOH 0,1 mol/L). Guarde cada porção num erlenmeyer.' },
  { id: 'bureta', titulo: 'Preparar a bureta', instrucao: 'Tampe bem o frasco de NaOH, ambiente a bureta, encha, solte o ar da ponta e zere. Menisco sempre na altura do olho.' },
  { id: 'padronizar', titulo: 'Padronizar o NaOH', instrucao: 'Para cada porção: dissolva em 50 mL de água, junte 2 gotas de fenolftaleína, ligue a agitação e gire a torneira até o primeiro rosa que persiste 30 s; anote V.' },
  { id: 'media', titulo: 'Média e desvio', instrucao: 'Calcule c = m/(M·V) nas três réplicas, a média e o desvio.' },
  { id: 'alicuota', titulo: 'Preparar o H₃PO₄', instrucao: 'Reencha e zere a bureta. Pipete 20,00 mL de H₃PO₄ no béquer, junte 30 mL de água, ligue a agitação, mergulhe o eletrodo e junte o verde de bromocresol.' },
  { id: 'previsao', titulo: 'Prever antes de ver', instrucao: 'O H₃PO₄ tem 3 prótons: quantos saltos de pH a curva vai mostrar, 2 ou 3?' },
  { id: 'v1', titulo: 'Titular até V₁', instrucao: 'Gire a torneira e anote V₁ quando o bromocresol passar do amarelo ao verde-azulado (pH ≈ 4,7).' },
  { id: 'v2', titulo: 'Titular até V₂', instrucao: 'Junte a fenolftaleína e siga até o primeiro rosa persistente (V₂). Continue uns 3 mL além, para a curva mostrar o 2º pico.' },
  { id: 'curva', titulo: 'Analisar a curva', instrucao: 'Com a curva anotada pelo pHmetro, ache V₁ e V₂ pelos picos de dpH/dV (e pelo cruzamento de zero de d²pH/dV²).' },
  { id: 'resultado', titulo: 'Concentração do H₃PO₄', instrucao: 'Calcule c(H₃PO₄) com o NaOH padronizado e compare V₂ com 2·V₁.' },
  { id: 'residuos', titulo: 'Neutralizar e destinar', instrucao: 'Leve o resíduo a pH 6–8 e arraste-o à bombona A (aquosos); o frasco de indicador vai à bombona B.' },
];

export const TRATAMENTOS = [
  { id: 'aquoso', nome: 'Bombona A (ácidos/bases aquosos)' },
  { id: 'organico', nome: 'Bombona B (orgânicos não halogenados)' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const TRATAMENTO_CERTO: Record<string, string> = { titulado: 'aquoso', indicadores: 'organico' };
export const RESIDUOS_EXIGIDOS = d.residuos.itens;

const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
const arred = (x: number, n = 4) => Math.round(x * 10 ** n) / 10 ** n;
export type Olho = 'cima' | 'nivel' | 'baixo';
export type Previsao = 'dois' | 'tres';
export interface Replica { m: number; V: number; c: number }
export const NOMES_ERROS: Record<string, string> = {
  bolha: 'bolha de ar na ponta da bureta', paralaxe: 'leitura com paralaxe', carbonato: 'NaOH carbonatado (frasco aberto)',
  passou: 'passou do ponto final', semCalibrar: 'pHmetro sem calibrar',
};

export class BancadaTitulacao {
  modo = $state<Modo>('tutorial');
  geracao = $state(0);
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<{ tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null>(null);

  fichasLidas = $state(false);
  phmetroCalibrado = $state(false);
  eletrodoImerso = $state(false);
  // balança e KHP
  taraFeita = $state(false);
  massaNaBalanca = $state(0);
  massas = $state<number[]>([]);
  // bureta
  naohTampado = $state(false);
  ambientada = $state(false);
  buretaCheia = $state(false);
  bolha = $state(false);
  buretaOffset = $state(0);
  gastoBureta = $state(0);
  olho = $state<Olho>('nivel');
  agitando = $state(false);
  // titulação em curso (um recipiente por vez)
  vBase = $state(0);
  L0 = $state<number | null>(null);
  aguaAdic = $state(false);
  ppAdic = $state(false);
  replicas = $state<Replica[]>([]);
  cNaOH = $state<number | null>(null);
  // H₃PO₄
  previsao = $state<Previsao | null>(null);
  alicuota = $state(false);
  bcgAdic = $state(false);
  v1Vis = $state<number | null>(null);
  v2Vis = $state<number | null>(null);
  pontos = $state<PontoPH[]>([]);
  analise = $state<{ v1: number; v2: number } | null>(null);
  resultado = $state<{ cV1: number; cV2: number; erroPct: number } | null>(null);
  ajustePh = $state(0);
  residuos = $state<Record<string, string>>({});
  erros = $state<string[]>([]);

  private aleatorio: () => number;
  constructor(semente = 2026) {
    this.aleatorio = geradorAleatorio(semente);
  }

  // ---------- estado derivado ----------
  get fase(): 'padronizacao' | 'h3po4' { return this.cNaOH === null ? 'padronizacao' : 'h3po4'; }
  get massaAtual(): number | null { return this.massas[this.replicas.length] ?? null; }
  get carbonatado() { return this.erros.includes('carbonato'); }
  private get ctPP() { return C0 * (this.carbonatado ? 1 - F / 2 : 1); }
  /** pH verdadeiro do recipiente agora (null se ainda não há solução). */
  get phReal(): number | null {
    if (this.fase === 'padronizacao') {
      const m = this.massaAtual;
      if (m === null || !this.aguaAdic) return null;
      return phNoVolume(SISTEMA_KHP, m / M_KHP / (SIM.agua_khp_mL / 1000), SIM.agua_khp_mL, this.ctPP, this.vBase);
    }
    if (!this.alicuota || !this.aguaAdic) return null;
    return phNoVolume(SISTEMA_H3PO4, (SIM.c_h3po4_mol_L * ALIQ) / V0_H, V0_H, C0, this.vBase, this.carbonatado ? F : 0);
  }
  private get desvioPh() { return this.phmetroCalibrado ? 0 : SIM.desvio_phmetro_sem_calibrar; }
  get phNoVisor(): number | null {
    const p = this.phReal;
    return this.eletrodoImerso && p !== null ? p + this.desvioPh : null;
  }
  private lerPhmetro(): number | null {
    const p = this.phNoVisor;
    return p === null ? null : Math.round((p + normal(this.aleatorio) * SIM.ruido_phmetro) * 100) / 100;
  }
  /** pH do resíduo (null = ainda sem resíduo). */
  get phResiduo(): number | null {
    const p = this.phReal;
    return p === null ? null : Math.min(14, Math.max(0, p + this.ajustePh));
  }
  /** leitura da bureta (mL) como o aluno a vê: entregue + bolha + paralaxe do olho. */
  get leitura(): number {
    const par = this.olho === 'baixo' ? SIM.erro_paralaxe_mL : this.olho === 'cima' ? -SIM.erro_paralaxe_mL : 0;
    return this.gastoBureta + this.buretaOffset + par;
  }
  get vLidoAgora(): number { return this.leitura - (this.L0 ?? this.gastoBureta + this.buretaOffset); }
  get restantes() { return V_BURETA_mL - this.gastoBureta; }
  get leituraBalanca() { return (this.taraFeita ? 0 : SIM.massa_vidro_relogio_g) + this.massaNaBalanca; }

  // ---------- etapas ----------
  get atual(): Etapa { return ETAPAS[Math.min(this.etapa, ETAPAS.length - 1)]; }
  get concluido() { return this.etapa >= ETAPAS.length; }
  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'calibrar': return this.phmetroCalibrado;
      case 'pesar': return this.massas.length >= N_REPLICAS;
      case 'bureta': return this.buretaCheia && this.ambientada && !this.bolha;
      case 'padronizar': return this.replicas.length >= N_REPLICAS;
      case 'media': return this.cNaOH !== null;
      case 'alicuota': return this.alicuota && this.aguaAdic && this.bcgAdic && this.agitando && this.eletrodoImerso;
      case 'previsao': return this.previsao === 'dois';
      case 'v1': return this.v1Vis !== null;
      case 'v2': return this.v2Vis !== null;
      case 'curva': return this.analise !== null;
      case 'resultado': return this.resultado !== null;
      case 'residuos': return RESIDUOS_EXIGIDOS.every((i) => this.residuos[i.id] === TRATAMENTO_CERTO[i.id]);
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
  private guiado() { return this.modo !== 'livre'; }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: 'erro' | 'aviso' | 'certo', texto: string) { this.mensagem = { tipo, texto }; }

  // ---------- segurança e pHmetro ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  calibrarPhmetro() {
    this.phmetroCalibrado = true;
    this.avisar('certo', 'pHmetro calibrado com os tampões 7,00 e 4,01 (≈ 59 mV por unidade de pH): o visor agora segue o pH real.');
    this.conferir();
  }
  imergirEletrodo(sim: boolean) {
    if (sim && this.phReal === null) { this.avisar('erro', 'Ainda não há solução no recipiente: o eletrodo seco não mede nada.'); return; }
    this.eletrodoImerso = sim;
    if (sim && !this.phmetroCalibrado) { this.erro('semCalibrar'); this.avisar('aviso', 'Este pHmetro não foi calibrado: o visor pode estar deslocado em relação ao pH real.'); } else this.mensagem = null;
    this.conferir();
  }
  ligarAgitacao(sim: boolean) { this.agitando = sim; }

  // ---------- balança e KHP ----------
  tararBalanca() {
    this.taraFeita = true;
    this.massaNaBalanca = 0;
    this.avisar('certo', 'Tara feita com o vidro de relógio vazio: o visor volta a 0,0000 g.');
  }
  colherKhp(delta: number) {
    if (this.massas.length >= N_REPLICAS) return;
    if (!this.taraFeita) { this.avisar('erro', 'Tare a balança com o vidro de relógio antes de pôr o KHP.'); return; }
    this.massaNaBalanca = Math.max(0, arred(this.massaNaBalanca + delta));
    const m = this.massaNaBalanca;
    this.mensagem = m > SIM.massa_khp_max_g ? { tipo: 'aviso', texto: `Acima de ${fmt(SIM.massa_khp_max_g, 2)} g: vai gastar mais NaOH do que a bureta de 50 mL aguenta. Retire um pouco.` } : null;
  }
  transferirKhp() {
    if (this.massas.length >= N_REPLICAS) return;
    if (!this.taraFeita) { this.avisar('erro', 'Tare a balança primeiro.'); return; }
    const m = this.massaNaBalanca;
    if (m < SIM.massa_khp_min_g) { this.avisar('erro', `Há pouco KHP: com menos de ${fmt(SIM.massa_khp_min_g, 2)} g o volume de NaOH fica pequeno e o erro de leitura pesa mais.`); return; }
    if (m > SIM.massa_khp_max_g) { this.avisar('erro', `Mais de ${fmt(SIM.massa_khp_max_g, 2)} g: retire um pouco.`); return; }
    this.massas = [...this.massas, m];
    this.massaNaBalanca = 0;
    this.avisar('certo', `Porção ${this.massas.length} guardada: ${fmt(m, 4)} g de KHP (precisa de ≈ ${fmt((m / M_KHP / C0) * 1000, 1)} mL de NaOH).`);
    this.conferir();
  }

  // ---------- bureta ----------
  tamparNaoh() { this.naohTampado = true; this.avisar('certo', 'Frasco de NaOH fechado: menos CO₂ do ar entra na solução.'); }
  ambientar() { this.ambientada = true; this.avisar('certo', 'Bureta ambientada com duas porções de 5 mL de NaOH (a água que sobrou na parede não dilui a solução).'); this.conferir(); }
  encherBureta() {
    if (this.vBase > 0) { this.avisar('erro', 'Há uma titulação em andamento: termine e anote antes de reencher e zerar.'); return; }
    if (!this.naohTampado) {
      this.erro('carbonato');
      this.avisar('aviso', 'O frasco de NaOH ficou aberto: o CO₂ do ar já o carbonatou um pouco (CO₂ + 2 OH⁻ → CO₃²⁻). Isto vai deixar V₁ e V₂ fora da razão 1:2.');
    } else this.mensagem = null;
    this.buretaCheia = true;
    this.gastoBureta = 0;
    this.buretaOffset = 0;
    this.bolha = true;
    this.L0 = null;
    this.conferir();
  }
  soltarAr() {
    if (!this.buretaCheia) { this.avisar('erro', 'Encha a bureta antes.'); return; }
    if (this.vBase > 0) return;
    this.bolha = false;
    this.gastoBureta = 0;
    this.avisar('certo', 'Ar da ponta solto e bureta zerada (0,00 mL).');
    this.conferir();
  }
  olharDe(o: Olho) { this.olho = o; }

  get motivoSemBase(): string | null {
    if (!this.buretaCheia) return 'A bureta está vazia: encha com o NaOH do frasco.';
    if (this.restantes <= 0.001) return 'A bureta acabou (50 mL): reencha e zere entre as titulações.';
    if (!this.agitando) return 'Ligue a agitação: sem ela a base cai num ponto só do recipiente.';
    if (this.fase === 'padronizacao') {
      if (this.massaAtual === null) return 'Pese as três porções de KHP primeiro.';
      if (!this.aguaAdic) return 'Dissolva o KHP em 50 mL de água (proveta).';
      if (!this.ppAdic) return 'Junte 2 gotas de fenolftaleína ao erlenmeyer.';
    } else {
      if (!this.alicuota) return 'Pipete os 20,00 mL de H₃PO₄ no béquer.';
      if (!this.aguaAdic) return 'Junte os 30 mL de água ao béquer.';
      if (!this.eletrodoImerso) return 'Mergulhe o eletrodo: o pHmetro anota a curva enquanto você titula.';
      if (!this.bcgAdic) return 'Junte o verde de bromocresol (indicador do V₁).';
      if (this.guiado() && this.previsao === null) return 'Prever antes de ver: toque no béquer e escolha quantos saltos de pH vai aparecer.';
      if (this.L0 === null && this.restantes < V2_TEORICO * 1.08) return `Restam ${fmt(this.restantes, 1)} mL na bureta e esta titulação gasta ≈ ${fmt(V2_TEORICO, 0)} mL: reencha e zere.`;
    }
    return null;
  }
  /** `jorro`: torneira muito aberta. */
  adicionarBase(mL: number, jorro = false) {
    void jorro;
    const motivo = this.motivoSemBase;
    if (motivo) { this.avisar('erro', motivo); return; }
    mL = Math.min(mL, this.restantes);
    if (mL <= 0) return;
    if (this.L0 === null) {
      this.L0 = this.gastoBureta + this.buretaOffset;
      if (this.fase === 'h3po4') this.pontos = [{ v: 0, pH: this.lerPhmetro() ?? 0 }];
    }
    if (this.bolha) {
      this.bolha = false;
      this.buretaOffset = arred(this.buretaOffset + SIM.erro_bolha_mL);
      this.erro('bolha');
    }
    this.vBase = arred(this.vBase + mL);
    this.gastoBureta = arred(this.gastoBureta + mL);
    if (this.fase === 'h3po4') this.registrarPonto();
    if (this.mensagem?.tipo !== 'erro') this.mensagem = null;
  }
  private registrarPonto() {
    const pH = this.lerPhmetro();
    if (pH === null) return;
    const ult = this.pontos[this.pontos.length - 1];
    const v = arred(this.gastoBureta + this.buretaOffset - (this.L0 ?? 0));
    if (ult && v - ult.v < 0.195) return;
    this.pontos = [...this.pontos, { v, pH }];
  }

  // ---------- recipiente: água, indicadores, alíquota ----------
  verterAgua() {
    if (this.aguaAdic) { this.avisar('aviso', 'A água já foi adicionada.'); return; }
    if (this.fase === 'padronizacao') {
      if (this.massaAtual === null) { this.avisar('erro', 'Pese e guarde as três porções de KHP antes de dissolver.'); return; }
      this.aguaAdic = true;
      this.avisar('certo', `${SIM.agua_khp_mL} mL de água: o KHP dissolve (HP⁻ é o ácido titulado, 1:1 com OH⁻). Solução incolor.`);
    } else {
      if (!this.alicuota) { this.avisar('erro', 'Pipete o H₃PO₄ no béquer antes da água.'); return; }
      this.aguaAdic = true;
      this.avisar('certo', `${SIM.agua_h3po4_mL} mL de água: só para cobrir o eletrodo; o número de mols de H₃PO₄ não muda.`);
    }
    this.conferir();
  }
  pipetarH3PO4() {
    if (this.fase !== 'h3po4') { this.avisar('erro', 'Primeiro padronize o NaOH (3 réplicas e a média).'); return; }
    if (this.alicuota) return;
    this.alicuota = true;
    this.avisar('certo', `${fmt(ALIQ, 2)} mL de H₃PO₄ ${fmt(SIM.c_h3po4_mol_L, 4)} mol/L no béquer (${fmt(ALIQ * SIM.c_h3po4_mol_L, 2)} mmol).`);
    this.conferir();
  }
  juntarBCG() {
    if (this.fase !== 'h3po4' || !this.alicuota || !this.aguaAdic) { this.avisar('erro', 'O verde de bromocresol é o indicador do V₁ do H₃PO₄: prepare o béquer antes.'); return; }
    this.bcgAdic = true;
    this.avisar('certo', 'Verde de bromocresol (pH 3,8–5,4): amarelo no ácido, azul na base; no V₁ a mistura fica verde-azulada.');
    this.conferir();
  }
  juntarPP() {
    if (this.fase === 'padronizacao') {
      if (!this.aguaAdic) { this.avisar('erro', 'Dissolva o KHP em água antes do indicador.'); return; }
      this.ppAdic = true;
      this.avisar('certo', 'Fenolftaleína (pH 8,3–10,0): incolor no ácido; o primeiro rosa que dura 30 s marca o ponto final.');
    } else {
      if (this.v1Vis === null) { this.avisar('erro', 'A fenolftaleína entra depois de anotar o V₁.'); return; }
      this.ppAdic = true;
      this.avisar('certo', 'Fenolftaleína junta: o rosa do V₂ vai aparecer sobre o azul do bromocresol.');
    }
  }
  prever(p: Previsao) {
    this.previsao = p;
    this.avisar(p === 'dois' ? 'certo' : 'erro', p === 'dois'
      ? 'Isso: só dois saltos. Ka₁/Ka₂ é grande e Ka₃ ≈ 10⁻¹³ fica perto de Kw, então o 3º próton não dá ponto final.'
      : 'Conte os saltos pelos Ka: 7,1×10⁻³, 6,3×10⁻⁸ e 4,5×10⁻¹³. O último é tão fraco que a própria água o supera.');
    this.conferir();
  }

  // ---------- anotar pontos finais ----------
  anotarPadronizacao() {
    if (this.fase !== 'padronizacao') return;
    const m = this.massaAtual;
    const pH = this.phReal;
    if (m === null || this.L0 === null || pH === null) { this.avisar('erro', 'Titule antes de anotar o volume.'); return; }
    if (!rosaVisivel(pH)) { this.avisar('aviso', 'Ainda incolor: continue, gota a gota, até o primeiro rosa que persiste 30 s.'); return; }
    const V = arred(this.vLidoAgora, 2);
    if (this.olho !== 'nivel') this.erro('paralaxe');
    if (this.vBase > ((m / M_KHP) / this.ctPP) * 1000 * 1.03) this.erro('passou');
    const c = concentracaoNaOH(m, V, M_KHP);
    this.replicas = [...this.replicas, { m, V, c }];
    this.avisar(this.olho === 'nivel' ? 'certo' : 'aviso', `Réplica ${this.replicas.length}: V = ${fmt(V, 2)} mL, c = ${fmt(m, 4)} g ÷ (${fmt(M_KHP, 1)} g/mol × ${fmt(V / 1000, 5)} L) = ${fmt(c, 4)} mol/L.${this.olho !== 'nivel' ? ' (Você leu fora da altura do menisco: o V sai errado.)' : ''}`);
    // esvazia o erlenmeyer para a próxima porção
    this.vBase = 0; this.L0 = null; this.aguaAdic = false; this.ppAdic = false; this.olho = 'nivel';
    this.conferir();
  }
  calcularMedia() {
    if (this.replicas.length < N_REPLICAS) { this.avisar('erro', 'Faltam réplicas: titule as três porções.'); return; }
    const r = mediaDesvio(this.replicas.map((x) => x.c));
    this.cNaOH = r.media;
    this.avisar(r.rsd <= SIM.rsd_aceitavel_pct ? 'certo' : 'aviso', `c(NaOH) = ${fmt(r.media, 4)} mol/L (s = ${fmt(r.dp, 4)}; RSD ${fmt(r.rsd, 2)}%).${r.rsd > SIM.rsd_aceitavel_pct ? ' O desvio está alto: confira bolha e leitura do menisco.' : ''} Reencha e zere a bureta para o H₃PO₄.`);
    this.conferir();
  }
  anotarV1() {
    const pH = this.phReal;
    if (this.fase !== 'h3po4' || !this.bcgAdic || this.L0 === null || pH === null) { this.avisar('erro', 'Junte o bromocresol e titule antes de anotar V₁.'); return; }
    if (this.v1Vis !== null) return;
    if (!emJanelaDoBCG(pH) && pH < PH_BCG) { this.avisar('aviso', 'Ainda amarelo: continue até a cor virar para o verde-azulado.'); return; }
    if (!emJanelaDoBCG(pH)) this.erro('passou');
    if (this.olho !== 'nivel') this.erro('paralaxe');
    this.v1Vis = arred(this.vLidoAgora, 2);
    this.avisar(emJanelaDoBCG(pH) ? 'certo' : 'erro', emJanelaDoBCG(pH) ? `V₁ = ${fmt(this.v1Vis, 2)} mL (H₃PO₄ → H₂PO₄⁻). Agora junte a fenolftaleína.` : `V₁ = ${fmt(this.v1Vis, 2)} mL, mas você passou do verde: a cor já era azul e o V₁ saiu alto.`);
    this.conferir();
  }
  anotarV2() {
    const pH = this.phReal;
    if (this.v1Vis === null || !this.ppAdic || pH === null) { this.avisar('erro', 'Anote o V₁ e junte a fenolftaleína antes do V₂.'); return; }
    if (this.v2Vis !== null) return;
    if (!rosaVisivel(pH)) { this.avisar('aviso', 'Ainda sem rosa: continue gota a gota.'); return; }
    if (pH > 11) this.erro('passou');
    if (this.olho !== 'nivel') this.erro('paralaxe');
    this.v2Vis = arred(this.vLidoAgora, 2);
    this.avisar('certo', `V₂ = ${fmt(this.v2Vis, 2)} mL (H₂PO₄⁻ → HPO₄²⁻). Siga alguns mL além para a curva mostrar o 2º pico.`);
    this.conferir();
  }

  // ---------- curva e resultado ----------
  analisarCurva() {
    const ult = this.pontos[this.pontos.length - 1];
    if (this.v2Vis === null || !ult || ult.v < this.v2Vis + 1.5) { this.avisar('aviso', 'A curva ainda não passou do 2º salto: anote V₂ e adicione mais ≈ 3 mL de base.'); return; }
    const eq = equivalenciasPotenciometricas(this.pontos);
    if (eq.v1 === null || eq.v2 === null) { this.avisar('erro', 'Não achei os dois picos: faltam pontos perto dos saltos. Use passos pequenos (0,1 a 0,2 mL).'); return; }
    this.analise = { v1: eq.v1, v2: eq.v2 };
    this.avisar('certo', `Pela curva: V₁ = ${fmt(eq.v1, 2)} mL e V₂ = ${fmt(eq.v2, 2)} mL (razão ${fmt(eq.v2 / eq.v1, 2)}).${this.phmetroCalibrado ? '' : ' Sem calibrar, os pHs estão deslocados, mas os volumes dos saltos não mudam.'}`);
    this.conferir();
  }
  calcularResultado() {
    if (this.cNaOH === null || this.v1Vis === null || this.v2Vis === null) { this.avisar('erro', 'Faltam c(NaOH), V₁ ou V₂.'); return; }
    const cV1 = (this.cNaOH * this.v1Vis) / ALIQ;
    const cV2 = (this.cNaOH * this.v2Vis) / (2 * ALIQ);
    const erroPct = (Math.abs(cV2 - SIM.c_h3po4_mol_L) / SIM.c_h3po4_mol_L) * 100;
    this.resultado = { cV1, cV2, erroPct };
    const desvio = Math.abs(cV1 - cV2) / cV2 > 0.03;
    this.avisar(erroPct < SIM.erro_aceitavel_pct && !desvio ? 'certo' : 'aviso',
      `c(H₃PO₄) = ${fmt(cV2, 4)} mol/L por V₂ e ${fmt(cV1, 4)} mol/L por V₁ (valor do frasco: ${fmt(SIM.c_h3po4_mol_L, 4)}).${desvio ? ' V₂ ≠ 2·V₁: suspeite de base carbonatada ou de erro de leitura.' : ''}`);
    this.conferir();
  }

  // ---------- resíduos ----------
  neutralizar(sinal: 1 | -1) {
    if (this.phResiduo === null) { this.avisar('erro', 'Ainda não há resíduo para neutralizar.'); return; }
    this.ajustePh = arred(this.ajustePh + sinal, 1);
    const p = this.phResiduo;
    this.avisar(p >= SIM.ph_residuo_min && p <= SIM.ph_residuo_max ? 'certo' : 'aviso', `pH do resíduo: ${fmt(p, 1)} (a bombona A aceita pH ${SIM.ph_residuo_min} a ${SIM.ph_residuo_max}).`);
  }
  destinar(id: string, tratamento: string) {
    if (id === 'titulado' && tratamento === 'aquoso') {
      const p = this.phResiduo;
      if (p === null || p < SIM.ph_residuo_min || p > SIM.ph_residuo_max) { this.avisar('erro', `O resíduo está em pH ${p === null ? '—' : fmt(p, 1)}: leve a pH ${SIM.ph_residuo_min}–${SIM.ph_residuo_max} antes de ir à bombona A.`); return; }
    }
    this.residuos = { ...this.residuos, [id]: tratamento };
    this.mensagem = tratamento === TRATAMENTO_CERTO[id] ? null : { tipo: 'aviso', texto: 'Esse destino não serve: soluções aquosas neutralizadas vão à bombona A; indicador em etanol vai à B; nada disso vai à pia.' };
    this.conferir();
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, phmetroCalibrado: false, eletrodoImerso: false,
      taraFeita: false, massaNaBalanca: 0, massas: [], naohTampado: false, ambientada: false, buretaCheia: false, bolha: false, buretaOffset: 0, gastoBureta: 0,
      olho: 'nivel', agitando: false, vBase: 0, L0: null, aguaAdic: false, ppAdic: false, replicas: [], cNaOH: null, previsao: null, alicuota: false,
      bcgAdic: false, v1Vis: null, v2Vis: null, pontos: [], analise: null, resultado: null, ajustePh: 0, residuos: {}, erros: [],
    });
  }

  // ---------- modo demonstração ----------
  /** Doses (mL) até a condição valer; passo grosso longe do salto, fino perto (como o aluno faria). */
  private dosarAte(pronto: () => boolean, vFinoDe: number, vFinoAte: number, grosso = 0.5, fino = 0.05) {
    for (let i = 0; i < 2000 && !pronto(); i++) {
      const perto = this.vBase >= vFinoDe && this.vBase <= vFinoAte;
      this.adicionarBase(perto ? fino : grosso);
    }
  }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const g: { id: string; executar: () => void }[] = [];
    const add = (id: string, ...fs: (() => void)[]) => g.push({ id, executar: () => fs.forEach((f) => f()) });
    const prepararBureta = () => { this.encherBureta(); this.soltarAr(); };
    add('fichas', () => this.lerFichas());
    add('calibrar', () => this.calibrarPhmetro());
    add('pesar', () => this.tararBalanca(), ...[0.75, 0.82, 0.9].flatMap((m) => [() => this.colherKhp(m), () => this.transferirKhp()]));
    add('bureta', () => this.tamparNaoh(), () => this.ambientar(), prepararBureta);
    add('agitar', () => this.ligarAgitacao(true));
    for (let k = 1; k <= N_REPLICAS; k++) {
      add(`padronizar-${k}`, () => { if (this.restantes < 46) prepararBureta(); }, () => this.verterAgua(), () => this.juntarPP(), () => {
        const vEq = ((this.massaAtual ?? 0) / M_KHP / C0) * 1000;
        this.dosarAte(() => rosaVisivel(this.phReal ?? 0), vEq - 1.2, vEq + 1, 0.5, 0.05);
      }, () => this.anotarPadronizacao());
    }
    add('media', () => this.calcularMedia());
    add('alicuota', prepararBureta, () => this.pipetarH3PO4(), () => this.verterAgua(), () => this.imergirEletrodo(true), () => this.juntarBCG());
    add('previsao', () => this.prever('dois'));
    add('v1', () => this.dosarAte(() => (this.phReal ?? 0) >= PH_BCG, V1_TEORICO - 1.5, V1_TEORICO + 1, 0.5, 0.1), () => this.anotarV1());
    add('v2', () => this.dosarAte(() => this.vBase >= V1_TEORICO + 1.6, 0, 0, 0.1, 0.1), () => this.juntarPP(),
      () => this.dosarAte(() => rosaVisivel(this.phReal ?? 0), V2_TEORICO - 3, V2_TEORICO + 2, 0.5, 0.1), () => this.anotarV2(),
      () => this.dosarAte(() => this.vBase >= (this.v2Vis ?? 0) + 3.2, 0, 99, 0.2, 0.2));
    add('curva', () => this.analisarCurva());
    add('resultado', () => this.calcularResultado());
    add('residuos', () => { for (let i = 0; i < 20 && (this.phResiduo ?? 7) > SIM.ph_residuo_max; i++) this.neutralizar(-1); },
      ...RESIDUOS_EXIGIDOS.map((i) => () => this.destinar(i.id, TRATAMENTO_CERTO[i.id])));
    return g;
  }
  roteiroDemonstracao(): (() => void)[] {
    return this.roteiroNarrado().map((x) => x.executar);
  }
}
