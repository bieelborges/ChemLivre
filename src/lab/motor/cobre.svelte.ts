// ============================================================
// cobre.svelte.ts — o MOTOR da bancada I-3 (carboxilatos de cobre(II): citrato).
// Guarda o estado, as etapas (condição para avançar), os modos (tutorial, sozinho, livre,
// demonstração) e as estrelas. A química vem de src/lab/modelos/cobre-carboxilato.ts; os números,
// de src/data/lab/carboxilatos-cobre-bancada.json (provisórios, [PENDENTE_FONTE]).
// "Verdade" da simulação (fórmula escondida, rendimento) = bloco `simulacao` do JSON: o aluno só
// vê as leituras de balança, nunca esses valores.
// A bancada 3D age sobre OBJETOS (balança, chapa, estufa, mufla...): cada ação física daqui
// (pesar, titular, aquecer, esperar, levar ao forno, pesar quente...) valida o que a vida real
// valida e só então chama as regras de etapa (fazerPasso, aquecerCiclo, calcinarCiclo...).
// ============================================================
import d from '../../data/lab/carboxilatos-cobre-bancada.json';
import { geradorAleatorio, normal } from '../modelos/instrumento';
import {
  avaliarFormula, cicloMassaConstante, fracaoAguaMedida, fracaoAguaPrevista, fracaoCuOPrevista, fracaoCuPrevista,
  gravimetriaPorReta, massaMolarCitrato, MM as MMC, rendimento, sequenciaSecagem, teoricoSintese, volumeNaOH_mL,
  type PontoCalcinacao,
} from '../modelos/cobre-carboxilato';

export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export const SIM = d.simulacao;

export interface Etapa { id: string; titulo: string; instrucao: string }
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança primeiro', instrucao: 'Toque em cada frasco e abra a ficha oficial (PubChem) dele; marque "Li a ficha" nos seis frascos antes de pesar qualquer coisa.' },
  { id: 'estequiometria', titulo: 'Prever a base', instrucao: 'Antes de ver: que volume de NaOH 2 mol/L neutraliza o ácido cítrico que você vai pesar? Lembre que ele tem três grupos COOH.' },
  { id: 'sintese', titulo: 'Síntese', instrucao: 'Pese o ácido e o sulfato de cobre, neutralize o ácido até o rosa, junte as soluções, aqueça com agitação, esfrie no gelo, filtre a vácuo, lave com álcool e depois éter e seque no dessecador.' },
  { id: 'pesar', titulo: 'Pesar o produto', instrucao: 'Pese o sólido seco na balança (porta fechada). O rendimento só fecha depois que você souber a fórmula.' },
  { id: 'agua', titulo: 'Água de hidratação', instrucao: 'Pese ≈ 1 g de amostra no pesa-filtro, aqueça na estufa, esfrie no dessecador e pese a cada ciclo até a massa ficar constante.' },
  { id: 'calcinacao', titulo: 'Gravimetria de Cu como CuO', instrucao: 'Calcine pelo menos 3 massas diferentes na mufla, cada uma até massa constante (esfriando no dessecador antes de pesar): a reta m(CuO) × m(amostra) dá a fração de CuO e o % Cu.' },
  { id: 'formula', titulo: 'Propor a fórmula', instrucao: 'Escolha quantos Cu por citrato e quantas águas; confira com o % Cu e o % de água que você mediu.' },
  { id: 'rendimento', titulo: 'Rendimento', instrucao: 'Com a fórmula confirmada, calcule a massa teórica (limitante) e o rendimento.' },
  { id: 'seguranca', titulo: 'Resíduos', instrucao: 'Leve cada resíduo à bombona certa: o cobre nunca vai para a pia.' },
];

