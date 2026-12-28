// ============================================================
// precipitacao-condutividade.svelte.ts — o MOTOR da bancada de reações em solução: prever quais misturas
// formam sólido e seguir Ba(OH)2 + H2SO4 pela condutividade, do mínimo até o excesso de ácido.
// Química em src/lab/modelos/condutividade-precipitacao.ts; números em src/data/lab/precipitacao-condutividade.json.
// ============================================================
import d from '../../data/lab/precipitacao-condutividade.json';
import { fmt } from '../formato';
import { geradorAleatorio, normal } from '../modelos/instrumento';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { chavePar, composicao, condutividade, duasRetas, misturar, solucao, textoCondutividade, type IdSolucao, type PontoK } from '../modelos/condutividade-precipitacao';

export const SIM = d.simulacao;
const N_BA = SIM.volume_baoh2_mL * SIM.c_baoh2_mol_L; // mmol
/** volume de ácido que tem um SO₄²⁻ para cada Ba²⁺ */
export const V_EQ = N_BA / SIM.c_h2so4_mol_L;
export const PARES = SIM.pares_pedidos as [IdSolucao, IdSolucao][];
export type Aspecto = 'turvo' | 'limpido';
export interface Tubo { a: IdSolucao; b: IdSolucao; previsao: Aspecto; real: Aspecto }

export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas e confirme óculos, jaleco e luvas. Sais de bário e de prata são tóxicos, e a prata mancha a pele.' },
  { id: 'tubos', titulo: 'Prever e misturar', instrucao: 'Arraste uma solução sobre a outra, diga se a mistura turva e veja quais íons se juntam. São três pares.' },
  { id: 'celula', titulo: 'Preparar a célula', instrucao: 'Calibre o condutivímetro no padrão de KCl e lave a célula: o padrão que fica nela também conduz.' },
  { id: 'bureta', titulo: 'Encher a bureta', instrucao: 'Encha com H₂SO₄ 0,1000 mol/L, solte o ar da ponta e zere.' },
  { id: 'montar', titulo: 'Montar o béquer', instrucao: 'Ponha 100,0 mL de Ba(OH)₂ no béquer, ligue a agitação e mergulhe a célula. A lâmpada acende.' },
  { id: 'descida', titulo: 'A lâmpada enfraquece', instrucao: 'Abra a torneira. Cada SO₄²⁻ leva um Ba²⁺ para o sólido, e cada H⁺ transforma um OH⁻ em água.' },
  { id: 'minimo', titulo: 'O mínimo', instrucao: 'Vá gota a gota: quase não há mais íons livres, e a lâmpada apaga. Passe um pouco do ponto mais baixo.' },
  { id: 'subida', titulo: 'Ácido em excesso', instrucao: 'Continue até 14 mL. Agora o H⁺ sobra, e a lâmpada volta.' },
  { id: 'equivalencia', titulo: 'Marcar a equivalência', instrucao: 'Na curva, arraste o marcador até o cruzamento das duas retas.' },
  { id: 'residuos', titulo: 'Recolher o bário', instrucao: 'Sólido e líquido têm bário: leve o béquer à bombona de metais, nunca à pia.' },
];

