// ============================================================
// fluoreto-ise.svelte.ts — o MOTOR da bancada A-6a em 3D:
// fluoreto em água com eletrodo íon-seletivo de LaF₃ (reta E × log c, TISAB, pH, Al³⁺).
// A química vem de src/lab/modelos/fluoreto-ise.ts; os números, de src/data/lab/fluoreto-ise.json (revisao: ia).
// Molde de código: ferro-fenantrolina.svelte.ts (A-4) e titulacao-acido-base.svelte.ts (A-2).
// ============================================================
import d from '../../data/lab/fluoreto-ise.json';
import { geradorAleatorio } from '../modelos/instrumento';
import {
  ajustarReta, detalheDaCelula, emJanelaDePh, erroPct, lerNaReta, PADROES, potencialFinal, potencialNoTempo, SIM, tempoEstavel,
  type AjustePh, type Bequer, type Detalhe, type Diluente, type PontoCal, type Reta, type Solucao,
} from '../modelos/fluoreto-ise';

export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export { SIM };

export interface Etapa { id: string; titulo: string; instrucao: string }
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas (links do PubChem nos rótulos) e confirme óculos, jaleco e luvas. Use béquer de plástico: o fluoreto ataca o vidro.' },
  { id: 'previsao', titulo: 'Prever antes de medir', instrucao: 'Com 100 vezes mais fluoreto na solução, o potencial do eletrodo sobe ou cai? E quanto?' },
  { id: 'padroes', titulo: 'Calibrar com 3 padrões', instrucao: 'Para cada padrão (0,1; 1,0 e 10 mg/L): 25 mL no béquer, 25 mL de TISAB, agitação, eletrodo mergulhado; espere estabilizar e anote o potencial.' },
  { id: 'reta', titulo: 'Ajustar a reta', instrucao: 'Ajuste E × log c pelos 3 pontos. A inclinação de um eletrodo bom fica perto de −59 mV por década (ânion: negativa).' },
  { id: 'sem', titulo: 'Amostra sem TISAB', instrucao: 'A amostra (água de poço) tem Al³⁺. Meça 25 mL dela diluídos 1:1 com ÁGUA, sem TISAB, e anote o potencial.' },
  { id: 'com', titulo: 'Amostra com TISAB', instrucao: 'Esvazie e enxágue o béquer e meça de novo a amostra, agora diluída 1:1 com TISAB.' },
  { id: 'resultado', titulo: 'Comparar e adotar', instrucao: 'Leia o teor na reta nas duas medidas, compare com o verdadeiro e escolha qual resultado adotaria.' },
  { id: 'residuos', titulo: 'Destinar os resíduos', instrucao: 'Arraste as soluções com fluoreto à bombona de fluoretos e a sobra de ácido ou base (se usou) à de aquosos. Nada vai à pia.' },
];

