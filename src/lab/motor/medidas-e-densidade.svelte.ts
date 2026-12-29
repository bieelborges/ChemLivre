// ============================================================
// medidas-e-densidade.svelte.ts — o MOTOR da bancada de medidas: comparar três vidrarias pela massa de água e
// identificar três cilindros de mesma massa pelo volume que deslocam. Modelo em src/lab/modelos/medidas-densidade.ts.
// ============================================================
import d from '../../data/lab/medidas-e-densidade.json';
import { fmt } from '../formato';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { RHO_AGUA, VIDRARIAS, densidadeTexto, leitura, rhoMetal, transferido, type Metal, type Vidraria } from '../modelos/medidas-densidade';

export const SIM = d.simulacao;
export const CILINDROS = SIM.cilindros as { id: Cil; metal: Metal; massa_g: number }[];
export type Cil = 'A' | 'B' | 'C';
export interface Medida { m: number; v1: number | null; v2: number | null }
export const ETAPAS: Etapa[] = [
  { id: 'prever', titulo: 'Prever', instrucao: 'Três vidrarias medem 10 mL de água. Em qual você confia mais?' },
  { id: 'tarar', titulo: 'Tarar', instrucao: 'Zere a balança com o béquer vazio no prato: ela passa a mostrar só a água.' },
  { id: 'agua', titulo: 'Medir a água', instrucao: 'Transfira 10 mL três vezes com cada vidraria. A massa conta o volume que saiu de verdade.' },
  { id: 'metais', titulo: 'Medir os metais', instrucao: 'Leia o nível com o olho na altura do menisco, mergulhe o cilindro inclinado, solte a bolha e leia de novo.' },
  { id: 'encaixar', titulo: 'Identificar', instrucao: 'Compare a sua densidade com a tabela e dê nome a cada cilindro.' },
  { id: 'guardar', titulo: 'Guardar', instrucao: 'Seque os cilindros. A água só tocou vidro e metal limpo: decida para onde ela vai.' },
];
export const NOMES_ERROS: Record<string, string> = {
  tara: 'água pesada sem tarar o béquer', paralaxe: 'menisco lido de cima ou de baixo', respingo: 'cilindro solto na vertical (água perdida)', bolha: 'leitura com bolha presa', nome: 'cilindro trocado', destino: 'água limpa no recipiente de resíduos',
};
export const DESTINOS = [{ id: 'pia', nome: 'Pia' }, { id: 'aquosos', nome: 'Aquosos' }] as const;
const VAZIO = (): Record<Vidraria, number[]> => ({ bequer: [], proveta: [], pipeta: [] });

export class BancadaMedidas extends MotorBancada {
  protected readonly etapas = ETAPAS;

  serie = $state(0);
  palpite = $state<Vidraria | null>(null);
  tarada = $state(false);
  /** massas lidas (g) por vidraria */
  massas = $state<Record<Vidraria, number[]>>(VAZIO());
  cil = $state<Cil | null>(null);
  medidas = $state<Partial<Record<Cil, Medida>>>({});
  olho = $state(4);
  inclina = $state(0);
  dentro = $state(false);
  bolha = $state(false);
  perdido = $state(0);
  casas = $state<number | null>(null);
  nomes = $state<Partial<Record<Cil, Metal>>>({});
  guardada = $state(false);
  erros = $state<string[]>([]);

  // ---------- estado derivado ----------
  get aguaPronta() { return VIDRARIAS.every((v) => this.massas[v.id].length >= 3); }
  get feitos() { return CILINDROS.filter((c) => this.medidas[c.id]?.v2 != null).length; }
  private indice(c: Cil) { return CILINDROS.findIndex((x) => x.id === c); }
  /** nível verdadeiro na proveta de 50 mL */
  get nivel() {
    const i = this.cil ? this.indice(this.cil) : 0, base = SIM.niveis_mL[this.serie % 3][i];
    if (!this.cil || !this.dentro) return base;
    const c = CILINDROS[i];
    return base + c.massa_g / rhoMetal(c.metal) + (this.bolha ? SIM.bolha_mL : 0) - this.perdido;
  }
  get lido() { return leitura(this.nivel, this.olho); }
  get atualCil() { return this.cil ? this.medidas[this.cil] ?? null : null; }
  /** o que falta com o cilindro da vez */
  get fase(): 'escolher' | 'ler1' | 'mergulhar' | 'ler2' {
    const m = this.atualCil;
    return !m || m.v2 !== null ? 'escolher' : m.v1 === null ? 'ler1' : !this.dentro ? 'mergulhar' : 'ler2';
  }
  volume(c: Cil) { const m = this.medidas[c]; return m && m.v1 !== null && m.v2 !== null ? Math.round((m.v2 - m.v1) * 10) / 10 : null; }
  densidade(c: Cil) { const V = this.volume(c); return V && V > 0 ? this.medidas[c]!.m / V : null; }
  densidadeTexto(c: Cil) { const V = this.volume(c); return V && V > 0 ? densidadeTexto(this.medidas[c]!.m, V) : '—'; }
  /** volume que saiu de verdade, pela massa e pela densidade da água */
  volumes(v: Vidraria) { return this.massas[v].map((m) => m / RHO_AGUA); }

