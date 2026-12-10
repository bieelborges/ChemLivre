<script lang="ts">
  // ============================================================
  // TabelaDeProduto.svelte — "o conjunto vira grupo" (cena 8 do módulo 3).
  // A tabela de multiplicação das operações de uma molécula pequena (C2v: 4 × 4; C3v: 6 × 6): cada célula é a
  // operação ÚNICA que equivale a fazer a da coluna e depois a da linha. Toda célula cai dentro do conjunto
  // (fechamento) e cada operação aparece uma vez por linha e por coluna. Miessler, Tab. 4.6, p. 90.
  // Tocar numa célula abre um cartão colado a ela que FAZ as duas operações em seguida, com os átomos numerados.
  // Cor da célula = tipo da operação resultante (E, rotação, reflexão...). Teclado: setas, Enter, Esc.
  // Tudo calculado pelo modelo (operacoesNomeadas e tabelaDeProduto, em src/lib/simetria-visual.ts).
  // ============================================================
  import { onDestroy } from 'svelte';
  import { formulaUnicode } from '../../lib/formula-unicode';
  import { molecula as buscar, posicoesIntermediarias, rotulosDosAtomos, type Molecula, type Vec } from '../../lib/simetria';
  import { operacoesNomeadas, tabelaDeProduto, textoDoSimbolo, type OperacaoNomeada } from '../../lib/simetria-visual';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import Simbolo from './Simbolo.svelte';
  import Vista2D from './Vista2D.svelte';
  import { animar, movimentoReduzido } from './animacao';
  import { melhorVista } from './vista';
  import { cenaDe, posicoesDe } from './rotulos';

  interface Props {
    /** id da molécula (grupo de até 8 operações; ex.: "H2O", "NH3") */
    molecula?: string;
    /** descrição em texto da figura (obrigatória, para leitor de tela) */
    descricao: string;
  }
  let { molecula: id = 'NH3', descricao }: Props = $props();
  const uid = $props.id();
  const MAXIMO = 8;

  const mol = $derived(buscar(id) ?? buscar('NH3')!);
  const ops = $derived(operacoesNomeadas(mol) ?? []);
  const P = $derived(tabelaDeProduto(ops));
  const cena = $derived(cenaDe(mol));
  const nomes = $derived(rotulosDosAtomos(mol));
  const vista = $derived(melhorVista(posicoesDe(mol)));

  // cor da célula pelo TIPO da operação resultante (mesmas cores das outras cenas)
  const corDoTipo = (o: OperacaoNomeada) =>
    o.op.tipo === 'E' ? '--texto-secundario' : o.op.tipo === 'Cn' ? '--destaque-texto' : o.op.tipo === 'sigma' ? (o.nome.startsWith('σh') ? '--elementos' : o.nome.startsWith('σd') ? '--acidos' : '--destaque-texto') : '--redox';
  const fundo = (o: OperacaoNomeada) =>
    o.op.tipo === 'E' ? 'var(--fundo)' : `color-mix(in srgb, var(${corDoTipo(o)}) ${o.op.tipo === 'sigma' ? 22 : 12}%, var(--superficie))`;

  // ---------- teclado ----------
  let foco = $state<[number, number]>([0, 0]);
  const dom: Record<string, HTMLButtonElement> = $state({});
  function tecla(e: KeyboardEvent, a: number, b: number) {
    const d: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (!(e.key in d)) return;
    e.preventDefault();
    const na = Math.min(ops.length - 1, Math.max(0, a + d[e.key][0]));
    const nb = Math.min(ops.length - 1, Math.max(0, b + d[e.key][1]));
    foco = [na, nb];
    dom[`${na}-${nb}`]?.focus();
  }

  // ---------- cartão: faz as duas operações em seguida ----------
  let cartao: CartaoItem | undefined = $state();
  let aberto = $state<{ a: number; b: number } | null>(null);
  let pos = $state<Vec[]>([]);
  let etapa = $state<0 | 1 | 2>(0); // 0 = início, 1 = depois da coluna, 2 = depois da linha
  let quadros = $state<Vec[][]>([]); // para o movimento reduzido: início, depois da 1ª, depois da 2ª
  let cancelar = () => {};
  onDestroy(() => cancelar());

  const molEm = (p: Vec[]): Molecula => ({ id: mol.id, atomos: mol.atomos.map((x, i) => ({ el: x.el, x: p[i][0], y: p[i][1], z: p[i][2] })) });
  /** posições depois de uma operação de simetria: cada átomo pousa exatamente num lugar (pela permutação) */
  const depois = (p: Vec[], o: OperacaoNomeada): Vec[] => {
    // permutação calculada sobre os lugares ORIGINAIS: o átomo que está no lugar j vai para o lugar perm[j]
    const lugar = (v: Vec) => posicoesDe(mol).findIndex((q) => Math.hypot(q[0] - v[0], q[1] - v[1], q[2] - v[2]) < 1e-3);
    return p.map((v) => posicoesDe(mol)[o.permutacao[lugar(v)]]);
  };

  function abrir(a: number, b: number, el: HTMLElement) {
    cancelar();
    aberto = { a, b };
    const inicio = posicoesDe(mol);
    const meio = depois(inicio, ops[b]);
    const fim = depois(meio, ops[a]);
    quadros = [inicio, meio, fim];
    pos = inicio;
    etapa = 0;
    cartao?.abrir(el);
    if (movimentoReduzido()) {
      pos = fim;
      etapa = 2;
      return;
    }
    // 1ª: a operação da coluna; 2ª: a da linha
    const passo = (o: OperacaoNomeada, de: Vec[], para: Vec[], n: 1 | 2, depoisDisso?: () => void) =>
      (cancelar = animar(
        o.op.tipo === 'E' ? 400 : 1100,
        (t) => (pos = o.op.tipo === 'E' ? de : posicoesIntermediarias(molEm(de), o.op, t)),
        () => {
          pos = para;
          etapa = n;
          depoisDisso?.();
        },
      ));
    setTimeout(() => passo(ops[b], inicio, meio, 1, () => setTimeout(() => passo(ops[a], meio, fim, 2), 350)), 250);
  }
  const atomos = (p: Vec[]) => mol.atomos.map((x, i) => ({ el: x.el, pos: p[i] ?? [x.x, x.y, x.z], rotulo: nomes[i] }));
