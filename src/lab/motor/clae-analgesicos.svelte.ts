// ============================================================
// clae-analgesicos.svelte.ts — o MOTOR da bancada A-5 em 3D:
// comprimido (paracetamol, cafeína, AAS) → SPE C18 → CLAE-UV isocrática → curva externa de 3 níveis.
// A química vem de src/lab/modelos/clae-analgesicos.ts; os números, de src/data/lab/clae-analgesicos.json
// (escolhas didáticas, revisao: ia). O cromatograma é o resultado vivo: reage a φ, pH, pratos e ao que está injetado.
// Molde de código: ferro-fenantrolina.svelte.ts (A-4) e bancada.svelte.ts (Bancada 1).
// ============================================================
import d from '../../data/lab/clae-analgesicos.json';
import { geradorAleatorio, normal } from '../modelos/instrumento';
import {
  ANALITOS, cNoEluato, cPadrao, integrar, naFrente, posicoes, pressaoBar, PRESSAO_CORTE, resultadoDoAnalito, rsMinimo, SIM, curva, type Condicoes, type IdAnalito, type PicoMedido, type RetaAnalito,
} from '../modelos/clae-analgesicos';

export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export type FrascoInj = 'p1' | 'p2' | 'p3' | 'amostra';
export type Previsao = 'cedo' | 'tarde' | 'igual';
export type EstadoSPE = 'novo' | 'condicionado' | 'aplicado' | 'eluido';
export { SIM };

export interface Injecao { frasco: FrascoInj; cond: Condicoes; picos: PicoMedido[]; sujo: boolean }
export interface Etapa { id: string; titulo: string; instrucao: string }
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas (links do PubChem nos rótulos) e confirme óculos, jaleco e luvas. Acetonitrila e metanol são inflamáveis: nada vai à pia.' },
  { id: 'previsao', titulo: 'Prever antes de ligar', instrucao: 'Se você aumentar a % de acetonitrila na fase móvel, os picos saem mais cedo, mais tarde ou no mesmo tempo?' },
  { id: 'pesar', titulo: 'Pesar o comprimido', instrucao: 'Tare a balança e coloque o pó do comprimido até ≈ 600 mg (faixa 500–700 mg). Depois registre a massa.' },
  { id: 'extrair', titulo: 'Dissolver e avolumar', instrucao: 'Transfira o pó ao balão de 250 mL, dissolva e avolume: é o extrato de concentração conhecida.' },
  { id: 'spe', titulo: 'Limpar no cartucho (SPE)', instrucao: 'Três toques no cartucho C18, nesta ordem: condicionar, aplicar 0,5 mL do extrato e eluir com 5 mL.' },
  { id: 'filtrar', titulo: 'Filtrar e encher o vial', instrucao: 'Passe o eluato pelo filtro de 0,45 µm e encha o vial de injeção.' },
  { id: 'fasemovel', titulo: 'Preparar a fase móvel', instrucao: 'Escolha o pH do tampão (abaixo do pKa do AAS), desgaseifique e ligue a bomba. A fração de acetonitrila você ajusta depois, no botão do reservatório B.' },
  { id: 'injetar', titulo: 'Injetar padrões e amostra', instrucao: 'Com a válvula em LOAD, carregue a alça com cada frasco e gire para INJECT: padrões de 50%, 100% e 150% e depois a amostra. Mexa em φ e veja os picos andarem.' },
  { id: 'resultado', titulo: 'Quantificar', instrucao: 'Calcule a reta de cada composto e o teor do comprimido; compare com o declarado e com o verdadeiro.' },
  { id: 'residuos', titulo: 'Destinar os resíduos', instrucao: 'Arraste o efluente da fase móvel à bombona A (orgânicos) e o cartucho usado ao recipiente C (sólidos). Nada vai à pia.' },
];