export const ORDEM_SINTESE = d.sintese.passos.map((p) => p.id);
export const TRATAMENTOS = [
  { id: 'precipitar', nome: 'Precipitar o Cu como hidróxido/carbonato e segregar como metal pesado' },
  { id: 'solvente', nome: 'Frasco de solvente orgânico' },
  { id: 'metais', nome: 'Frasco de sólidos com metais pesados' },
  { id: 'aquoso', nome: 'Frasco de resíduos aquosos ácidos/básicos' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
const TRATAMENTO_CERTO: Record<string, string> = { filtrado: 'precipitar', lavagem: 'solvente', cuo: 'metais' };
export type LugarResiduo = 'metais' | 'organico' | 'aquoso' | 'pia';
export const FICHAS_OBRIGATORIAS = ['cobre', 'citrico', 'naoh', 'fenolft', 'etanol', 'eter'];

const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
const r4 = (x: number) => Math.round(x * 1e4) / 1e4;
const r2 = (x: number) => Math.round(x * 100) / 100;
const S = d.sintese.reagentes;
export const ENTRADA = { mAcido_g: S[0].massa_g!, nCu_mol: S[2].n_mol!, nCuPorCitrato: SIM.cu_por_citrato_verdadeiro, x: SIM.hidratacao_verdadeira };
export const TEORICO_VERDADEIRO = teoricoSintese(ENTRADA);
export const V_NAOH_mL = volumeNaOH_mL(S[0].massa_g!, S[1].c_mol_L!);
/** Massa de CuSO4·5H2O que dá 0,024 mol. */
export const M_COBRE_g = r4(S[2].n_mol! * MMC.cuSO4_5H2O);
export const M_ACIDO_g = S[0].massa_g!;
export const TEMPO_AQUECER_MIN = d.sintese.tempo_aquecimento_min.valor;

export type Local = 'bancada' | 'balanca' | 'estufa' | 'mufla' | 'dessecador';
export type Conteudo = 'nada' | 'citrico' | 'cobre' | 'produto' | 'amostra' | 'item';
export type OndeReacao = 'chapa' | 'gelo' | 'bancada';
interface Cadinho { m0: number; pesagens: number[]; mFinal: number }
export interface Item { tipo: 'agua' | 'cuo'; local: Local; T: number; aquecidos: number; fim: boolean }

const estadoInicial = () => ({
  etapa: 0, ajudas: 0, mensagem: null as { tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null,
  passosFeitos: [] as string[], previsaoBaseOk: false, massaProduto: null as number | null, m0Agua: null as number | null,
  pesagens: [] as number[], cadinho: null as Cadinho | null, pontos: [] as PontoCalcinacao[], nCu: 2, xAgua: 0,
  formulaOk: false, rendimentoVisto: false, fichasLidas: false, residuos: {} as Record<string, string>,
  // --- 3D
  fichasVistas: [] as string[],
  balanca: { porta: false, conteudo: 'nada' as Conteudo, massa: 0 },
  amostraTipo: null as 'agua' | 'cuo' | null,
  acidoNoErlen: false, cobreNoErlen: false, indicador: false, naoh_mL: 0, excessoBase: false,
  reacao: { onde: 'chapa' as OndeReacao, T: 22, misturado: false, vazio: false },
  chapa: { ligada: false, setpoint: 60, rpm: 0 },
  minAquecido: 0, semAgitacaoMin: 0, fervido: false, enxaguou: false, perda: 0, perdaTransferenciaAplicada: false,
  funil: { vacuo: false, despejado: false, lavagens: [] as string[] },
  filtradoPrecipitado: false,
  dessec: { tampaFechada: true, conteudo: 'nada' as 'nada' | 'produto', min: 0 },
  produtoSeco: false,
  fornos: { estufa: { porta: false, ligada: false, set: 150, T: 22 }, mufla: { porta: false, ligada: false, set: 700, T: 22 } },
  item: null as Item | null,
  pinca: false, usado_g: 0, tempoMin: 0,
  destinos: {} as Record<string, LugarResiduo>,
  erros: [] as string[],
});

export interface PassoNarrado { objeto: string; legenda: string; acoes: (() => void)[] }

export class BancadaCobre {
  modo = $state<Modo>('tutorial');
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<{ tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null>(null);

  passosFeitos = $state<string[]>([]);
  previsaoBaseOk = $state(false);
  massaProduto = $state<number | null>(null);
  m0Agua = $state<number | null>(null);
  pesagens = $state<number[]>([]);
  cadinho = $state<Cadinho | null>(null);
  pontos = $state<PontoCalcinacao[]>([]);
  nCu = $state(2);
  xAgua = $state(0);
  formulaOk = $state(false);
  rendimentoVisto = $state(false);
  fichasLidas = $state(false);
  residuos = $state<Record<string, string>>({});

  // ---- estado dos objetos da bancada 3D ----
  fichasVistas = $state<string[]>([]);
  balanca = $state(estadoInicial().balanca);
  amostraTipo = $state<'agua' | 'cuo' | null>(null);
  acidoNoErlen = $state(false);
  cobreNoErlen = $state(false);
  indicador = $state(false);
  naoh_mL = $state(0);
  excessoBase = $state(false);
  reacao = $state(estadoInicial().reacao);
  chapa = $state(estadoInicial().chapa);
  minAquecido = $state(0);
  semAgitacaoMin = $state(0);
  fervido = $state(false);
  enxaguou = $state(false);
  perda = $state(0);
  perdaTransferenciaAplicada = $state(false);
  funil = $state(estadoInicial().funil);
  filtradoPrecipitado = $state(false);
  dessec = $state(estadoInicial().dessec);
  produtoSeco = $state(false);
  fornos = $state(estadoInicial().fornos);
  item = $state<Item | null>(null);
  pinca = $state(false);
  usado_g = $state(0);
  tempoMin = $state(0);
  destinos = $state<Record<string, LugarResiduo>>({});
  erros = $state<string[]>([]);

  private aleatorio: () => number;
  private mFinalAgua = 0;
  private semente: number;
  constructor(semente = 2026) { this.semente = semente; this.aleatorio = geradorAleatorio(semente); }

  // ---------- etapas ----------
  get atual(): Etapa { return ETAPAS[Math.min(this.etapa, ETAPAS.length - 1)]; }
  get concluido() { return this.etapa >= ETAPAS.length; }
  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'sintese': return this.passosFeitos.length === ORDEM_SINTESE.length;
      case 'estequiometria': return this.previsaoBaseOk;
      case 'pesar': return this.massaProduto !== null;
      case 'agua': return this.massaConstante;
      case 'calcinacao': return this.pontos.length >= 3;
      case 'formula': return this.formulaOk;
      case 'rendimento': return this.rendimentoVisto;
      case 'seguranca': return this.fichasLidas && d.residuos.itens.every((i) => this.residuos[i.id] === TRATAMENTO_CERTO[i.id]);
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

  private aviso(texto: string, tipo: 'erro' | 'aviso' | 'certo' = 'erro') { this.mensagem = { tipo, texto }; }
  /** Registra um erro de bancada (uma vez) para o resumo final. */
  registrarErro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }

  // ---------- síntese: ordem ----------
  fazerPasso(id: string) {
    const prox = ORDEM_SINTESE[this.passosFeitos.length];
    if (prox === undefined || this.passosFeitos.includes(id)) return;
    if (id !== prox) {
      this.mensagem = { tipo: 'erro', texto: 'Fora de ordem: o ácido precisa estar neutralizado (carboxilato) antes de ir ao cobre, e só se filtra depois de esfriar.' };
      return;
    }
    this.passosFeitos = [...this.passosFeitos, id];
    this.mensagem = null;
    this.conferir();
  }
  registrarPrevisaoBase(v_mL: number) {
    const erro = Math.abs(v_mL - V_NAOH_mL) / V_NAOH_mL;
    this.previsaoBaseOk = erro <= 0.1;
    this.mensagem = this.previsaoBaseOk
      ? { tipo: 'certo', texto: `Perto: 3 × ${fmt(TEORICO_VERDADEIRO.nAcido * 1000, 2)} mmol ÷ 2 mol/L = ${fmt(V_NAOH_mL, 1)} mL.` }
      : { tipo: 'erro', texto: 'Mols de ácido = massa ÷ M (192,1 g/mol); 3 H⁺ por molécula; volume = mols de base ÷ concentração.' };
    this.conferir();
  }

  // ---------- fichas de segurança ----------
  marcarFicha(id: string) {
    if (!this.fichasVistas.includes(id)) this.fichasVistas = [...this.fichasVistas, id];
    if (FICHAS_OBRIGATORIAS.every((f) => this.fichasVistas.includes(f))) this.lerFichas();
  }

  // ---------- balança ----------
  abrirBalanca(aberta: boolean) { this.balanca.porta = aberta; this.mensagem = null; }
  /** O que o mostrador de uma balança real mostraria (g) e se a leitura está estável. */
  get leituraBalanca(): { g: number | null; estavel: boolean } {
    const b = this.balanca;
    if (b.conteudo === 'nada') return { g: 0, estavel: !b.porta };
    if (b.conteudo === 'item' && this.item && this.item.T > SIM.T_quente_C) {
      return { g: b.massa - SIM.vies_pesagem_quente_g, estavel: false }; // convecção: leitura menor e deriva
    }
    return { g: b.massa, estavel: !b.porta };
  }
  pegarReagente(id: 'citrico' | 'cobre') {
    const b = this.balanca;
    if (!b.porta) return this.aviso('Abra a porta da balança para pôr o vidro de relógio com reagente.');
    if (b.conteudo === id) return;
    if (b.conteudo !== 'nada') {
      this.registrarErro('contaminacao');
      return this.aviso(b.conteudo === 'citrico' || b.conteudo === 'cobre'
        ? 'O vidro de relógio ainda tem outro reagente: esvazie o prato antes de pegar um novo (senão contamina).'
        : 'O prato está ocupado: tire o que está nele primeiro.');
    }
    b.conteudo = id;
    b.massa = 0;
    this.mensagem = null;
  }
  ajustarMassa(delta: number) {
    const b = this.balanca;
    if (!b.porta) return this.aviso('Abra a porta para mexer na amostra; depois feche para ler.');
    if (b.conteudo !== 'citrico' && b.conteudo !== 'cobre' && b.conteudo !== 'amostra') return this.aviso('Escolha um frasco (ou a amostra) para pôr no prato.');
    let m = Math.max(0, r4(b.massa + delta));
    if (b.conteudo === 'amostra') m = Math.min(m, Math.max(0, r4(this.estoque_g)));
    b.massa = m;
    this.mensagem = null;
  }
  esvaziarPrato() {
    const b = this.balanca;
    if (!b.porta) return this.aviso('Abra a porta da balança.');
    if (b.conteudo === 'citrico' || b.conteudo === 'cobre') this.aviso('Reagente descartado como resíduo sólido: pese de novo com cuidado.', 'aviso');
    if (b.conteudo === 'item' && this.item) {
      if (!this.item.fim) return this.levarItem('bancada');
      this.item.local = 'bancada'; // item já terminado: só sai do prato
    }
    b.conteudo = 'nada';
    b.massa = 0;
    this.amostraTipo = null;
  }
  /** Passa o que está no vidro de relógio para o erlenmeyer certo. */
  transferir(destino: 'citrato' | 'reacao') {
    const b = this.balanca;
    if (b.porta) return this.aviso('Feche a porta da balança e espere a leitura estabilizar antes de anotar a massa.');
    if (b.conteudo !== 'citrico' && b.conteudo !== 'cobre') return this.aviso('Ponha um reagente no vidro de relógio primeiro.');
    const certo = b.conteudo === 'citrico' ? 'citrato' : 'reacao';
    if (destino !== certo) {
      this.registrarErro('contaminacao');
      return this.aviso(b.conteudo === 'citrico' ? 'O ácido cítrico vai para o erlenmeyer do citrato, não para o do cobre.' : 'O sulfato de cobre vai para o erlenmeyer da reação (sobre a chapa), não para o do citrato.');
    }
    const alvo = b.conteudo === 'citrico' ? M_ACIDO_g : M_COBRE_g;
    if (Math.abs(b.massa - alvo) > SIM.tolerancia_reagente_g) {
      return this.aviso(`A massa pedida é ${fmt(alvo, 2)} g (± ${fmt(SIM.tolerancia_reagente_g, 2)} g); você tem ${fmt(b.massa, 4)} g. Ajuste a massa no prato.`);
    }
    if (b.conteudo === 'citrico') {
      this.acidoNoErlen = true;
    } else {
      if (!this.passosFeitos.includes('titular')) return this.aviso('Siga a ordem: neutralize o ácido cítrico antes de dissolver o cobre.');
      this.cobreNoErlen = true;
      this.reacao.vazio = false;
      this.fazerPasso('dissolver');
    }
    this.mensagem = { tipo: 'certo', texto: `${fmt(b.massa, 4)} g transferidos (a água de dissolução foi adicionada).` };
    b.conteudo = 'nada';
    b.massa = 0;
  }

  // ---------- neutralização (NaOH + fenolftaleína) ----------
  pingarIndicador() {
    if (!this.acidoNoErlen) return this.aviso('Ponha o ácido no erlenmeyer antes de pingar o indicador.');
    this.indicador = true;
    this.mensagem = { tipo: 'certo', texto: 'Duas gotas de fenolftaleína: incolor em meio ácido, rosa quando a base passa do ponto.', };
  }
  adicionarNaOH(mL: number) {
    if (!this.acidoNoErlen) return this.aviso('Pese o ácido e passe para o erlenmeyer antes de adicionar a base.');
    if (this.passosFeitos.includes('titular')) return this.aviso('O ácido já está neutralizado. Não adicione mais base.', 'aviso');
    if (this.excessoBase) return this.aviso('Passou do ponto: descarte e refaça o citrato (botão do erlenmeyer).');
    this.naoh_mL = r2(this.naoh_mL + mL);
    const alvo = V_NAOH_mL;
    if (this.naoh_mL < alvo - 1e-6) {
      this.mensagem = this.indicador ? null : { tipo: 'aviso', texto: 'Sem indicador você não vê o ponto final: confie na sua previsão ou pingue fenolftaleína.' };
      if (!this.indicador) this.registrarErro('sem-indicador');
      return;
    }
    if (this.naoh_mL > alvo + SIM.excesso_base_mL) {
      this.excessoBase = true;
      this.registrarErro('excesso-base');
      return this.aviso(`Passou do ponto final (${fmt(this.naoh_mL, 2)} mL; o certo é ≈ ${fmt(alvo, 1)} mL): base em excesso precipita Cu(OH)₂ azul-claro depois. Descarte e refaça.`);
    }
    this.mensagem = { tipo: 'certo', texto: `Ponto final: ${fmt(this.naoh_mL, 2)} mL de NaOH, rosa que persiste. Os três COOH viraram carboxilato.` };
    this.fazerPasso('titular');
  }
  /** Descarta o citrato com excesso de base (vira resíduo aquoso) e recomeça a pesagem do ácido. */
  refazerCitrato() {
    this.naoh_mL = 0; this.excessoBase = false; this.acidoNoErlen = false; this.indicador = false;
    this.mensagem = { tipo: 'aviso', texto: 'Citrato descartado em resíduo aquoso. Pese outro ácido cítrico.' };
  }

  // ---------- tempo, temperaturas e o que acontece com elas ----------
  private relaxar(T: number, alvo: number, tau: number, dt: number) { return T + (alvo - T) * (1 - Math.exp(-dt / tau)); }
  /** Avança o relógio da bancada (min): tudo que esquenta ou esfria segue o seu ritmo. */
  esperar(min: number) {
    let resta = min;
    while (resta > 1e-9) {
      const dt = Math.min(1, resta);
      resta -= dt;
      this.passoDeTempo(dt);
    }
  }
  private passoDeTempo(dt: number) {
    this.tempoMin += dt;
    const r = this.reacao;
    // solução
    if (r.onde === 'gelo') r.T = this.relaxar(r.T, SIM.T_gelo_C, SIM.tau_gelo_min, dt);
    else if (r.onde === 'chapa' && this.chapa.ligada) r.T = this.relaxar(r.T, Math.min(this.chapa.setpoint, 100), SIM.tau_chapa_min, dt);
    else r.T = this.relaxar(r.T, SIM.T_ambiente_C, SIM.tau_bancada_min, dt);
    if (r.misturado && r.onde === 'chapa' && this.chapa.ligada) {
      if (r.T >= SIM.T_fervura_C && !this.fervido) {
        this.fervido = true;
        this.perda = Math.min(0.5, this.perda + SIM.perda_fervura);
        this.registrarErro('fervura');
        this.aviso('Ferveu: o líquido espirrou e parte do produto foi perdida. Reduza a temperatura da chapa (aquecimento brando).');
      } else if (r.T >= SIM.T_agitacao_min_C) {
        if (this.chapa.rpm > 0) this.minAquecido += dt;
        else {
          this.semAgitacaoMin += dt;
          this.registrarErro('sem-agitacao');
          if (this.semAgitacaoMin <= dt + 1e-9) this.aviso('Sem agitação o fundo superaquece e o tempo não conta: ligue a agitação (rpm) da chapa.', 'aviso');
        }
      }
    }
    if (r.misturado && !this.passosFeitos.includes('misturar') && this.minAquecido >= TEMPO_AQUECER_MIN - 1e-9) this.fazerPasso('misturar');
    if (r.misturado && r.onde === 'gelo' && r.T <= SIM.T_resfriado_max_C && this.passosFeitos.includes('misturar') && !this.passosFeitos.includes('resfriar')) this.fazerPasso('resfriar');
    // fornos
    for (const k of ['estufa', 'mufla'] as const) {
      const f = this.fornos[k];
      const rampa = k === 'estufa' ? SIM.rampa_estufa_C_min : SIM.rampa_mufla_C_min;
      if (f.ligada) f.T = Math.abs(f.set - f.T) <= rampa * dt ? f.set : f.T + Math.sign(f.set - f.T) * rampa * dt;
      else f.T = this.relaxar(f.T, SIM.T_ambiente_C, SIM.tau_forno_desligado_min, dt);
    }
    // item (pesa-filtro ou cadinho)
    const it = this.item;
    if (it) {
      if (it.local === 'estufa') it.T = this.fornos.estufa.T;
      else if (it.local === 'mufla') it.T = this.fornos.mufla.T;
      else it.T = this.relaxar(it.T, SIM.T_ambiente_C, it.local === 'dessecador' ? SIM.tau_dessecador_min : SIM.tau_bancada_min, dt);
    }
    // dessecador (secagem do produto)
    if (this.dessec.conteudo === 'produto' && this.dessec.tampaFechada && !this.produtoSeco) {
      this.dessec.min += dt;
      if (this.dessec.min >= SIM.tempo_dessecador_secagem_min && this.passosFeitos.includes('lavar')) {
        this.fazerPasso('secar');
        if (this.passosFeitos.includes('secar')) this.produtoSeco = true;
      }
    }
  }
  /** Fração de cristais já formados (visual): cresce quando o líquido esfria depois do aquecimento. */
  get precipitado() {
    if (!this.reacao.misturado || !this.passosFeitos.includes('misturar') || this.reacao.vazio) return 0;
    return this.passosFeitos.includes('resfriar') ? 1 : Math.max(0, Math.min(1, (30 - this.reacao.T) / 25));
  }

  // ---------- chapa, banho de gelo e mistura ----------
  ajustarChapa(p: Partial<{ ligada: boolean; setpoint: number; rpm: number }>) {
    if (p.setpoint !== undefined) this.chapa.setpoint = Math.max(30, Math.min(200, p.setpoint));
    if (p.rpm !== undefined) this.chapa.rpm = Math.max(0, Math.min(1500, p.rpm));
    if (p.ligada !== undefined) this.chapa.ligada = p.ligada;
    this.mensagem = null;
  }
  despejarCitrato() {
    if (!this.passosFeitos.includes('titular') || !this.passosFeitos.includes('dissolver')) return this.aviso('Primeiro prepare as duas soluções: citrato neutralizado e cobre dissolvido.');
    if (this.reacao.misturado) return;
    this.reacao.misturado = true;
    this.mensagem = { tipo: 'certo', texto: 'Citrato sobre o cobre: a cor passa de azul do aquo-íon para azul-esverdeado (carboxilato na esfera de coordenação).' };
  }
  moverReacao(onde: OndeReacao) {
    const r = this.reacao;
    if (r.vazio) return this.aviso('O erlenmeyer da reação está vazio: o conteúdo já foi para o funil.');
    if (r.onde === onde) return;
    if (onde === 'gelo' && (!r.misturado || !this.passosFeitos.includes('misturar'))) {
      return this.aviso(`Complete o aquecimento (≥ ${TEMPO_AQUECER_MIN} min a ≥ ${SIM.T_agitacao_min_C} °C, com agitação) antes de esfriar.`);
    }
    r.onde = onde;
    this.mensagem = null;
  }

  // ---------- filtração, lavagem e dessecador ----------
  ligarVacuo(on: boolean) { this.funil.vacuo = on; this.mensagem = null; }
  despejarNoFunil() {
    const r = this.reacao;
    if (r.vazio) return this.aviso('Nada para verter: o erlenmeyer já está vazio.');
    if (!this.passosFeitos.includes('resfriar')) {
      this.registrarErro('filtrou-quente');
      return this.aviso(`Esfrie no banho de gelo até ≤ ${SIM.T_resfriado_max_C} °C antes de filtrar: a quente o sólido ainda está dissolvido e passa pelo papel.`);
    }
    if (!this.funil.vacuo) return this.aviso('Ligue o vácuo antes de verter, senão o líquido enche o funil sem passar.');
    r.vazio = true;
    this.funil.despejado = true;
    this.fazerPasso('filtrar');
  }
  enxaguarErlen() {
    if (!this.funil.despejado) return this.aviso('Verta a suspensão primeiro.');
    this.enxaguou = true;
    this.mensagem = { tipo: 'certo', texto: 'Cristais que ficaram nas paredes foram enxaguados com um pouco do filtrado para o funil.' };
  }
  lavar(liquido: 'etanol' | 'eter') {
    const f = this.funil;
    if (!this.passosFeitos.includes('filtrar')) return this.aviso('Filtre primeiro; só depois se lava o sólido.');
    if (!f.vacuo) return this.aviso('Ligue o vácuo para lavar no filtro.');
    if (f.lavagens.includes(liquido)) return this.aviso('Essa lavagem já foi feita.', 'aviso');
    if (liquido === 'eter') {
      if (this.chapa.ligada) {
        this.registrarErro('eter-chama');
        return this.aviso('PERIGO: éter etílico é inflamável e seus vapores descem pela bancada até a chapa quente. Desligue a chapa antes de abrir o frasco.');
      }
      if (!f.lavagens.includes('etanol')) return this.aviso('Lave primeiro com álcool (leva água e sais); o éter só ajuda a secar depois.');
    }
    if (!this.enxaguou && !this.perdaTransferenciaAplicada) {
      this.perdaTransferenciaAplicada = true;
      this.perda = Math.min(0.5, this.perda + SIM.perda_transferencia);
      this.registrarErro('perdeu-cristal');
      this.aviso('Você não enxaguou o erlenmeyer: cristais ficaram nas paredes e parte do produto foi perdida.', 'aviso');
    }
    f.lavagens = [...f.lavagens, liquido];
    if (f.lavagens.includes('etanol') && f.lavagens.includes('eter')) this.fazerPasso('lavar');
  }
  precipitarFiltrado() {
    if (!this.funil.despejado) return this.aviso('Ainda não há filtrado no kitassato.');
    this.filtradoPrecipitado = true;
    this.mensagem = { tipo: 'certo', texto: 'Carbonato adicionado: o Cu²⁺ precipita (hidróxido/carbonato básico). Agora o resíduo sólido pode ir ao frasco de metais pesados.' };
  }
  levarProdutoAoDessecador() {
    if (!this.passosFeitos.includes('lavar')) return this.aviso('Termine as lavagens (álcool e éter) antes de secar.');
    this.dessec.conteudo = 'produto';
    this.funil.vacuo = false;
    this.mensagem = null;
  }
  tampaDessecador(fechada: boolean) { this.dessec.tampaFechada = fechada; this.mensagem = null; }

  // ---------- fornos ----------
  ajustarForno(nome: 'estufa' | 'mufla', p: Partial<{ ligada: boolean; set: number }>) {
    const f = this.fornos[nome];
    if (p.set !== undefined) f.set = Math.max(50, Math.min(nome === 'estufa' ? 250 : 1100, p.set));
    if (p.ligada !== undefined) f.ligada = p.ligada;
    this.mensagem = null;
  }
  portaForno(nome: 'estufa' | 'mufla', aberta: boolean) { this.fornos[nome].porta = aberta; this.mensagem = null; }
  usarPinca(on: boolean) { this.pinca = on; }

  // ---------- produto seco e amostras ----------
  get estoque_g() { return this.massaProduto === null ? 0 : Math.max(0, r4(this.massaProduto - this.usado_g)); }
  /** Massa verdadeira do produto seco (g): rendimento didático × teórico da fórmula escondida, menos as perdas por erro. */
  get massaVerdadeiraProduto() { return TEORICO_VERDADEIRO.teorico_g * SIM.rendimento_didatico * (1 - this.perda); }
  pesarProduto() {
    const lido = this.massaVerdadeiraProduto + normal(this.aleatorio) * SIM.incerteza_balanca_g;
    this.massaProduto = Math.round(lido * 1e4) / 1e4;
    this.mensagem = { tipo: 'certo', texto: `Produto seco: ${fmt(this.massaProduto, 4)} g. O rendimento fica para depois da fórmula.` };
    this.conferir();
  }
  pesarProdutoNaBalanca() {
    const b = this.balanca;
    if (!this.passosFeitos.includes('secar')) return this.aviso('O produto ainda não está seco: termine a secagem no dessecador.');
    if (b.porta) return this.aviso('Feche a porta da balança para ler.');
    if (b.conteudo !== 'nada') return this.aviso('O prato está ocupado: esvazie antes.');
    this.dessec.conteudo = 'nada'; // o sólido seco sai do dessecador para o vidro de relógio
    if (this.massaProduto !== null) { b.conteudo = 'produto'; b.massa = this.massaProduto; return; }
    this.pesarProduto();
    b.conteudo = 'produto';
    b.massa = this.massaProduto ?? 0;
  }
  /** Põe uma amostra do produto seco no prato (para a água ou para o CuO). */
  pegarAmostra(tipo: 'agua' | 'cuo') {
    const b = this.balanca;
    if (this.massaProduto === null) return this.aviso('Pese o produto seco primeiro.');
    if (!b.porta) return this.aviso('Abra a porta da balança.');
    if (this.item && !this.item.fim) return this.aviso('Termine o item que está em andamento antes de pegar outra amostra.');
    if (b.conteudo === 'produto') { b.conteudo = 'nada'; b.massa = 0; }
    if (b.conteudo !== 'nada') return this.aviso('O prato está ocupado: esvazie antes.');
    if (tipo === 'agua' && (this.m0Agua !== null)) return this.aviso('A água de hidratação já foi medida.', 'aviso');
    if (this.estoque_g <= 0.3) return this.aviso(`Não sobrou produto suficiente (${fmt(this.estoque_g, 3)} g): recomece com mais cuidado nas perdas.`);
    b.conteudo = 'amostra';
    b.massa = 0;
    this.amostraTipo = tipo;
    this.mensagem = null;
  }
  confirmarAmostra() {
    const b = this.balanca;
    if (b.conteudo !== 'amostra' || !this.amostraTipo) return this.aviso('Pegue uma amostra do produto primeiro.');
    if (b.porta) return this.aviso('Feche a porta da balança e anote a massa estável.');
    const tipo = this.amostraTipo;
    const m = b.massa;
    if (tipo === 'agua') this.iniciarSecagem(m); else this.iniciarCalcinacao(m);
    const ok = tipo === 'agua' ? this.m0Agua === m || (this.m0Agua !== null && Math.abs(this.m0Agua - m) < 1e-9) : this.cadinho !== null && this.cadinho.m0 === r4(m);
    if (!ok) return;
    this.usado_g = r4(this.usado_g + m);
    this.item = { tipo, local: 'balanca', T: SIM.T_ambiente_C, aquecidos: 0, fim: false };
    b.conteudo = 'item';
    b.massa = m;
    this.amostraTipo = null;
  }

  // ---------- água de hidratação ----------
  iniciarSecagem(m0Lida_g: number) {
    if (m0Lida_g < 0.5 || m0Lida_g > 1.5) { this.mensagem = { tipo: 'aviso', texto: 'Use perto de 1,000 g (pesa-filtro de 50 mm).' }; return; }
    const w = fracaoAguaPrevista(SIM.cu_por_citrato_verdadeiro, SIM.hidratacao_verdadeira);
    this.m0Agua = Math.round(m0Lida_g * 1e4) / 1e4;
    this.pesagens = [this.m0Agua];
    this.mFinalAgua = this.m0Agua * (1 - w);
    this.mensagem = null;
  }
  aquecerCiclo() {
    if (this.m0Agua === null) { this.mensagem = { tipo: 'erro', texto: 'Pese a amostra antes de ir à estufa.' }; return; }
    if (this.massaConstante) return;
    const k = this.pesagens.length;
    const seq = sequenciaSecagem(this.m0Agua, this.mFinalAgua, SIM.razao_secagem_por_ciclo, k);
    this.pesagens = [...this.pesagens, Math.round(seq[k] * 1e4) / 1e4];
    this.mensagem = null;
    this.conferir();
  }
  get massaConstante() { return this.pesagens.length >= 2 && cicloMassaConstante(this.pesagens, SIM.tolerancia_massa_constante_g) !== -1; }
  get fAguaMedida(): number | null { return this.massaConstante && this.m0Agua !== null ? fracaoAguaMedida(this.m0Agua, this.pesagens[this.pesagens.length - 1]) : null; }

  // ---------- calcinação ----------
  iniciarCalcinacao(mLida_g: number) {
    if (this.cadinho) { this.mensagem = { tipo: 'aviso', texto: 'Termine o cadinho que está na mufla (massa constante) antes de pesar outro.' }; return; }
    if (mLida_g < 0.4 || mLida_g > 1.6) { this.mensagem = { tipo: 'aviso', texto: 'Use de 0,4 a 1,6 g: pouco demais aumenta o erro relativo; muito demais demora a queimar.' }; return; }
    const m0 = Math.round(mLida_g * 1e4) / 1e4;
    const w = fracaoCuOPrevista(SIM.cu_por_citrato_verdadeiro, SIM.hidratacao_verdadeira);
    this.cadinho = { m0, pesagens: [m0], mFinal: m0 * w };
    this.mensagem = null;
  }
  get cadinhoConstante() { return !!this.cadinho && this.cadinho.pesagens.length >= 2 && cicloMassaConstante(this.cadinho.pesagens, SIM.tolerancia_massa_constante_g) !== -1; }
  calcinarCiclo() {
    const c = this.cadinho;
    if (!c) { this.mensagem = { tipo: 'erro', texto: 'Pese a amostra no cadinho antes de levar à mufla.' }; return; }
    if (this.cadinhoConstante) return;
    const k = c.pesagens.length;
    const seq = sequenciaSecagem(c.m0, c.mFinal, SIM.razao_calcinacao_por_ciclo, k);
    this.cadinho = { ...c, pesagens: [...c.pesagens, Math.round(seq[k] * 1e4) / 1e4] };
    this.mensagem = null;
  }
  /** Fecha o cadinho: a última massa (com a incerteza da balança) vira ponto da reta. */
  registrarCadinho() {
    const c = this.cadinho;
    if (!c) return;
    if (!this.cadinhoConstante) { this.registrarErro('sem-massa-constante'); this.mensagem = { tipo: 'erro', texto: 'Ainda não há massa constante: leve de novo à mufla, esfrie no dessecador e pese.' }; return; }
    const cuo = Math.round((c.pesagens[c.pesagens.length - 1] + normal(this.aleatorio) * SIM.incerteza_balanca_g) * 1e4) / 1e4;
    this.pontos = [...this.pontos, { amostra_g: c.m0, cuo_g: cuo }];
    this.cadinho = null;
    if (this.item?.tipo === 'cuo') this.item.fim = true;
    this.mensagem = { tipo: 'certo', texto: `Anotado: ${fmt(c.m0, 4)} g de amostra → ${fmt(cuo, 4)} g de CuO.` };
    this.conferir();
  }
  /** Quanto do caminho até a massa final o item já andou (0 a 1), para a cor do conteúdo. */
  get progressoItem(): number {
    const it = this.item;
    if (!it) return 0;
    if (it.tipo === 'agua') {
      if (this.m0Agua === null || this.pesagens.length < 1) return 0;
      const mf = this.mFinalAgua;
      return Math.max(0, Math.min(1, (this.m0Agua - this.pesagens[this.pesagens.length - 1]) / (this.m0Agua - mf || 1)));
    }
    const c = this.cadinho;
    if (!c) return it.fim ? 1 : 0;
    return Math.max(0, Math.min(1, (c.m0 - c.pesagens[c.pesagens.length - 1]) / (c.m0 - c.mFinal || 1)));
  }

  // ---------- o item (pesa-filtro ou cadinho) pelos objetos ----------
  levarItem(para: Local) {
    const it = this.item;
    if (!it || it.fim) return this.aviso('Não há amostra em andamento: pegue uma amostra do produto na balança.');
    if (it.local === para) return;
    if (it.local === 'balanca' && !this.balanca.porta) return this.aviso('Abra a porta da balança para tirar o item do prato.');
    // sair de um forno quente exige a pinça
    if ((it.local === 'estufa' || it.local === 'mufla') && it.T > SIM.T_quente_C && !this.pinca) {
      this.registrarErro('queimadura');
      return this.aviso('Queimadura! O item está a mais de 50 °C: pegue a pinça de cadinho antes de tirar do forno.');
    }
    if (para === 'estufa' || para === 'mufla') {
      if (para === 'estufa' && it.tipo === 'cuo') return this.aviso('O cadinho com amostra para calcinar vai à mufla (700 °C), não à estufa.');
      if (para === 'mufla' && it.tipo === 'agua') { this.registrarErro('vidro-na-mufla'); return this.aviso('O pesa-filtro é de vidro: amoleceria na mufla. A água se mede na estufa.'); }
      if (!this.fornos[para].porta) return this.aviso(`Abra a porta d${para === 'estufa' ? 'a estufa' : 'a mufla'} primeiro.`);
      if (!this.pinca) return this.aviso('Use a pinça de cadinho para pôr o item no forno.');
    }
    if (para === 'balanca') {
      if (!this.balanca.porta) return this.aviso('Abra a porta da balança.');
      if (this.balanca.conteudo !== 'nada') return this.aviso('O prato está ocupado: esvazie antes.');
    }
    if (para === 'dessecador') {
      if (this.dessec.tampaFechada) return this.aviso('Abra o dessecador (tampa) para pôr o item.');
      if (this.dessec.conteudo !== 'nada') return this.aviso('O dessecador está com o produto da secagem: aguarde o fim dela.');
    }
    if (it.local === 'balanca') { this.balanca.conteudo = 'nada'; this.balanca.massa = 0; }
    it.local = para;
    if (para === 'balanca') { this.balanca.conteudo = 'item'; this.balanca.massa = this.massaDoItem; }
    this.mensagem = null;
  }
  /** Massa que a balança mostra para o item (g), pela última pesagem registrada. */
  get massaDoItem(): number {
    const it = this.item;
    if (!it) return 0;
    if (it.tipo === 'agua') return this.pesagens.length ? this.pesagens[this.pesagens.length - 1] : 0;
    const c = this.cadinho;
    return c ? c.pesagens[c.pesagens.length - 1] : (this.pontos[this.pontos.length - 1]?.cuo_g ?? 0);
  }
  /** Um ciclo de forno (2 h) com o item lá dentro. */
  rodarCiclo() {
    const it = this.item;
    if (!it || it.fim) return this.aviso('Não há item em andamento.');
    if (it.local !== 'estufa' && it.local !== 'mufla') return this.aviso('Ponha o item no forno (estufa para a água, mufla para o CuO) e feche a porta.');
    const f = this.fornos[it.local];
    if (f.porta) return this.aviso('Feche a porta do forno antes de aquecer.');
    if (!f.ligada) return this.aviso('O forno está desligado: ligue e espere chegar à temperatura.');
    const Tmin = it.local === 'estufa' ? SIM.T_min_estufa_C : SIM.T_min_mufla_C;
    if (f.T < Tmin) return this.aviso(`O forno está a ${Math.round(f.T)} °C; precisa de ≥ ${Tmin} °C para o ciclo valer. Use "Aguardar".`);
    this.esperar(SIM.ciclo_forno_min);
    it.aquecidos++;
    this.mensagem = { tipo: 'aviso', texto: `Ciclo de ${SIM.ciclo_forno_min / 60} h feito. Tire com a pinça, esfrie no dessecador e pese.`, };
  }
  /** Lê a massa do item na balança e registra a pesagem do ciclo (se estiver frio). */
  pesarItem() {
    const it = this.item;
    if (!it || it.fim) return this.aviso('Não há item em andamento.');
    if (it.local !== 'balanca') return this.aviso('Leve o item à balança.');
    if (this.balanca.porta) return this.aviso('Feche a porta da balança para ler.');
    if (it.T > SIM.T_quente_C) {
      this.registrarErro('pesou-quente');
      return this.aviso(`A leitura não estabiliza: o item está a ${Math.round(it.T)} °C e a convecção empurra o prato (leitura menor que a verdadeira). Esfrie no dessecador e pese de novo.`);
    }
    if (it.aquecidos === 0) return this.aviso('A massa não mudou: leve ao forno antes de pesar de novo.', 'aviso');
    it.aquecidos = 0;
    if (it.tipo === 'agua') {
      this.aquecerCiclo();
      if (this.massaConstante) { it.fim = true; this.mensagem = { tipo: 'certo', texto: `Massa constante: Δm < ${fmt(SIM.tolerancia_massa_constante_g, 4)} g entre as duas últimas pesagens.` }; }
    } else {
      this.calcinarCiclo();
    }
    this.balanca.massa = this.massaDoItem;
  }
  /** Último Δm entre pesagens (g), para o aluno decidir se já é constante. */
  get deltaUltimaPesagem(): number | null {
    const p = this.item?.tipo === 'cuo' ? this.cadinho?.pesagens : this.pesagens;
    return p && p.length >= 2 ? p[p.length - 2] - p[p.length - 1] : null;
  }

  // ---------- fórmula e rendimento ----------
  get gravimetria() { return this.pontos.length >= 3 ? gravimetriaPorReta(this.pontos) : null; }
  /** Fração mássica de Cu medida (pelo fator gravimétrico). */
  get wCuMedida(): number | null { const g = this.gravimetria; return g ? g.percentCu / 100 : null; }
  get erroCuPct() { const w = this.wCuMedida; if (w === null) return null; const r = fracaoCuPrevista(SIM.cu_por_citrato_verdadeiro, SIM.hidratacao_verdadeira); return (100 * Math.abs(w - r)) / r; }
  get massaMolarProposta() { return massaMolarCitrato(this.nCu, this.xAgua); }
  conferirFormula() {
    const w = this.wCuMedida, f = this.fAguaMedida;
    if (w === null || f === null) { this.mensagem = { tipo: 'erro', texto: 'Faltam dados: meça a perda de água e calcine pelo menos 3 massas.' }; return; }
    const a = avaliarFormula(this.nCu, this.xAgua, w, f, SIM.tolerancia_formula);
    this.formulaOk = a.confere;
    this.mensagem = a.confere
      ? { tipo: 'certo', texto: `Confere: Cu previsto ${fmt(100 * fracaoCuPrevista(this.nCu, this.xAgua), 1)}% (medido ${fmt(100 * w, 1)}%); água prevista ${fmt(100 * fracaoAguaPrevista(this.nCu, this.xAgua), 1)}% (medida ${fmt(100 * f, 1)}%).` }
      : { tipo: 'erro', texto: `Não confere: Cu ${fmt(100 * a.desvioCu, 1)}% e água ${fmt(100 * a.desvioAgua, 1)}% de desvio. Ajuste n e x.` };
    this.conferir();
  }
  /** Limitante e teórico com a fórmula que o aluno confirmou. */
  get teoricoProposto() { return teoricoSintese({ ...ENTRADA, nCuPorCitrato: this.nCu, x: this.xAgua }); }
  get rendimentoPct() { return this.massaProduto === null || !this.formulaOk ? null : rendimento(this.massaProduto, this.teoricoProposto.teorico_g); }
  calcularRendimento() {
    if (!this.formulaOk || this.massaProduto === null) { this.mensagem = { tipo: 'erro', texto: 'Confirme a fórmula e pese o produto primeiro: o teórico depende da fórmula.' }; return; }
    this.rendimentoVisto = true;
    this.mensagem = { tipo: 'certo', texto: `Rendimento = ${fmt(this.massaProduto, 3)} g ÷ ${fmt(this.teoricoProposto.teorico_g, 3)} g = ${fmt(this.rendimentoPct!, 1)}% (limitante: ${this.teoricoProposto.limitante}).` };
    this.conferir();
  }

  // ---------- segurança e resíduos ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  destinar(id: string, tratamento: string) {
    this.residuos = { ...this.residuos, [id]: tratamento };
    this.mensagem = tratamento === TRATAMENTO_CERTO[id] ? null : { tipo: 'aviso', texto: 'Esse destino não serve: cobre é metal pesado (nunca na pia) e solvente orgânico não vai misturado a metais.' };
    this.conferir();
  }
  /** Resíduos que já existem na bancada para serem destinados. */
  get residuosDisponiveis(): string[] {
    const l: string[] = [];
    if (this.funil.despejado) l.push('filtrado');
    if (this.funil.lavagens.length) l.push('lavagem');
    if (this.pontos.length) l.push('cuo');
    return l;
  }
  /** O aluno leva o resíduo `id` a um lugar (bombona ou pia). */
  descartar(id: string, lugar: LugarResiduo) {
    if (!this.residuosDisponiveis.includes(id)) return this.aviso('Esse resíduo ainda não existe na bancada.');
    this.destinos = { ...this.destinos, [id]: lugar };
    if (lugar === 'pia') {
      this.registrarErro('cobre-na-pia');
      this.destinar(id, 'pia');
      this.mensagem = { tipo: 'erro', texto: id === 'lavagem' ? 'Solvente orgânico na pia: inflamável e contamina a água. Use a bombona de orgânicos.' : 'Cobre na pia: metal pesado contamina a rede de esgoto e a água. Recolha em bombona de metais pesados.' };
      return;
    }
    const trat = lugar === 'metais' ? (id === 'filtrado' && this.filtradoPrecipitado ? 'precipitar' : 'metais') : lugar === 'organico' ? 'solvente' : 'aquoso';
    this.destinar(id, trat);
    if (id === 'filtrado' && lugar === 'metais' && !this.filtradoPrecipitado) {
      this.mensagem = { tipo: 'aviso', texto: 'O Cu²⁺ ainda está dissolvido: precipite como hidróxido/carbonato (botão no kitassato) e só então recolha como metal pesado.' };
    } else if (trat !== TRATAMENTO_CERTO[id] && id === 'lavagem' && lugar === 'metais') {
      this.mensagem = { tipo: 'aviso', texto: 'Solvente orgânico não vai misturado a metais pesados: use a bombona de orgânicos.' };
    }
  }

  /** `mesmoRuido`: reinicia o gerador de ruído (a demonstração repete o mesmo caminho ao voltar um passo) */
  recomecar(mesmoRuido = false) {
    if (mesmoRuido) this.aleatorio = geradorAleatorio(this.semente);
    const e = estadoInicial();
    Object.assign(this, e, { ajudaVisivel: this.modo === 'tutorial' });
    this.mFinalAgua = 0;
  }

  // ---------- modo demonstração ----------
  /** A massa que o aluno ajustaria passo a passo, aqui direto. */
  private pesarReagente(id: 'citrico' | 'cobre') {
    this.abrirBalanca(true);
    this.pegarReagente(id);
    this.ajustarMassa(id === 'citrico' ? M_ACIDO_g : M_COBRE_g);
    this.abrirBalanca(false);
    this.transferir(id === 'citrico' ? 'citrato' : 'reacao');
  }
  private levarEPesarCiclo(tipo: 'agua' | 'cuo') {
    const forno = tipo === 'agua' ? 'estufa' : 'mufla';
    this.abrirBalanca(true);
    this.portaForno(forno, true);
    this.usarPinca(true);
    this.levarItem(forno);
    this.portaForno(forno, false);
    this.abrirBalanca(false);
    this.rodarCiclo();
    this.portaForno(forno, true);
    this.levarItem('dessecador');
    this.portaForno(forno, false);
    this.esperar(60);
    this.abrirBalanca(true);
    this.levarItem('balanca');
    this.abrirBalanca(false);
    this.pesarItem();
  }
  private medirAgua(m: number) {
    this.abrirBalanca(true);
    this.pegarAmostra('agua');
    this.ajustarMassa(m);
    this.abrirBalanca(false);
    this.confirmarAmostra();
    this.tampaDessecador(false);
    for (let k = 0; k < 14 && !this.massaConstante; k++) this.levarEPesarCiclo('agua');
    this.tampaDessecador(true);
  }
  private calcinarAmostra(m: number) {
    this.abrirBalanca(true);
    this.esvaziarPrato();
    this.pegarAmostra('cuo');
    this.ajustarMassa(m);
    this.abrirBalanca(false);
    this.confirmarAmostra();
    this.tampaDessecador(false);
    for (let k = 0; k < 14 && !this.cadinhoConstante; k++) this.levarEPesarCiclo('cuo');
    this.tampaDessecador(true);
    this.registrarCadinho();
  }
  /**
   * Demonstração NARRADA: cada passo tem a legenda (o que acontece e por quê), o objeto da cena que a
   * câmera acompanha (id da lista de objetos da tela) e as ações do motor. O estado ao fim do passo é
   * o que o aluno vê durante a legenda; por isso a chapa só é desligada no passo seguinte.
   */
  passosNarrados(): PassoNarrado[] {
    const P: PassoNarrado[] = [];
    const add = (objeto: string, legenda: string, ...acoes: (() => void)[]) => P.push({ objeto, legenda, acoes });
    add('frasco-cobre', 'Antes de abrir qualquer frasco, lemos a ficha de segurança de cada reagente. Sulfato de cobre, soda e éter pedem cuidados bem diferentes.',
      () => { for (const f of FICHAS_OBRIGATORIAS) this.marcarFicha(f); });
    add('frasco-naoh', 'O ácido cítrico tem três grupos COOH, então cada mol dele consome 3 mol de NaOH. Calculamos o volume de base antes da primeira gota, para saber onde o ponto final deve cair.',
      () => this.registrarPrevisaoBase(V_NAOH_mL));
    add('estufa', 'Estufa e mufla demoram a esquentar, então já as ligamos. Enquanto chegam à temperatura, seguimos com a síntese.',
      () => { this.ajustarForno('estufa', { ligada: true, set: 150 }); this.ajustarForno('mufla', { ligada: true, set: 700 }); });
    add('balanca', 'Pesamos o ácido cítrico na balança analítica, com a porta fechada para a leitura estabilizar. A massa exata define quanta base e quanto cobre vamos usar.',
      () => this.pesarReagente('citrico'));
    add('erlen-citrato', 'Com a fenolftaleína no ácido, pingamos NaOH até surgir o rosa persistente. Os três COOH viram carboxilato, o ligante que vai coordenar o cobre, e o volume gasto bate com a previsão.',
      () => this.pingarIndicador(), () => this.adicionarNaOH(Math.ceil(V_NAOH_mL * 20) / 20));
    add('balanca', 'Pesamos o sulfato de cobre penta-hidratado e o dissolvemos no erlenmeyer da chapa. Em água, o Cu²⁺ forma o aquo-íon azul.',
      () => this.pesarReagente('cobre'));
    add('erlen-reacao', 'Despejamos o citrato sobre a solução de cobre. A cor muda de azul para azul-esverdeado: o carboxilato entrou na esfera de coordenação do Cu²⁺.',
      () => this.despejarCitrato());
    add('chapa', 'Aquecemos a cerca de 60 °C, sob agitação, por pelo menos 10 minutos. Sem agitar a mistura não se homogeneíza, e perto da ebulição o líquido espirra e perde produto.',
      () => this.ajustarChapa({ ligada: true, setpoint: 60, rpm: 400 }), ...Array.from({ length: 6 }, () => () => this.esperar(3)));
    add('gelo', 'Desligamos a chapa e levamos o erlenmeyer ao banho de gelo. Com a temperatura baixa a solubilidade cai e o citrato de cobre cristaliza.',
      () => this.ajustarChapa({ ligada: false, rpm: 0 }), () => this.moverReacao('gelo'), ...Array.from({ length: 3 }, () => () => this.esperar(5)));
    add('funil', 'Ligamos o vácuo e vertemos a suspensão no funil de Büchner: o líquido azul desce ao kitassato e o sólido fica no papel. Enxaguamos o erlenmeyer com o próprio filtrado para não perder cristais.',
      () => this.ligarVacuo(true), () => this.despejarNoFunil(), () => this.enxaguarErlen());
    add('piseta', 'Lavamos o sólido com etanol, que leva a água e os sais solúveis, e depois com éter, que evapora rápido e ajuda a secar. O éter é muito inflamável, por isso a chapa já está desligada.',
      () => this.lavar('etanol'), () => this.lavar('eter'));
    add('dessecador', 'Passamos o sólido ao dessecador, onde a sílica-gel retira a umidade. Esperamos cerca de uma hora antes de pesar.',
      () => this.levarProdutoAoDessecador(), () => this.esperar(30), () => this.esperar(30));
    add('balanca', 'Com o produto seco, pesamos o sólido. Essa massa é a obtida; para o rendimento ainda falta descobrir a fórmula.',
      () => { this.abrirBalanca(false); this.pesarProdutoNaBalanca(); });
    add('estufa', 'Uma amostra de cerca de 0,8 g vai à estufa num pesa-filtro; entre as pesagens ela esfria no dessecador. Quando a massa para de cair, a diferença é a água de hidratação.',
      () => this.medirAgua(0.8));
    add('mufla', 'Quatro amostras de massas diferentes vão à mufla: o carbono sai como CO₂ e o cobre fica como CuO preto. A inclinação da reta m(CuO) × m(amostra) dá a fração de CuO, e dela sai o % de Cu.',
      ...[0.4, 0.5, 0.6, 0.7].map((m) => () => this.calcinarAmostra(m)));
    add('produto', 'Comparamos o % de Cu e o % de água medidos com o previsto para cada fórmula. Com 2 Cu por citrato e 2 águas, os dois valores fecham dentro da tolerância.',
      () => { this.nCu = SIM.cu_por_citrato_verdadeiro; this.xAgua = SIM.hidratacao_verdadeira; this.conferirFormula(); });
    add('produto', 'O reagente limitante dá a massa teórica, e o rendimento é a massa obtida dividida por ela. Ficar abaixo de 100% é normal: parte do produto sobra no filtrado e nas paredes.',
      () => this.calcularRendimento());
    add('b-metais', 'Por fim, cada resíduo vai ao recipiente certo: o filtrado (depois de precipitar o cobre) e o CuO, para metais pesados; as lavagens, para orgânicos. Cobre nunca vai para a pia.',
      () => this.precipitarFiltrado(), () => this.descartar('filtrado', 'metais'), () => this.descartar('lavagem', 'organico'), () => this.descartar('cuo', 'metais'));
    return P;
  }
  /** Todas as ações da demonstração em sequência (o teste roda tudo de uma vez). */
  roteiroDemonstracao(): (() => void)[] {
    return this.passosNarrados().flatMap((p) => p.acoes);
  }
}
