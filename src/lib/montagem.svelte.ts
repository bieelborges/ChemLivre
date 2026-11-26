// ============================================================
// montagem.svelte.ts — as REGRAS da montagem visual da molécula
// (etapas 2 e 3 do Montador), num lugar só. Os dois protótipos
// (A: desenho SVG; B: 3D com Threlte) usam esta mesma lógica:
// muda só o desenho, nunca a química.
// ".svelte.ts" permite usar $state aqui fora de um componente.
// ============================================================
import atomos from '../data/atomos-valencia.json';
import vsepr from '../data/vsepr.json';

export interface Exercicio {
  formula: string;
  central: string;
  ligante: string;
  n: number;
}
export type Ref = { tipo: 'central'; i: number } | { tipo: 'ligante'; j: number };
export interface Mensagem {
  tipo: 'erro' | 'certo';
  texto: string;
}

// ------------------------------------------------------------
// ARRANJO DE MENOR REPULSÃO (VSEPR): direções dos pares ao redor do
// átomo central, para cada número de pares. Vetores unitários (x, y, z),
// com y para cima. São resultados GEOMÉTRICOS (as posições mais afastadas
// possíveis), não medidas.
// ------------------------------------------------------------
type V3 = [number, number, number];
const r3 = Math.sqrt(3) / 2;
const DIRECOES: Record<number, V3[]> = {
  2: [[1, 0, 0], [-1, 0, 0]],
  3: [[0, 1, 0], [-r3, -0.5, 0], [r3, -0.5, 0]],
  4: [[0, 1, 0], [0.9428, -0.3333, 0], [-0.4714, -0.3333, 0.8165], [-0.4714, -0.3333, -0.8165]],
  // bipirâmide trigonal: 0 e 1 axiais; 2, 3 e 4 equatoriais
  5: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-0.5, 0, r3], [-0.5, 0, -r3]],
  // octaedro: 0 e 1 opostos (trans)
  6: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]],
};
// Onde ficam os PARES ISOLADOS (índices de DIRECOES), pelas regras do VSEPR:
// na bipirâmide, isolados vão para posições EQUATORIAIS (120° dos vizinhos,
// menos repulsão a 90°); no octaedro, dois isolados ficam OPOSTOS (trans).
const POSICOES_ISOLADOS: Record<number, number[]> = {
  2: [0, 1],
  3: [0, 1, 2],
  4: [0, 1, 2, 3],
  5: [2, 3, 4],
  6: [0, 1, 2],
};

/** Direções ideais de ligantes e pares isolados para AXₙEₘ. */
export function arranjoVSEPR(n: number, m: number): { ligantes: V3[]; isolados: V3[] } {
  const total = n + m;
  const dirs = DIRECOES[total];
  if (!dirs) return { ligantes: [], isolados: [] };
  const idxIso = POSICOES_ISOLADOS[total].slice(0, m);
  return {
    isolados: idxIso.map((k) => dirs[k]),
    ligantes: dirs.filter((_, k) => !idxIso.includes(k)),
  };
}

const subscrito = (f: string) => f.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);

export class Montagem {
  ex: Exercicio;
  /** elétrons de valência do átomo central (da etapa 1 / CRC) */
  V: number;
  /** elétrons de valência do ligante (para desenhar os pares dele) */
  Vligante: number;

  eletrons = $state(0); // elétrons do central já colocados
  ligantes = $state(0); // ligantes já colocados
  ligacoes = $state<{ i: number; j: number }[]>([]); // elétron i do central ligado ao ligante j
  isolados = $state<[number, number][]>([]); // pares isolados (dois elétrons do central)
  selecionado = $state<Ref | null>(null);
  mensagem = $state<Mensagem | null>(null);
  /** true depois do botão "Organizar pela repulsão" */
  organizado = $state(false);
  /** previsão do aluno sobre a polaridade (etapa 4) */
  previsao = $state<'polar' | 'apolar' | null>(null);

  constructor(ex: Exercicio) {
    this.ex = ex;
    this.V = atomos.elementos[ex.central as keyof typeof atomos.elementos].eletrons_valencia;
    this.Vligante = atomos.elementos[ex.ligante as keyof typeof atomos.elementos].eletrons_valencia;
  }

  get formula() {
    return subscrito(this.ex.formula);
  }

