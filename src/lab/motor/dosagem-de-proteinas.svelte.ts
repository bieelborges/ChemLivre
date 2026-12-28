// ============================================================
// dosagem-de-proteinas.svelte.ts — o MOTOR da bancada de Bradford: diluir a BSA, montar padrões e amostra trocando
// a ponteira, juntar o corante, esperar a cor, ler em 595 nm, traçar a reta e diluir a amostra que saiu da faixa.
// Química em src/lab/modelos/bradford.ts; números em src/data/lab/dosagem-de-proteinas.json.
// ============================================================
import d from '../../data/lab/dosagem-de-proteinas.json';
import { fmt } from '../formato';
import { geradorAleatorio, normal } from '../modelos/instrumento';
import { absorbancia, ajustarReta, lida, naCubeta, noFrasco, type Reta } from '../modelos/bradford';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';

export const SIM = d.simulacao;
const ESPERA = d.literatura.leitura.espera_min;
export type Liquido = 'bsa2' | 'bsa' | 'amostra' | 'diluida';
export type Tipo = 'padrao' | 'amostra' | 'diluida';
export type Tarefa = 'padrao' | 'serie' | 'amostra' | 'diluir' | null;
/** c = o que está de fato na cubeta; nominal = o que o aluno acha que pôs (só nos padrões) */
export interface Cubeta { tipo: Tipo; volume: number; c: number; nominal: number; fator: number; minutos: number | null; a: number | null }

