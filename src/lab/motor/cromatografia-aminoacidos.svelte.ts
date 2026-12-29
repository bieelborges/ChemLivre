// ============================================================
// cromatografia-aminoacidos.svelte.ts — o MOTOR da cromatografia em papel: aplicar, enrolar sem encostar, correr,
// revelar com ninidrina e calor, medir com a régua e identificar. Modelo em src/lab/modelos/cromatografia-papel.ts.
// ============================================================
import d from '../../data/lab/cromatografia-aminoacidos.json';
import { fmt } from '../formato';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { AA, FOLHA, RAIAS, distancia, manchas, rf, subida } from '../modelos/cromatografia-papel';

export const SIM = d.simulacao;
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas e calce as luvas. Elas protegem você e também a folha.' },
  { id: 'riscar', titulo: 'Riscar a base', instrucao: 'Risque a lápis a linha de base, a 1,5 cm da borda. Tinta de caneta subiria com o eluente.' },
  { id: 'aplicar', titulo: 'Aplicar', instrucao: 'Uma gota pequena em cada marca. Deixe secar e repita: mancha pequena e concentrada.' },
  { id: 'prever', titulo: 'Prever', instrucao: 'Quem vai subir mais? Pense em quem prefere o butanol e em quem prefere a água.' },
  { id: 'enrolar', titulo: 'Enrolar', instrucao: 'Feche a folha em cilindro e grampeie com um vão entre as bordas.' },
  { id: 'cuba', titulo: 'Montar a cuba', instrucao: 'Ponha o eluente abaixo da linha de base e, depois, a folha. Tampe.' },
  { id: 'correr', titulo: 'Correr', instrucao: 'Espere o eluente chegar à linha de cima e tire a folha.' },
  { id: 'revelar', titulo: 'Revelar', instrucao: 'Seque, borrife a ninidrina e aqueça. Sem calor, nada aparece.' },
  { id: 'medir', titulo: 'Medir', instrucao: 'Suba a régua pela folha. Ela lê cada mancha por onde passa.' },
  { id: 'identificar', titulo: 'Identificar', instrucao: 'Compare a mancha do desconhecido com as dos padrões, na mesma folha.' },
  { id: 'residuos', titulo: 'Recolher', instrucao: 'O eluente é orgânico e não tem cloro. A folha tem ninidrina.' },
];
export const NOMES_ERROS: Record<string, string> = {
  dedo: 'papel tocado sem luva (digitais roxas)', mergulhada: 'linha de base dentro do eluente (amostras lavadas)', encostou: 'bordas encostadas (frente torta)',
  frio: 'ninidrina sem calor (nada apareceu)', cedo: 'folha tirada antes da linha (manchas juntas)', troca: 'desconhecido confundido com outro padrão', destino: 'resíduo no destino errado',
};
export const DESTINOS = [{ id: 'organicos', nome: 'Orgânicos sem cloro' }, { id: 'solidos', nome: 'Sólidos' }, { id: 'pia', nome: 'Pia' }] as const;