  // ---------- estado de cada peça ----------
  estadoEletron(i: number): 'livre' | 'ligado' | 'isolado' {
    if (this.ligacoes.some((l) => l.i === i)) return 'ligado';
    if (this.isolados.some((p) => p.includes(i))) return 'isolado';
    return 'livre';
  }
  liganteLigado(j: number) {
    return this.ligacoes.some((l) => l.j === j);
  }
  estaSelecionado(r: Ref) {
    const s = this.selecionado;
    if (!s) return false;
    return s.tipo === r.tipo && (s.tipo === 'central' ? s.i === (r as { i: number }).i : s.j === (r as { j: number }).j);
  }

  // ---------- ações do aluno ----------
  adicionarEletron() {
    if (this.eletrons >= this.V) {
      this.erro(`O ${this.ex.central} tem ${this.V} elétrons de valência (você viu na etapa 1). Não há mais elétrons para colocar.`);
      return;
    }
    this.eletrons++;
    this.mensagem = null;
  }
  adicionarLigante() {
    if (this.ligantes >= this.ex.n) {
      this.erro(`O ${this.formula} tem ${this.ex.n} átomos de ${this.ex.ligante} ligados ao ${this.ex.central}.`);
      return;
    }
    this.ligantes++;
    this.mensagem = null;
  }
  recomecar() {
    this.eletrons = 0;
    this.ligantes = 0;
    this.ligacoes = [];
    this.isolados = [];
    this.selecionado = null;
    this.mensagem = null;
    this.organizado = false;
    this.previsao = null;
  }

  /** Leva os pares para o arranjo de menor repulsão (só com a montagem completa). */
  organizar() {
    if (!this.completo) return;
    this.organizado = true;
  }
  /** Direções finais (VSEPR) desta molécula. */
  get arranjoFinal() {
    return arranjoVSEPR(this.ex.n, this.isolados.length);
  }
  /** Ângulos reais da molécula (CRC ou, na falta, NIST), para comparar com os ideais. */
  get angulosReais(): { nome: string; valor: number }[] | null {
    const mol = vsepr.moleculas.find((x) => x.formula === this.ex.formula);
    if (!mol) return null;
    return (mol.crc.angulos ?? mol.nist.angulos ?? null) as { nome: string; valor: number }[] | null;
  }
  get fonteAngulos(): string {
    const mol = vsepr.moleculas.find((x) => x.formula === this.ex.formula);
    if (!mol) return '';
    return mol.crc.angulos ? 'CRC Handbook, 84ª ed.' : mol.nist.angulos ? 'NIST CCCBDB' : '';
  }

  // ---------- POLARIDADE (etapa 4) ----------
  // Convenção IUPAC: o vetor momento de dipolo aponta do δ− para o δ+.
  get eletronegatividades() {
    const e = atomos.elementos;
    return {
      central: e[this.ex.central as keyof typeof e].eletronegatividade_pauling,
      ligante: e[this.ex.ligante as keyof typeof e].eletronegatividade_pauling,
    };
  }
  /** Diferença de eletronegatividade (Pauling): ligante − central. */
  get deltaEN() {
    const { central, ligante } = this.eletronegatividades;
    return Math.round((ligante - central) * 100) / 100;
  }
  /** Em cada ligação, quem fica com δ− (o átomo mais eletronegativo). */
  get deltaNegativo(): 'central' | 'ligante' {
    return this.deltaEN > 0 ? 'ligante' : 'central';
  }
  /** Soma dos vetores das ligações (todas iguais) no arranjo ideal: zero = se cancelam. */
  get somaLigacoes(): number {
    const s = this.arranjoFinal.ligantes.reduce((a, d) => [a[0] + d[0], a[1] + d[1], a[2] + d[2]], [0, 0, 0]);
    return Math.hypot(s[0], s[1], s[2]);
  }
  /** Polar quando os dipolos de ligação NÃO se cancelam pela simetria. */
  get polar() {
    return this.somaLigacoes > 1e-3;
  }
  prever(p: 'polar' | 'apolar') {
    if (this.organizado) this.previsao = p;
  }
  /** Momento de dipolo medido (CRC, ou NIST), com fonte. null = a fonte não lista. */
  get dipoloMedido(): { valor: number; fonte: string } | null {
    const mol = vsepr.moleculas.find((x) => x.formula === this.ex.formula);
    if (!mol) return null;
    if (mol.crc.dipolo_D != null) return { valor: mol.crc.dipolo_D, fonte: 'CRC Handbook, 84ª ed., p. ' + (mol.crc.pagina_dipolo ?? '') };
    if (mol.nist.dipolo_D != null) return { valor: mol.nist.dipolo_D, fonte: 'NIST CCCBDB' };
    return null;
  }

