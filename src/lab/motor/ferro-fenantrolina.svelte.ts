// ============================================================
// ferro-fenantrolina.svelte.ts — o MOTOR da bancada A-4 em 3D:
// Fe(II) com 1,10-fenantrolina a 510 nm; curva externa (água) × adição de padrão (matriz).
// A química vem de src/lab/modelos/ferro-fenantrolina.ts; os números, de src/data/lab/ferro-fenantrolina.json
// (escolhas didáticas, revisao: ia). O espectrofotômetro é o da Bancada 1 (modelos/instrumento.ts).
// Molde de código: dureza-edta.svelte.ts (A-3) e bancada.svelte.ts (Bancada 1).
// ============================================================
import d from '../../data/lab/ferro-fenantrolina.json';
import co from '../../data/lab/co-acac3-bancada.json';
import { geradorAleatorio, incertezaRelativa, ler, type Leitura } from '../modelos/instrumento';
import {
  aBrancoReagentes, aComEspuria, aVerdadeiraBalao, janelaFotometrica, LAMBDA_MAX, resultadosDasRetas, SIM, volumesDaSerie, type ResultadoFinal, type Serie,
} from '../modelos/ferro-fenantrolina';

export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export type Cubeta = { tipo: 'vazia' } | { tipo: 'agua' } | { tipo: 'balao'; serie: Serie; k: number };
export { SIM };

const instr = {
  faixaNm: co.espectrofotometro.faixa_nm as [number, number],
  sT: co.espectrofotometro.ruido.sT,
  perdaReflexao: co.espectrofotometro.perda_por_reflexao.fracao,
};
export const FAIXA_NM = instr.faixaNm;

export interface Etapa { id: string; titulo: string; instrucao: string }
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas (links do PubChem nos rótulos) e confirme óculos, jaleco e luvas. A fenantrolina é muito tóxica para a vida aquática: nada vai à pia.' },
  { id: 'previsao', titulo: 'Prever antes de medir', instrucao: 'A amostra tem uma matriz que muda a inclinação da reta. A curva externa (padrões em água) vai dar um teor maior, menor ou igual ao verdadeiro?' },
  { id: 'preparar', titulo: 'Preparar as séries', instrucao: 'Escolha o passo do padrão e monte as duas séries de uma vez (6 balões na curva externa, 5 na adição). Junte hidroxilamina, fenantrolina e tampão, avolume e espere a cor.' },
  { id: 'lambda', titulo: 'Comprimento de onda', instrucao: 'Ajuste o seletor para o máximo da banda de transferência de carga: 510 nm.' },
  { id: 'zero', titulo: 'Ajuste de 0% T', instrucao: 'Sem cubeta no aparelho, o bloqueador fica no feixe: ajuste o 0% T.' },
  { id: 'branco', titulo: 'Branco (100% T)', instrucao: 'Coloque o branco de REAGENTES (o balão sem padrão e sem amostra) e ajuste 100% T. Água pura deixa o traço de ferro dos reagentes na leitura.' },
  { id: 'medir', titulo: 'Medir os balões', instrucao: 'Meça os 11 balões segurando a cubeta pelas faces foscas. Procure ficar em A entre 0,1 e 1,5.' },
  { id: 'resultado', titulo: 'Comparar as duas retas', instrucao: 'Calcule o teor pela curva externa e pela adição de padrão, veja as duas retas nos mesmos eixos e escolha qual resultado adotaria para esta amostra.' },
  { id: 'residuos', titulo: 'Destinar os resíduos', instrucao: 'Arraste as soluções com fenantrolina à bombona A (metais e complexos) e a sobra de ácido à bombona B. Nada vai à pia.' },
];

