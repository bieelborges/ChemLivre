<script lang="ts">
  // ============================================================
  // ArquiteturaDoEspectrofotometro.svelte — cena 5 do M14: feixe simples × feixe duplo × arranjo de diodos (Inst5, Seção 13D-2, p. 288–290; Fig. 13-12 e 13-13).
  //   A lâmpada derivar entre a leitura do branco e a da amostra é exemplo NOSSO (deriva de 0 a 5 %); o livro diz só que o feixe duplo compensa
  //   tudo, exceto as flutuações mais rápidas da fonte (p. 290). Os blocos são esquemáticos. Link: /equipamentos (espectrofotômetro por dentro).
  // Interação: três botões de arquitetura e um passo de deriva. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { url } from '../../lib/caminhos';
  import { DADOS, fmt, erroDeDeriva, type Arquitetura } from '../../lib/instrumental-uv-vis';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const ARQ = DADOS.arquiteturas.itens;
  const DERIVAS = [0, 0.01, 0.02, 0.03, 0.05];
  const A_VERDADEIRA = 0.5; // amostra do exemplo (nossa)
  let arq = $state<Arquitetura>('simples');
  let iD = $state(3);
  const info = $derived(ARQ.find((x) => x.id === arq)!);
  const d = $derived(DERIVAS[iD]);
  const r = $derived(erroDeDeriva(A_VERDADEIRA, d, arq));
  const ALTURAS = [14, 22, 40, 58, 34, 26, 48, 30, 20, 12]; // fileira de diodos: esquemática
  const leitura = $derived(
    `${info.rotulo}: ${info.texto} Com a lâmpada ${d === 0 ? 'estável' : `perdendo ${fmt(100 * d, 0)} % entre branco e amostra`}, uma amostra de A = ${fmt(A_VERDADEIRA, 3)} é lida como ${fmt(r.aLida, 3)} (erro de ${fmt(100 * r.erroRelativoC, 1)} % na concentração).` +
      (arq === 'pda' ? ' O ganho do arranjo é outro: todos os comprimentos de onda saem de uma só leitura, rápida.' : arq === 'duplo' ? ' O segundo caminho acompanha a lâmpada.' : ' Com varredura, o branco teria de ser refeito a cada comprimento de onda.'),
  );
</script>

<section class="painel" data-area="elementos" aria-label="Arquiteturas de espectrofotômetro e deriva da lâmpada" aria-describedby={`${uid}-d`}>
  <div class="escolha" role="group" aria-label="Arquitetura">
    {#each ARQ as x (x.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={arq === x.id} onclick={() => (arq = x.id as Arquitetura)}>{x.rotulo}</button>
    {/each}
  </div>
  <Passo rotulo="Deriva da lâmpada" valor={`${fmt(100 * d, 0)} %`} indice={iD} total={DERIVAS.length} aoMudar={(i) => (iD = i)} />
  <figure>
    <svg viewBox="0 0 330 150" role="img" aria-label={arq === 'simples' ? 'Esquema do feixe simples: lâmpada, monocromador, cubeta que recebe o branco e depois a amostra, detector.' : arq === 'duplo' ? 'Esquema do feixe duplo: lâmpada, monocromador, divisor de feixe que manda luz por dois caminhos, cubeta de referência e cubeta de amostra, dois detectores e razão entre eles.' : 'Esquema do arranjo de diodos: lâmpada, cubeta, rede fixa que espalha a luz e uma fileira de diodos que lê todos os comprimentos de onda de uma vez.'}>
      <defs><marker id={`${uid}-s`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" class="seta" /></marker></defs>
      {#snippet bloco(x: number, y: number, w: number, h: number, nome: string)}
        <rect {x} {y} width={w} height={h} class="bloco" /><text x={x + w / 2} y={y + h / 2 + 4} text-anchor="middle" class="t">{nome}</text>
      {/snippet}
      {#if arq === 'simples'}
        {@render bloco(4, 55, 52, 34, 'lâmpada')}{@render bloco(80, 55, 66, 34, 'monocrom.')}{@render bloco(170, 55, 70, 34, 'cubeta')}{@render bloco(264, 55, 60, 34, 'detector')}
        <line x1="56" x2="78" y1="72" y2="72" class="fio" marker-end={`url(#${uid}-s)`} /><line x1="146" x2="168" y1="72" y2="72" class="fio" marker-end={`url(#${uid}-s)`} /><line x1="240" x2="262" y1="72" y2="72" class="fio" marker-end={`url(#${uid}-s)`} />
        <text x="205" y="110" text-anchor="middle" class="t">1º branco, 2º amostra</text>
      {:else if arq === 'duplo'}
        {@render bloco(4, 55, 46, 34, 'lâmpada')}{@render bloco(66, 55, 62, 34, 'monocrom.')}{@render bloco(150, 55, 52, 34, 'divisor')}{@render bloco(222, 14, 62, 30, 'referência')}{@render bloco(222, 100, 62, 30, 'amostra')}{@render bloco(290, 55, 36, 34, 'razão')}
        <line x1="50" x2="64" y1="72" y2="72" class="fio" marker-end={`url(#${uid}-s)`} /><line x1="128" x2="148" y1="72" y2="72" class="fio" marker-end={`url(#${uid}-s)`} />
        <path d="M202,66 L212,29 L220,29" class="fio" marker-end={`url(#${uid}-s)`} /><path d="M202,78 L212,115 L220,115" class="fio" marker-end={`url(#${uid}-s)`} />
        <path d="M284,29 L308,29 L308,53" class="fio" marker-end={`url(#${uid}-s)`} /><path d="M284,115 L308,115 L308,91" class="fio" marker-end={`url(#${uid}-s)`} />
      {:else}
        {@render bloco(4, 55, 52, 34, 'lâmpada')}{@render bloco(80, 55, 64, 34, 'cubeta')}{@render bloco(168, 55, 66, 34, 'rede fixa')}
        <line x1="56" x2="78" y1="72" y2="72" class="fio" marker-end={`url(#${uid}-s)`} /><line x1="144" x2="166" y1="72" y2="72" class="fio" marker-end={`url(#${uid}-s)`} />
        {#each ALTURAS as h, k (k)}<rect x={252 + k * 7.5} y={110 - h} width="5" height={h} class="diodo" />{/each}
        <line x1="234" x2="250" y1="72" y2="72" class="fio" marker-end={`url(#${uid}-s)`} /><text x="290" y="120" text-anchor="middle" class="t">diodos</text>
      {/if}
    </svg>
    <figcaption>Esquema simplificado das Fig. 13-12 e 13-13 (Inst5, p. 288–290).</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <a class="botao botao-secundario cartao-link" href={url('/equipamentos')}>Abrir o espectrofotômetro por dentro</a>
  <p class="rodape">A deriva da lâmpada e a amostra de A = 0,5 são exemplo nosso; o comportamento de cada arquitetura vem do livro (p. 288–290).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .bloco { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .fio { stroke: var(--area); stroke-width: 2.2; fill: none; }
  .seta { fill: var(--area); }
  .diodo { fill: var(--area); opacity: 0.8; }
  .cartao-link { min-height: var(--altura-toque); justify-self: start; display: inline-flex; align-items: center; }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
