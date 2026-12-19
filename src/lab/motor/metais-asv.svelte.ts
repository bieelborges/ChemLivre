// ============================================================
// metais-asv.svelte.ts — o MOTOR da bancada A-6b em 3D:
// Cd²⁺, Pb²⁺ e Cu²⁺ em água por DPASV, com purga de N₂, deposição, repouso, varredura e adição de padrão.
// A química vem de src/lab/modelos/metais-asv.ts; os números, de src/data/lab/metais-asv.json (revisao: ia).
// Molde de código: fluoreto-ise.svelte.ts (A-6a).
// ============================================================
import d from '../../data/lab/metais-asv.json';
import { geradorAleatorio } from '../modelos/instrumento';
import {
  calcularTeores, medirAlturas, METAIS, o2Depois, SIM, voltamograma, type Corrida, type TeorMetal,
} from '../modelos/metais-asv';

export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export { SIM };
export type Valvula = 'fechada' | 'borbulha' | 'cobertor';
export type Previsao = 'dobra' | 'igual' | 'menos';

export interface Etapa { id: string; titulo: string; instrucao: string }
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas (links do PubChem nos rótulos) e confirme óculos, jaleco e luvas. Cd, Pb e Hg são tóxicos: nada vai à pia.' },
  { id: 'previsao', titulo: 'Prever antes de medir', instrucao: 'Se você dobrar o tempo de deposição, o pico dobra, fica igual ou cresce menos?' },
  { id: 'montar', titulo: 'Montar a célula', instrucao: 'Ponha 25 mL de amostra na célula, junte o eletrólito suporte (KNO₃) e feche a tampa com os três eletrodos.' },
  { id: 'purgar', titulo: 'Purgar com N₂', instrucao: 'Abra o N₂ em borbulhamento por vários minutos até o O₂ cair abaixo de 10%; depois passe a válvula para o cobertor (gás só sobre a solução).' },
  { id: 'corridas', titulo: '3 corridas: amostra e 2 adições', instrucao: 'Para cada corrida: agitação ligada e deposição (mesmo tempo sempre), repouso de 30 s sem agitar, varredura anódica. Entre corridas, adicione o padrão misto e purgue de novo.' },
  { id: 'resultado', titulo: 'Reta de adição de padrão', instrucao: 'Para cada metal, ajuste altura × concentração adicionada: o teor é b/m. Compare com o verdadeiro.' },
  { id: 'residuos', titulo: 'Destinar os resíduos', instrucao: 'Arraste a solução da célula à bombona de metais pesados e o mercúrio ao frasco selado. Nada vai à pia.' },
];