export const TRATAMENTOS = [
  { id: 'metais', nome: 'Bombona A (soluções de metais e complexos)' },
  { id: 'acidos', nome: 'Bombona B (ácidos aquosos)' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const TRATAMENTO_CERTO: Record<string, string> = { medidas: 'metais', acido: 'acidos' };
export const RESIDUOS_EXIGIDOS = d.residuos.itens;

export const NOMES_ERROS: Record<string, string> = {
  semRedutor: 'sem hidroxilamina (o Fe³⁺ da amostra não reagiu)', brancoAgua: 'branco de água em vez do branco de reagentes', saturada: 'leitura em A > 2 sem diluir',
  faces: 'cubeta segura pelas faces transparentes', soExterna: 'adotou a curva externa numa amostra com matriz',
};
export type Previsao = 'mais' | 'menos' | 'igual';
const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');

export class BancadaFerro {
  modo = $state<Modo>('tutorial');
  geracao = $state(0);
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<{ tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null>(null);

  fichasLidas = $state(false);
  previsao = $state<Previsao | null>(null);
  // preparo
  passo = $state<number>(SIM.passo_inicial_mL);
  montado = $state(false);
  redutor = $state(false);
  fen = $state(false);
  tampao = $state(false);
  avolumado = $state(false);
  // espectrofotômetro
  lambdaNm = $state(500);
  zeroFeito = $state(false);
  brancoFeito = $state(false);
  brancoTipo = $state<'reagentes' | 'agua' | null>(null);
  cubeta = $state<Cubeta>({ tipo: 'vazia' });
  faces = $state<'foscas' | 'opticas'>('foscas');
  ext = $state<(number | null)[]>(Array(SIM.n_baloes_externa).fill(null));
  adi = $state<(number | null)[]>(Array(SIM.n_baloes_adicao).fill(null));
  ultimaLeitura = $state<Leitura | null>(null);
  // resultados
  resultado = $state<ResultadoFinal | null>(null);
  adocao = $state<'externa' | 'adicao' | null>(null);
  residuos = $state<Record<string, string>>({});
  erros = $state<string[]>([]);

  private aleatorio: () => number;
  constructor(semente = 2026) { this.aleatorio = geradorAleatorio(semente); }

  // ---------- estado derivado ----------
  get volExt() { return volumesDaSerie('ext', this.passo); }
  get volAdi() { return volumesDaSerie('adi', this.passo); }
  /** só há cor se houver fenantrolina e tampão (acetato) no balão. */
  get complexa() { return this.fen && this.tampao; }
  get cadernoCompleto() { return this.ext.every((x) => x !== null) && this.adi.every((x) => x !== null); }
  get nMedidos() { return this.ext.filter((x) => x !== null).length + this.adi.filter((x) => x !== null).length; }

  /** A verdadeira (contra água, sem espúria) do que está na cubeta. */
  aVerdadeiraDe(c: Cubeta): number {
    if (c.tipo === 'vazia' || c.tipo === 'agua') return 0;
    if (!this.complexa) return 0;
    const vs = (c.serie === 'ext' ? this.volExt : this.volAdi)[c.k];
    return aVerdadeiraBalao(c.serie, vs, { lambdaNm: this.lambdaNm, redutor: this.redutor });
  }
  /** A que o aparelho "vê": subtrai o branco usado, soma a espúria e o erro das faces. */
  aObservada(c: Cubeta): number {
    let a = this.aVerdadeiraDe(c);
    if (this.brancoTipo === 'reagentes') a -= this.complexa ? aBrancoReagentes(this.lambdaNm) : 0;
    a = aComEspuria(Math.max(0, a));
    if (this.faces === 'opticas' && c.tipo !== 'vazia') a += SIM.erro_faces_A;
    return a;
  }
  nomeBalao(serie: Serie, k: number): string {
    const vs = (serie === 'ext' ? this.volExt : this.volAdi)[k];
    return serie === 'ext' && k === 0 ? 'branco de reagentes' : `${serie === 'ext' ? 'externa' : 'adição'} ${fmt(vs, 1)} mL`;
  }
  get nomeCubeta(): string {
    const c = this.cubeta;
    if (c.tipo === 'vazia') return 'vazia';
    if (c.tipo === 'agua') return 'água pura';
    return this.nomeBalao(c.serie, c.k);
  }

  // ---------- etapas ----------
  get atual(): Etapa { return ETAPAS[Math.min(this.etapa, ETAPAS.length - 1)]; }
  get concluido() { return this.etapa >= ETAPAS.length; }
  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'previsao': return this.previsao !== null;
      case 'preparar': return this.avolumado;
      case 'lambda': return this.lambdaNm === LAMBDA_MAX;
      case 'zero': return this.zeroFeito;
      case 'branco': return this.brancoFeito;
      case 'medir': return this.cadernoCompleto;
      case 'resultado': return this.resultado !== null && this.adocao !== null;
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
  prever(p: Previsao) {
    this.previsao = p;
    this.avisar('certo', 'Anotado. A revelação vem quando você comparar as duas retas.');
    this.conferir();
  }

  // ---------- preparo em lote ----------
  trocarPasso(p: number) {
    if (this.montado) { this.avisar('erro', 'As séries já estão montadas. Para mudar o passo, recomece o preparo.'); return; }
    this.passo = p;
    const maxA = 5 * p * SIM.estoque_padrao_mg_L / SIM.volume_balao_mL;
    this.mensagem = maxA * 0.2 > 1.7 ? { tipo: 'aviso', texto: `Com passo de ${fmt(p, 0)} mL o balão mais forte da curva passa de A ≈ 3: o aparelho vai saturar perto de 2 (luz espúria).` } : null;
  }
  montarSeries() {
    if (this.montado) return;
    this.montado = true;
    this.avisar('certo', `Séries montadas: 6 balões de 50 mL com 0 a ${fmt(5 * this.passo, 0)} mL de padrão (água) e 5 balões com ${fmt(SIM.volume_amostra_mL, 2)} mL da amostra e 0 a ${fmt(4 * this.passo, 0)} mL de padrão.`);
  }
  private precisaSerie(): boolean {
    if (!this.montado) { this.avisar('erro', 'Monte as séries de balões antes dos reagentes.'); return false; }
    if (this.avolumado) { this.avisar('aviso', 'Os balões já estão avolumados.'); return false; }
    return true;
  }
  juntarRedutor() {
    if (!this.precisaSerie() || this.redutor) return;
    this.redutor = true;
    this.avisar('certo', 'Hidroxilamina em todos os balões: ela reduz o Fe³⁺ a Fe²⁺, a única forma que a fenantrolina colore.');
  }
  juntarFen() {
    if (!this.precisaSerie() || this.fen) return;
    this.fen = true;
    this.avisar('certo', 'Fenantrolina em todos os balões (excesso: 3 phen por Fe²⁺).');
  }
  juntarTampao() {
    if (!this.precisaSerie() || this.tampao) return;
    this.tampao = true;
    this.avisar('certo', 'Tampão acetato: segura o pH em ≈ 4,5 [PENDENTE_FONTE: pH exato do protocolo] para formar o complexo por inteiro.');
  }
  avolumar() {
    if (!this.precisaSerie()) return;
    if (!this.fen || !this.tampao) { this.avisar('erro', 'Faltam fenantrolina e tampão: sem eles não há cor para medir.'); return; }
    if (!this.redutor) {
      this.erro('semRedutor');
      this.avisar('aviso', 'Avolumado sem hidroxilamina: os padrões são Fe²⁺ e coram, mas 60% do ferro da amostra é Fe³⁺ e não reage. Veja nas cores e no resultado.');
    } else this.avisar('certo', 'Avolumado a 50,00 mL e deixado ≈ 10 min para a cor se desenvolver [PENDENTE_FONTE: tempo do protocolo].');
    this.avolumado = true;
    this.conferir();
  }

  // ---------- espectrofotômetro ----------
  /** Trocar o λ, o branco ou o tipo de cubeta invalida as leituras já anotadas. */
  private invalidar() {
    this.ext = Array(SIM.n_baloes_externa).fill(null);
    this.adi = Array(SIM.n_baloes_adicao).fill(null);
    this.resultado = null;
    this.adocao = null;
  }
  ajustarLambda(l: number) {
    if (l === this.lambdaNm) return;
    this.lambdaNm = l;
    this.zeroFeito = false;
    this.brancoFeito = false;
    this.brancoTipo = null;
    this.invalidar();
    this.conferir();
  }
  colocar(c: Cubeta) {
    if (c.tipo === 'balao' && !this.avolumado) { this.avisar('erro', 'Prepare e avolume os balões antes de enchê-la.'); return; }
    this.cubeta = c;
  }
  trocarFaces(f: 'foscas' | 'opticas') {
    this.faces = f;
    this.mensagem = f === 'opticas' ? { tipo: 'aviso', texto: 'Dedos nas faces transparentes: gordura e arranhões espalham a luz e a leitura sobe.' } : null;
  }
  fazerZero() {
    if (this.cubeta.tipo !== 'vazia') { this.avisar('erro', 'O 0% T se faz sem cubeta: ao retirá-la, o bloqueador cai no feixe.'); return; }
    this.zeroFeito = true;
    this.mensagem = null;
    this.conferir();
  }
  fazerBranco() {
    const c = this.cubeta;
    const ehBrancoReagentes = c.tipo === 'balao' && c.serie === 'ext' && c.k === 0;
    if (!ehBrancoReagentes && c.tipo !== 'agua') { this.avisar('erro', 'O 100% T se faz com um branco: o balão sem padrão e sem amostra (reagentes), ou, errado, a água.'); return; }
    if (!this.zeroFeito) { this.avisar('erro', 'Faça antes o 0% T.'); return; }
    this.brancoTipo = c.tipo === 'agua' ? 'agua' : 'reagentes';
    this.brancoFeito = true;
    this.invalidar();
    if (this.brancoTipo === 'agua') this.avisar('aviso', 'Branco de água: o traço de ferro dos reagentes ficou DENTRO de todas as leituras (soma constante). Use o balão sem padrão e sem amostra.');
    else this.mensagem = null;
    this.conferir();
  }
  /** Leitura ao vivo no mostrador (não anota). */
  espiar() {
    const c = this.cubeta;
    if (c.tipo === 'vazia') { this.ultimaLeitura = this.zeroFeito ? { ok: true, T: 0, A: Infinity } : { ok: false, motivo: 'Ajuste o 0% T.' }; return; }
    this.ultimaLeitura = ler(this.aObservada(c), { lambdaNm: this.lambdaNm, zeroFeito: this.zeroFeito, brancoFeito: this.brancoFeito }, instr, this.aleatorio);
  }
  /** Lê o que está na cubeta e anota no caderno. */
  medir() {
    const c = this.cubeta;
    if (c.tipo === 'vazia') { this.avisar('erro', 'Coloque uma cubeta com solução no aparelho.'); return; }
    const l = ler(this.aObservada(c), { lambdaNm: this.lambdaNm, zeroFeito: this.zeroFeito, brancoFeito: this.brancoFeito }, instr, this.aleatorio);
    this.ultimaLeitura = l;
    if (!l.ok) { this.avisar('erro', l.motivo); return; }
    if (!this.brancoFeito) { this.avisar('aviso', 'Sem o branco, a perda por reflexão da cubeta (≈ 8,5%) entra na leitura.'); }
    else this.mensagem = null;
    if (this.brancoTipo === 'agua') this.erro('brancoAgua');
    if (this.faces === 'opticas') this.erro('faces');
    if (c.tipo === 'balao') {
      if (this.aVerdadeiraDe(c) > 2) {
        this.erro('saturada');
        this.avisar('aviso', `A real ≈ ${fmt(this.aVerdadeiraDe(c), 1)}, mas o aparelho marca ${fmt(l.A, 2)}: a luz espúria achata a leitura. Dilua ou escolha um passo menor.`);
      } else if (janelaFotometrica(l.A) === 'alta') {
        this.avisar('aviso', `A = ${fmt(l.A, 2)}: acima de 1,5 a incerteza relativa dispara (σc/c ≈ ${fmt(incertezaRelativa(l.T, instr.sT) * 100, 1)}%).`);
      }
      const lista = c.serie === 'ext' ? [...this.ext] : [...this.adi];
      lista[c.k] = l.A;
      if (c.serie === 'ext') this.ext = lista; else this.adi = lista;
      this.resultado = null;
      this.adocao = null;
    }
    this.conferir();
  }
  /** σc/c da leitura atual (Skoog-Inst5, Eq. 13-13), em %. */
  get sigmaRelAtual(): number | null {
    const l = this.ultimaLeitura;
    return l && l.ok && l.T > 0 && l.T < 1 ? incertezaRelativa(l.T, instr.sT) * 100 : null;
  }

  // ---------- resultado ----------
  calcular() {
    if (!this.cadernoCompleto) { this.avisar('erro', `Faltam leituras: ${SIM.n_baloes_externa + SIM.n_baloes_adicao - this.nMedidos} balões sem medir.`); return; }
    const ext = this.volExt.map((vs, k) => ({ vs_mL: vs, A: this.ext[k] as number }));
    const adi = this.volAdi.map((vs, k) => ({ vs_mL: vs, A: this.adi[k] as number }));
    this.resultado = resultadosDasRetas(ext, adi);
    const r = this.resultado;
    this.avisar(r.adi.erroPct < SIM.erro_aceitavel_pct ? 'certo' : 'aviso', `Curva externa: ${fmt(r.ext.cx, 2)} mg/L (erro ${fmt(r.ext.erroPct, 1)}%). Adição de padrão: ${fmt(r.adi.cx, 2)} mg/L (erro ${fmt(r.adi.erroPct, 1)}%). Verdadeiro: ${fmt(SIM.cx_verdadeiro_mg_L, 2)} mg/L.`);
  }
  adotar(m: 'externa' | 'adicao') {
    if (!this.resultado) { this.avisar('erro', 'Calcule as duas retas primeiro.'); return; }
    this.adocao = m;
    if (m === 'externa') {
      this.erro('soExterna');
      this.avisar('aviso', 'Com matriz, a curva externa lê o teor errado (a inclinação na amostra não é a da água). Para esta amostra, a adição de padrão é o resultado confiável.');
    } else this.avisar('certo', 'Boa escolha: a adição mede a inclinação dentro da matriz da amostra.');
    this.conferir();
  }
  get previsaoCerta(): boolean | null {
    const r = this.resultado;
    if (!r || this.previsao === null) return null;
    const rel = r.ext.cx / SIM.cx_verdadeiro_mg_L;
    const real: Previsao = rel < 0.97 ? 'menos' : rel > 1.03 ? 'mais' : 'igual';
    return real === this.previsao;
  }

  // ---------- resíduos ----------
  destinar(id: string, tratamento: string) {
    this.residuos = { ...this.residuos, [id]: tratamento };
    this.mensagem = tratamento === TRATAMENTO_CERTO[id] ? null : { tipo: 'aviso', texto: 'Esse destino não serve: soluções com fenantrolina (tóxica para a vida aquática) vão à bombona A; a sobra de ácido, à B; nada vai à pia.' };
    this.conferir();
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, previsao: null, passo: SIM.passo_inicial_mL,
      montado: false, redutor: false, fen: false, tampao: false, avolumado: false, lambdaNm: 500, zeroFeito: false, brancoFeito: false, brancoTipo: null,
      cubeta: { tipo: 'vazia' }, faces: 'foscas', ext: Array(SIM.n_baloes_externa).fill(null), adi: Array(SIM.n_baloes_adicao).fill(null),
      ultimaLeitura: null, resultado: null, adocao: null, residuos: {}, erros: [],
    });
  }

  // ---------- modo demonstração ----------
  /** Mede todos os balões, um a um (a demonstração e o botão "medir a série"). */
  medirSerie() {
    for (const serie of ['ext', 'adi'] as Serie[]) {
      const n = serie === 'ext' ? SIM.n_baloes_externa : SIM.n_baloes_adicao;
      for (let k = 0; k < n; k++) { this.colocar({ tipo: 'balao', serie, k }); this.medir(); }
    }
    this.colocar({ tipo: 'vazia' });
  }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const g: { id: string; executar: () => void }[] = [];
    const add = (id: string, ...fs: (() => void)[]) => g.push({ id, executar: () => fs.forEach((f) => f()) });
    add('fichas', () => this.lerFichas());
    add('previsao', () => this.prever('menos'));
    add('preparar', () => this.montarSeries(), () => this.juntarRedutor(), () => this.juntarFen(), () => this.juntarTampao(), () => this.avolumar());
    add('lambda', () => this.ajustarLambda(LAMBDA_MAX));
    add('zero', () => this.colocar({ tipo: 'vazia' }), () => this.fazerZero());
    add('branco', () => this.colocar({ tipo: 'balao', serie: 'ext', k: 0 }), () => this.fazerBranco());
    add('medir', () => this.medirSerie());
    add('resultado', () => this.calcular(), () => this.adotar('adicao'));
    add('residuos', ...RESIDUOS_EXIGIDOS.map((i) => () => this.destinar(i.id, TRATAMENTO_CERTO[i.id])));
    return g;
  }
  roteiroDemonstracao(): (() => void)[] {
    return this.roteiroNarrado().map((x) => x.executar);
  }
}
