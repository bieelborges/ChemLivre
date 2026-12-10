<script lang="ts">
  // ============================================================
  // InventarioElementos.svelte — "quantos elementos de simetria tem esta molécula?" (cena 7 do módulo 3).
  // Um botão por tipo (Cₙ, σ, i, Sₙ) com a contagem; ligado, desenha todos os elementos daquele tipo de uma vez.
  // Cada elemento também é um botão: tocar abre um cartão colado a ele com o nome do livro (σv, C2′…),
  // as operações que ele gera e os átomos que ficam sobre ele. Pares isolados não contam (Miessler, Ex. 4.1, p. 80).
  // Contagem feita pelo modelo (busca numérica em src/lib/simetria.ts), não digitada.
  // ============================================================
  import { formulaUnicode } from '../../lib/formula-unicode';
  import { centro, elementosDeSimetria, molecula as buscar, rotulosDosAtomos, type Operacao, type TipoOperacao, type Vec } from '../../lib/simetria';
  import { operacoesGeradas } from '../../lib/simetria-visual';
  import { untrack } from 'svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import Simbolo from './Simbolo.svelte';
  import Vista2D from './Vista2D.svelte';
  import { melhorVista } from './vista';
  import { cenaDe, corDoElemento, nomeNaTela, posicoesDe } from './rotulos';
  import type { ElementoDesenho } from './tipos';

  interface Props {
    /** id da molécula (ex.: "H2O") */
    molecula?: string;
    /** moléculas para trocar (chips); sem ela, só a inicial */
    moleculas?: string[];
    descricao: string;
  }
  let { molecula: inicial = 'H2O', moleculas = [], descricao }: Props = $props();
  const uid = $props.id();

  // svelte-ignore state_referenced_locally
  let id = $state(buscar(inicial) ? inicial : 'H2O');
  const mol = $derived(buscar(id)!);
  const cena = $derived(cenaDe(mol));
  const nomes = $derived(rotulosDosAtomos(mol));
  let az = $state(25);
  let inc = $state(20);
  $effect(() => {
    const posicoes = posicoesDe(mol); // só a molécula dispara; as escritas abaixo ficam fora do rastreio
    untrack(() => {
      ({ az, inc } = melhorVista(posicoes));
      ligados = new Set(['Cn', 'sigma']);
    });
  });

  const TIPOS: { tipo: TipoOperacao; rotulo: string; nome: string }[] = [
    { tipo: 'Cn', rotulo: 'Cₙ', nome: 'eixos de rotação' },
    { tipo: 'sigma', rotulo: 'σ', nome: 'planos' },
    { tipo: 'i', rotulo: 'i', nome: 'centro de inversão' },
    { tipo: 'Sn', rotulo: 'Sₙ', nome: 'eixos de rotação-reflexão' },
  ];
  const elementos = $derived(
    elementosDeSimetria(mol)
      .filter((op) => op.tipo !== 'E')
      .map((op) => {
        const nome = nomeNaTela(mol, op);
        return { op, nome, cor: corDoElemento(nome, op) } as ElementoDesenho;
      }),
  );
  const doTipo = (t: TipoOperacao) => elementos.filter((e) => e.op.tipo === t);
  const infinito = (t: TipoOperacao) => doTipo(t).some((e) => e.op.infinito);
  let ligados = $state(new Set<TipoOperacao>(['Cn', 'sigma']));
  // índice do elemento escolhido (índice, e não o objeto: o $state embrulha objetos e a comparação por === falharia)
  let iEscolhido = $state<number | null>(null);
  const escolhido = $derived(iEscolhido === null ? null : (elementos[iEscolhido] ?? null));
  function alternar(t: TipoOperacao) {
    const s = new Set(ligados);
    if (s.has(t)) s.delete(t);
    else s.add(t);
    ligados = s;
  }
  const desenhados = $derived(
    elementos.map((e, i) => ({ ...e, destaque: iEscolhido === null || i === iEscolhido })).filter((e) => ligados.has(e.op.tipo)),
  );

  // ---------- cartão colado ----------
  let cartao: CartaoItem | undefined = $state();
  function abrir(i: number, el: HTMLElement) {
    const e = elementos[i];
    iEscolhido = i;
    if (!ligados.has(e.op.tipo)) alternar(e.op.tipo);
    cartao?.abrir(el);
  }
  /** Átomos que ficam sobre o elemento (no eixo, no plano ou no centro): esses não se movem com a operação. */
  function sobreOElemento(op: Operacao): string[] {
    const c = centro(mol);
    return mol.atomos
      .map((a, i) => ({ p: [a.x - c[0], a.y - c[1], a.z - c[2]] as Vec, i }))
      .filter(({ p }) => {
        if (op.tipo === 'sigma') return Math.abs(p[0] * op.normal![0] + p[1] * op.normal![1] + p[2] * op.normal![2]) < 1e-2;
        if (op.tipo === 'i') return Math.hypot(...p) < 1e-2;
        const u = op.eixo!;
        const x = [p[1] * u[2] - p[2] * u[1], p[2] * u[0] - p[0] * u[2], p[0] * u[1] - p[1] * u[0]];
        return Math.hypot(...x) < 1e-2 && (op.tipo === 'Cn' || Math.hypot(...p) < 1e-2);
      })
      .map(({ i }) => nomes[i]);
  }
</script>

