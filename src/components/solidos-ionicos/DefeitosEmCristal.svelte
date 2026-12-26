<script lang="ts">
  // ============================================================
  // DefeitosEmCristal.svelte — defeitos pontuais num corte 2D de um cristal iônico (tipo NaCl): Schottky e Frenkel.
  //
  //  · Schottky: um cátion e um ânion vizinhos saem do interior e vão para a superfície; ficam DOIS vazios, um de cada
  //    carga, e o cristal continua neutro.
  //  · Frenkel: um cátion pula para um interstício (o meio de um quadrado de íons) e deixa UM vazio.
  //  Definições: CRC Handbook, glossário ("Defect", p. 2-43); Miessler, 5ª ed., 7.6, p. 237 (vazio e autointersticial).
  //  Exemplos de sais (AgBr, NaCl) ainda estão sem fonte conferida no JSON: por isso a figura NÃO diz qual sal faz qual.
  //
  // Animação curta em laço (antes → depois → antes...), com botão de pausa e botões ‹ Antes / Depois › para ver
  // passo a passo. Quem pediu "reduzir movimento" começa com o laço PARADO e vê as trocas sem deslizamento.
  // Toda a geometria vem do modelo (redeComDefeito em src/lib/solidos-ionicos.ts); aqui só se desenha.
  // O SVG não tem texto (os rótulos ficam na legenda em HTML), então nada fica menor que 12 px no celular.
  //
  // Props:
  //   descricao  (obrigatório) frase para leitor de tela
  //   tipo       (opcional) 'schottky' (padrão) | 'frenkel'
  // ============================================================
  import { onMount, untrack } from 'svelte';
  import { defeito, redeComDefeito, type TipoDefeito } from '../../lib/solidos-ionicos';

  interface Props {
    descricao: string;
    tipo?: TipoDefeito;
  }
  let { descricao, tipo: inicial = 'schottky' }: Props = $props();

  let tipo = $state<TipoDefeito>(untrack(() => inicial));
  let depois = $state(false); // false = cristal perfeito; true = com o defeito
  let tocando = $state(true);
  let semMovimento = $state(false);

  const rede = $derived(redeComDefeito(tipo));
  const info = $derived(defeito(tipo));

  onMount(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    semMovimento = mq.matches;
    if (mq.matches) tocando = false;
    const aoMudar = () => (semMovimento = mq.matches);
    mq.addEventListener('change', aoMudar);
    return () => mq.removeEventListener('change', aoMudar);
  });

  // laço: 1,6 s no "antes", 2,4 s no "depois". O efeito só AGENDA a troca (não escreve no que lê na mesma hora).
  $effect(() => {
    if (!tocando) return;
    const espera = depois ? 2400 : 1600;
    const t = setTimeout(() => (depois = !depois), espera);
    return () => clearTimeout(t);
  });

  function trocarTipo(t: TipoDefeito) {
    tipo = t;
    depois = false;
  }
  function passo(paraDepois: boolean) {
    tocando = false;
    depois = paraDepois;
  }

  // ---------- geometria (unidades do modelo × ESPACO) ----------
  const ESPACO = 40;
  const R_CATION = 10;
  const R_ANION = 14;
  const vb = $derived({
    x: -ESPACO * 0.75,
    y: -ESPACO * 0.75,
    w: (rede.colunas + 1) * ESPACO + ESPACO * 0.5,
    h: (rede.linhas - 1) * ESPACO + ESPACO * 1.5,
  });
  const pos = (s: (typeof rede.sitios)[number]) => (depois && s.move ? s.ate : s.de);

  const descricaoDesenho = $derived(
    `Corte de um cristal iônico com ${rede.colunas} por ${rede.linhas} íons, cátions pequenos e ânions grandes alternados. ` +
      (depois
        ? tipo === 'schottky'
          ? 'Agora: um cátion e um ânion do interior foram para a superfície, à direita; ficaram dois vazios.'
          : 'Agora: um cátion saiu do lugar e está num interstício, entre quatro íons; ficou um vazio.'
        : 'Agora: cristal perfeito, sem defeito.'),
  );
</script>

