// ============================================================
// dureza-edta.svelte.ts — o MOTOR da bancada A-3 em 3D:
// padronização do EDTA com CaCO₃ (1 réplica, EBT + Mg-EDTA) e dureza total da água (EBT, pH 10).
// A química vem de src/lab/modelos/dureza-edta.ts; os números, de src/data/lab/dureza-edta.json
// (escolhas didáticas, revisao: ia). Molde de código: titulacao-acido-base.svelte.ts (A-2).
// ============================================================
import d from '../../data/lab/dureza-edta.json';
import {
  MM_CACO3, azulPuro, classeDeDureza, concentracaoEdta, corDoEbt, durezaMgCaCO3PorLitro, volumeEquivalencia, type ClasseDureza, type Frasco,
} from '../modelos/dureza-edta';

export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export const SIM = d.simulacao;
export const V_BURETA_mL = SIM.volume_bureta_mL;
const C0 = SIM.c_edta_real_mol_L;
const V_ALIQ = SIM.volume_aliquota_padrao_mL;
const CA_AMOSTRA = SIM.amostra_ca_mmol_L / 1000;
const MG_AMOSTRA = SIM.amostra_mg_mmol_L / 1000;
export const DUREZA_VERDADEIRA = (CA_AMOSTRA + MG_AMOSTRA) * MM_CACO3 * 1000; // mg/L de CaCO₃
export const V_AMOSTRA_TEORICO = ((CA_AMOSTRA + MG_AMOSTRA) * SIM.volume_amostra_mL) / C0;

export interface Etapa { id: string; titulo: string; instrucao: string }
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Antes de abrir qualquer frasco: leia as fichas (links do PubChem nos rótulos) e confirme óculos, jaleco e luvas. O tampão amoniacal cheira forte: tampe logo.' },
  { id: 'pesar', titulo: 'Pesar o CaCO₃', instrucao: 'Tare a balança com o vidro de relógio e pese entre 0,20 e 0,30 g de CaCO₃ (padrão primário). Passe a porção ao erlenmeyer.' },
  { id: 'padrao', titulo: 'Preparar o padrão', instrucao: 'Junte HCl 1:1 aos poucos (efervescência), aqueça de leve para expulsar o CO₂ e avolume a 250 mL no balão.' },
  { id: 'bureta', titulo: 'Preparar a bureta', instrucao: 'Encha a bureta com o EDTA (frasco de plástico), solte o ar da ponta e zere. Menisco sempre na altura do olho.' },
  { id: 'padronizar', titulo: 'Padronizar o EDTA', instrucao: 'Pipete 20,00 mL do padrão, junte tampão pH 10, um traço de Mg-EDTA e EBT, ligue a agitação e titule até o azul puro; anote V.' },
  { id: 'previsao', titulo: 'Prever antes de ver', instrucao: 'A água da torneira deixa crosta na chaleira. Que dureza você espera: mole, moderada, dura ou muito dura?' },
  { id: 'amostra', titulo: 'Titular a água', instrucao: 'Reencha e zere a bureta. Pipete 50,00 mL da água, junte tampão pH 10 e EBT (vinho), agite e titule devagar até o azul puro; anote V.' },
  { id: 'resultado', titulo: 'Dureza da água', instrucao: 'Calcule a dureza em mg/L de CaCO₃ com o EDTA padronizado, compare com a verdadeira e classifique a água.' },
  { id: 'residuos', titulo: 'Destinar os resíduos', instrucao: 'Arraste o resíduo titulado à bombona A (aquosos) e o frasco de EBT à bombona B (orgânicos). Nada vai à pia.' },
];