export const TRATAMENTOS = [
  { id: 'organicos', nome: 'Bombona A (solventes orgânicos / fase móvel)' },
  { id: 'solidos', nome: 'Recipiente C (sólidos contaminados)' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const TRATAMENTO_CERTO: Record<string, string> = { efluente: 'organicos', cartucho: 'solidos' };
export const RESIDUOS_EXIGIDOS = d.residuos.itens;

export const NOMES_ERROS: Record<string, string> = {
  semCondicionar: 'cartucho aplicado sem condicionar (recuperação baixa)', semFiltro: 'extrato injetado sem filtrar (coluna suja, pressão sobe)',
  semDesgaseificar: 'fase móvel sem desgaseificar (espículas e áreas dispersas)', phAlto: 'pH acima do pKa do AAS (ânion sai na frente do solvente)',
  phiAlto: 'φ alto demais (picos coladas à frente / sobrepostos)', pressao: 'bomba desarmou por pressão alta',
};
const NIVEL: Record<'p1' | 'p2' | 'p3', number> = { p1: SIM.niveis_padrao[0], p2: SIM.niveis_padrao[1], p3: SIM.niveis_padrao[2] };
export const NOME_FRASCO: Record<FrascoInj, string> = { p1: 'padrão 50%', p2: 'padrão 100%', p3: 'padrão 150%', amostra: 'amostra (eluato)' };
const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
const arred = (x: number) => Math.round(x * 10) / 10;

export class BancadaClae {
  modo = $state<Modo>('tutorial');
  geracao = $state(0);
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<{ tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null>(null);

  fichasLidas = $state(false);
  previsao = $state<Previsao | null>(null);
  // preparo
  taraFeita = $state(false);
  massaNaBalanca = $state(0); // mg
  massaPesada = $state<number | null>(null); // mg registrada
  poNoBalao = $state(false);
  avolumado = $state(false);
  // SPE e vial
  spe = $state<EstadoSPE>('novo');
  speCondicionou = $state(false);
  filtrado = $state(false);
  vialCheio = $state(false);
  // fase móvel e bomba
  ph = $state<number | null>(null);
  desgaseificada = $state(false);
  bombaLigada = $state(false);
  phi = $state<number>(SIM.phi_inicial);
  // coluna e injeção
  sujo = $state(false);
  injecoesSujas = $state(0);
  valvula = $state<'load' | 'inject'>('load');
  alca = $state<FrascoInj | null>(null);
  ultima = $state<Injecao | null>(null);
  injecoes = $state<Injecao[]>([]);
  phiTocadoDepois = $state(false);
  // resultado
  resultado = $state<RetaAnalito[] | null>(null);
  residuos = $state<Record<string, string>>({});
  erros = $state<string[]>([]);

  private aleatorio: () => number;
  constructor(semente = 2026) { this.aleatorio = geradorAleatorio(semente); }

  // ---------- estado derivado ----------
  get leituraBalanca() { return this.taraFeita ? this.massaNaBalanca : this.massaNaBalanca + 38000; } // vidro de relógio ≈ 38 g
  get condicoes(): Condicoes { return { phi: this.phi, ph: this.ph ?? 7, nPratos: this.sujo ? SIM.n_pratos_sujo : SIM.n_pratos_filtrado }; }
  get pressao(): number { return pressaoBar(this.phi, this.sujo, this.injecoesSujas); }
  get desarmada() { return this.pressao > PRESSAO_CORTE; }
  get recuperacao() { return this.speCondicionou ? SIM.recuperacao_spe_ok : SIM.recuperacao_spe_sem_condicionar; }
  /** concentrações (µg/mL) do que está em cada frasco */
  concsDe(f: FrascoInj): Partial<Record<IdAnalito, number>> {
    const o: Partial<Record<IdAnalito, number>> = {};
    for (const a of ANALITOS) o[a.id as IdAnalito] = f === 'amostra' ? cNoEluato(a.id as IdAnalito, this.massaPesada ?? SIM.massa_comprimido_mg, this.recuperacao) : cPadrao(a.id as IdAnalito, NIVEL[f]);
    return o;
  }
  /** Cromatograma AO VIVO: o último frasco injetado, nas condições de AGORA (φ, pH, pratos). */
  get cromatograma() {
    const tMax = Math.min(SIM.janela_max_min, Math.max(8, Math.max(...posicoes(this.condicoes).map((p) => p.tR)) * 1.25));
    const concs = this.ultima ? this.concsDe(this.ultima.frasco) : null;
    return { tMax, pontos: curva(this.condicoes, concs, tMax, 360), picos: posicoes(this.condicoes) };
  }
  get rsAgora() { return rsMinimo(posicoes(this.condicoes)); }
  get picoNaFrente() { return posicoes(this.condicoes).some((p) => naFrente(p)); }
  get espiculas(): number[] { return this.bombaLigada && !this.desgaseificada ? [1.7, 3.6, 6.1, 9.4, 12.2] : []; }
  get nPadroes() { return this.injecoes.filter((i) => i.frasco !== 'amostra').length; }
  get cadernoCompleto() { return (['p1', 'p2', 'p3', 'amostra'] as FrascoInj[]).every((f) => this.injecoes.some((i) => i.frasco === f)); }
  injecaoDe(f: FrascoInj) { return this.injecoes.find((i) => i.frasco === f) ?? null; }
  get previsaoCerta(): boolean | null { return this.previsao === null || !this.phiTocadoDepois ? null : this.previsao === 'cedo'; }

  // ---------- etapas ----------
  get atual(): Etapa { return ETAPAS[Math.min(this.etapa, ETAPAS.length - 1)]; }
  get concluido() { return this.etapa >= ETAPAS.length; }
  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'previsao': return this.previsao !== null;
      case 'pesar': return this.massaPesada !== null;
      case 'extrair': return this.avolumado;
      case 'spe': return this.spe === 'eluido';
      case 'filtrar': return this.vialCheio;
      case 'fasemovel': return this.ph !== null && this.desgaseificada && this.bombaLigada;
      case 'injetar': return this.cadernoCompleto;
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
  prever(p: Previsao) {
    this.previsao = p;
    this.avisar('certo', 'Anotado. A resposta aparece quando você mexer na % de acetonitrila com um cromatograma na tela.');
    this.conferir();
  }

  // ---------- pesar e extrair ----------
  tararBalanca() { this.taraFeita = true; this.massaNaBalanca = 0; this.mensagem = null; }
  colherPo(deltaMg: number) {
    if (this.massaPesada !== null) { this.avisar('aviso', 'A massa já foi registrada. Recomece para pesar de novo.'); return; }
    if (!this.taraFeita) { this.avisar('erro', 'Tare a balança antes (o vidro de relógio pesa ≈ 38 g e entraria na conta).'); return; }
    this.massaNaBalanca = Math.max(0, arred(this.massaNaBalanca + deltaMg));
    const [lo, hi] = SIM.faixa_massa_mg;
    this.mensagem = this.massaNaBalanca > hi ? { tipo: 'aviso', texto: `Acima de ${hi} mg: o extrato ficaria concentrado demais. Retire um pouco.` } : null;
    if (this.massaNaBalanca < lo && this.massaNaBalanca > 0) this.mensagem = null;
  }
  registrarMassa() {
    const [lo, hi] = SIM.faixa_massa_mg;
    const m = this.massaNaBalanca;
    if (!this.taraFeita || m <= 0) { this.avisar('erro', 'Tare e coloque o pó antes de registrar.'); return; }
    if (m < lo || m > hi) { this.avisar('erro', `Fora da faixa ${lo}–${hi} mg (o comprimido tem ≈ ${SIM.massa_comprimido_mg} mg). Ajuste a massa.`); return; }
    this.massaPesada = m;
    this.avisar('certo', `Massa registrada: ${fmt(m, 1)} mg. O resultado final é corrigido pela massa pesada.`);
    this.conferir();
  }
  transferirPo() {
    if (this.massaPesada === null) { this.avisar('erro', 'Registre a massa do pó antes de transferi-lo.'); return; }
    this.poNoBalao = true;
    this.massaNaBalanca = 0;
    this.avisar('certo', 'Pó transferido ao balão de 250 mL.');
  }
  dissolverEAvolumar() {
    if (!this.poNoBalao) { this.avisar('erro', 'Transfira o pó ao balão primeiro.'); return; }
    this.avolumado = true;
    this.avisar('certo', 'Dissolvido e avolumado a 250,0 mL. O excipiente insolúvel fica em suspensão: por isso o SPE e o filtro.');
    this.conferir();
  }

  // ---------- SPE e vial ----------
  condicionarSPE() {
    if (!this.avolumado) { this.avisar('erro', 'Prepare o extrato antes do cartucho.'); return; }
    if (this.spe !== 'novo') { this.avisar('aviso', 'O cartucho já foi condicionado.'); return; }
    this.spe = 'condicionado';
    this.speCondicionou = true;
    this.avisar('certo', 'Metanol e depois água molham e abrem as cadeias C18: sem isso a fase seca repele a amostra aquosa.');
  }
  aplicarSPE() {
    if (!this.avolumado) { this.avisar('erro', 'Prepare o extrato antes do cartucho.'); return; }
    if (this.spe === 'aplicado' || this.spe === 'eluido') { this.avisar('aviso', 'A amostra já foi aplicada.'); return; }
    if (this.spe === 'novo') {
      this.erro('semCondicionar');
      this.avisar('aviso', 'Aplicado com a C18 seca: parte do analito passa direto. A recuperação vai cair para ≈ 60%; veja no resultado.');
    } else this.avisar('certo', '0,5 mL do extrato aplicados: os analitos ficam retidos na C18 e os sais e açúcares passam.');
    this.spe = 'aplicado';
  }
  eluirSPE() {
    if (this.spe !== 'aplicado') { this.avisar('erro', 'Aplique a amostra antes de eluir.'); return; }
    this.spe = 'eluido';
    this.avisar('certo', 'Eluição com 5 mL: os analitos saem concentrados e limpos (diluição final de 1:10 em relação ao 0,5 mL aplicado).');
    this.conferir();
  }
  filtrar() {
    if (this.spe !== 'eluido') { this.avisar('erro', 'Eluda o cartucho antes de filtrar.'); return; }
    this.filtrado = true;
    this.vialCheio = true;
    this.avisar('certo', 'Eluato filtrado (0,45 µm) e vial cheio.');
    this.conferir();
  }
  /** O erro: encher o vial sem passar pelo filtro. */
  encherVialDireto() {
    if (this.spe !== 'eluido') { this.avisar('erro', 'Eluda o cartucho antes.'); return; }
    this.vialCheio = true;
    this.filtrado = false;
    this.avisar('aviso', 'Vial cheio SEM filtrar: partículas vão para a coluna. Veja a pressão subir.');
    this.conferir();
  }

  // ---------- fase móvel ----------
  escolherPh(p: number) {
    this.ph = p;
    if (p > d.reagentes.limite_ph_silica.valor) this.avisar('erro', `pH acima de ${d.reagentes.limite_ph_silica.valor}: hidrólise dos siloxanos (Inst5, p. 655).`);
    else if (p > 3.48) { this.erro('phAlto'); this.avisar('aviso', `pH ${fmt(p, 1)} está acima do pKa do AAS (3,48): ele vira ânion e sai quase com o solvente.`); }
    else this.avisar('certo', `pH ${fmt(p, 1)} abaixo do pKa do AAS: ele fica neutro e retido.`);
    this.conferir();
  }
  desgaseificar() {
    this.desgaseificada = true;
    this.avisar('certo', 'Fase móvel desgaseificada: sem bolhas na bomba e na cela do detector.');
    this.conferir();
  }
  ligarBomba() {
    if (this.ph === null) { this.avisar('erro', 'Escolha o pH do tampão antes de ligar.'); return; }
    if (this.desarmada && this.sujo) { this.avisar('erro', 'A pressão está acima do corte: troque a pré-coluna entupida.'); return; }
    this.bombaLigada = true;
    if (!this.desgaseificada) { this.erro('semDesgaseificar'); this.avisar('aviso', 'Bomba ligada SEM desgaseificar: bolhas vão gerar espículas e áreas dispersas.'); }
    else this.avisar('certo', `Bomba ligada a ${fmt(SIM.vazao_mL_min, 1)} mL/min.`);
    this.conferir();
  }
  trocarPrecoluna() {
    this.sujo = false;
    this.injecoesSujas = 0;
    this.avisar('certo', 'Pré-coluna nova: pratos e pressão voltam ao normal (as áreas já anotadas ficam como estavam).');
  }
  ajustarPhi(novo: number) {
    const v = Math.min(SIM.phi_max, Math.max(SIM.phi_min, Math.round(novo * 100) / 100));
    if (v === this.phi) return;
    const antigo = this.phi;
    this.phi = v;
    if (this.ultima) {
      this.phiTocadoDepois = true;
      const p = posicoes(this.condicoes);
      const a = posicoes({ ...this.condicoes, phi: antigo });
      const i = p.findIndex((x) => x.id === 'aas');
      this.avisar(this.rsAgora < SIM.rs_linha_de_base || this.picoNaFrente ? 'aviso' : 'certo',
        `${fmt(v * 100, 0)}% de acetonitrila: o AAS sai em ${fmt(p[i].tR, 1)} min (era ${fmt(a[i].tR, 1)}). Resolução mínima ${fmt(this.rsAgora, 1)}.`);
    }
    if (v > 0.7) this.erro('phiAlto');
  }

  // ---------- injeção ----------
  carregarAlca(f: FrascoInj) {
    if (this.valvula !== 'load') { this.avisar('erro', 'Para carregar a alça a válvula precisa estar em LOAD.'); return; }
    if (f === 'amostra' && !this.vialCheio) { this.avisar('erro', 'A amostra ainda não está no vial (SPE e filtro).'); return; }
    this.alca = f;
    this.mensagem = null;
  }
  girarValvula(para: 'load' | 'inject') {
    if (para === 'load') { this.valvula = 'load'; this.mensagem = null; return; }
    if (this.valvula === 'inject') return;
    if (!this.alca) { this.avisar('erro', 'A alça está vazia: carregue um frasco em LOAD antes de injetar.'); return; }
    if (!this.bombaLigada) { this.avisar('erro', 'Ligue a bomba: sem fluxo a amostra não chega à coluna.'); return; }
    if (this.desarmada) { this.erro('pressao'); this.bombaLigada = false; this.avisar('erro', `Pressão de ${fmt(this.pressao, 0)} bar passou do corte (${PRESSAO_CORTE}): a bomba desarmou. A pré-coluna entupiu: troque-a.`); return; }
    this.valvula = 'inject';
    const f = this.alca;
    this.alca = null;
    const sujaEsta = f === 'amostra' && !this.filtrado;
    if (sujaEsta) { this.erro('semFiltro'); this.sujo = true; }
    const cond = this.condicoes;
    const ruido = this.desgaseificada ? SIM.ruido_area_rel : SIM.ruido_area_rel_bolhas;
    const picos = integrar(cond, this.concsDe(f), ruido, () => normal(this.aleatorio));
    const inj: Injecao = { frasco: f, cond, picos, sujo: this.sujo };
    this.ultima = inj;
    this.injecoes = [...this.injecoes.filter((i) => i.frasco !== f), inj];
    if (this.sujo) this.injecoesSujas++;
    this.resultado = null;
    const rs = rsMinimo(picos);
    if (this.picoNaFrente) this.erro('phAlto');
    if (cond.phi > 0.7) this.erro('phiAlto');
    this.avisar(rs < SIM.rs_linha_de_base || this.picoNaFrente ? 'aviso' : 'certo',
      `${NOME_FRASCO[f]}: Rs mínimo ${fmt(rs, 1)}${rs < SIM.rs_linha_de_base ? ' (abaixo de 1,5: áreas incluem parte do vizinho)' : ''}${this.picoNaFrente ? '; um pico saiu colado à frente do solvente' : ''}.`);
    this.conferir();
  }
  /** Atalho do modo demonstração: carrega e injeta um frasco. */
  injetar(f: FrascoInj) {
    this.girarValvula('load');
    this.carregarAlca(f);
    this.girarValvula('inject');
  }

  // ---------- resultado ----------
  calcular() {
    if (!this.cadernoCompleto) { this.avisar('erro', `Faltam injeções: ${4 - this.injecoes.length}.`); return; }
    const am = this.injecaoDe('amostra')!;
    const mp = this.massaPesada ?? SIM.massa_comprimido_mg;
    this.resultado = ANALITOS.map((a) => {
      const id = a.id as IdAnalito;
      const padr = (['p1', 'p2', 'p3'] as const).map((f) => ({ nivel: NIVEL[f], area: this.injecaoDe(f)!.picos.find((p) => p.id === id)!.area }));
      return resultadoDoAnalito(id, padr, am.picos.find((p) => p.id === id)!.area, mp);
    });
    const pior = Math.max(...this.resultado.map((r) => r.erroPct));
    this.avisar(pior < SIM.erro_aceitavel_pct ? 'certo' : 'aviso', `Maior erro em relação ao verdadeiro: ${fmt(pior, 1)}%. ${pior < SIM.erro_aceitavel_pct ? 'Dentro dos 5% que a bancada usa como meta.' : 'Veja nos erros o que pesou.'}`);
    this.conferir();
  }

  // ---------- resíduos ----------
  destinar(id: string, tratamento: string) {
    this.residuos = { ...this.residuos, [id]: tratamento };
    this.mensagem = tratamento === TRATAMENTO_CERTO[id] ? null : { tipo: 'aviso', texto: 'Esse destino não serve: fase móvel e sobras vão à bombona A (orgânicos); o cartucho e o filtro, ao recipiente C. Nada vai à pia.' };
    this.conferir();
  }

  recomecar() {
    this.geracao++;
    this.aleatorio = geradorAleatorio(2026);
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, previsao: null, taraFeita: false, massaNaBalanca: 0, massaPesada: null,
      poNoBalao: false, avolumado: false, spe: 'novo', speCondicionou: false, filtrado: false, vialCheio: false, ph: null, desgaseificada: false, bombaLigada: false,
      phi: SIM.phi_inicial, sujo: false, injecoesSujas: 0, valvula: 'load', alca: null, ultima: null, injecoes: [], phiTocadoDepois: false, resultado: null, residuos: {}, erros: [],
    });
  }

  // ---------- modo demonstração ----------
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const g: { id: string; executar: () => void }[] = [];
    const add = (id: string, ...fs: (() => void)[]) => g.push({ id, executar: () => fs.forEach((f) => f()) });
    add('fichas', () => this.lerFichas());
    add('previsao', () => this.prever('cedo'));
    add('pesar', () => this.tararBalanca(), () => this.colherPo(SIM.massa_comprimido_mg), () => this.registrarMassa());
    add('extrair', () => this.transferirPo(), () => this.dissolverEAvolumar());
    add('spe', () => this.condicionarSPE(), () => this.aplicarSPE(), () => this.eluirSPE());
    add('filtrar', () => this.filtrar());
    add('fasemovel', () => this.escolherPh(SIM.ph_ideal), () => this.desgaseificar(), () => this.ligarBomba());
    add('injetar', () => this.injetar('p1'), () => this.injetar('p2'), () => this.injetar('p3'), () => this.injetar('amostra'));
    add('resultado', () => this.calcular());
    add('residuos', ...RESIDUOS_EXIGIDOS.map((i) => () => this.destinar(i.id, TRATAMENTO_CERTO[i.id])));
    return g;
  }
  roteiroDemonstracao(): (() => void)[] { return this.roteiroNarrado().map((x) => x.executar); }
}