  cumprida(id: string): boolean {
    switch (id) {
      case 'prever': return this.palpite !== null;
      case 'tarar': return this.tarada || this.massas.bequer.length + this.massas.proveta.length + this.massas.pipeta.length > 0;
      case 'agua': return this.aguaPronta;
      case 'metais': return this.feitos === 3;
      case 'encaixar': return CILINDROS.every((c) => this.nomes[c.id]);
      case 'guardar': return this.guardada;
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }
  private nao(texto: string) { this.avisar('aviso', texto); return false; }
  private feito(texto: string, tipo: Mensagem['tipo'] = 'certo') { this.avisar(tipo, texto); this.conferir(); return true; }
  private get guiado() { return this.modo !== 'livre'; }

  // ---------- água ----------
  prever(v: Vidraria): boolean {
    if (this.massas[v].length) return this.nao('Agora já há medidas: compare com elas.');
    this.palpite = v;
    return this.feito(`Seu palpite: ${VIDRARIAS.find((x) => x.id === v)!.nome.toLowerCase()}. A balança vai dizer.`);
  }
  tarar(): boolean {
    if (this.tarada) return this.nao('A balança já está zerada com o béquer.');
    if (this.palpite === null && this.guiado) return this.nao('Antes, o seu palpite.');
    this.tarada = true; this.massas = VAZIO();
    return this.feito('Zerada com o béquer no prato: 0,0000 g.');
  }
  /** transfere 10 mL uma vez */
  medir(v: Vidraria): boolean {
    if (!this.tarada) {
      if (this.guiado) return this.nao('Zere a balança com o béquer vazio.');
      this.erro('tara');
    }
    const n = this.massas[v].length;
    if (n >= 3) return this.nao('Já são três medidas com esta vidraria.');
    const m = Math.round((transferido(v, n, this.serie) * RHO_AGUA + (this.tarada ? 0 : SIM.massa_bequer_g)) * 1e4) / 1e4;
    this.massas = { ...this.massas, [v]: [...this.massas[v], m] };
    return this.feito(this.tarada ? `${fmt(m, 4)} g: saíram ${fmt(m / RHO_AGUA, 2)} mL.` : `${fmt(m, 4)} g: o béquer entrou na conta. Faltou tarar.`, this.tarada ? 'certo' : 'erro');
  }

  // ---------- metais ----------
  pegar(c: Cil): boolean {
    if (!this.aguaPronta && this.guiado) return this.nao('Antes, termine as medidas da água.');
    if (this.fase !== 'escolher') return this.nao(`Termine o cilindro ${this.cil}.`);
    if (this.medidas[c]?.v2 != null) return this.nao('Este já foi medido.');
    this.cil = c; this.dentro = this.bolha = false; this.perdido = 0; this.inclina = 0; this.olho = this.indice(c) % 2 ? -4 : 4;
    const m = CILINDROS[this.indice(c)].massa_g;
    this.medidas = { ...this.medidas, [c]: { m, v1: null, v2: null } };
    return this.feito(`Cilindro ${c}: ${fmt(m, 4)} g. Agora, o nível da água sem ele.`);
  }
  olhar(cm: number) { this.olho = Math.max(-SIM.olho_max_cm, Math.min(SIM.olho_max_cm, Math.round(cm * 10) / 10)); }
  /** escolhe com quantas casas anotar a leitura (a proveta tem traços de 1 em 1 mL) */
  escolherCasas(n: number): boolean {
    this.casas = n;
    if (n === 1) { this.avisar('certo', 'Isso: os traços dão o mL, e o décimo é estimado entre eles.'); return true; }
    return this.nao(n === 0 ? 'Dá para mais: entre dois traços, estime o décimo.' : 'Centésimos, não: os traços estão de 1 em 1 mL.');
  }
  anotar(): boolean {
    const f = this.fase;
    if (f !== 'ler1' && f !== 'ler2') return this.nao(f === 'mergulhar' ? 'Já anotado. Agora, mergulhe o cilindro.' : 'Escolha um cilindro primeiro.');
    if (this.casas !== 1) return this.nao('Antes: com quantas casas a escala deixa anotar?');
    const torto = Math.abs(this.olho) > SIM.olho_ok_cm;
    if (torto && this.guiado) return this.nao(this.olho > 0 ? 'Você olha de cima e lê a mais. Desça até as voltas virarem linhas.' : 'Você olha de baixo e lê a menos. Suba até as voltas virarem linhas.');
    if (f === 'ler2' && this.bolha) { if (this.guiado) return this.nao('Há uma bolha presa no cilindro: ela ocupa lugar. Bata de leve.'); this.erro('bolha'); }
    if (torto) this.erro('paralaxe');
    const c = this.cil!, m = this.medidas[c]!, L = this.lido;
    this.medidas = { ...this.medidas, [c]: f === 'ler1' ? { ...m, v1: L } : { ...m, v2: L } };
    if (f === 'ler1') return this.feito(`${fmt(L, 1)} mL sem o cilindro.`, torto ? 'aviso' : 'certo');
    return this.feito(`${fmt(L, 1)} mL: o cilindro ${c} ocupa ${fmt(this.volume(c)!, 1)} mL. Densidade ${this.densidadeTexto(c)} g/mL.`, torto ? 'aviso' : 'certo');
  }
  inclinar(g: number) { if (!this.dentro) this.inclina = Math.max(0, Math.min(45, Math.round(g))); }
  mergulhar(): boolean {
    if (this.fase !== 'mergulhar') return this.nao(this.fase === 'escolher' ? 'Escolha um cilindro primeiro.' : this.fase === 'ler1' ? 'Antes, leia e anote o nível.' : 'O cilindro já está na água.');
    const cai = this.inclina < SIM.inclina_min;
    if (cai) { if (this.guiado) return this.nao('Na vertical ele cai de uma vez e respinga. Incline a proveta.'); this.erro('respingo'); this.perdido = SIM.respingo_mL; }
    this.dentro = true; this.bolha = true; this.inclina = 0; this.olho = this.indice(this.cil!) % 2 ? 3.4 : -3.4;
    return this.feito(cai ? 'Respingou: parte da água saiu, e o nível vai mentir.' : 'Escorregou sem respingar. Mas ficou uma bolha presa nele.', cai ? 'erro' : 'aviso');
  }
  bater(): boolean {
    if (!this.dentro) return this.nao('Ainda não há cilindro na água.');
    if (!this.bolha) return this.nao('Nenhuma bolha presa.');
    this.bolha = false;
    return this.feito('A bolha soltou e subiu. Agora o nível é só do metal.');
  }

  // ---------- identificar e guardar ----------
  nomear(c: Cil, m: Metal): boolean {
    if (this.volume(c) === null) return this.nao(`Meça antes o cilindro ${c}.`);
    if (this.nomes[c]) return this.nao('Já identificado.');
    const certo = CILINDROS[this.indice(c)].metal === m;
    if (!certo) {
      this.erro('nome');
      this.avisar('erro', `${this.densidadeTexto(c)} g/mL está longe de ${fmt(rhoMetal(m), 2)}. Olhe a régua.`);
      return false;
    }
    this.nomes = { ...this.nomes, [c]: m };
    return this.feito(Object.keys(this.nomes).length === 3 ? 'Os três têm nome, sem riscar nem dissolver.' : `Cilindro ${c}: ${m}.`);
  }
  descartar(destino: string): boolean {
    if (!this.cumprida('encaixar') || this.guardada) return this.nao('Não há o que guardar agora.');
    if (destino !== 'pia') { this.erro('destino'); this.avisar('erro', 'É água limpa. Encher a bombona com ela só gera resíduo à toa.'); return false; }
    this.guardada = true;
    return this.feito('Água na pia, cilindros secos na bandeja.');
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, serie: this.serie + 1, palpite: null, tarada: false, massas: VAZIO(), cil: null, medidas: {}, olho: 4, inclina: 0, dentro: false, bolha: false, perdido: 0, casas: null, nomes: {}, guardada: false, erros: [],
    });
  }

  // ---------- demonstração ----------
  medirCilindro(c: Cil) {
    this.pegar(c); this.escolherCasas(1); this.olhar(0); this.anotar(); this.inclinar(40); this.mergulhar(); this.bater(); this.olhar(0); this.anotar();
  }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'prever', executar: () => { this.prever('pipeta'); } },
      { id: 'tarar', executar: () => { this.tarar(); } },
      { id: 'agua', executar: () => VIDRARIAS.forEach((v) => { for (let i = 0; i < 3; i++) this.medir(v.id); }) },
      { id: 'metais', executar: () => CILINDROS.forEach((c) => this.medirCilindro(c.id)) },
      { id: 'encaixar', executar: () => CILINDROS.forEach((c) => this.nomear(c.id, c.metal)) },
      { id: 'guardar', executar: () => { this.descartar('pia'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