export const TRATAMENTOS = [
  { id: 'aquoso', nome: 'Bombona A (aquosos com sais e quelantes)' },
  { id: 'organico', nome: 'Bombona B (orgânicos não halogenados)' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const TRATAMENTO_CERTO: Record<string, string> = { titulado: 'aquoso', indicadores: 'organico' };
export const RESIDUOS_EXIGIDOS = d.residuos.itens;

const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
const arred = (x: number, n = 4) => Math.round(x * 10 ** n) / 10 ** n;
export type Olho = 'cima' | 'nivel' | 'baixo';
export const CLASSES: ClasseDureza[] = ['mole', 'moderada', 'dura', 'muito dura'];
export const NOMES_ERROS: Record<string, string> = {
  bolha: 'bolha de ar na ponta da bureta', paralaxe: 'leitura com paralaxe', semTampao: 'titulou sem o tampão pH 10', semMg: 'padrão de Ca²⁺ sem Mg-EDTA',
  excessoTampao: 'tampão em excesso (pH alto)', passou: 'passou do ponto final',
};

export class BancadaDureza {
  modo = $state<Modo>('tutorial');
  geracao = $state(0);
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<{ tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null>(null);

  fichasLidas = $state(false);
  // balança e padrão
  taraFeita = $state(false);
  massaNaBalanca = $state(0);
  massa = $state<number | null>(null);
  hclAdic = $state(false);
  aquecendo = $state(false);
  dissolvido = $state(false);
  balaoPronto = $state(false);
  // bureta
  buretaCheia = $state(false);
  bolha = $state(false);
  buretaOffset = $state(0);
  gastoBureta = $state(0);
  olho = $state<Olho>('nivel');
  agitando = $state(false);
  // erlenmeyer em uso (um por vez)
  aliquota = $state(false);
  tampaoMl = $state(0);
  mgAdic = $state(false);
  ebtAdic = $state(false);
  vBase = $state(0);
  L0 = $state<number | null>(null);
  // resultados
  vPadrao = $state<number | null>(null);
  cEdta = $state<number | null>(null);
  previsao = $state<ClasseDureza | null>(null);
  vAmostra = $state<number | null>(null);
  resultado = $state<{ dureza: number; erroPct: number; classe: ClasseDureza } | null>(null);
  residuos = $state<Record<string, string>>({});
  erros = $state<string[]>([]);

  /** `_semente` fica por compatibilidade com as outras bancadas: aqui não há ruído de instrumento. */
  constructor(_semente = 2026) { void _semente; }

  // ---------- estado derivado ----------
  get fase(): 'padronizacao' | 'amostra' { return this.cEdta === null ? 'padronizacao' : 'amostra'; }
  /** c(CaCO₃) do balão em mol/L (só depois de avolumar). */
  get cPadrao(): number | null { return this.balaoPronto && this.massa !== null ? this.massa / MM_CACO3 / (SIM.volume_balao_mL / 1000) : null; }
  get vAliquotaAtual() { return this.fase === 'padronizacao' ? V_ALIQ : SIM.volume_amostra_mL; }
  /** pH efetivo do erlenmeyer (do tampão que o aluno pôs). */
  get ph(): number { return this.tampaoMl === 0 ? SIM.ph_sem_tampao : this.tampaoMl > 4 ? SIM.ph_excesso : SIM.ph_tampao; }
  /** erlenmeyer pronto para a conta do modelo (null sem alíquota). */
  get frasco(): Frasco | null {
    if (!this.aliquota) return null;
    const padrao = this.fase === 'padronizacao';
    const cCa = padrao ? this.cPadrao : CA_AMOSTRA;
    if (cCa === null) return null;
    return { v0_mL: this.vAliquotaAtual + this.tampaoMl, vAliquota_mL: this.vAliquotaAtual, cCa, cMg: padrao ? 0 : MG_AMOSTRA, mgEdta_mmol: this.mgAdic ? SIM.mg_edta_mmol : 0, pH: this.ph };
  }
  get veqAtual(): number | null { const f = this.frasco; return f ? volumeEquivalencia(f, C0) : null; }
  get cor(): { hex: string; opacidade: number; rotulo: string; azul: number } {
    const f = this.frasco;
    return f ? corDoEbt(f, C0, this.vBase, this.ebtAdic) : { hex: '#e9eef2', opacidade: 0.4, rotulo: 'incolor', azul: 0 };
  }
  get fimVisivel(): boolean { const f = this.frasco; return !!f && this.ebtAdic && azulPuro(f, C0, this.vBase); }
  /** volume mostrado no erlenmeyer (mL). */
  get volumeRecipiente(): number {
    const f = this.frasco;
    if (f) return f.v0_mL + this.vBase;
    return this.massa !== null && this.hclAdic && !this.balaoPronto ? 6 : 0;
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
      case 'pesar': return this.massa !== null;
      case 'padrao': return this.balaoPronto;
      case 'bureta': return this.buretaCheia && !this.bolha;
      case 'padronizar': return this.cEdta !== null;
      case 'previsao': return this.previsao !== null;
      case 'amostra': return this.vAmostra !== null;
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
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: 'erro' | 'aviso' | 'certo', texto: string) { this.mensagem = { tipo, texto }; }

  lerFichas() { this.fichasLidas = true; this.conferir(); }
  ligarAgitacao(sim: boolean) {
    if (sim && this.aquecendo) this.aquecendo = false;
    this.agitando = sim;
  }

  // ---------- balança e padrão ----------
  tararBalanca() {
    this.taraFeita = true;
    this.massaNaBalanca = 0;
    this.avisar('certo', 'Tara feita com o vidro de relógio vazio: o visor volta a 0,0000 g.');
  }
  colherCaco3(delta: number) {
    if (this.massa !== null) return;
    if (!this.taraFeita) { this.avisar('erro', 'Tare a balança com o vidro de relógio antes de pôr o CaCO₃.'); return; }
    this.massaNaBalanca = Math.max(0, arred(this.massaNaBalanca + delta));
    this.mensagem = this.massaNaBalanca > SIM.massa_caco3_max_g ? { tipo: 'aviso', texto: `Acima de ${fmt(SIM.massa_caco3_max_g, 2)} g: o volume de EDTA passaria da bureta de 25 mL. Retire um pouco.` } : null;
  }
  transferirCaco3() {
    if (this.massa !== null) return;
    if (!this.taraFeita) { this.avisar('erro', 'Tare a balança primeiro.'); return; }
    const m = this.massaNaBalanca;
    if (m < SIM.massa_caco3_min_g) { this.avisar('erro', `Há pouco CaCO₃: com menos de ${fmt(SIM.massa_caco3_min_g, 2)} g o volume de EDTA fica pequeno e a leitura pesa mais.`); return; }
    if (m > SIM.massa_caco3_max_g) { this.avisar('erro', `Mais de ${fmt(SIM.massa_caco3_max_g, 2)} g: retire um pouco.`); return; }
    this.massa = m;
    this.massaNaBalanca = 0;
    this.avisar('certo', `${fmt(m, 4)} g de CaCO₃ no erlenmeyer. Em 250 mL darão ${fmt((m / MM_CACO3 / 0.25) * 1000, 2)} mmol/L de Ca²⁺.`);
    this.conferir();
  }
  juntarHcl() {
    if (this.massa === null) { this.avisar('erro', 'Passe o CaCO₃ ao erlenmeyer antes do ácido.'); return; }
    if (this.hclAdic) return;
    this.hclAdic = true;
    this.avisar('certo', 'HCl 1:1 aos poucos: CaCO₃ + 2 H⁺ → Ca²⁺ + CO₂↑ + H₂O. A efervescência é o CO₂ saindo.');
  }
  aquecer(sim: boolean) {
    if (sim && !this.hclAdic) { this.avisar('erro', 'Junte o HCl antes de aquecer.'); return; }
    if (sim) this.agitando = false;
    this.aquecendo = sim;
    if (sim && this.hclAdic && !this.dissolvido) {
      this.dissolvido = true;
      this.avisar('certo', 'Aquecimento brando: o sólido sumiu e o CO₂ dissolvido saiu. Desligue e deixe esfriar antes de avolumar.');
    }
  }
  avolumar() {
    if (!this.dissolvido) { this.avisar('erro', 'Dissolva o CaCO₃ com HCl e aqueça de leve antes de avolumar.'); return; }
    if (this.aquecendo) { this.avisar('erro', 'Desligue o aquecimento e deixe esfriar: o balão volumétrico se calibra à temperatura ambiente.'); return; }
    this.balaoPronto = true;
    this.avisar('certo', `Balão de ${SIM.volume_balao_mL} mL avolumado: c(Ca²⁺) = ${fmt((this.cPadrao ?? 0) * 1000, 3)} mmol/L.`);
    this.conferir();
  }

  // ---------- bureta ----------
  encherBureta() {
    if (this.vBase > 0) { this.avisar('erro', 'Há uma titulação em andamento: termine e anote antes de reencher e zerar.'); return; }
    this.mensagem = null;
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
    if (!this.buretaCheia) return 'A bureta está vazia: encha com o EDTA do frasco.';
    if (this.restantes <= 0.001) return 'A bureta acabou (25 mL): reencha e zere entre as titulações.';
    if (!this.aliquota) return this.fase === 'padronizacao' ? 'Pipete 20,00 mL do padrão (balão) no erlenmeyer.' : 'Pipete 50,00 mL da água no erlenmeyer.';
    if (!this.ebtAdic) return 'Junte o EBT: sem ele não se vê o ponto final.';
    if (!this.agitando) return 'Ligue a agitação: sem ela o EDTA cai num ponto só do frasco.';
    if (this.aquecendo) return 'O aquecimento está ligado: titule a frio.';
    const veq = this.veqAtual;
    if (this.L0 === null && veq !== null && this.restantes < veq * 1.1) return `Restam ${fmt(this.restantes, 1)} mL na bureta e esta titulação gasta ≈ ${fmt(veq, 0)} mL: reencha e zere.`;
    return null;
  }
  adicionarEdta(mL: number) {
    const motivo = this.motivoSemBase;
    if (motivo) { this.avisar('erro', motivo); return; }
    mL = Math.min(mL, this.restantes);
    if (mL <= 0) return;
    if (this.L0 === null) this.L0 = this.gastoBureta + this.buretaOffset;
    if (this.bolha) {
      this.bolha = false;
      this.buretaOffset = arred(this.buretaOffset + SIM.erro_bolha_mL);
      this.erro('bolha');
    }
    if (this.tampaoMl === 0) this.erro('semTampao');
    this.vBase = arred(this.vBase + mL);
    this.gastoBureta = arred(this.gastoBureta + mL);
    if (this.mensagem?.tipo !== 'erro') this.mensagem = null;
  }

  // ---------- erlenmeyer: alíquota, tampão, Mg-EDTA, EBT ----------
  pipetarPadrao() {
    if (this.fase !== 'padronizacao') { this.avisar('erro', 'O padrão já foi usado: agora é a água da torneira.'); return; }
    if (!this.balaoPronto) { this.avisar('erro', 'Prepare o padrão no balão antes de pipetar.'); return; }
    if (this.aliquota) return;
    this.aliquota = true;
    this.avisar('certo', `${fmt(V_ALIQ, 2)} mL do padrão no erlenmeyer (${fmt(V_ALIQ * (this.cPadrao ?? 0), 3)} mmol de Ca²⁺).`);
  }
  pipetarAmostra() {
    if (this.fase !== 'amostra') { this.avisar('erro', 'Primeiro padronize o EDTA.'); return; }
    if (this.aliquota) return;
    this.aliquota = true;
    this.avisar('certo', `${fmt(SIM.volume_amostra_mL, 2)} mL da água no erlenmeyer.`);
    this.conferir();
  }
  juntarTampao(excesso = false) {
    if (!this.aliquota) { this.avisar('erro', 'Pipete a alíquota antes do tampão.'); return; }
    if (excesso) {
      this.tampaoMl += SIM.volume_tampao_excesso_mL;
      this.erro('excessoTampao');
      this.avisar('aviso', 'Tampão demais: o pH subiu a ≈ 11,6, onde o EBT livre fica alaranjado e Mg(OH)₂ pode precipitar. Esvazie o erlenmeyer e refaça.');
      return;
    }
    if (this.tampaoMl > 0) { this.avisar('aviso', 'O tampão já foi adicionado (pH 10).'); return; }
    this.tampaoMl = SIM.volume_tampao_mL;
    this.avisar('certo', `${SIM.volume_tampao_mL} mL de tampão NH₃/NH₄Cl: pH ≈ 10,0 (α4 = 0,35). Tampe o frasco: a amônia é volátil.`);
  }
  juntarMgEdta() {
    if (!this.aliquota) { this.avisar('erro', 'Pipete a alíquota antes.'); return; }
    if (this.mgAdic) return;
    this.mgAdic = true;
    this.avisar('certo', 'Traço de Mg-EDTA junto: o Ca²⁺ desloca o Mg²⁺, que fica livre para segurar o EBT até o fim.');
  }
  juntarEbt() {
    if (!this.aliquota) { this.avisar('erro', 'Pipete a alíquota antes do indicador.'); return; }
    if (this.ebtAdic) return;
    this.ebtAdic = true;
    this.avisar('certo', 'EBT: o Mg²⁺ (e o Ca²⁺) liga o indicador e a solução fica vinho. Azul puro é o ponto final.');
  }
  /** Esvazia o erlenmeyer em uso (a bureta não volta: o EDTA gasto está gasto). */
  refazerFrasco() {
    if (this.fase === 'amostra' && this.vAmostra !== null) return;
    this.aliquota = false; this.tampaoMl = 0; this.mgAdic = false; this.ebtAdic = false; this.vBase = 0; this.L0 = null; this.olho = 'nivel';
    this.avisar('aviso', 'Erlenmeyer esvaziado: pipete a alíquota de novo. A bureta continua com o que sobrou.');
  }
  prever(c: ClasseDureza) {
    this.previsao = c;
    this.avisar('certo', `Anotado: você espera água ${c}. A revelação vem no resultado.`);
    this.conferir();
  }

  // ---------- anotar pontos finais ----------
  private podeAnotar(): boolean {
    const f = this.frasco;
    if (!f || this.L0 === null || !this.ebtAdic) { this.avisar('erro', 'Pipete a alíquota, junte tampão e EBT e titule antes de anotar o volume.'); return false; }
    const c = this.cor;
    if (c.rotulo === 'alaranjado') { this.avisar('aviso', 'O indicador está alaranjado: o pH está alto demais. Esvazie e refaça com 2 mL de tampão.'); return false; }
    if (c.azul < 0.5) {
      this.avisar('aviso', f.pH < 8 ? 'Sem azul: em pH baixo o EBT fica vermelho e o α4 é minúsculo. Falta o tampão pH 10?' : 'Ainda vinho: continue, gota a gota, até o azul puro.');
      return false;
    }
    return true;
  }
  anotarPadronizacao() {
    if (this.fase !== 'padronizacao' || !this.podeAnotar()) return;
    const veq = this.veqAtual ?? 0;
    const V = arred(this.vLidoAgora, 2);
    if (this.olho !== 'nivel') this.erro('paralaxe');
    if (!this.mgAdic) this.erro('semMg');
    if (this.vBase > veq * (1 + (SIM.tolerancia_final_pct * 2) / 100)) this.erro('passou');
    const c = concentracaoEdta(this.massa ?? 0, SIM.volume_balao_mL, V_ALIQ, V);
    this.vPadrao = V;
    this.cEdta = c;
    this.avisar(this.erros.length === 0 ? 'certo' : 'aviso', `V = ${fmt(V, 2)} mL: c(EDTA) = ${fmt(this.massa ?? 0, 4)} g × (${fmt(V_ALIQ, 0)}/${SIM.volume_balao_mL}) ÷ (${fmt(MM_CACO3, 2)} g/mol × ${fmt(V / 1000, 5)} L) = ${fmt(c, 5)} mol/L.${this.mgAdic ? '' : ' Sem Mg-EDTA a cor arrastou antes do ponto: o V saiu pequeno e o c, grande.'}`);
    // esvazia o erlenmeyer para a água
    this.aliquota = false; this.tampaoMl = 0; this.mgAdic = false; this.ebtAdic = false; this.vBase = 0; this.L0 = null; this.olho = 'nivel';
    this.conferir();
  }
  anotarAmostra() {
    if (this.fase !== 'amostra' || this.vAmostra !== null || !this.podeAnotar()) return;
    const veq = this.veqAtual ?? 0;
    if (this.olho !== 'nivel') this.erro('paralaxe');
    if (this.vBase > veq * (1 + (SIM.tolerancia_final_pct * 2) / 100)) this.erro('passou');
    this.vAmostra = arred(this.vLidoAgora, 2);
    this.avisar('certo', `V = ${fmt(this.vAmostra, 2)} mL de EDTA. Agora calcule a dureza.`);
    this.conferir();
  }

  calcularResultado() {
    if (this.cEdta === null || this.vAmostra === null) { this.avisar('erro', 'Faltam c(EDTA) ou o volume da amostra.'); return; }
    const dureza = durezaMgCaCO3PorLitro(this.vAmostra, this.cEdta, SIM.volume_amostra_mL);
    const erroPct = (Math.abs(dureza - DUREZA_VERDADEIRA) / DUREZA_VERDADEIRA) * 100;
    const classe = classeDeDureza(dureza);
    this.resultado = { dureza, erroPct, classe };
    const prev = this.previsao === null ? '' : this.previsao === classe ? ` Você previu ${this.previsao}: acertou.` : ` Você previu ${this.previsao}: a água é ${classe}.`;
    this.avisar(erroPct < SIM.erro_aceitavel_pct ? 'certo' : 'aviso', `Dureza = ${fmt(dureza, 1)} mg/L de CaCO₃ (verdadeira: ${fmt(DUREZA_VERDADEIRA, 1)}; erro ${fmt(erroPct, 1)}%): água ${classe}.${prev}`);
    this.conferir();
  }

  // ---------- resíduos ----------
  destinar(id: string, tratamento: string) {
    this.residuos = { ...this.residuos, [id]: tratamento };
    this.mensagem = tratamento === TRATAMENTO_CERTO[id] ? null : { tipo: 'aviso', texto: 'Esse destino não serve: o resíduo aquoso com tampão e EDTA vai à bombona A; a solução de EBT em solvente vai à B; nada disso vai à pia.' };
    this.conferir();
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, taraFeita: false, massaNaBalanca: 0, massa: null,
      hclAdic: false, aquecendo: false, dissolvido: false, balaoPronto: false, buretaCheia: false, bolha: false, buretaOffset: 0, gastoBureta: 0,
      olho: 'nivel', agitando: false, aliquota: false, tampaoMl: 0, mgAdic: false, ebtAdic: false, vBase: 0, L0: null, vPadrao: null, cEdta: null,
      previsao: null, vAmostra: null, resultado: null, residuos: {}, erros: [],
    });
  }

  // ---------- modo demonstração ----------
  /** Doses (mL) até a condição valer; grosso longe do ponto, fino e lento perto dele (como o aluno faria). */
  private dosarAte(pronto: () => boolean, fino: [number, number], grosso = 0.5, passoFino = 0.05) {
    for (let i = 0; i < 2000 && !pronto(); i++) {
      this.adicionarEdta(this.vBase >= fino[0] && this.vBase <= fino[1] ? passoFino : grosso);
    }
  }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const g: { id: string; executar: () => void }[] = [];
    const add = (id: string, ...fs: (() => void)[]) => g.push({ id, executar: () => fs.forEach((f) => f()) });
    const prepararBureta = () => { this.encherBureta(); this.soltarAr(); };
    const titular = () => {
      const veq = this.veqAtual ?? 10;
      this.dosarAte(() => this.fimVisivel, [veq - 1, veq + 1]);
    };
    add('fichas', () => this.lerFichas());
    add('pesar', () => this.tararBalanca(), () => this.colherCaco3(0.25), () => this.transferirCaco3());
    add('padrao', () => this.juntarHcl(), () => this.aquecer(true), () => this.aquecer(false), () => this.avolumar());
    add('bureta', prepararBureta);
    add('agitar', () => this.ligarAgitacao(true));
    add('padronizar', () => this.pipetarPadrao(), () => this.juntarTampao(), () => this.juntarMgEdta(), () => this.juntarEbt(), titular, () => this.anotarPadronizacao());
    add('previsao', () => this.prever('muito dura'));
    add('amostra', prepararBureta, () => this.pipetarAmostra(), () => this.juntarTampao(), () => this.juntarEbt(), titular, () => this.anotarAmostra());
    add('resultado', () => this.calcularResultado());
    add('residuos', ...RESIDUOS_EXIGIDOS.map((i) => () => this.destinar(i.id, TRATAMENTO_CERTO[i.id])));
    return g;
  }
  roteiroDemonstracao(): (() => void)[] {
    return this.roteiroNarrado().map((x) => x.executar);
  }
}
