<script lang="ts">
  import Regua from '../visuais/Regua.svelte';
  // Cena 3: tubo do polarímetro. Compostos da Tab. 9.1 (McMurry p. 296); [α] por fração de enantiômero.
  import dados from '../../data/organica-03-estereoquimica.json';
  import { rotacaoObservada, misturaParaRotacao, excessoEnantiomerico } from '../../lib/organica-03-estereoquimica';

  let { descricao }: { descricao: string } = $props();
  const SUBS = dados.rotacoes_especificas_tab_9_1.itens.filter((x) => ['lactico-mais', 'cocaina', 'morfina', 'sacarose'].includes(x.id));
  const CAMINHOS = [0.5, 1, 2];
  const CONCS = [0.05, 0.1, 0.2];
  let s = $state(0);
  let l = $state(1);
  let c = $state(0.1);
  let pct = $state(100); // % do enantiômero que tem o [α] da tabela
  let previu = $state<string | null>(null);
  const f = (x: number, d = 2) => x.toFixed(d).replace('.', ',');
  const puro = $derived(SUBS[s].alfa_D);
  const alfaMistura = $derived(misturaParaRotacao(pct / 100, puro));
  const obs = $derived(rotacaoObservada(alfaMistura, l, c));
  const ee = $derived(Math.abs(2 * pct - 100));
  const vis = $derived(Math.max(-60, Math.min(60, obs * 4)));
  const eeCheck = $derived(Math.abs(alfaMistura) > 0 ? excessoEnantiomerico(alfaMistura, puro).eePct : 0);
</script>

<section class="pv" data-area="estrutura" aria-label="Polarímetro: rotação observada e excesso enantiomérico">
  {#if !previu}
    <div class="grupo" role="group" aria-label="Prever">
      <span>Antes de ver: uma mistura 50:50 dos dois enantiômeros desvia a luz?</span>
      <button type="button" class="botao botao-secundario" onclick={() => (previu = 'sim')}>Desvia, para um lado</button>
      <button type="button" class="botao botao-secundario" onclick={() => (previu = 'nao')}>Não desvia</button>
    </div>
  {:else}
    <p class="msg" role="status" aria-live="polite">{previu === 'nao' ? 'Certo: ' : 'Não: '}a mistura 50:50 (racêmica) tem rotação zero, porque cada enantiômero gira o mesmo tanto para o lado oposto. Teste no controle de proporção.</p>
    <div class="grupo" role="group" aria-label="Substância"><span>Substância:</span>
      {#each SUBS as x, i}<button type="button" class="botao botao-secundario" aria-pressed={s === i} onclick={() => (s = i)}>{x.nome}</button>{/each}
    </div>
    <div class="grupo" role="group" aria-label="Comprimento do tubo"><span>Tubo (dm):</span>
      {#each CAMINHOS as x}<button type="button" class="botao botao-secundario" aria-pressed={l === x} onclick={() => (l = x)}>{String(x).replace('.', ',')}</button>{/each}
      <span>Concentração (g/mL):</span>
      {#each CONCS as x}<button type="button" class="botao botao-secundario" aria-pressed={c === x} onclick={() => (c = x)}>{String(x).replace('.', ',')}</button>{/each}
    </div>
    <div class="prop">Proporção do enantiômero da tabela: <strong>{pct}%</strong> e <strong>{100 - pct}%</strong> do espelho
      <Regua bind:valor={pct} min={0} max={100} passo={5} marcas={[0, 50, 100]} rotulo="Proporção do enantiômero da tabela" falado={(v) => `${v} por cento do enantiômero da tabela e ${100 - v} por cento do outro`} />
    </div>
    <svg viewBox="0 0 320 120" role="img" aria-label={descricao}>
      <rect x="95" y="50" width="130" height="30" class="tubo" /><text x="160" y="69" text-anchor="middle" class="rot">tubo · {String(l).replace('.', ',')} dm</text>
      <line x1="15" y1="65" x2="95" y2="65" class="raio" /><line x1="225" y1="65" x2="305" y2="65" class="raio" />
      <g transform="translate(55 65)"><line x1="0" y1="-22" x2="0" y2="22" class="plano" /></g>
      <g transform={`translate(265 65) rotate(${vis})`}><line x1="0" y1="-22" x2="0" y2="22" class="plano sai" /></g>
      <text x="55" y="105" text-anchor="middle" class="rot">plano de entrada</text>
      <text x="265" y="105" text-anchor="middle" class="rot">plano de saída: {f(obs)}°</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>α observada = {f(obs)}°</strong>
      <span>[α] da mistura = {f(alfaMistura)} (puro: {f(puro)}); α = [α] × l × c = {f(alfaMistura)} × {String(l).replace('.', ',')} × {String(c).replace('.', ',')}.</span>
      <span>Excesso enantiomérico: <strong>{f(ee, 0)}%</strong>{pct === 50 ? ' (mistura racêmica: sem rotação)' : ''}. Conferência pelo modelo: {f(eeCheck, 0)}%.</span>
      <span>O sinal (+) ou (−) é medido; não diz se a molécula é R ou S.</span>
    </div>
  {/if}
</section>

<style>
  .pv { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; max-height: 200px; }
  .tubo { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.5; }
  .raio { stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 4 3; }
  .plano { stroke: var(--texto-secundario); stroke-width: 4; }
  .plano.sai { stroke: var(--area); }
  .rot { font-size: 11px; fill: var(--texto); }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .prop { display: grid; gap: 4px; font-size: var(--tamanho-rotulo); }
  .prop input { width: 100%; }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible, input:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