export const TRATAMENTOS = [
  { id: 'fluoretos', nome: 'Bombona de fluoretos aquosos' },
  { id: 'aquosos', nome: 'Bombona de ácidos e bases aquosos' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const TRATAMENTO_CERTO: Record<string, string> = { medidas: 'fluoretos', ajuste: 'aquosos' };
export const RESIDUOS_EXIGIDOS = d.residuos.itens;

export const NOMES_ERROS: Record<string, string> = {
  semTisab: 'adotou o resultado sem TISAB (Al³⁺ prendeu F⁻ e a força iônica não bateu)',
  phFora: 'anotou com pH fora de 5–8',
  instavel: 'anotou antes de a leitura estabilizar',
};
export type Previsao = 'sobe118' | 'cai118' | 'cai59';
const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
const VAZIO: Bequer = { solucao: null, diluente: 'nenhum', ajuste: 'nenhum' };

export interface Resultado { reta: Reta; cSem: number; cCom: number; erroSem: number; erroCom: number }

export class BancadaFluoreto {
  modo = $state<Modo>('tutorial');
  geracao = $state(0);
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<{ tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null>(null);

  fichasLidas = $state(false);
  previsao = $state<Previsao | null>(null);
  bequer = $state<Bequer>({ ...VAZIO });
  agitando = $state(false);
  imerso = $state(false);
  /** segundos desde que o eletrodo entrou ou a solução mudou */
  tempo = $state(0);
  /** potencial de onde a leitura parte (o do que o eletrodo media antes) */
  private ePrev = $state(0);
  cal = $state<(number | null)[]>([null, null, null]);
  eSem = $state<number | null>(null);
  eCom = $state<number | null>(null);
  reta = $state<Reta | null>(null);
  resultado = $state<Resultado | null>(null);
  adocao = $state<'sem' | 'com' | null>(null);
  sobraAjuste = $state(false);
  residuos = $state<Record<string, string>>({});
  erros = $state<string[]>([]);
  private ruido = $state(0);

  private aleatorio: () => number;
  constructor(semente = 2026) { this.aleatorio = geradorAleatorio(semente); }

  // ---------- estado derivado ----------
  get cheio() { return this.bequer.solucao !== null; }
  get pronto() { return this.bequer.solucao !== null && this.bequer.diluente !== 'nenhum'; }
  get volume_mL() { return this.bequer.solucao === null ? 0 : SIM.volume_alicota_mL + (this.bequer.diluente === 'nenhum' ? 0 : SIM.volume_diluente_mL); }
  get detalhe(): Detalhe | null { return this.cheio ? detalheDaCelula(this.bequer) : null; }
  get eFinal(): number | null { return this.cheio ? potencialFinal(this.bequer) : null; }
  /** E que o visor mostra agora (null = eletrodo fora da solução) */
  get eNoVisor(): number | null {
    const ef = this.eFinal;
    if (!this.imerso || ef === null) return null;
    return Math.round((potencialNoTempo(this.ePrev, ef, this.tempo, this.agitando) + this.ruido) * 10) / 10;
  }
  get estavel(): boolean { return this.imerso && this.tempo >= tempoEstavel(this.agitando); }
  get nCal() { return this.cal.filter((x) => x !== null).length; }

  // ---------- etapas ----------
  get atual(): Etapa { return ETAPAS[Math.min(this.etapa, ETAPAS.length - 1)]; }
  get concluido() { return this.etapa >= ETAPAS.length; }
  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'previsao': return this.previsao !== null;
      case 'padroes': return this.nCal === PADROES.length;
      case 'reta': return this.reta !== null;
      case 'sem': return this.eSem !== null;
      case 'com': return this.eCom !== null;
      case 'resultado': return this.resultado !== null && this.adocao !== null;
      case 'residuos': return RESIDUOS_EXIGIDOS.every((i) => (i.id === 'ajuste' && !this.sobraAjuste) || this.residuos[i.id] === TRATAMENTO_CERTO[i.id]);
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
    this.avisar('certo', 'Anotado. A revelação vem quando você ajustar a reta.');
    this.conferir();
  }

  // ---------- o béquer ----------
  /** a próxima leitura parte de onde a atual estava; o tempo zera e sorteia o ruído */
  private recomecarLeitura() {
    const ef = this.eFinal;
    if (this.imerso && ef !== null) this.ePrev = potencialNoTempo(this.ePrev, ef, this.tempo, this.agitando);
    this.tempo = 0;
    this.ruido = (this.aleatorio() - 0.5) * 2 * SIM.ruido_mV;
  }
  /** 25 mL da solução no béquer limpo */
  colocarSolucao(s: Solucao) {
    if (this.cheio) { this.avisar('erro', 'Já há solução no béquer. Esvazie e enxágue antes de trocar.'); return; }
    this.bequer = { solucao: s, diluente: 'nenhum', ajuste: 'nenhum' };
    this.recomecarLeitura();
    this.avisar('certo', `25 mL ${s === 'amostra' ? 'da amostra' : `do padrão de ${fmt(PADROES.find((p) => p.id === s)!.mgL, 1)} mg/L`} no béquer.`);
  }
  juntarDiluente(dil: Diluente) {
    if (!this.cheio) { this.avisar('erro', 'Ponha primeiro a solução no béquer.'); return; }
    if (this.bequer.diluente !== 'nenhum') { this.avisar('aviso', 'O béquer já foi diluído 1:1.'); return; }
    this.bequer = { ...this.bequer, diluente: dil };
    this.recomecarLeitura();
    this.avisar('certo', dil === 'tisab' ? 'TISAB 1:1: força iônica fixa, pH ≈ 5,5 e Al³⁺/Fe³⁺ presos ao citrato.' : '25 mL de água desionizada (sem TISAB): a diluição é a mesma, mas só a diluição.');
  }
  ajustarPh(a: Exclude<AjustePh, 'nenhum'>) {
    if (!this.cheio) { this.avisar('erro', 'Ponha primeiro a solução no béquer.'); return; }
    this.bequer = { ...this.bequer, ajuste: a };
    this.recomecarLeitura();
    this.sobraAjuste = true;
    this.avisar('aviso', a === 'acido' ? 'Gotas de HNO₃: o pH desce. Abaixo de 5 o F⁻ vira HF, que o eletrodo não vê.' : 'Gotas de NaOH: o pH sobe. Acima de 8 o OH⁻ também responde no cristal.');
  }
  ligarAgitacao(on: boolean) { this.agitando = on; }
  imergirEletrodo(on: boolean) {
    if (on === this.imerso) return;
    if (on && !this.cheio) { this.avisar('erro', 'Sem solução no béquer: o eletrodo mediria o ar.'); return; }
    this.imerso = on;
    if (on) this.recomecarLeitura();
  }
  /** esvazia, enxágua com água desionizada e seca: pronto para outra solução */
  limparBequer() {
    if (this.eNoVisor !== null) this.ePrev = this.eNoVisor;
    this.imerso = false;
    this.bequer = { ...VAZIO };
    this.tempo = 0;
    this.mensagem = null;
  }
  /** passa o tempo (s); a tela chama a cada meio segundo enquanto o eletrodo está mergulhado */
  passarTempo(dt: number) { if (this.imerso) this.tempo += dt; }
  esperarEstabilizar() { if (this.imerso) this.tempo = Math.max(this.tempo, tempoEstavel(this.agitando)); }

  // ---------- anotar ----------
  anotar() {
    const eV = this.eNoVisor;
    const det = this.detalhe;
    if (eV === null || !det) { this.avisar('erro', 'Mergulhe o eletrodo numa solução para ler.'); return; }
    if (!this.pronto) { this.avisar('erro', 'Dilua 1:1 (TISAB ou água) antes de anotar: padrões e amostra precisam estar na mesma proporção.'); return; }
    if (!this.estavel) this.erro('instavel');
    if (!emJanelaDePh(det.pH)) this.erro('phFora');
    const s = this.bequer.solucao!;
    const ok = this.estavel;
    if (s !== 'amostra') {
      const k = PADROES.findIndex((p) => p.id === s);
      const lista = [...this.cal];
      lista[k] = eV;
      this.cal = lista;
      this.reta = null;
      this.avisar(ok ? 'certo' : 'aviso', ok ? `Anotado: ${fmt(eV, 1)} mV.` : `Anotado ${fmt(eV, 1)} mV, mas a leitura ainda andava: espere estabilizar (≈ 5 τ).`);
    } else if (this.bequer.diluente === 'tisab') {
      this.eCom = eV;
      this.avisar(ok ? 'certo' : 'aviso', `Amostra com TISAB: ${fmt(eV, 1)} mV.`);
    } else {
      this.eSem = eV;
      this.avisar(ok ? 'certo' : 'aviso', `Amostra sem TISAB: ${fmt(eV, 1)} mV.`);
    }
    this.resultado = null;
    this.adocao = null;
    this.conferir();
  }

  // ---------- reta e resultado ----------
  ajustarRetaCal() {
    if (this.nCal < PADROES.length) { this.avisar('erro', `Faltam ${PADROES.length - this.nCal} padrão(ões) para a reta.`); return; }
    const pts: PontoCal[] = PADROES.map((p, k) => ({ mgL: p.mgL, E: this.cal[k] as number }));
    this.reta = ajustarReta(pts);
    const r = this.reta;
    this.avisar(r.m < 0 ? 'certo' : 'aviso', `Reta: E = ${fmt(r.b, 1)} ${r.m < 0 ? '−' : '+'} ${fmt(Math.abs(r.m), 1)}·log c, R² = ${fmt(r.r2, 4)}; ${fmt(r.eficienciaPct, 1)}% da inclinação de Nernst.`);
    this.conferir();
  }
  calcular() {
    if (!this.reta || this.eSem === null || this.eCom === null) { this.avisar('erro', 'Faltam a reta e as duas leituras da amostra.'); return; }
    const cSem = lerNaReta(this.reta, this.eSem);
    const cCom = lerNaReta(this.reta, this.eCom);
    this.resultado = { reta: this.reta, cSem, cCom, erroSem: erroPct(cSem), erroCom: erroPct(cCom) };
    const r = this.resultado;
    this.avisar(r.erroCom < SIM.erro_aceitavel_pct ? 'certo' : 'aviso', `Sem TISAB: ${fmt(cSem, 2)} mg/L (erro ${fmt(r.erroSem, 0)}%). Com TISAB: ${fmt(cCom, 2)} mg/L (erro ${fmt(r.erroCom, 1)}%). Verdadeiro: ${fmt(SIM.cx_verdadeiro_mg_L, 2)} mg/L.`);
  }
  adotar(m: 'sem' | 'com') {
    if (!this.resultado) { this.avisar('erro', 'Calcule os teores primeiro.'); return; }
    this.adocao = m;
    if (m === 'sem') {
      this.erro('semTisab');
      this.avisar('aviso', 'Sem TISAB o Al³⁺ prende parte do F⁻ e a força iônica difere da dos padrões: o teor sai errado. Adote a medida com TISAB.');
    } else this.avisar('certo', 'Boa escolha: com TISAB a amostra e os padrões têm o mesmo meio.');
    this.conferir();
  }
  /** a previsão certa é "cai ≈ 118 mV" se a reta tem inclinação negativa de ~59 mV/década */
  get previsaoCerta(): boolean | null {
    const r = this.reta;
    if (!r || this.previsao === null) return null;
    const real: Previsao = r.m > 0 ? 'sobe118' : Math.abs(r.m) < 45 ? 'cai59' : 'cai118';
    return real === this.previsao;
  }

  // ---------- resíduos ----------
  destinar(id: string, tratamento: string) {
    this.residuos = { ...this.residuos, [id]: tratamento };
    this.mensagem = tratamento === TRATAMENTO_CERTO[id] ? null : { tipo: 'aviso', texto: 'Esse destino não serve: soluções com fluoreto vão à bombona de fluoretos (nunca acidificar forte); ácido e base de ajuste, à de aquosos; nada vai à pia.' };
    this.conferir();
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, previsao: null,
      bequer: { ...VAZIO }, agitando: false, imerso: false, tempo: 0, ePrev: 0, ruido: 0,
      cal: [null, null, null], eSem: null, eCom: null, reta: null, resultado: null, adocao: null, sobraAjuste: false, residuos: {}, erros: [],
    });
  }

  // ---------- modo demonstração ----------
  /** uma solução do começo ao fim: béquer limpo, diluente, agitação, eletrodo, espera e anotação */
  private rodar(s: Solucao, dil: Diluente) {
    this.limparBequer();
    this.colocarSolucao(s);
    this.juntarDiluente(dil);
    this.ligarAgitacao(true);
    this.imergirEletrodo(true);
    this.esperarEstabilizar();
    this.anotar();
  }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const g: { id: string; executar: () => void }[] = [];
    const add = (id: string, ...fs: (() => void)[]) => g.push({ id, executar: () => fs.forEach((f) => f()) });
    add('fichas', () => this.lerFichas());
    add('previsao', () => this.prever('cai118'));
    add('padroes', ...PADROES.map((p) => () => this.rodar(p.id, 'tisab')));
    add('reta', () => this.ajustarRetaCal());
    add('sem', () => this.rodar('amostra', 'agua'));
    add('com', () => this.rodar('amostra', 'tisab'));
    add('resultado', () => this.calcular(), () => this.adotar('com'));
    add('residuos', () => this.limparBequer(), () => this.destinar('medidas', TRATAMENTO_CERTO.medidas));
    return g;
  }
  roteiroDemonstracao(): (() => void)[] {
    return this.roteiroNarrado().map((x) => x.executar);
  }
}