export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas e confirme óculos, jaleco e luvas. O reagente tem ácido fosfórico e metanol, e mancha.' },
  { id: 'padrao', titulo: 'Diluir a BSA', instrucao: 'Gire a micropipeta para 50 µL e leve a BSA de 2 mg/mL ao tubo com 150 µL de água: fica 0,5 mg/mL.' },
  { id: 'serie', titulo: 'Montar os padrões', instrucao: 'Troque a ponteira e pipete 10, 20, 30, 40 e 50 µL, um volume em cada cubeta. A água completa 800 µL.' },
  { id: 'amostra', titulo: 'Pôr a amostra', instrucao: 'Ponteira nova: a amostra não pode levar resto de BSA. São 50 µL.' },
  { id: 'reagente', titulo: 'Juntar o corante', instrucao: 'Preveja a cor e junte 200 µL do reagente a todas as cubetas, com o branco. Tampe e inverta.' },
  { id: 'esperar', titulo: 'Esperar a cor', instrucao: 'Deixe passar pelo menos 10 minutos antes de ler.' },
  { id: 'aparelho', titulo: 'Zerar o aparelho', instrucao: 'Ajuste 595 nm, faça o 0% T sem cubeta e o 100% T com o branco de água e reagente.' },
  { id: 'ler', titulo: 'Ler as cubetas', instrucao: 'Leia os cinco padrões e a amostra em 595 nm.' },
  { id: 'reta', titulo: 'Traçar a reta', instrucao: 'Arraste a ponta da reta até ela passar pelos padrões. Os traços verticais são os resíduos.' },
  { id: 'diluir', titulo: 'Trazer a amostra à faixa', instrucao: 'A amostra passou do último padrão, onde a curva deita. Dilua o frasco, monte outra cubeta e leia de novo.' },
  { id: 'resultado', titulo: 'Ler a concentração', instrucao: 'Arraste o marcador pela reta até a altura da amostra. A bancada desfaz as diluições.' },
  { id: 'residuos', titulo: 'Recolher as cubetas', instrucao: 'O corante está em ácido fosfórico: leve a estante à bombona de ácidos e bases.' },
];
export const TRATAMENTOS = [
  { id: 'aquoso', nome: 'Ácidos/bases aquosos' },
  { id: 'organico', nome: 'Orgânico não halogenado' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const NOMES_ERROS: Record<string, string> = {
  ponteira: 'mesma ponteira em líquidos diferentes (arraste)',
  cedo: 'leitura antes de 10 minutos (cor incompleta)',
  extrapolar: 'amostra lida fora da faixa dos padrões',
  brancoAgua: 'água pura como branco (a cor do reagente entrou na conta)',
  pia: 'corante ácido na pia',
};
const nomeLiquido: Record<Liquido, string> = { bsa2: 'BSA 2 mg/mL', bsa: 'BSA 0,5 mg/mL', amostra: 'amostra', diluida: 'amostra diluída' };

export class BancadaBradford extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  /** volume marcado na micropipeta, em µL */
  volume = $state(100);
  /** último líquido que passou pela ponteira; null = ponteira nova */
  ponteira = $state<Liquido | null>(null);
  padraoPronto = $state(false);
  cubetas = $state<Cubeta[]>([]);
  previsao = $state<'azul' | 'castanho' | null>(null);
  /** minutos desde que o corante entrou no lote atual; null = sem corante */
  minutos = $state<number | null>(null);
  tipoBranco = $state<'reagente' | 'agua'>('reagente');
  lambdaNm = $state(450);
  zeroFeito = $state(false);
  brancoFeito = $state(false);
  ultima = $state<Cubeta | null>(null);
  /** absorbância da reta do aluno em 25 µg/mL */
  ponta = $state(0.45);
  reta = $state<Reta | null>(null);
  /** marcador da leitura na reta, em µg/mL */
  marca = $state(4);
  resultado = $state<{ c: number; mg_mL: number; fator: number } | null>(null);
  extrapolado = $state<number | null>(null);
  destino = $state<string | null>(null);
  erros = $state<string[]>([]);
  /** concentração verdadeira da amostra, mg/mL */
  readonly verdadeira: number;

  private aleatorio: () => number;
  constructor(semente = 2026) {
    super();
    this.aleatorio = geradorAleatorio(semente);
    this.verdadeira = SIM.amostra_mg_mL * (1 + SIM.variacao_amostra * (2 * this.aleatorio() - 1));
  }

  // ---------- estado derivado ----------
  get padroes() { return this.cubetas.filter((c) => c.tipo === 'padrao'); }
  get amostra() { return this.cubetas.find((c) => c.tipo === 'amostra') ?? null; }
  get diluida() { return this.cubetas.find((c) => c.tipo === 'diluida') ?? null; }
  get serieCompleta() { return this.padroes.length === SIM.padroes_uL.length; }
  get montada() { return this.serieCompleta && this.amostra !== null; }
  get semCorante() { return this.cubetas.filter((c) => c.minutos === null); }
  get aparelhoPronto() { return this.lambdaNm === SIM.lambda_nm && this.zeroFeito && this.brancoFeito; }
  get faltaLer() { return this.cubetas.filter((c) => c.minutos !== null && c.a === null); }
  get lidas() { return this.serieCompleta && this.amostra?.a != null && this.padroes.every((c) => c.a !== null); }
  /** pontos da curva: o branco vale zero por construção */
  get pontos() { const p = this.padroes.filter((c) => c.a !== null).map((c) => ({ c: c.nominal, a: c.a! })); return p.length ? [{ c: 0, a: this.tipoBranco === 'agua' ? SIM.a_branco_agua : 0 }, ...p] : []; }
  get ajuste() { return this.pontos.length >= 3 ? ajustarReta(this.pontos) : null; }
  /** cubeta de amostra que vale agora */
  get alvo() { return this.diluida ?? this.amostra; }
  naFaixa(c: Cubeta | null) {
    if (!c || c.a === null || !this.reta) return false;
    const x = (c.a - this.reta.a) / this.reta.b;
    return x >= SIM.padroes_uL[0] * SIM.bsa_padrao_mg_mL && x <= 25;
  }
  get tarefa(): Tarefa {
    if (!this.padraoPronto) return 'padrao';
    if (!this.serieCompleta) return 'serie';
    if (!this.amostra) return 'amostra';
    if (this.reta && !this.resultado && !this.naFaixa(this.alvo) && (!this.diluida || this.diluida.a !== null)) return 'diluir';
    return null;
  }
  get liquidoDaVez(): Liquido | null {
    const t = this.tarefa;
    return t === 'padrao' ? 'bsa2' : t === 'serie' ? 'bsa' : t ? 'amostra' : null;
  }
  get ponteiraSuja() { const l = this.liquidoDaVez; return l !== null && this.ponteira !== null && this.ponteira !== l; }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'padrao': return this.padraoPronto;
      case 'serie': return this.serieCompleta;
      case 'amostra': return this.amostra !== null;
      case 'reagente': return this.montada && this.minutos !== null;
      case 'esperar': return this.montada && this.minutos !== null && (this.minutos >= ESPERA || this.lidas);
      case 'aparelho': return this.aparelhoPronto;
      case 'ler': return this.lidas;
      case 'reta': return this.reta !== null;
      case 'diluir': return this.naFaixa(this.alvo);
      case 'resultado': return this.resultado !== null;
      case 'residuos': return this.destino === 'aquoso';
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }

  // ---------- micropipeta ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  girarPipeta(uL: number) { this.volume = Math.min(SIM.volume_max_uL, Math.max(SIM.volume_min_uL, Math.round(uL / SIM.passo_uL) * SIM.passo_uL)); }
  trocarPonteira() {
    if (this.ponteira === null) { this.avisar('aviso', 'A ponteira já é nova.'); return; }
    this.ponteira = null;
    this.avisar('certo', 'Ponteira nova: nenhum resto do líquido anterior.');
  }
  private concentracao(l: Liquido, fator = 1) { return l === 'bsa2' ? SIM.bsa_estoque_mg_mL : l === 'bsa' ? SIM.bsa_padrao_mg_mL : this.verdadeira / fator; }
  /** µg que saem da ponteira: o volume marcado, com o erro da pipeta, mais o resto do líquido anterior */
  private massa(l: Liquido, uL: number, fator = 1) {
    let ug = this.concentracao(l, fator) * uL * (1 + SIM.erro_pipeta * normal(this.aleatorio));
    if (this.ponteira !== null && this.ponteira !== l) {
      this.erro('ponteira');
      ug += this.concentracao(this.ponteira) * SIM.resto_ponteira_uL;
    }
    this.ponteira = l;
    return ug;
  }
  private depois(suja: Liquido | null, certo: string) {
    if (suja) this.avisar('aviso', `A ponteira levou um resto de ${nomeLiquido[suja]}. Esta cubeta tem mais proteína do que parece.`);
    else this.avisar('certo', certo);
  }
  /** a pipetagem da vez, com o volume marcado */
  pipetar(): boolean {
    const v = this.volume, t = this.tarefa;
    const suja = this.ponteiraSuja ? this.ponteira : null;
    if (!this.fichasLidas) { this.avisar('erro', 'Leia as fichas e ponha o EPI antes de pipetar.'); return false; }
    if (t === 'padrao') {
      if (v !== SIM.diluir_uL) { this.avisar('aviso', `Com ${v} µL no tubo de ${SIM.tubo_uL} µL ficariam ${fmt((SIM.bsa_estoque_mg_mL * v) / SIM.tubo_uL, 2)} mg/mL. Para 0,5, gire até 50 µL.`); return false; }
      this.ponteira = 'bsa2';
      this.padraoPronto = true;
      this.avisar('certo', '50 µL de BSA e 150 µL de água: 2 × 50 ÷ 200 = 0,5 mg/mL.');
    } else if (t === 'serie') {
      if (!SIM.padroes_uL.includes(v)) { this.avisar('aviso', 'Os padrões levam 10, 20, 30, 40 e 50 µL. Gire a micropipeta até um deles.'); return false; }
      if (this.padroes.some((c) => c.volume === v)) { this.avisar('aviso', `Já há uma cubeta com ${v} µL. Gire para outro volume.`); return false; }
      const nominal = naCubeta(SIM.bsa_padrao_mg_mL, v);
      const c: Cubeta = { tipo: 'padrao', volume: v, c: (this.massa('bsa', v) * 1000) / SIM.volume_total_uL, nominal, fator: 1, minutos: null, a: null };
      this.cubetas = [...this.cubetas, c].sort((x, y) => x.volume - y.volume);
      this.depois(suja, `${v} µL e ${800 - v} µL de água. Com o reagente, ${fmt(nominal, 0)} µg/mL.`);
    } else if (t === 'amostra') {
      if (v !== SIM.volume_amostra_uL) { this.avisar('aviso', 'A amostra leva 50 µL. Gire a micropipeta.'); return false; }
      this.cubetas = [...this.cubetas, { tipo: 'amostra', volume: v, c: this.massa('amostra', v), nominal: 0, fator: 1, minutos: null, a: null }];
      this.depois(suja, '50 µL da amostra e 750 µL de água.');
    } else if (t === 'diluir') {
      const fator = SIM.tubo_uL / v;
      if (v === SIM.tubo_uL) { this.avisar('aviso', 'Com 200 µL não sobra lugar para a água: a amostra ficaria igual.'); return false; }
      // o resto da ponteira cai no tubo de 200 µL; dele saem 50 µL para a cubeta
      const noTubo = this.massa('amostra', v) / SIM.tubo_uL;
      const c = noTubo * SIM.volume_amostra_uL * (1 + SIM.erro_pipeta * normal(this.aleatorio));
      this.ponteira = 'diluida';
      this.cubetas = [...this.cubetas.filter((x) => x.tipo !== 'diluida'), { tipo: 'diluida', volume: v, c, nominal: 0, fator, minutos: null, a: null }];
      this.minutos = null;
      this.depois(suja, `Amostra diluída ${fmt(fator, fator % 1 ? 1 : 0)} vezes, e 50 µL dela na cubeta. Falta o reagente.`);
    } else {
      this.avisar('aviso', 'Nada a pipetar agora.');
      return false;
    }
    this.conferir();
    return true;
  }
  pipetarResto() {
    if (this.tarefa !== 'serie') return;
    for (const v of SIM.padroes_uL) if (!this.padroes.some((c) => c.volume === v)) { this.volume = v; this.pipetar(); }
  }

  // ---------- corante e tempo ----------
  prever(p: 'azul' | 'castanho') { this.previsao = p; }
  get motivoSemReagente(): string | null {
    if (!this.montada) return 'Monte antes os cinco padrões e a amostra, para todas esperarem o mesmo tempo.';
    if (!this.semCorante.length) return 'Todas as cubetas já têm corante.';
    if (this.previsao === null) return 'Antes, escolha: com mais proteína, que cor fica?';
    return null;
  }
  porReagente(): boolean {
    const m = this.motivoSemReagente;
    if (m) { this.avisar('erro', m); return false; }
    const primeira = this.minutos === null && !this.diluida;
    for (const c of this.semCorante) c.minutos = 0;
    this.minutos = 0;
    this.avisar('certo', primeira ? `${this.previsao === 'azul' ? 'Isso.' : 'Não foi dessa vez.'} Quanto mais proteína, mais azul. A cor ainda está subindo.` : 'Corante na amostra diluída. Espere a cor de novo.');
    this.conferir();
    return true;
  }
  /** o relógio só anda para a frente */
  esperar(min: number) {
    if (this.minutos === null || min <= this.minutos) return;
    const antes = this.minutos;
    this.minutos = Math.min(SIM.tempo_max_min, Math.round(min));
    for (const c of this.cubetas) if (c.minutos !== null && c.a === null) c.minutos = this.minutos;
    if (antes < ESPERA && this.minutos >= ESPERA) this.avisar('certo', `${this.minutos} minutos: a cor já se firmou.`);
    this.conferir();
  }

  // ---------- aparelho ----------
  ajustarLambda(nm: number) {
    if (nm === this.lambdaNm) return;
    if (this.cubetas.some((c) => c.a !== null)) { this.avisar('aviso', 'Trocar o comprimento de onda no meio da série misturaria leituras diferentes.'); return; }
    this.lambdaNm = nm;
    this.zeroFeito = this.brancoFeito = false;
    if (nm === SIM.lambda_nm) this.avisar('certo', '595 nm: a luz laranja que o corante azul retém.');
    this.conferir();
  }
  fazerZero() {
    this.zeroFeito = true;
    this.avisar('certo', '0% T ajustado: sem cubeta, nenhuma luz chega ao detector.');
    this.conferir();
  }
  trocarBranco(t: 'reagente' | 'agua') {
    if (this.cubetas.some((c) => c.a !== null)) { this.avisar('aviso', 'As leituras já usam este branco. Descarte as cubetas para trocar.'); return; }
    this.tipoBranco = t;
    this.brancoFeito = false;
    this.avisar(t === 'agua' ? 'aviso' : 'certo', t === 'agua' ? 'Branco só com água: a cor do reagente não será descontada.' : 'Branco com água e reagente.');
  }
  fazerBranco() {
    if (this.lambdaNm !== SIM.lambda_nm) { this.avisar('erro', 'Ajuste antes o comprimento de onda para 595 nm.'); return; }
    if (!this.zeroFeito) { this.avisar('erro', 'Faça antes o 0% T, sem cubeta.'); return; }
    if (this.tipoBranco === 'reagente' && this.minutos === null) { this.avisar('erro', 'O branco também leva reagente. Junte o corante primeiro.'); return; }
    this.brancoFeito = true;
    if (this.tipoBranco === 'agua') { this.erro('brancoAgua'); this.avisar('aviso', '100% T com água pura. A cor do próprio reagente vai aparecer em todas as leituras.'); }
    else this.avisar('certo', '100% T com água e reagente. Daqui em diante só a proteína conta.');
    this.conferir();
  }
  motivoSemLeitura(c: Cubeta | undefined): string | null {
    if (!c) return 'Escolha uma cubeta.';
    if (c.minutos === null) return 'Falta o reagente nesta cubeta.';
    if (!this.aparelhoPronto) return 'Zere o aparelho em 595 nm antes de ler.';
    if (c.a !== null) return 'Esta cubeta já foi lida.';
    return null;
  }
  ler(k: number): boolean {
    const c = this.cubetas[k];
    const m = this.motivoSemLeitura(c);
    if (m) { this.avisar('erro', m); return false; }
    c.a = lida(absorbancia(c.c, c.minutos!) + (this.tipoBranco === 'agua' ? SIM.a_branco_agua : 0), this.aleatorio);
    this.ultima = c;
    if (c.minutos! < ESPERA) { this.erro('cedo'); this.avisar('aviso', `Lida aos ${c.minutos} min: a cor ainda subia, e A = ${fmt(c.a, 3)} ficou baixo.`); }
    else if (c.tipo === 'padrao') this.avisar('certo', `${fmt(c.nominal, 0)} µg/mL: A = ${fmt(c.a, 3)}.`);
    else this.avisar('certo', `${c.tipo === 'amostra' ? 'Amostra' : 'Amostra diluída'}: A = ${fmt(c.a, 3)}.`);
    this.conferir();
    if (c.tipo === 'diluida' && this.reta && !this.naFaixa(c)) this.avisar('aviso', c.a > this.reta.a + this.reta.b * 25 ? 'Ainda acima do último padrão. Dilua mais.' : 'Diluiu demais: ficou abaixo do primeiro padrão.');
    return true;
  }
  lerTodas() { this.cubetas.forEach((c, k) => { if (!this.motivoSemLeitura(c)) this.ler(k); }); }

  // ---------- reta ----------
  moverPonta(a: number) { if (!this.reta) this.ponta = Math.round(Math.min(1.35, Math.max(0.1, a)) * 100) / 100; }
  marcarReta() {
    const m = this.ajuste;
    if (!m || !this.lidas || this.reta) return;
    const certa = m.a + m.b * 25;
    if (Math.abs(this.ponta / certa - 1) > SIM.tolerancia_reta) { this.avisar('aviso', `Os padrões ainda ficam ${this.ponta < certa ? 'acima' : 'abaixo'} da reta. Traga a ponta para ${this.ponta < certa ? 'cima' : 'baixo'}.`); return; }
    this.reta = m;
    this.ponta = certa;
    if (m.r2 < SIM.r2_min) this.avisar('aviso', `R² = ${fmt(m.r2, 3)}: um padrão está fora da reta. Procure o que houve com ele ou refaça a série.`);
    else this.avisar('certo', `A = ${fmt(m.a, 3)} + ${fmt(m.b, 4)}·c, com R² = ${fmt(m.r2, 4)}.`);
    this.conferir();
  }

  // ---------- leitura na reta ----------
  moverMarca(c: number) { if (!this.resultado) this.marca = Math.round(Math.min(60, Math.max(0, c)) * 10) / 10; }
  marcarLeitura() {
    const c = this.alvo, r = this.reta;
    if (!r || !c || c.a === null || this.resultado) return;
    const dif = r.a + r.b * this.marca - c.a;
    if (Math.abs(dif) > SIM.tolerancia_leitura_A) { this.avisar('aviso', `A reta ainda está ${dif < 0 ? 'abaixo' : 'acima'} da amostra. Leve o marcador para a ${dif < 0 ? 'direita' : 'esquerda'}.`); return; }
    const x = (c.a - r.a) / r.b;
    this.marca = x;
    if (!this.naFaixa(c)) {
      this.erro('extrapolar');
      this.extrapolado = noFrasco(x, c.fator);
      this.avisar('erro', `Aqui não há padrão que sustente a reta. Ela daria ${fmt(this.extrapolado, 2)} mg/mL. ${x > 25 ? 'Dilua a amostra e compare.' : 'Dilua menos.'}`);
      return;
    }
    this.resultado = { c: x, mg_mL: noFrasco(x, c.fator), fator: c.fator };
    this.avisar('certo', `${fmt(x, 1)} µg/mL na cubeta, × 20 × ${fmt(c.fator, c.fator % 1 ? 1 : 0)} = ${fmt(this.resultado.mg_mL, 2)} mg/mL no frasco.`);
    this.conferir();
  }

  // ---------- resíduo e recomeço ----------
  destinar(destino: string) {
    if (!this.resultado) { this.avisar('erro', 'Termine a conta antes de descartar as cubetas.'); return; }
    if (destino === 'pia') { this.erro('pia'); this.avisar('erro', 'Na pia, não: há ácido fosfórico, metanol e corante.'); return; }
    if (destino !== 'aquoso') { this.avisar('erro', 'É quase tudo água com ácido: use a bombona de ácidos e bases aquosos.'); return; }
    this.destino = destino;
    this.avisar('certo', 'Cubetas recolhidas. Resto de azul no vidro sai com álcool.');
    this.conferir();
  }
  private limpo() {
    return { ponteira: null, cubetas: [], previsao: null, minutos: null, tipoBranco: 'reagente' as const, zeroFeito: false, brancoFeito: false, ultima: null, ponta: 0.45, reta: null, marca: 4, resultado: null, extrapolado: null, erros: [] };
  }
  /** joga a série na bombona e volta aos padrões; a BSA diluída continua valendo */
  novasCubetas() {
    Object.assign(this, this.limpo());
    this.etapa = Math.min(this.etapa, ETAPAS.findIndex((e) => e.id === 'serie'));
    this.avisar('certo', 'Cubetas e ponteira novas; as anteriores foram para a bombona.');
    this.conferir();
  }
  recomecar() {
    this.geracao++;
    Object.assign(this, { ...this.limpo(), etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, volume: 100, padraoPronto: false, lambdaNm: 450, destino: null });
  }

  // ---------- demonstração ----------
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'padrao', executar: () => { this.girarPipeta(SIM.diluir_uL); this.pipetar(); } },
      { id: 'ponteira', executar: () => this.trocarPonteira() },
      { id: 'serie', executar: () => this.pipetarResto() },
      { id: 'amostra', executar: () => { this.trocarPonteira(); this.girarPipeta(SIM.volume_amostra_uL); this.pipetar(); } },
      { id: 'reagente', executar: () => { this.prever('azul'); this.porReagente(); } },
      { id: 'esperar', executar: () => this.esperar(ESPERA) },
      { id: 'aparelho', executar: () => { this.ajustarLambda(SIM.lambda_nm); this.fazerZero(); this.fazerBranco(); } },
      { id: 'ler', executar: () => this.lerTodas() },
      { id: 'reta', executar: () => { const m = this.ajuste; if (m) this.moverPonta(m.a + m.b * 25); this.marcarReta(); } },
      { id: 'diluir', executar: () => { this.girarPipeta(50); this.pipetar(); this.porReagente(); } },
      { id: 'reler', executar: () => { this.esperar(ESPERA); this.lerTodas(); } },
      { id: 'resultado', executar: () => { const c = this.alvo, r = this.reta; if (c?.a != null && r) this.moverMarca((c.a - r.a) / r.b); this.marcarLeitura(); } },
      { id: 'residuos', executar: () => this.destinar('aquoso') },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