export class BancadaCroma extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  luvas = $state(false);
  digital = $state(false);
  riscado = $state(false);
  gotas = $state<number[]>(Array(RAIAS).fill(0));
  previsao = $state<string | null>(null);
  /** 0 = folha aberta; 1 = bordas sobrepostas */
  fecho = $state(0);
  grampo = $state(false);
  nivel = $state(0);
  t = $state(0);
  naCuba = $state(false);
  tirada = $state(false);
  seca = $state(false);
  borrifada = $state(false);
  aquecendo = $state(false);
  cor = $state(0);
  regua = $state(0);
  medidas = $state<(number | null)[]>(Array(RAIAS).fill(null));
  resposta = $state<string | null>(null);
  fora = $state<string[]>([]);
  erros = $state<string[]>([]);
  /** cada folha nova traz outro desconhecido e outro fator de corrida */
  folhaN = $state(0);

  // ---------- estado derivado ----------
  get quem() { return SIM.desconhecidos[this.folhaN % 5]; }
  get fator() { return SIM.fatores[this.folhaN % 5]; }
  get frente() { return subida(this.t); }
  get toca() { return this.grampo && this.fecho >= SIM.fecho_toca; }
  get lavada() { return this.t > 0 && this.nivel >= FOLHA.base; }
  get pronta() { return this.riscado && this.gotas.every((g) => g > 1); }
  get folha() { return { gotas: this.gotas, quem: this.quem, fator: this.fator, f: this.frente, toca: this.toca, lavada: this.lavada, cor: this.cor }; }
  get marcas() { return manchas(this.folha); }
  get medidos() { return this.medidas.filter((m) => m !== null).length; }
  rfDe(i: number) { const m = this.medidas[i]; return m === null ? null : Math.round(rf(m, this.frente) * 100) / 100; }
  get acertou() { return this.resposta === AA[this.quem].id; }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas && (this.luvas || this.riscado);
      case 'riscar': return this.riscado;
      case 'aplicar': return this.pronta;
      case 'prever': return this.previsao !== null;
      case 'enrolar': return this.grampo;
      case 'cuba': return this.naCuba || this.tirada;
      case 'correr': return this.tirada;
      case 'revelar': return this.cor >= 1;
      case 'medir': return this.medidos === RAIAS;
      case 'identificar': return this.acertou;
      case 'residuos': return this.fora.length === 2;
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }
  private nao(texto: string) { this.avisar('aviso', texto); return false; }
  private feito(texto: string, tipo: Mensagem['tipo'] = 'certo') { this.avisar(tipo, texto); this.conferir(); return true; }
  private livre(): boolean { return this.fichasLidas || this.nao('Antes, leia as fichas.'); }
  /** mexer no papel: sem luva, deixa digital */
  private tocar(): boolean {
    if (!this.livre()) return false;
    if (!this.luvas) { if (this.modo !== 'livre') return this.nao('Calce as luvas: o suor tem aminoácidos e marcaria o papel.'); this.digital = true; this.erro('dedo'); }
    return true;
  }

  // ---------- preparar ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  calcar(): boolean {
    if (!this.livre()) return false;
    this.luvas = !this.luvas;
    if (this.luvas) return this.feito('Luvas calçadas.');
    this.mensagem = null;
    return true;
  }
  riscar(): boolean {
    if (this.riscado) return this.nao('A linha já está lá.');
    if (!this.tocar()) return false;
    this.riscado = true;
    return this.feito('Linha a 1,5 cm e seis marcas: cinco padrões e um desconhecido.');
  }
  aplicar(i: number): boolean {
    if (!this.riscado) return this.nao('Risque a linha de base antes.');
    if (this.grampo || this.t > 0) return this.nao('A folha já saiu da mesa.');
    if (this.gotas[i] > 1) return this.nao('Duas gotas bastam: mais que isso, a mancha se espalha.');
    if (this.gotas[i] === 1 && this.gotas.some((g) => g === 0)) return this.nao('Deixe esta secar e aplique as outras.');
    if (!this.tocar()) return false;
    this.gotas = this.gotas.map((g, j) => (j === i ? g + 1 : g));
    const n = this.gotas.filter((g) => g > 0).length;
    if (this.pronta) return this.feito('Seis amostras no papel, e nada para ver: são incolores.');
    this.avisar('certo', n < RAIAS ? `${n} de ${RAIAS}.` : this.gotas.every((g) => g === 1) ? 'Secou. Agora, a segunda gota em cada uma.' : `Segunda gota: ${this.gotas.filter((g) => g > 1).length} de ${RAIAS}.`);
    return true;
  }
  repetir(): boolean {
    if (this.gotas.some((g) => g === 0)) return this.nao('Falta a primeira gota em alguma marca.');
    if (!this.tocar()) return false;
    this.gotas = this.gotas.map(() => 2);
    return this.feito('Seis amostras no papel, e nada para ver: são incolores.');
  }
  prever(id: string): boolean {
    if (this.previsao || this.tirada) return false;
    this.previsao = id;
    return this.feito('Anotado. O papel responde no fim.');
  }
  fechar(v: number): boolean {
    if (this.grampo) return false;
    if (!this.pronta && this.modo !== 'livre') return this.nao('Aplique as amostras antes de enrolar.');
    if (v > 0 && this.fecho === 0 && !this.tocar()) return false;
    this.fecho = Math.max(0, Math.min(1, v));
    return true;
  }
  grampear(): boolean {
    if (this.grampo) return false;
    if (this.fecho < SIM.fecho_bom[0]) return this.nao('Aberta demais: a folha encostaria na parede da cuba.');
    if (this.fecho >= SIM.fecho_toca) { if (this.modo !== 'livre') return this.nao('As bordas se tocam: o eluente subiria pela emenda. Deixe um vão.'); this.erro('encostou'); }
    this.grampo = true;
    return this.feito(this.toca ? 'Grampeada, com as bordas encostadas. Veja o que a frente faz.' : 'Grampeada, com um vão entre as bordas.', this.toca ? 'aviso' : 'certo');
  }

  // ---------- correr ----------
  nivelar(cm: number): boolean {
    if (!this.livre() || this.naCuba || this.tirada) return false;
    this.nivel = Math.max(0, Math.min(SIM.nivel_max_cm, cm));
    return true;
  }
  porFolha(): boolean {
    if (this.naCuba || this.tirada) return this.nao('A folha já correu.');
    if (!this.grampo) return this.nao('Enrole e grampeie a folha antes.');
    if (this.nivel < SIM.nivel_bom_cm[0]) return this.nao('Falta eluente na cuba.');
    if (this.nivel > SIM.nivel_bom_cm[1]) { if (this.modo !== 'livre') return this.nao(`Com ${fmt(this.nivel, 1)} cm, o eluente ${this.nivel >= FOLHA.base ? 'cobre' : 'quase cobre'} a linha de base, a 1,5 cm. Tire um pouco.`); if (this.nivel >= FOLHA.base) this.erro('mergulhada'); }
    if (!this.tocar()) return false;
    this.naCuba = true;
    return this.feito(this.nivel >= FOLHA.base ? 'A linha de base ficou submersa: as amostras se dissolvem na cuba.' : 'Folha de pé, cuba tampada. O eluente já sobe.', this.nivel >= FOLHA.base ? 'erro' : 'certo');
  }
  tirar(): boolean {
    if (!this.naCuba) return this.nao('A folha não está na cuba.');
    if (this.frente < 9.7) { if (this.modo !== 'livre') return this.nao(`O eluente está a ${fmt(this.frente, 1)} cm. Espere a linha dos 10.`); if (this.frente < 1) return this.nao('Mal começou.'); this.erro('cedo'); }
    this.naCuba = false;
    this.tirada = true;
    return this.feito(`Frente marcada a lápis: ${fmt(this.frente, 1)} cm. O papel parece vazio.`);
  }
  secar(): boolean {
    if (!this.tirada) return this.nao('A folha ainda não correu.');
    if (this.seca) return this.nao('Já está seca.');
    this.seca = true;
    return this.feito('Seca, e ainda em branco.');
  }
  borrifar(): boolean {
    if (!this.tirada) return this.nao('A folha ainda não correu.');
    if (!this.seca) return this.nao('Seque antes: molhada, a mancha escorre.');
    if (this.borrifada) return this.nao('Já tem ninidrina.');
    this.borrifada = true;
    return this.feito('Ninidrina no papel. Nada ainda: falta calor.');
  }
  aquecer(): boolean {
    if (!this.seca) return this.secar();
    if (!this.borrifada) return this.nao('Falta a ninidrina.');
    if (this.cor >= 1) return this.nao('A cor já saiu toda.');
    this.aquecendo = !this.aquecendo;
    this.mensagem = null;
    return true;
  }

  // ---------- ler ----------
  /** a régua lê toda mancha entre a posição antiga e a nova */
  mover(y: number): boolean {
    if (!this.tirada) return this.nao('Primeiro, corra e revele a folha.');
    if (this.cor < 1) { if (this.modo === 'livre') this.erro('frio'); return this.nao('Não há mancha para medir. A cor só vem com ninidrina e calor.'); }
    if (this.lavada) return this.nao('As amostras foram embora no eluente. Recomece com menos eluente.');
    const de = this.regua, ate = Math.max(0, Math.min(this.frente, y));
    this.regua = ate;
    const nova = this.medidas.map((m, i) => { const D = distancia(i, this.folha); return m === null && D >= Math.min(de, ate) - 0.05 && D <= Math.max(de, ate) + 0.05 ? Math.round(D * 10) / 10 : m; });
    if (nova.some((m, i) => m !== this.medidas[i])) {
      this.medidas = nova;
      if (this.medidos === RAIAS) return this.feito('Seis manchas lidas. Qual padrão ficou na altura do desconhecido?');
    }
    return true;
  }
  identificar(id: string): boolean {
    if (this.rfDe(5) === null) return this.nao('Meça o desconhecido antes.');
    this.resposta = id;
    const i = AA.findIndex((a) => a.id === id), r = this.rfDe(5)!, p = this.rfDe(i);
    if (!this.acertou) { this.erro('troca'); return this.nao(`${AA[i].nome}: ${p === null ? 'não medida' : fmt(p, 2)}. Desconhecido: ${fmt(r, 2)}. Procure um mais perto.`); }
    const topo = this.previsao === 'leu' ? ' E a leucina subiu mais, como você previu.' : this.previsao ? ' Quem subiu mais foi a leucina.' : '';
    return this.feito(`${AA[i].nome}: ${fmt(p!, 2)} e ${fmt(r, 2)}, na mesma folha.${topo}`);
  }
  descartar(item: 'eluente' | 'folha', destino: string): boolean {
    if (!this.acertou || this.fora.includes(item)) return this.nao('Não há o que recolher aí ainda.');
    if (destino !== (item === 'eluente' ? 'organicos' : 'solidos')) {
      this.erro('destino');
      this.avisar('erro', item === 'folha' ? 'A folha é um sólido com ninidrina: recipiente de sólidos.' : destino === 'pia' ? 'Na pia, não: butanol é inflamável.' : 'O eluente é líquido orgânico sem cloro: outra bombona.');
      return false;
    }
    this.fora = [...this.fora, item];
    return this.feito(this.fora.length === 2 ? 'Tudo recolhido.' : item === 'eluente' ? 'Eluente nos orgânicos. Falta a folha.' : 'Folha nos sólidos. Falta o eluente.');
  }

  /** passagem do tempo: eluente subindo e cor surgindo */
  passar(dt: number) {
    if (this.naCuba) {
      const antes = this.frente;
      this.t = Math.min(SIM.corrida_min, this.t + dt * SIM.min_por_s);
      if (antes < 10 && this.t >= SIM.corrida_min) this.avisar('certo', 'O eluente chegou à linha. Tire a folha.');
    }
    if (this.aquecendo) {
      this.cor = Math.min(1, this.cor + dt / SIM.calor_s);
      if (this.cor >= 1) { this.aquecendo = false; this.feito(this.lavada ? 'Quase nada: as amostras ficaram na cuba.' : this.digital ? 'Roxo! As manchas e também a sua digital.' : 'Roxo! Seis manchas que ninguém via.', this.lavada || this.digital ? 'aviso' : 'certo'); }
    }
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, folhaN: this.fichasLidas ? this.folhaN + 1 : this.folhaN, fichasLidas: false, luvas: false, digital: false, riscado: false, gotas: Array(RAIAS).fill(0),
      previsao: null, fecho: 0, grampo: false, nivel: 0, t: 0, naCuba: false, tirada: false, seca: false, borrifada: false, aquecendo: false, cor: 0, regua: 0, medidas: Array(RAIAS).fill(null), resposta: null, fora: [], erros: [],
    });
  }

  // ---------- demonstração ----------
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const ate = (f: () => boolean) => { for (let i = 0; i < 2000 && !f(); i++) this.passar(0.05); };
    return [
      { id: 'fichas', executar: () => { this.lerFichas(); if (!this.luvas) this.calcar(); } },
      { id: 'riscar', executar: () => { this.riscar(); } },
      { id: 'aplicar', executar: () => { for (let i = 0; i < RAIAS; i++) this.aplicar(i); this.repetir(); } },
      { id: 'prever', executar: () => { this.prever('leu'); } },
      { id: 'enrolar', executar: () => { this.fechar(0.9); this.grampear(); } },
      { id: 'cuba', executar: () => { this.nivelar(0.9); this.porFolha(); } },
      { id: 'correr', executar: () => { ate(() => this.frente >= 10); this.tirar(); } },
      { id: 'revelar', executar: () => { this.secar(); this.borrifar(); this.aquecer(); ate(() => this.cor >= 1); } },
      { id: 'medir', executar: () => { this.mover(10); } },
      { id: 'identificar', executar: () => { this.identificar(AA[this.quem].id); } },
      { id: 'residuos', executar: () => { this.descartar('eluente', 'organicos'); this.descartar('folha', 'solidos'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