  /** Clique num elétron do central ou no elétron desemparelhado de um ligante. */
  clicar(r: Ref) {
    if (this.organizado) return; // depois de organizar, a montagem fica travada
    // elétron já usado não pode entrar em outra ligação ou par
    if (r.tipo === 'central' && this.estadoEletron(r.i) !== 'livre') {
      this.erro(`Esse elétron do ${this.ex.central} já está ${this.estadoEletron(r.i) === 'ligado' ? 'numa ligação' : 'num par isolado'}.`);
      return;
    }
    if (r.tipo === 'ligante' && this.liganteLigado(r.j)) {
      this.erro(`Esse ${this.ex.ligante} já está ligado: o elétron desemparelhado dele já foi usado.`);
      return;
    }
    const s = this.selecionado;
    if (!s) {
      this.selecionado = r;
      this.mensagem = null;
      return;
    }
    if (this.estaSelecionado(r)) {
      this.selecionado = null; // clicar de novo desfaz a seleção
      return;
    }
    this.selecionado = null;
    // ligante + ligante
    if (s.tipo === 'ligante' && r.tipo === 'ligante') {
      this.erro(`Os ${this.ex.ligante} não se ligam entre si no ${this.formula}: cada um se liga ao ${this.ex.central}, o átomo central.`);
      return;
    }
    // central + ligante (em qualquer ordem) -> ligação
    if (s.tipo !== r.tipo) {
      const i = s.tipo === 'central' ? s.i : (r as { i: number }).i;
      const j = s.tipo === 'ligante' ? s.j : (r as { j: number }).j;
      this.ligacoes = [...this.ligacoes, { i, j }];
      this.mensagem = null;
      this.conferirFim();
      return;
    }
    // central + central -> par isolado (se ainda sobrar elétron para as ligações)
    const ligacoesQueFaltam = this.ex.n - this.ligacoes.length;
    const livresDepois = this.V - this.ligacoes.length - (this.isolados.length + 1) * 2;
    if (livresDepois < ligacoesQueFaltam) {
      this.erro(
        `Se esses dois elétrons formarem um par isolado, sobram só ${Math.max(livresDepois, 0)} elétron(s) do ${this.ex.central} para as ${ligacoesQueFaltam} ligações ${this.ex.central}–${this.ex.ligante} que faltam. Cada ligação usa 1 elétron do ${this.ex.central}.`,
      );
      return;
    }
    // aqui as duas seleções são elétrons do central (os outros casos já saíram acima)
    const a = (s as { i: number }).i;
    const b = (r as { i: number }).i;
    this.isolados = [...this.isolados, [a, b]];
    this.mensagem = null;
    this.conferirFim();
  }

  private erro(texto: string) {
    this.mensagem = { tipo: 'erro', texto };
  }

  // ---------- contagem (o quadro ao lado lê daqui) ----------
  get emLigacoes() {
    return this.ligacoes.length;
  }
  get naoLigantes() {
    return this.isolados.length * 2;
  }
  get aoRedor() {
    // elétrons do central em ligações e pares + 1 de cada ligante ligado
    return this.emLigacoes + this.naoLigantes + this.ligacoes.length;
  }
  get axe() {
    const n = this.ligacoes.length;
    const m = this.isolados.length;
    return `AX${subscrito(String(n))}` + (m === 0 ? '' : m === 1 ? 'E' : `E${subscrito(String(m))}`);
  }
  get completo() {
    return (
      this.eletrons === this.V &&
      this.ligantes === this.ex.n &&
      this.ligacoes.length === this.ex.n &&
      this.isolados.length * 2 === this.V - this.ex.n
    );
  }
  get arranjo() {
    const m = this.isolados.length;
    const chave = `AX${this.ligacoes.length}` + (m === 0 ? '' : m === 1 ? 'E' : `E${m}`);
    return vsepr.geometrias.find((g) => g.axe === chave);
  }
  private conferirFim() {
    if (this.completo) {
      const g = this.arranjo;
      this.mensagem = {
        tipo: 'certo',
        texto: `${this.aoRedor} elétrons ao redor do ${this.ex.central} = ${this.aoRedor / 2} pares → ${this.axe}, arranjo ${g?.arranjo}.`,
      };
    }
  }
}
