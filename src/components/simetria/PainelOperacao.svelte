<script lang="ts">
  // ============================================================
  // PainelOperacao.svelte — UMA molécula e UM tipo de operação, animada (o miolo de OperacaoAnimada).
  // O elemento (eixo, plano, ponto) fica desenhado PARADO; a operação é o MOVIMENTO (trilhas com seta).
  // Cada toque em "Aplicar" soma uma vez: C3, C3², C3³ = E (o contador mostra a potência e a que ela equivale).
  // Se a molécula não tem o elemento, um elemento "de teste" é aplicado e os átomos caem em lugares vazios:
  // o erro também se ensina (metano × inversão).
  // Movimento reduzido: nada anima; aparecem os quadros "antes" e "depois" (e o do meio, no Sn).
  // Toda a matemática vem de src/lib/simetria.ts e simetria-visual.ts; aqui só se desenha.
  // ============================================================
  import { onDestroy, untrack } from 'svelte';
  import { formulaUnicode } from '../../lib/formula-unicode';
  import {
    aplicarOperacao,
    elementosDeSimetria,
    molecula as buscar,
    posicoesIntermediarias,
    rotulosDosAtomos,
    type Molecula,
    type Operacao,
    type TipoOperacao,
    type Vec,
  } from '../../lib/simetria';
  import { potenciaDaOperacao } from '../../lib/simetria-visual';
  import Vista2D from './Vista2D.svelte';
  import Simbolo from './Simbolo.svelte';
  import { melhorVista } from './vista';
  import { animar, movimentoReduzido, trilhasDaOperacao } from './animacao';
  import { cenaDe, corDoElemento, grau, nomeNaTela, posicoesDe } from './rotulos';
  import type { ElementoDesenho } from './tipos';

  interface Props {
    molecula: string;
    operacao: TipoOperacao;
    n?: number;
    elementoXOperacao?: boolean;
    com3D?: boolean;
    /** título curto do painel (quando há dois lado a lado) */
    titulo?: string;
    /** versão enxuta: o texto explicativo vai para um cartão (botão "O que acontece?") */
    compacto?: boolean;
  }
  let { molecula: id, operacao: tipo, n, elementoXOperacao = false, com3D = false, titulo, compacto = false }: Props = $props();
  import CartaoItem from '../visuais/CartaoItem.svelte';
  let cartaoTexto: CartaoItem | undefined = $state();

  const mol = $derived(buscar(id) ?? buscar('H2O')!);
  const cena = $derived(cenaDe(mol));
  const nomes = $derived(rotulosDosAtomos(mol));

  // ---------- elementos do tipo pedido ----------
  const lista = $derived.by<ElementoDesenho[]>(() => {
    if (tipo === 'E') return [{ op: { tipo: 'E' }, nome: 'E' }];
    // eixos: primeiro o mais vertical (z, o principal nos dados), que a figura mostra de pé
    const vertical = (op: Operacao) => (op.eixo ? Math.abs(op.eixo[2]) / Math.hypot(...op.eixo) : 0);
    return elementosDeSimetria(mol)
      .filter((op) => op.tipo === tipo && (n === undefined || op.n === n))
      .sort((a, b) => vertical(b) - vertical(a))
      .map((op) => {
        const nome = nomeNaTela(mol, op);
        return { op, nome, cor: corDoElemento(nome, op) };
      });
  });
  /** Elemento de teste quando a molécula não tem nenhum do tipo (eixo z, o vertical da figura, ou o centro). */
  const teste = $derived.by<ElementoDesenho | null>(() => {
    if (lista.length) return null;
    const op: Operacao =
      tipo === 'sigma' ? { tipo: 'sigma', normal: [0, 0, 1] } : tipo === 'Cn' ? { tipo: 'Cn', n: n ?? 2, eixo: [0, 0, 1] } : tipo === 'Sn' ? { tipo: 'Sn', n: n ?? 4, eixo: [0, 0, 1] } : { tipo: 'i' };
    const nome = `${tipo === 'sigma' ? 'σ' : tipo === 'Cn' ? `C${op.n}` : tipo === 'Sn' ? `S${op.n}` : 'i'}`;
    return { op, nome, cor: '--erro' };
  });
  let idx = $state(0);
  const selecionado = $derived<ElementoDesenho>(teste ?? lista[Math.min(idx, lista.length - 1)]);
  /** C∞ e S∞ giram 45° (um ângulo entre infinitos). */
  const aplicada = (op: Operacao): Operacao => (op.n === Infinity ? { ...op, n: 8 } : op);

  // ---------- estado ----------
  let pos = $state<Vec[]>([]);
  let k = $state(0); // quantas vezes o elemento foi aplicado (só as que são de simetria)
  let animando = $state(false);
  let metade = $state<1 | 2 | null>(null); // no Sn: 1 = girando, 2 = refletindo
  let ultima = $state<{ permutacao: number[]; simetria: boolean; antes: Vec[]; meio: Vec[] | null; trilhas: Vec[][] } | null>(null);
  let az = $state(25);
  let inc = $state(20);
  let cancelar = () => {};

  function reiniciar() {
    cancelar();
    pos = posicoesDe(mol);
    k = 0;
    ultima = null;
    animando = false;
    metade = null;
  }
  $effect(() => {
    void mol;
    void tipo;
    untrack(() => {
    reiniciar();
    ({ az, inc } = melhorVista(posicoesDe(mol)));
    // Sn: com o eixo de pé e a vista quase de lado, os 4 H do CH4 parecem um "X" plano (metano plano: erro induzido
    // pelo desenho). Olhando de um pouco mais de cima (28°), o tetraedro aparece, como no cubo da Fig. 4.6, p. 78.
    if (tipo === 'Sn') {
      inc = Math.max(inc, 28);
      az = az % 90 === 0 || az % 90 === 45 ? az + 20 : az;
    }
    });
  });
  onDestroy(() => cancelar());

  const atual = $derived<Molecula>({ id: mol.id, atomos: mol.atomos.map((a, i) => ({ el: a.el, x: pos[i]?.[0] ?? a.x, y: pos[i]?.[1] ?? a.y, z: pos[i]?.[2] ?? a.z })) });

  function escolher(i: number) {
    if (animando) return;
    idx = i;
    reiniciar();
  }

  function aplicar() {
    if (animando || !selecionado) return;
    // depois de um teste que não é de simetria, volta ao que era antes
    if (ultima && !ultima.simetria) pos = ultima.antes;
    const op = aplicada(selecionado.op);
    const base: Molecula = { id: mol.id, atomos: mol.atomos.map((a, i) => ({ el: a.el, x: pos[i][0], y: pos[i][1], z: pos[i][2] })) };
    const { permutacao, coordenadas } = aplicarOperacao(base, op);
    const simetria = !permutacao.includes(-1) && new Set(permutacao).size === permutacao.length;
    const antes = pos.map((p) => [...p] as Vec);
    const meio = op.tipo === 'Sn' ? posicoesIntermediarias(base, op, 0.5) : null;
    const trilhas = trilhasDaOperacao(base, op);
    animando = true;
    ultima = null;
    cancelar = animar(
      op.tipo === 'Sn' ? 2200 : 1300,
      (t) => {
        pos = posicoesIntermediarias(base, op, t);
        metade = op.tipo === 'Sn' ? (t < 0.5 ? 1 : 2) : null;
      },
      () => {
        // operação de simetria: cada átomo pousa EXATAMENTE num lugar de partida (sem acumular arredondamento)
        pos = simetria ? permutacao.map((j) => [...antes[j]] as Vec) : coordenadas;
        if (simetria) k += 1;
        ultima = { permutacao, simetria, antes, meio, trilhas };
        animando = false;
        metade = null;
      },
    );
  }

  // ---------- textos ----------
  const op = $derived(selecionado.op);
  const passoGiro = $derived(op.n && op.n !== Infinity ? grau(360 / op.n) : '45°');
  function explicar(): string {
    if (teste) return `${nomeMol()} não tem ${tipo === 'i' ? 'centro de inversão' : tipo === 'sigma' ? 'plano de simetria' : 'esse eixo'}. Aplique o elemento de teste (em vermelho) e veja os átomos caírem em lugares vazios.`;
    switch (op.tipo) {
      case 'E':
        return 'Identidade: nenhum átomo se move. Toda molécula tem E; é a operação "não fazer nada" que a matemática dos grupos exige.';
      case 'Cn':
        return op.n === Infinity ? 'Eixo C∞: qualquer giro em torno do eixo deixa a molécula igual. Aqui, 45° por vez.' : `Giro de ${passoGiro} em torno do eixo {S}. Quem está sobre o eixo não se move.`;
      case 'sigma':
        return `Reflexão no plano {S}: cada átomo vai ao ponto espelhado. Quem está NO plano fica parado.`;
      case 'i':
        return 'Inversão: cada átomo atravessa o centro e para à mesma distância, do lado oposto.';
      case 'Sn':
        return `Dois movimentos seguidos: gira ${passoGiro} em torno do eixo e reflete no plano perpendicular a ele (tracejado). Só o conjunto precisa ser de simetria.`;
    }
    return '';
  }
  const nomeMol = () => `${mol.nome!.charAt(0).toUpperCase()}${mol.nome!.slice(1).replace(/ \(.*\)$/, '')}`;

  // contador de potências: C3 → C3² → C3³ = E
  const periodo = $derived(op.tipo === 'E' ? 1 : op.tipo === 'sigma' || op.tipo === 'i' ? 2 : op.n === Infinity ? 0 : op.tipo === 'Cn' ? op.n! : op.n! % 2 === 0 ? op.n! : 2 * op.n!);
  const nomeBase = $derived(selecionado.nome.replace(/[′″]|\(.*\)$/g, ''));
  const potencia = $derived(k > 0 && op.n !== Infinity ? potenciaDaOperacao(op.tipo, op.n, k) : null);
  const rotuloPotencia = $derived.by(() => {
    if (!potencia) return '';
    // troca o "C3"/"S4" genérico pelo nome do elemento (C2′, σv(xz)…) quando é a 1ª vez
    if (k === 1) return selecionado.nome;
    return potencia.rotulo.replace(/^(σ|i)/, nomeBase);
  });

  const mapa = $derived(
    ultima
      ? ultima.permutacao.map((j, i) => (j < 0 ? `${nomes[i]} → lugar vazio` : j === i ? `${nomes[i]} fica` : `${nomes[i]} → lugar do ${nomes[j]}`))
      : [],
  );

  // ---------- desenho ----------
  const reduzido = $derived(movimentoReduzido());
  const atomosEm = (p: Vec[]) => mol.atomos.map((a, i) => ({ el: a.el, pos: p[i] ?? [a.x, a.y, a.z], rotulo: nomes[i] }));
  const elementosDesenho = $derived<ElementoDesenho[]>(op.tipo === 'E' ? [] : [{ ...selecionado, destaque: true }]);
  const fantasmas = $derived<Vec[]>(animando || ultima ? posicoesDe(mol) : []);
  const resumo = $derived(
    `${formulaUnicode(mol.formula ?? mol.id)}, átomos ${nomes.join(', ')}; elemento ${selecionado.nome}${ultima ? `; última operação: ${mapa.join(', ')}` : ''}.`,
  );

  // ---------- 3D sob demanda ----------
  let modo3D = $state(false);
  let carregar3D = $state<Promise<typeof import('./Vista3D.svelte')> | null>(null);
  function alternar3D() {
    modo3D = !modo3D;
    if (modo3D && !carregar3D) carregar3D = import('./Vista3D.svelte');
  }

  // ---------- girar a vista (setas ou arraste) ----------
  function tecla(e: KeyboardEvent) {
    const passos: Record<string, () => void> = {
      ArrowLeft: () => (az -= 15),
      ArrowRight: () => (az += 15),
      ArrowUp: () => (inc = Math.min(85, inc + 15)),
      ArrowDown: () => (inc = Math.max(-85, inc - 15)),
    };
    if (passos[e.key]) {
      e.preventDefault();
      passos[e.key]();
    }
  }
  let arraste: { x: number; y: number; az: number; inc: number } | null = null;
  const inicio = (e: PointerEvent) => (arraste = { x: e.clientX, y: e.clientY, az, inc });
  const mover = (e: PointerEvent) => {
    if (!arraste) return;
    az = arraste.az + (e.clientX - arraste.x) * 0.5;
    inc = Math.max(-85, Math.min(85, arraste.inc + (e.clientY - arraste.y) * 0.5));
  };
  const soltar = () => (arraste = null);