export const TRATAMENTOS = [
  { id: 'metais', nome: 'Metais pesados' },
  { id: 'aquoso', nome: 'Ácidos/bases aquosos' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const NOMES_ERROS: Record<string, string> = {
  celulaSuja: 'célula com resto do padrão de KCl (leitura alta; a lâmpada não apaga)',
  celulaFora: 'ácido adicionado com a célula fora do líquido (trecho sem pontos)',
  rapido: 'torneira aberta demais no mínimo (o apagão passou despercebido)',
  pia: 'bário na pia',
};
export interface Resultado { v: number; c: number; erroPct: number }

const arred = (x: number, n = 4) => Math.round(x * 10 ** n) / 10 ** n;

export class BancadaCondutividade extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  tubos = $state<Tubo[]>([]);
  calibrada = $state(false);
  lavada = $state(false);
  imersa = $state(false);
  buretaCheia = $state(false);
  gasto = $state(0);
  agitando = $state(false);
  base = $state(false);
  /** mL de H2SO4 no béquer */
  vAcido = $state(0);
  /** mmol de KCl que a célula suja levou ao béquer */
  kcl = $state(0);
  pontos = $state<PontoK[]>([]);
  /** marcador da equivalência, em mL */
  marca = $state(5);
  resultado = $state<Resultado | null>(null);
  destino = $state<string | null>(null);
  erros = $state<string[]>([]);

  private pendente = 0; // gota ainda se formando na ponta
  private aleatorio: () => number;
  constructor(semente = 2026) {
    super();
    this.aleatorio = geradorAleatorio(semente);
  }

  // ---------- estado derivado ----------
  get volume() { return (this.base ? SIM.volume_baoh2_mL : 0) + this.vAcido; }
  private get bequer() { return { baoh2: N_BA, h2so4: this.vAcido * SIM.c_h2so4_mol_L, kcl: this.kcl, V: this.volume }; }
  get comp() { return this.base ? composicao(this.bequer) : null; }
  /** condutividade da solução, em mS/cm */
  get kReal(): number | null { return this.base ? condutividade(this.bequer) : null; }
  /** o que o aparelho sente: só com a célula no líquido */
  get kNoVisor(): number | null { return this.imersa ? this.kReal : null; }
  get restantes() { return SIM.volume_bureta_mL - this.gasto; }
  get retas() { return this.vAcido >= SIM.volume_final_mL - 1e-6 ? duasRetas(this.pontos) : null; }
  get paresFeitos() { return PARES.filter(([a, b]) => this.tuboDoPar(a, b)).length; }
  tuboDoPar(a: IdSolucao, b: IdSolucao) { return this.tubos.find((t) => chavePar(t.a, t.b) === chavePar(a, b)) ?? null; }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'tubos': return this.paresFeitos === PARES.length;
      case 'celula': return this.calibrada && this.lavada;
      case 'bureta': return this.buretaCheia;
      case 'montar': return this.base && this.agitando && this.imersa;
      case 'descida': return this.vAcido > 0 && (this.vAcido >= V_EQ || (this.kReal ?? 9) <= SIM.k_perto_do_minimo_mS_cm);
      case 'minimo': return this.vAcido >= V_EQ + SIM.passou_do_minimo_mL;
      case 'subida': return this.vAcido >= SIM.volume_final_mL;
      case 'equivalencia': return this.resultado !== null;
      case 'residuos': return this.destino === 'metais';
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }

  // ---------- parte 1: tubos ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  misturarTubos(a: IdSolucao, b: IdSolucao, previsao: Aspecto) {
    if (a === b || this.tuboDoPar(a, b)) return;
    const m = misturar(a, b);
    const real: Aspecto = m.solido ? 'turvo' : 'limpido';
    this.tubos = [...this.tubos, { a, b, previsao, real }];
    const nomes = `${solucao(a).formula} + ${solucao(b).formula}`;
    const fim = m.solido
      ? `${nomes}: formou ${m.solido.formula}, um sólido branco.`
      : `${nomes}: continua límpido.${m.candidato ? ` O ${m.candidato.formula} não chega ao Kps nesta diluição.` : ' Nenhum par de íons forma sólido.'}`;
    this.avisar(previsao === real ? 'certo' : 'erro', `${previsao === real ? 'Isso.' : 'Não foi dessa vez.'} ${fim}`);
    this.conferir();
  }

  // ---------- parte 2: preparo ----------
  calibrar() {
    if (this.pontos.length > 1) { this.avisar('aviso', 'Calibrar no meio quebraria a curva. Prepare um béquer novo e calibre antes.'); return; }
    this.calibrada = true;
    this.lavada = false;
    this.imersa = false;
    this.avisar('certo', `Calibrado: o padrão de KCl marca ${textoCondutividade(d.literatura.padrao_kcl.k_mS_cm)} a 25 °C. Agora lave a célula.`);
    this.conferir();
  }
  lavarCelula() {
    this.lavada = true;
    this.avisar('certo', 'Célula enxaguada com água destilada, por dentro também, sem esfregar as placas.');
    this.conferir();
  }
  encherBureta() {
    if (this.vAcido > 0 && !this.resultado) { this.avisar('erro', 'Há uma adição em andamento: reencher agora perderia o volume.'); return; }
    this.buretaCheia = true;
    this.gasto = 0;
    this.pendente = 0;
    this.avisar('certo', 'Bureta cheia de H₂SO₄ 0,1000 mol/L, sem ar na ponta e zerada.');
    this.conferir();
  }
  porBase() {
    if (this.base) return;
    this.base = true;
    this.avisar('certo', `100,0 mL de Ba(OH)₂: ${fmt(N_BA, 2)} mmol de Ba²⁺ e ${fmt(2 * N_BA, 2)} mmol de OH⁻, todos livres.`);
    this.conferir();
  }
  ligarAgitacao(sim: boolean) { this.agitando = sim; this.conferir(); }
  mergulhar(sim: boolean) {
    if (!sim) { this.imersa = false; return; }
    if (!this.base) { this.avisar('erro', 'O béquer está vazio: no ar não há íons, e a lâmpada não acende.'); return; }
    if (!this.calibrada) { this.avisar('erro', 'Calibre antes no padrão de KCl: sem isso o número do visor não quer dizer nada.'); return; }
    this.imersa = true;
    if (!this.lavada) {
      this.kcl = SIM.kcl_na_celula_mmol;
      this.lavada = true; // o KCl já passou para o béquer
      this.erro('celulaSuja');
      this.avisar('aviso', 'A célula entrou sem lavar: o KCl do padrão foi para o béquer e vai conduzir até o fim.');
    } else this.avisar('certo', `A lâmpada acendeu: ${textoCondutividade(this.kReal)}. Os íons do Ba(OH)₂ levam a corrente.`);
    this.conferir();
  }
  /** joga fora a tentativa (na bombona de metais) e volta ao preparo */
  novoBequer() {
    Object.assign(this, { base: false, vAcido: 0, kcl: 0, pontos: [], resultado: null, marca: 5, imersa: false, lavada: false, buretaCheia: false, gasto: 0, destino: null });
    this.pendente = 0;
    this.erros = [];
    this.etapa = Math.min(this.etapa, ETAPAS.findIndex((e) => e.id === 'celula'));
    this.avisar('certo', 'Béquer novo; o anterior foi para a bombona de metais. Lave a célula e encha a bureta.');
    this.conferir();
  }

  // ---------- adição do ácido ----------
  get motivoSemAcido(): string | null {
    if (this.resultado) return 'A equivalência já foi marcada. Feche a torneira.';
    if (!this.buretaCheia) return 'A bureta está vazia: encha com o H₂SO₄ do frasco.';
    if (!this.base) return 'Ponha o Ba(OH)₂ no béquer antes.';
    if (!this.agitando) return 'Ligue a agitação: sem ela o ácido se acumula num ponto só.';
    if (this.vAcido >= SIM.volume_limite_mL - 1e-6) return 'Já há ácido de sobra: feche a torneira e marque a equivalência na curva.';
    return null;
  }
  /** Pingando, o líquido cai em gotas inteiras; em jato, corre direto e o aparelho só anota a cada 1 mL. */
  adicionarAcido(mL: number, jorro = false) {
    const motivo = this.motivoSemAcido;
    if (motivo) { this.avisar('erro', motivo); return; }
    if (!this.imersa) {
      this.erro('celulaFora');
      this.avisar('aviso', 'A célula está fora do líquido: a lâmpada não acende e este trecho fica sem pontos.');
    } else if (this.pontos.length === 0) { this.anotar(); this.mensagem = null; }
    else if (this.pontos.length > 3 && !(this.erros.includes('rapido') && this.vAcido < V_EQ + 2)) this.mensagem = null; // o aviso já foi lido: libera a vista
    if (jorro) { this.verter(mL, true); this.conferir(); return; }
    this.pendente += mL;
    while (this.pendente >= SIM.volume_gota_mL - 1e-9) {
      this.pendente -= SIM.volume_gota_mL;
      this.verter(SIM.volume_gota_mL, false);
    }
    this.conferir();
  }
  private verter(mL: number, jorro: boolean) {
    const antes = this.vAcido;
    mL = Math.min(mL, this.restantes, SIM.volume_limite_mL - antes);
    this.vAcido = arred(antes + mL);
    this.gasto = arred(this.gasto + mL);
    if (jorro && antes < V_EQ && this.vAcido >= V_EQ) {
      this.erro('rapido');
      this.avisar('aviso', 'Rápido demais: a lâmpada apagou e voltou num piscar. As retas ainda acham o ponto, mas com menos pontos perto dele.');
    }
    if (!this.imersa) return;
    const ult = this.pontos[this.pontos.length - 1];
    if (!ult) return this.anotar();
    const passo = jorro ? SIM.passo_jorro_mL : (this.kReal ?? 9) < SIM.k_perto_do_minimo_mS_cm ? SIM.passo_minimo_mL : SIM.passo_gotas_mL;
    if (this.vAcido - ult.v >= passo - 1e-6) this.anotar();
  }
  private anotar() {
    const real = this.kNoVisor;
    if (real === null) return;
    const k = real * (1 + normal(this.aleatorio) * SIM.ruido_relativo);
    this.pontos = [...this.pontos, { v: this.vAcido, k: arred(k), kc: arred((k * this.volume) / SIM.volume_baoh2_mL) }];
  }

  // ---------- leitura da curva ----------
  moverMarca(v: number) { if (!this.resultado) this.marca = arred(Math.min(SIM.volume_limite_mL, Math.max(0, v)), 2); }
  marcarEquivalencia() {
    if (this.resultado) return;
    if (this.vAcido < SIM.volume_final_mL - 1e-6) { this.avisar('aviso', `Siga até ${fmt(SIM.volume_final_mL, 0)} mL: falta a segunda reta.`); return; }
    const r = this.retas;
    if (!r) { this.avisar('erro', 'Faltam pontos numa das retas. Prepare um béquer novo, com a célula no líquido o tempo todo.'); return; }
    if (Math.abs(this.marca - r.v) > SIM.tolerancia_marca_mL) {
      this.avisar('aviso', `Em ${fmt(this.marca, 2)} mL as retas ainda não se encontram. Leve o marcador para a ${this.marca < r.v ? 'direita' : 'esquerda'}.`);
      return;
    }
    const c = (this.marca * SIM.c_h2so4_mol_L) / SIM.volume_baoh2_mL;
    this.resultado = { v: this.marca, c, erroPct: ((c - SIM.c_baoh2_mol_L) / SIM.c_baoh2_mol_L) * 100 };
    this.avisar('certo', `Equivalência em ${fmt(this.marca, 2)} mL: ${fmt(c, 4)} mol/L de Ba(OH)₂, contra ${fmt(SIM.c_baoh2_mol_L, 4)} no rótulo.${this.kcl > 0 ? ' O KCl ergueu a curva inteira, mas não mudou o cruzamento.' : ''}`);
    this.conferir();
  }

  // ---------- resíduo ----------
  destinar(destino: string) {
    if (!this.resultado) { this.avisar('erro', 'Marque a equivalência antes de descartar.'); return; }
    if (destino === 'pia') { this.erro('pia'); this.avisar('erro', 'Bário não vai para a pia. Mesmo com o BaSO₄ quase insolúvel, o sólido e o líquido são recolhidos.'); return; }
    if (destino !== 'metais') { this.avisar('erro', 'Há bário no béquer: ele não pode ir com os ácidos e bases comuns. Use a bombona de metais.'); return; }
    this.destino = destino;
    this.imersa = false;
    this.agitando = false;
    this.avisar('certo', 'Béquer e tubos recolhidos na bombona de metais. Lave a célula antes de guardar.');
    this.conferir();
  }

  recomecar() {
    this.geracao++;
    this.pendente = 0;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, tubos: [], calibrada: false, lavada: false, imersa: false,
      buretaCheia: false, gasto: 0, agitando: false, base: false, vAcido: 0, kcl: 0, pontos: [], marca: 5, resultado: null, destino: null, erros: [],
    });
  }

  // ---------- demonstração ----------
  private dosarAte(v: number, passo: number) {
    for (let i = 0; i < 2000 && this.vAcido < v - 1e-6 && !this.motivoSemAcido; i++) this.adicionarAcido(passo);
  }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const g: { id: string; executar: () => void }[] = [];
    const add = (id: string, ...fs: (() => void)[]) => g.push({ id, executar: () => fs.forEach((f) => f()) });
    add('fichas', () => this.lerFichas());
    PARES.forEach(([a, b], i) => add(`tubo-${i + 1}`, () => this.misturarTubos(a, b, misturar(a, b).solido ? 'turvo' : 'limpido')));
    add('celula', () => this.calibrar(), () => this.lavarCelula());
    add('bureta', () => this.encherBureta());
    add('base', () => this.porBase(), () => this.ligarAgitacao(true));
    add('mergulhar', () => this.mergulhar(true));
    add('descida', () => this.dosarAte(V_EQ / 2, 0.2));
    add('descida-fim', () => this.dosarAte(V_EQ - 1, 0.2));
    add('minimo', () => this.dosarAte(V_EQ, 0.05));
    add('subida', () => this.dosarAte(SIM.volume_final_mL, 0.1));
    add('equivalencia', () => { if (this.retas) this.moverMarca(this.retas.v); }, () => this.marcarEquivalencia());
    add('residuos', () => this.destinar('metais'));
    return g;
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