<section class="defeitos cartao" data-area="solidos" aria-label={descricao}>
  <div class="controles">
    <div class="grupo" role="group" aria-label="Tipo de defeito">
      <button type="button" class="botao opcao" aria-pressed={tipo === 'schottky'} onclick={() => trocarTipo('schottky')}>Schottky</button>
      <button type="button" class="botao opcao" aria-pressed={tipo === 'frenkel'} onclick={() => trocarTipo('frenkel')}>Frenkel</button>
    </div>
    <div class="grupo" role="group" aria-label="Animação">
      <button type="button" class="botao opcao passo" aria-label="Antes: cristal perfeito" aria-pressed={!depois} onclick={() => passo(false)}>‹ Antes</button>
      <button type="button" class="botao opcao passo" aria-label="Depois: com o defeito" aria-pressed={depois} onclick={() => passo(true)}>Depois ›</button>
      <button type="button" class="botao opcao pausa" aria-pressed={!tocando} onclick={() => (tocando = !tocando)}>{tocando ? 'Pausar' : 'Repetir'}</button>
    </div>
  </div>

  <figure class="figura">
    <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} role="img" aria-label={descricaoDesenho} class:suave={!semMovimento}>
      <!-- contorno do cristal (a "superfície" é a borda; a coluna extra à direita é onde os íons do Schottky chegam) -->
      <rect
        x={-ESPACO / 2}
        y={-ESPACO / 2}
        width={rede.colunas * ESPACO}
        height={rede.linhas * ESPACO}
        class="cristal"
        rx="6"
      />
      {#if depois}
        {#each rede.vazios as v (`${v.x}-${v.y}`)}
          {@const r = v.ion === 'cation' ? R_CATION : R_ANION}
          <rect x={v.x * ESPACO - r} y={v.y * ESPACO - r} width={2 * r} height={2 * r} class="vazio" rx="3" />
        {/each}
      {/if}
      {#each rede.sitios as s (s.id)}
        {@const p = pos(s)}
        <circle
          cx="0"
          cy="0"
          r={s.ion === 'cation' ? R_CATION : R_ANION}
          class={s.ion}
          class:movel={s.move}
          style={`transform: translate(${p.x * ESPACO}px, ${p.y * ESPACO}px)`}
        />
      {/each}
    </svg>
    <figcaption class="legenda">
      <span class="chave"><span class="amostra cation" aria-hidden="true"></span>cátion</span>
      <span class="chave"><span class="amostra anion" aria-hidden="true"></span>ânion</span>
      <span class="chave"><span class="amostra vazio" aria-hidden="true"></span>vazio</span>
      <span class="chave"><span class="amostra movel" aria-hidden="true"></span>íon que se move</span>
      <span>Esquema 2D: o cristal real é 3D.</span>
    </figcaption>
  </figure>

  <p class="texto">
    <strong>{tipo === 'schottky' ? 'Schottky' : 'Frenkel'}:</strong>
    {tipo === 'schottky'
      ? 'um par cátion–ânion sai para a superfície; ficam dois vazios e a carga continua zero.'
      : 'um íon vai para um interstício e deixa um vazio; nenhum íon sai do cristal.'}
    <span class="fonte">({info.fonte.split(' (')[0]})</span>
  </p>
</section>

<style>
  .defeitos {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .controles,
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
    align-items: center;
  }
  .controles {
    gap: var(--espaco-3);
  }
  .opcao {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .opcao[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    box-shadow: inset 0 0 0 1px var(--area);
  }
  .pausa {
    min-width: 6.5rem; /* "Pausar" e "Repetir" ocupam o mesmo espaço */
  }
  .figura {
    margin: 0;
    display: grid;
    gap: var(--espaco-2);
  }
  .figura svg {
    width: 100%;
    max-width: 30rem;
    height: auto;
    margin-inline: auto;
  }
  .cristal {
    fill: none;
    stroke: var(--borda);
    stroke-width: 1.5;
  }
  .cation {
    fill: var(--area);
  }
  .anion {
    fill: var(--texto-secundario);
  }
  .movel {
    stroke: var(--texto);
    stroke-width: 3;
  }
  .suave .movel {
    transition: transform 900ms ease-in-out;
  }
  .vazio {
    fill: none;
    stroke: var(--texto);
    stroke-width: 1.5;
    stroke-dasharray: 3 3;
  }
  .legenda {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1) var(--espaco-3);
    align-items: center;
  }
  .chave {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .amostra {
    display: inline-block;
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 50%;
  }
  .amostra.cation {
    background: var(--area);
  }
  .amostra.anion {
    background: var(--texto-secundario);
  }
  .amostra.vazio {
    border-radius: 3px;
    border: 1.5px dashed var(--texto);
  }
  .amostra.movel {
    border: 3px solid var(--texto);
  }
  .texto {
    margin: 0;
    color: var(--texto-corpo);
  }
  .fonte {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .opcao:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .suave .movel {
      transition: none;
    }
  }
</style>