export const TRATAMENTOS = [
  { id: 'metais', nome: 'Bombona de metais pesados aquosos' },
  { id: 'mercurio', nome: 'Frasco selado de mercúrio' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const TRATAMENTO_CERTO: Record<string, string> = { medidas: 'metais', mercurio: 'mercurio' };
export const RESIDUOS_EXIGIDOS = d.residuos.itens;

export const NOMES_ERROS: Record<string, string> = {
  semPurga: 'varreu com O₂ ainda na solução (sem purga suficiente)',
  mudouDeposicao: 'mudou o tempo de deposição entre as corridas',
  varreduraAgitada: 'varreu com agitação ou N₂ borbulhando',
  semRepouso: 'varreu sem os 30 s de repouso',
};
const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');

export class BancadaMetais {
  modo = $state<Modo>('tutorial');
  geracao = $state(0);
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<{ tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null>(null);

  fichasLidas = $state(false);
  previsao = $state<Previsao | null>(null);
  amostra = $state(false);
  eletrolito = $state(false);
  eletrodos = $state(false);
  valvula = $state<Valvula>('fechada');
  /** fração de O₂ dissolvido que resta (1 = saturado de ar) */
  o2 = $state(1);
  agitando = $state(false);
  tdep = $state<number>(SIM.tempo_inicial_s);
  depositado = $state(false);
  repousou = $state(false);
  nAdic = $state(0);
  corridas = $state<Corrida[]>([]);
  ultima = $state<Corrida | null>(null);
  resultado = $state<TeorMetal[] | null>(null);
  hgUsado = $state(false);
  residuos = $state<Record<string, string>>({});
  erros = $state<string[]>([]);

  private aleatorio: () => number;
  constructor(semente = 2026) { this.aleatorio = geradorAleatorio(semente); }

  // ---------- estado derivado ----------
  get celulaPronta() { return this.amostra && this.eletrolito && this.eletrodos; }
  get purgado() { return this.o2 <= SIM.o2_limite; }
  get volume_mL() { return this.amostra ? SIM.volume_celula_mL + SIM.volume_adicao_mL * this.nAdic : 0; }
  get serieCompleta() { return [0, 1, 2].every((k) => this.corridas.some((c) => c.k === k)); }
  get corridaDaVez() { return this.corridas.some((c) => c.k === this.nAdic); }

  // ---------- etapas ----------
  get atual(): Etapa { return ETAPAS[Math.min(this.etapa, ETAPAS.length - 1)]; }
  get concluido() { return this.etapa >= ETAPAS.length; }
  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'previsao': return this.previsao !== null;
      case 'montar': return this.celulaPronta;
      case 'purgar': return this.purgado && this.valvula === 'cobertor';
      case 'corridas': return this.serieCompleta;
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
    this.avisar('certo', 'Anotado. A revelação vem quando você tiver as três corridas.');
    this.conferir();
  }
  /** o pico é proporcional ao tempo de deposição no modelo (Inst5 p. 590): "dobra" é a resposta certa */
  get previsaoCerta(): boolean | null {
    return this.previsao === null || this.resultado === null ? null : this.previsao === 'dobra';
  }

  // ---------- montar a célula ----------
  colocarAmostra() {
    if (this.amostra) { this.avisar('aviso', 'A amostra já está na célula.'); return; }
    this.amostra = true;
    this.avisar('certo', '25,0 mL de amostra na célula.');
  }
  juntarEletrolito() {
    if (!this.amostra) { this.avisar('erro', 'Ponha primeiro a amostra na célula.'); return; }
    if (this.eletrolito) { this.avisar('aviso', 'O eletrólito já foi junto.'); return; }
    this.eletrolito = true;
    this.avisar('certo', 'KNO₃ dissolvido: o excesso de eletrólito suporte tira a migração e reduz a queda ôhmica.');
    this.conferir();
  }
  fecharCelula() {
    if (!this.amostra) { this.avisar('erro', 'Sem solução na célula.'); return; }
    this.eletrodos = true;
    this.hgUsado = true;
    this.avisar('certo', 'Tampa fechada: trabalho (Hg), referência Ag/AgCl e contra-eletrodo de Pt mergulhados, e o capilar de N₂.');
    this.conferir();
  }

  // ---------- N₂ ----------
  ajustarValvula(v: Valvula) {
    this.valvula = v;
    this.mensagem = null;
    this.conferir();
  }
  /** purga de 60 s: só funciona com o N₂ borbulhando dentro da célula fechada */
  purgar() {
    if (!this.celulaPronta) { this.avisar('erro', 'Monte e feche a célula antes de purgar.'); return; }
    if (this.valvula !== 'borbulha') { this.avisar('erro', 'Abra o N₂ em borbulhamento para tirar o O₂ da solução.'); return; }
    this.o2 = o2Depois(this.o2, SIM.passo_purga_s);
    this.avisar(this.purgado ? 'certo' : 'aviso', this.purgado ? `O₂ residual ≈ ${fmt(this.o2 * 100, 0)}%: passe a válvula para o cobertor.` : `O₂ residual ≈ ${fmt(this.o2 * 100, 0)}%: continue purgando.`);
    this.conferir();
  }

  // ---------- programa de potencial ----------
  ligarAgitacao(on: boolean) { this.agitando = on; }
  escolherTdep(t: number) {
    if (this.depositado) { this.avisar('erro', 'A deposição desta corrida já foi feita.'); return; }
    this.tdep = t;
    this.mensagem = this.corridas.length > 0 && t !== this.corridas[0].tdepS ? { tipo: 'aviso', texto: `Na 1ª corrida você usou ${this.corridas[0].tdepS} s: com ${t} s a adição de padrão deixa de valer.` } : null;
  }
  depositar() {
    if (!this.celulaPronta) { this.avisar('erro', 'Monte e feche a célula antes.'); return; }
    if (this.depositado) { this.avisar('aviso', 'Já depositou: faça o repouso e a varredura.'); return; }
    if (this.corridaDaVez) { this.avisar('erro', 'Esta concentração já foi medida: adicione o padrão para a próxima corrida.'); return; }
    if (!this.agitando) { this.avisar('erro', 'Ligue a agitação: sem ela o metal chega devagar ao eletrodo e a deposição fica irreprodutível.'); return; }
    this.depositado = true;
    this.repousou = false;
    this.avisar('certo', `Deposição a −1,0 V por ${this.tdep} s: o metal se reduz e se acumula no mercúrio.`);
  }
  repousar() {
    if (!this.depositado) { this.avisar('erro', 'Faça antes a deposição.'); return; }
    this.agitando = false;
    this.repousou = true;
    this.avisar('certo', 'Repouso de 30 s sem agitar: a convecção parou e a concentração no amálgama se uniformiza.');
  }
  varrer() {
    if (!this.depositado) { this.avisar('erro', 'Sem deposição não há o que redissolver.'); return; }
    const ruidosa = this.agitando || this.valvula === 'borbulha';
    if (!this.repousou) this.erro('semRepouso');
    if (ruidosa) this.erro('varreduraAgitada');
    if (!this.purgado) this.erro('semPurga');
    if (this.corridas.length > 0 && this.tdep !== this.corridas[0].tdepS) this.erro('mudouDeposicao');
    const v = voltamograma({ k: this.nAdic, tdepS: this.tdep, deposicaoAgitada: true, o2: this.o2, repousou: this.repousou, agitadaNaVarredura: ruidosa }, this.aleatorio);
    const c: Corrida = { k: this.nAdic, tdepS: this.tdep, alturas: medirAlturas(v), v };
    this.corridas = [...this.corridas.filter((x) => x.k !== c.k), c];
    this.ultima = c;
    this.depositado = false;
    this.repousou = false;
    this.resultado = null;
    const a = c.alturas;
    this.avisar(!this.purgado || ruidosa || !this.repousou ? 'aviso' : 'certo', `Varredura anódica: Cd ${fmt(a.cd, 2)} µA · Pb ${fmt(a.pb, 2)} µA · Cu ${fmt(a.cu, 2)} µA${this.purgado && !ruidosa && this.repousou ? '.' : ' (condições ruins: confira O₂, repouso e agitação).'}`);
    this.conferir();
  }
  adicionarPadrao() {
    if (!this.celulaPronta) { this.avisar('erro', 'Monte a célula primeiro.'); return; }
    if (this.depositado) { this.avisar('erro', 'Termine a corrida (repouso e varredura) antes de adicionar.'); return; }
    if (!this.corridaDaVez) { this.avisar('erro', 'Meça primeiro a corrida desta concentração.'); return; }
    if (this.nAdic >= SIM.n_adicoes) { this.avisar('aviso', `Já foram as ${SIM.n_adicoes} adições previstas.`); return; }
    this.nAdic++;
    this.o2 = Math.min(1, this.o2 + SIM.o2_apos_adicao);
    this.avisar('aviso', `+${fmt(SIM.volume_adicao_mL, 3)} mL do padrão misto (${SIM.padrao_misto_ppb} µg/L). Abrir a célula deixou entrar O₂: purgue de novo.`);
  }

  // ---------- resultado ----------
  calcular() {
    if (!this.serieCompleta) { this.avisar('erro', 'Faltam corridas: amostra, +1 e +2 adições.'); return; }
    this.resultado = calcularTeores(this.corridas);
    const r = this.resultado;
    const pior = Math.max(...r.map((x) => x.erroPct));
    this.avisar(pior < SIM.erro_aceitavel_pct ? 'certo' : 'aviso', r.map((x) => `${METAIS.find((m) => m.id === x.id)!.simbolo}: ${fmt(x.ppb, 1)} µg/L (erro ${fmt(x.erroPct, 1)}%)`).join(' · '));
    this.conferir();
  }

  // ---------- resíduos ----------
  destinar(id: string, tratamento: string) {
    this.residuos = { ...this.residuos, [id]: tratamento };
    this.mensagem = tratamento === TRATAMENTO_CERTO[id] ? null : { tipo: 'aviso', texto: 'Esse destino não serve: a solução com Cd, Pb e Cu vai à bombona de metais pesados; o mercúrio, ao frasco selado; nada vai à pia.' };
    this.conferir();
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, previsao: null,
      amostra: false, eletrolito: false, eletrodos: false, valvula: 'fechada', o2: 1, agitando: false, tdep: SIM.tempo_inicial_s,
      depositado: false, repousou: false, nAdic: 0, corridas: [], ultima: null, resultado: null, hgUsado: false, residuos: {}, erros: [],
    });
  }

  // ---------- modo demonstração ----------
  private purgaCompleta(passos: number) {
    this.ajustarValvula('borbulha');
    for (let k = 0; k < passos; k++) this.purgar();
    this.ajustarValvula('cobertor');
  }
  private corrida() {
    this.ligarAgitacao(true);
    this.depositar();
    this.repousar();
    this.varrer();
  }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const g: { id: string; executar: () => void }[] = [];
    const add = (id: string, ...fs: (() => void)[]) => g.push({ id, executar: () => fs.forEach((f) => f()) });
    add('fichas', () => this.lerFichas());
    add('previsao', () => this.prever('dobra'));
    add('montar', () => this.colocarAmostra(), () => this.juntarEletrolito(), () => this.fecharCelula());
    add('purgar', () => this.purgaCompleta(5));
    add('corridas', () => this.corrida(), () => { this.adicionarPadrao(); this.purgaCompleta(4); this.corrida(); }, () => { this.adicionarPadrao(); this.purgaCompleta(4); this.corrida(); });
    add('resultado', () => this.calcular());
    add('residuos', ...RESIDUOS_EXIGIDOS.map((i) => () => this.destinar(i.id, TRATAMENTO_CERTO[i.id])));
    return g;
  }
  roteiroDemonstracao(): (() => void)[] {
    return this.roteiroNarrado().map((x) => x.executar);
  }
}