</script>

<figure class="produto cartao" aria-labelledby={`${uid}-titulo`}>
  <p class="so-leitor">{descricao}</p>
  <header>
    <h3 id={`${uid}-titulo`}>Operação depois de operação: {formulaUnicode(mol.formula ?? mol.id)} (<Simbolo texto={mol.grupo ?? ''} />, h = {ops.length})</h3>
    <p class="legenda">
      Cada célula: faça a operação da <strong>coluna</strong>, depois a da <strong>linha</strong>. O resultado é sempre uma operação do mesmo conjunto. Toque
      numa célula para ver as duas acontecerem.
    </p>
  </header>

  {#if ops.length > MAXIMO}
    <p class="legenda">Grupo grande demais para a tabela ({ops.length} operações); use C<sub>2v</sub> ou C<sub>3v</sub>.</p>
  {:else}
    <div class="rolagem" role="region" tabindex="0" aria-label="Tabela de produto das operações (role para o lado)">
      <table>
        <thead>
          <tr>
            <th scope="col" class="canto"><span class="legenda">linha ∘ coluna</span></th>
            {#each ops as o}<th scope="col" class="mono"><Simbolo texto={o.nome} /></th>{/each}
          </tr>
        </thead>
        <tbody>
          {#each ops as oa, a}
            <tr>
              <th scope="row" class="mono"><Simbolo texto={oa.nome} /></th>
              {#each ops as ob, b}
                {@const r = ops[P[a][b]]}
                <td>
                  <button
                    type="button"
                    class="celula mono"
                    class:identidade={r.op.tipo === 'E'}
                    style={`background: ${fundo(r)}; --cor: var(${corDoTipo(r)})`}
                    tabindex={foco[0] === a && foco[1] === b ? 0 : -1}
                    bind:this={dom[`${a}-${b}`]}
                    onfocus={() => (foco = [a, b])}
                    onkeydown={(e) => tecla(e, a, b)}
                    onclick={(e) => abrir(a, b, e.currentTarget)}
                    aria-haspopup="dialog"
                    aria-label={`${textoDoSimbolo(ob.nome)} e depois ${textoDoSimbolo(oa.nome)} = ${textoDoSimbolo(r.nome)}`}
                  >
                    <Simbolo texto={r.nome} />
                  </button>
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}

  <CartaoItem bind:this={cartao} rotulo="Duas operações seguidas">
    {#if aberto && ops[aberto.a] && ops[aberto.b]}
      {@const oa = ops[aberto.a]}
      {@const ob = ops[aberto.b]}
      {@const r = ops[P[aberto.a][aberto.b]]}
      <p class="mono titulo-cartao">
        <span class:feito={etapa >= 1}>1º <Simbolo texto={ob.nome} /></span> → <span class:feito={etapa >= 2}>2º <Simbolo texto={oa.nome} /></span> =
        <strong class:apagado={etapa < 2}><Simbolo texto={r.nome} /></strong>
      </p>
      {#if movimentoReduzido()}
        <div class="tres">
          {#each quadros as q, k}
            <figure>
              <Vista2D atomos={atomos(q)} ligacoes={cena.ligacoes} centro={cena.c0} raio={cena.raio} az={vista.az} inc={vista.inc} pequeno descricao={['Início', `Depois de ${ob.nome}`, `Depois de ${oa.nome}`][k]} />
              <figcaption class="legenda">{['início', `1º ${ob.nome}`, `2º ${oa.nome}`][k]}</figcaption>
            </figure>
          {/each}
        </div>
      {:else}
        <div class="mini">
          <Vista2D atomos={atomos(pos)} ligacoes={cena.ligacoes} centro={cena.c0} raio={cena.raio} az={vista.az} inc={vista.inc} fantasmas={posicoesDe(mol)} pequeno descricao={`Átomos depois da etapa ${etapa}`} />
        </div>
      {/if}
      {#if etapa === 2}
        <p>Os átomos terminam onde a operação <strong class="mono"><Simbolo texto={r.nome} /></strong> sozinha os deixaria{r.op.tipo === 'E' ? ': tudo voltou ao lugar (uma desfaz a outra)' : ''}.</p>
        <button type="button" class="botao botao-secundario" onclick={() => aberto && abrir(aberto.a, aberto.b, dom[`${aberto.a}-${aberto.b}`])}>Ver de novo</button>
      {/if}
    {/if}
  </CartaoItem>

  <figcaption class="legenda">
    Propriedades de um grupo (fechamento, identidade, inversa): Miessler, Fischer e Tarr, 5ª ed., Tab. 4.6, p. 90. Convenção desta tela: lê-se da direita para a
    esquerda (primeiro a coluna). Operações achadas pelo modelo nas coordenadas de src/data/simetria.json; σ<sub>v</sub>(H1) = o plano que contém o H1.
  </figcaption>
</figure>

<style>
  .produto {
    display: grid;
    gap: var(--espaco-3);
    margin: 0;
    min-width: 0;
  }
  header h3,
  header p {
    margin: 0;
  }
  header {
    display: grid;
    gap: var(--espaco-1);
  }
  .rolagem {
    max-width: 100%;
    overflow-x: auto;
  }
  table {
    border-collapse: separate;
    border-spacing: 3px;
  }
  th {
    padding: var(--espaco-1);
    font-size: var(--tamanho-rotulo);
    white-space: nowrap;
  }
  .canto {
    text-align: left;
  }
  td {
    padding: 0;
  }
  .celula {
    width: 64px;
    height: 48px;
    border: 1.5px solid color-mix(in srgb, var(--cor) 45%, var(--borda));
    border-radius: 8px;
    color: var(--texto);
    font-size: var(--tamanho-rotulo);
    font-weight: 700;
    cursor: pointer;
  }
  .celula.identidade {
    border: 2.5px solid var(--texto);
  }
  .celula:hover {
    outline: 2px solid var(--destaque-texto);
  }
  .celula:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 1px;
  }
  .titulo-cartao {
    margin: 0;
    font-size: var(--tamanho-corpo);
  }
  .feito {
    color: var(--destaque-texto);
  }
  /* Item ainda "não revelado": cor secundária em vez de opacidade, para manter o contraste mínimo (4,5:1) */
  .apagado {
    color: var(--texto-secundario);
    font-weight: 400;
  }
  .mini,
  .tres figure {
    margin: 0;
    border-radius: var(--raio-sm);
    background: var(--fundo);
  }
  .tres {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--espaco-1);
    text-align: center;
  }
  figcaption {
    margin: 0;
  }
  @media (max-width: 600px) {
    .celula {
      width: 46px;
      height: 44px;
      font-size: var(--tamanho-legenda);
    }
  }
</style>