<figure class="inventario cartao" aria-labelledby={`${uid}-titulo`}>
  <p class="so-leitor">{descricao}</p>
  <header>
    <h3 id={`${uid}-titulo`}>Inventário: {formulaUnicode(mol.formula ?? mol.id)}, {mol.nome?.replace(/ \(.*\)$/, '')}</h3>
    {#if moleculas.length > 1}
      <div class="linha" role="group" aria-label="Molécula">
        {#each moleculas as m}
          {@const x = buscar(m)}
          {#if x}<button type="button" class="opcao" aria-pressed={m === id} onclick={() => ((id = m), (iEscolhido = null))}>{formulaUnicode(x.formula ?? m)}</button>{/if}
        {/each}
      </div>
    {/if}
  </header>

  <div class="tipos" role="group" aria-label="Mostrar elementos por tipo">
    {#each TIPOS as t}
      {@const k = doTipo(t.tipo).length}
      <button type="button" class="tipo" aria-pressed={ligados.has(t.tipo)} onclick={() => alternar(t.tipo)} disabled={k === 0} aria-label={`${t.nome}: ${k === 0 ? 'nenhum' : infinito(t.tipo) ? 'infinitos' : k}`}>
        <span class="mono grande">{t.rotulo}</span>
        <span class="conta">{k === 0 ? '0' : infinito(t.tipo) ? '∞' : `×${k}`}</span>
      </button>
    {/each}
  </div>

  <div class="quadro">
    <Vista2D
      atomos={mol.atomos.map((a, i) => ({ el: a.el, pos: [a.x, a.y, a.z] as Vec, rotulo: nomes[i] }))}
      ligacoes={cena.ligacoes}
      centro={cena.c0}
      raio={cena.raio}
      {az}
      {inc}
      elementos={desenhados}
      descricao={`${formulaUnicode(mol.formula ?? mol.id)}: ${elementos.map((e) => e.nome).join(', ') || 'só E'}`}
    />
  </div>

  {#if elementos.length}
    <div class="lista" role="group" aria-label="Elementos da molécula: toque para a ficha">
      {#each elementos as e, i}
        <button type="button" class="el mono" class:ativo={i === iEscolhido} style={e.cor ? `--cor-el: var(${e.cor})` : ''} class:colorido={!!e.cor} aria-haspopup="dialog" onclick={(ev) => abrir(i, ev.currentTarget)}>
          <Simbolo texto={e.nome} />
        </button>
      {/each}
    </div>
  {:else}
    <p class="legenda">Só a identidade E: nenhum eixo, plano ou centro.</p>
  {/if}

  <CartaoItem bind:this={cartao} rotulo={escolhido ? `Elemento ${escolhido.nome}` : 'Elemento'} aoMudar={(a) => { if (!a) iEscolhido = null; }}>
    {#if escolhido}
      {@const g = operacoesGeradas(escolhido.op.tipo, escolhido.op.n)}
      {@const sobre = sobreOElemento(escolhido.op)}
      <p class="mono titulo-cartao"><Simbolo texto={escolhido.nome} /></p>
      <p>
        {escolhido.op.tipo === 'sigma' ? 'Plano de simetria' : escolhido.op.tipo === 'i' ? 'Centro de inversão' : escolhido.op.tipo === 'Sn' ? `Eixo de rotação-reflexão de ordem ${escolhido.op.n === Infinity ? '∞' : escolhido.op.n}` : `Eixo de rotação de ordem ${escolhido.op.n === Infinity ? '∞' : escolhido.op.n}`}{escolhido.op.infinito ? ' (um de infinitos)' : ''}.
      </p>
      {#if g.length > 1}
        <p><span class="legenda">Gera:</span> <span class="mono">{#each g as o, j}{#if j > 0}{', '}{/if}<Simbolo texto={o.k === 1 ? escolhido.nome : o.rotulo} />{#if o.igual && o.k > 1}{' = '}<Simbolo texto={o.igual} />{/if}{/each}</span></p>
      {/if}
      <p><span class="legenda">Átomos sobre ele (não se movem):</span> {sobre.length ? sobre.join(', ') : 'nenhum'}</p>
    {/if}
  </CartaoItem>

  <figcaption class="legenda">
    Contagem feita pela busca numérica nas coordenadas de src/data/simetria.json. Pares de elétrons isolados não entram: só os núcleos (Miessler, Ex. 4.1, p. 80).
    Cores: σ<sub>h</sub> laranja, σ<sub>v</sub> azul, σ<sub>d</sub> verde, i roxo, S<sub>n</sub> rosa.
  </figcaption>
</figure>

<style>
  .inventario {
    display: grid;
    gap: var(--espaco-3);
    margin: 0;
    min-width: 0;
  }
  header {
    display: grid;
    gap: var(--espaco-2);
  }
  header h3 {
    margin: 0;
  }
  .linha,
  .tipos,
  .lista {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .opcao,
  .tipo,
  .el {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: var(--espaco-1) var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    font-weight: 600;
    cursor: pointer;
  }
  .tipo {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.1;
    border-radius: var(--raio-sm);
  }
  .tipo:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .grande {
    font-size: var(--tamanho-h3);
  }
  .conta {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-rotulo);
  }
  .opcao[aria-pressed='true'],
  .tipo[aria-pressed='true'],
  .el.ativo {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
    border-color: var(--destaque-texto);
  }
  .el {
    font-family: var(--fonte-mono);
  }
  .el.colorido {
    border-left: 5px solid var(--cor-el);
  }
  .quadro {
    border-radius: var(--raio-sm);
    background: var(--fundo);
  }
  .titulo-cartao {
    margin: 0;
    font-size: var(--tamanho-h3);
  }
  figcaption {
    margin: 0;
  }
</style>