</script>

<div class="painel">
  {#if titulo}<p class="rotulo titulo">{titulo}</p>{/if}
  <p class="legenda mol">{formulaUnicode(mol.formula ?? mol.id)} · {mol.nome?.replace(/ \(.*\)$/, '')}</p>

  {#if lista.length > 1}
    <div class="chips" role="group" aria-label="Escolha o elemento">
      {#each lista as e, i}
        <button type="button" class="chip" aria-pressed={i === idx} style={e.cor ? `--cor-el: var(${e.cor})` : ''} class:colorido={!!e.cor} onclick={() => escolher(i)} disabled={animando}>
          <Simbolo texto={e.nome} />
        </button>
      {/each}
    </div>
  {/if}

  <div class="figura">
    {#if modo3D && carregar3D}
      {#await carregar3D}
        <p class="legenda" role="status">Carregando o 3D…</p>
      {:then mod}
        <mod.default atomos={atomosEm(pos)} ligacoes={cena.ligacoes} centro={cena.c0} raio={cena.raio} elementos={elementosDesenho} {fantasmas} chave={mol.id} descricao={resumo} />
      {:catch}
        <p class="legenda" role="status">O 3D não carregou neste aparelho. A versão 2D abaixo funciona inteira.</p>
      {/await}
    {:else if reduzido && ultima}
      <!-- sem animação: os quadros lado a lado -->
      <div class="quadros" class:tres={!!ultima.meio}>
        <figure>
          <Vista2D atomos={atomosEm(ultima.antes)} ligacoes={cena.ligacoes} centro={cena.c0} raio={cena.raio} {az} {inc} elementos={elementosDesenho} pequeno descricao={`Antes de ${selecionado.nome}`} />
          <figcaption class="legenda">Antes</figcaption>
        </figure>
        {#if ultima.meio}
          <figure>
            <Vista2D atomos={atomosEm(ultima.meio)} ligacoes={cena.ligacoes} centro={cena.c0} raio={cena.raio} {az} {inc} elementos={elementosDesenho} fantasmas={posicoesDe(mol)} pequeno descricao="Depois só do giro" />
            <figcaption class="legenda">1 · só o giro</figcaption>
          </figure>
        {/if}
        <figure>
          <Vista2D atomos={atomosEm(pos)} ligacoes={cena.ligacoes} centro={cena.c0} raio={cena.raio} {az} {inc} elementos={elementosDesenho} {fantasmas} trilhas={ultima.trilhas} pequeno descricao={`Depois de ${selecionado.nome}`} />
          <figcaption class="legenda">{ultima.meio ? '2 · giro + reflexão' : 'Depois'}</figcaption>
        </figure>
      </div>
    {:else}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
      <div class="quadro" tabindex="0" role="group" aria-label="Figura da molécula: arraste ou use as setas para girar a vista" onkeydown={tecla} onpointerdown={inicio} onpointermove={mover} onpointerup={soltar} onpointerleave={soltar}>
        <Vista2D atomos={atomosEm(pos)} ligacoes={cena.ligacoes} centro={cena.c0} raio={cena.raio} {az} {inc} elementos={elementosDesenho} {fantasmas} trilhas={!animando && ultima ? ultima.trilhas : []} descricao={resumo} />
        {#if metade}<span class="fase" aria-hidden="true">{metade === 1 ? `1 · gira ${passoGiro}` : '2 · reflete no plano ⟂'}</span>{/if}
      </div>
      {#if !reduzido && ultima?.meio}
        <!-- Sn: os dois movimentos em dois quadros pequenos, para comparar com calma -->
        <div class="quadros tres pequenos">
          <figure>
            <Vista2D atomos={atomosEm(ultima.antes)} ligacoes={cena.ligacoes} centro={cena.c0} raio={cena.raio} {az} {inc} elementos={elementosDesenho} pequeno descricao="Antes" />
            <figcaption class="legenda">Antes</figcaption>
          </figure>
          <figure>
            <Vista2D atomos={atomosEm(ultima.meio)} ligacoes={cena.ligacoes} centro={cena.c0} raio={cena.raio} {az} {inc} elementos={elementosDesenho} fantasmas={posicoesDe(mol)} pequeno descricao="Depois só do giro: os átomos ainda não estão nos lugares" />
            <figcaption class="legenda">1 · só o giro</figcaption>
          </figure>
          <figure>
            <Vista2D atomos={atomosEm(pos)} ligacoes={cena.ligacoes} centro={cena.c0} raio={cena.raio} {az} {inc} elementos={elementosDesenho} fantasmas={posicoesDe(mol)} pequeno descricao="Depois do giro e da reflexão" />
            <figcaption class="legenda">2 · + reflexão</figcaption>
          </figure>
        </div>
      {/if}
    {/if}
  </div>

  {#if elementoXOperacao}
    <ul class="elemento-operacao" aria-label="Elemento e operação">
      <li>
        <svg viewBox="0 0 28 14" aria-hidden="true"><line x1="2" y1="7" x2="26" y2="7" class="am-elemento" style={selecionado.cor ? `stroke: var(${selecionado.cor})` : ''} /></svg>
        <span><strong>Elemento</strong> (o que existe, parado): {op.tipo === 'sigma' ? 'o plano' : op.tipo === 'i' ? 'o ponto central' : op.tipo === 'E' ? 'nenhum desenho' : 'o eixo'} <Simbolo texto={selecionado.nome} /></span>
      </li>
      <li class:apagado={!ultima}>
        <svg viewBox="0 0 28 14" aria-hidden="true"><path d="M2,11 Q14,0 26,9" class="am-operacao" /><path d="M22,5 L26,9 L21,11" class="am-operacao" /></svg>
        <span><strong>Operação</strong> (o que se faz): o movimento, nas setas tracejadas{ultima ? '' : ' (aparece ao aplicar)'}</span>
      </li>
    </ul>
  {/if}

  <!-- {S} no texto vira o nome do elemento com subscrito -->
  {#snippet textoExplica()}{#each explicar().split('{S}') as pedaco, j}{#if j > 0}<Simbolo texto={selecionado.nome} />{/if}{pedaco}{/each}{/snippet}
  {#if !compacto}
    <p class="explica">{@render textoExplica()}</p>
  {/if}

  <div class="acoes">
    <button type="button" class="botao botao-secundario" onclick={aplicar} disabled={animando}>
      {animando ? 'Aplicando…' : 'Aplicar '}{#if !animando}<Simbolo texto={selecionado.nome} />{/if}
    </button>
    <button type="button" class="botao botao-secundario" onclick={reiniciar} disabled={animando || (!ultima && k === 0)}>Voltar ao início</button>
    {#if compacto}
      <button type="button" class="opcao" aria-haspopup="dialog" onclick={(e) => cartaoTexto?.abrir(e.currentTarget)}>O que acontece?</button>
    {/if}
    {#if com3D}
      <button type="button" class="opcao" aria-pressed={modo3D} onclick={alternar3D}>{modo3D ? 'Voltar ao 2D' : 'Ativar 3D'}</button>
    {/if}
  </div>

  {#if compacto}
    <CartaoItem bind:this={cartaoTexto} rotulo="O que acontece"><p>{@render textoExplica()}</p></CartaoItem>
  {/if}

  <div aria-live="polite" class="saida" class:reserva={compacto}>
    {#if ultima && !ultima.simetria}
      <p class="msg erro">Não é operação de simetria: átomos caíram fora dos lugares ocupados (círculos tracejados).</p>
    {:else if potencia}
      <p class="contador">
        <span class="rotulo">Aplicado {k}×:</span>
        <strong class="mono"><Simbolo texto={rotuloPotencia} /></strong>
        {#if potencia.igual && k > 1}<span class="mono">= <Simbolo texto={potencia.igual} /></span>{/if}
        {#if potencia.igual === 'E'}<span class="legenda">(tudo voltou ao lugar)</span>{/if}
      </p>
      {#if periodo > 1}
        <span class="pontos" aria-hidden="true">
          {#each Array.from({ length: periodo }) as _, j}<span class:cheio={j < ((k - 1) % periodo) + 1}></span>{/each}
        </span>
      {/if}
    {/if}
    {#if ultima}<p class="legenda mapa">{mapa.join(' · ')}</p>{/if}
  </div>
</div>

<style>
  .painel {
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
    align-content: start;
  }
  .titulo,
  .mol,
  .explica,
  .mapa {
    margin: 0;
  }
  .chips,
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .opcao {
    font-family: var(--fonte-texto) !important;
  }
  .chip,
  .opcao {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: var(--espaco-1) var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-rotulo);
    font-weight: 600;
    cursor: pointer;
  }
  .chip.colorido {
    border-left: 5px solid var(--cor-el);
  }
  .chip[aria-pressed='true'],
  .opcao[aria-pressed='true'] {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
    border-color: var(--destaque-texto);
  }
  .chip.colorido[aria-pressed='true'] {
    border-left-color: var(--cor-el);
  }
  .figura {
    position: relative;
    min-width: 0;
  }
  .quadro {
    position: relative;
    border-radius: var(--raio-sm);
    background: var(--fundo);
    touch-action: none;
    cursor: grab;
  }
  .quadro:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .fase {
    position: absolute;
    top: var(--espaco-2);
    left: var(--espaco-2);
    padding: var(--espaco-1) var(--espaco-2);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-rotulo);
    font-weight: 600;
  }
  .quadros {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--espaco-2);
  }
  .quadros.tres {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .quadros.pequenos {
    margin-top: var(--espaco-2);
  }
  .quadros figure {
    margin: 0;
    min-width: 0;
    border-radius: var(--raio-sm);
    background: var(--fundo);
    text-align: center;
  }
  .quadros figcaption {
    padding-bottom: var(--espaco-1);
  }
  .elemento-operacao {
    display: grid;
    gap: var(--espaco-1);
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--tamanho-rotulo);
  }
  .elemento-operacao li {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
  }
  /* "Ainda não aplicado": cor secundária em vez de opacidade, para manter o contraste mínimo (4,5:1) */
  .elemento-operacao li.apagado,
  .elemento-operacao li.apagado strong {
    color: var(--texto-secundario);
  }
  .elemento-operacao svg {
    flex: none;
    width: 28px;
    height: 14px;
  }
  .am-elemento {
    stroke: var(--destaque-texto);
    stroke-width: 2.5;
    stroke-dasharray: 5 3;
  }
  .am-operacao {
    fill: none;
    stroke: var(--destaque-texto);
    stroke-width: 1.75;
    stroke-dasharray: 3 2;
  }
  .saida {
    display: grid;
    gap: var(--espaco-1);
    min-height: 2.5rem;
  }
  .contador {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--espaco-2);
    margin: 0;
    font-size: var(--tamanho-h3);
  }
  .contador .rotulo {
    font-size: var(--tamanho-rotulo);
  }
  .pontos {
    display: flex;
    gap: var(--espaco-1);
  }
  .pontos span {
    width: 12px;
    height: 12px;
    border: 2px solid var(--destaque-texto);
    border-radius: 50%;
  }
  .pontos span.cheio {
    background: var(--destaque-texto);
  }
  .msg {
    margin: 0;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
  }
  .msg.erro {
    background: var(--erro-suave);
    color: var(--erro);
  }
  .saida.reserva {
    min-height: 4.5rem; /* reserva o espaço do contador: nada pula quando aparece */
  }
</style>
