<script lang="ts">
  // ============================================================
  // ContracaoLantanidica.svelte — RECURSO ÂNCORA do módulo 15.
  //
  // O que mostra: o raio dos íons Ln³⁺ de La a Lu, TODOS com o mesmo número de coordenação (NC 8,
  // Housecroft Tab. 24.1, p. 742), e ao lado a consequência: Zr⁴⁺ e Hf⁴⁺ quase do mesmo tamanho.
  //
  // Como se usa:
  //   1) PREVER antes de ver: o aluno toca num dos três esboços (sobe, fica, cai). Só então os pontos aparecem
  //      e a frase diz se a previsão acertou (regra "prever antes de ver").
  //   2) Tocar num ponto (ou Tab até o gráfico, ← → para andar, Enter para abrir) abre o cartão COLADO ao ponto:
  //      raio, conferência do CRC, configuração 4fⁿ do íon e quanto já encolheu desde o La³⁺.
  //   3) Tocar em Zr ou Hf abre o cartão deles (íon NC 6 e metal NC 12).
  // O círculo de cada íon tem raio proporcional ao raio iônico (tamanho e posição dizem a mesma coisa).
  // A química mora em src/lib/lantanideos.ts; aqui só se desenha.
  //
  // Props: descricao (obrigatório, texto para leitor de tela).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { escalaLinear } from '../../lib/grafico-escala';
  import { FONTE_RAIOS, FONTE_ZR_HF, LANTANIDEOS, ZR_HF, configuracaoLegivel, contracao, raio, raios, type ParZrHf } from '../../lib/lantanideos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  // ---------- dados (do modelo) ----------
  const SERIE = raios('ln3_NC8_housecroft');
  const C = contracao('ln3_NC8_housecroft');
  const LA = SERIE[0].r as number;

  // ---------- previsão ----------
  type Palpite = 'sobe' | 'fica' | 'cai';
  const PALPITES: { id: Palpite; texto: string; pontos: string }[] = [
    { id: 'sobe', texto: 'Aumenta', pontos: '4,20 20,13 36,4' },
    { id: 'fica', texto: 'Fica igual', pontos: '4,12 20,12 36,12' },
    { id: 'cai', texto: 'Diminui', pontos: '4,4 20,11 36,20' },
  ];
  let palpite = $state<Palpite | null>(null);
  const revelado = $derived(palpite !== null);

  // ---------- geometria do gráfico ----------
  const W = 600;
  const H = 300;
  const M = { e: 52, d: 18, t: 18, b: 44 };
  const x = escalaLinear([0, SERIE.length - 1], [M.e + 14, W - M.d - 14]);
  const y = escalaLinear([94, 118], [H - M.b, M.t]);
  const MARCAS_Y = [95, 100, 105, 110, 115];
  const raioPx = (r: number) => r * 0.1; // círculo ∝ raio iônico
  const linha = SERIE.map((p, i) => `${x(i).toFixed(1)},${y(p.r as number).toFixed(1)}`).join(' ');

  // ---------- cartão ----------
  let cartao: CartaoItem | undefined = $state();
  type Sel = { tipo: 'ln'; i: number } | { tipo: 'zh'; par: ParZrHf };
  let sel = $state<Sel | null>(null);
  let foco = $state(0); // índice do ponto que recebe o Tab (foco "itinerante")
  let pontos: (SVGGElement | undefined)[] = $state([]);

  function abrirLn(i: number, alvo: Element) {
    sel = { tipo: 'ln', i };
    foco = i;
    cartao?.abrir(alvo as HTMLElement);
  }
  function abrirZH(par: ParZrHf, alvo: Element) {
    sel = { tipo: 'zh', par };
    cartao?.abrir(alvo as HTMLElement);
  }
  function tecla(ev: KeyboardEvent, i: number) {
    const ir = (k: number) => {
      ev.preventDefault();
      foco = Math.max(0, Math.min(SERIE.length - 1, k));
      pontos[foco]?.focus();
    };
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') ir(i + 1);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') ir(i - 1);
    else if (ev.key === 'Home') ir(0);
    else if (ev.key === 'End') ir(SERIE.length - 1);
    else if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrirLn(i, ev.currentTarget as Element);
    }
  }
  const crc8 = (s: string) => raio(s, 'ln3_NC8_crc');
</script>

<section class="contracao cartao" data-area="elementos" aria-label={descricao}>
  <div class="prever" role="group" aria-labelledby="prev-tit">
    <span id="prev-tit" class="rot">Antes de ver: de La³⁺ a Lu³⁺, o raio do íon…</span>
    <div class="opcoes">
      {#each PALPITES as p}
        <button type="button" class="palpite" aria-pressed={palpite === p.id} onclick={() => (palpite = p.id)}>
          <svg viewBox="0 0 40 24" width="40" height="24" aria-hidden="true"><polyline points={p.pontos} /></svg>
          {p.texto}
        </button>
      {/each}
    </div>
    <p class="retorno" aria-live="polite">
      {#if palpite === 'cai'}
        Isso: cai {C.diferencaPm} pm, sem nenhum salto para cima. Cada 4f a mais blinda mal o próton a mais (Housecroft p. 743).
      {:else if palpite}
        Veja os pontos: o raio cai {C.diferencaPm} pm, de {LA} a {C.ultimo.r} pm. A carga nuclear sobe e o 4f blinda mal (Housecroft p. 743).
      {:else}
        Escolha um esboço para revelar os dados.
      {/if}
    </p>
  </div>

  <div class="corpo">
    <figure class="grafico">
      <svg viewBox="0 0 {W} {H}" role="group" aria-label="Raio de Ln³⁺ (pm, NC 8) de La a Lu">
        <!-- eixos e grade -->
        {#each MARCAS_Y as v}
          <line class="grade" x1={M.e} x2={W - M.d} y1={y(v)} y2={y(v)} />
          <text class="marca" x={M.e - 8} y={y(v) + 4} text-anchor="end">{v}</text>
        {/each}
        <text class="eixo" x={14} y={H / 2} transform="rotate(-90 14 {H / 2})" text-anchor="middle">raio de Ln³⁺ (pm, NC 8)</text>
        {#each SERIE as p, i}
          <text class="marca" x={x(i)} y={H - M.b + 18} text-anchor="middle">{p.simbolo}</text>
        {/each}
        <text class="eixo" x={(M.e + W - M.d) / 2} y={H - 6} text-anchor="middle">4f⁰ (La³⁺) → 4f¹⁴ (Lu³⁺)</text>

        {#if revelado}
          <polyline class="liga" points={linha} />
          {#each SERIE as p, i}
            <g
              class="ponto"
              class:ativo={sel?.tipo === 'ln' && sel.i === i}
              role="button"
              tabindex={foco === i ? 0 : -1}
              aria-label={`${LANTANIDEOS[i].nome}, ${p.simbolo}³⁺: ${p.r} pm`}
              bind:this={pontos[i]}
              onclick={(ev) => abrirLn(i, ev.currentTarget)}
              onkeydown={(ev) => tecla(ev, i)}
            >
              <circle cx={x(i)} cy={y(p.r as number)} r={raioPx(p.r as number)} />
            </g>
          {/each}
          <!-- a queda total, como cota -->
          <g class="cota" aria-hidden="true">
            <line x1={x(SERIE.length - 1) - 30} x2={x(SERIE.length - 1) - 30} y1={y(LA)} y2={y(C.ultimo.r as number)} />
            <line class="tracejada" x1={x(0)} x2={x(SERIE.length - 1) - 24} y1={y(LA)} y2={y(LA)} />
            <text x={x(SERIE.length - 1) - 36} y={(y(LA) + y(C.ultimo.r as number)) / 2} text-anchor="end">−{C.diferencaPm} pm</text>
          </g>
        {:else}
          <text class="oculto" x={(M.e + W - M.d) / 2} y={H / 2} text-anchor="middle">os dados aparecem depois do seu palpite</text>
        {/if}
      </svg>
      <figcaption class="sec">Mesmo NC (8) em toda a série; tamanho do círculo proporcional ao raio. {FONTE_RAIOS.split(';')[0]}.</figcaption>
    </figure>

    <aside class="zrhf" aria-label="Consequência: Zr e Hf">
      <span class="rot">Consequência, grupo 4</span>
      {#each ZR_HF as par, k}
        {#if k === 1}
          <div class="entre" aria-hidden="true">↓ um período abaixo, depois de La–Lu</div>
        {/if}
        <button type="button" class="par" class:ativo={sel?.tipo === 'zh' && sel.par.simbolo === par.simbolo} onclick={(ev) => abrirZH(par, ev.currentTarget)} aria-label={`${par.simbolo}⁴⁺: ${par.ionPm} pm`}>
          <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><circle cx="20" cy="20" r={par.ionPm * 0.25} /></svg>
          <span><strong>{par.simbolo}⁴⁺</strong> <span class="mono">{par.ionPm} pm</span></span>
        </button>
      {/each}
      <p class="sec">Quase iguais: os lantanídeos entre La e Hf encolhem a terceira fileira do bloco d (Housecroft p. 649).</p>
    </aside>
  </div>

  <CartaoItem bind:this={cartao} rotulo={sel?.tipo === 'ln' ? `Íon ${SERIE[sel.i].simbolo}³⁺` : sel ? `${sel.par.simbolo}` : 'Íon'} titulo={sel?.tipo === 'ln' ? `${LANTANIDEOS[sel.i].nome}, ${SERIE[sel.i].simbolo}³⁺` : sel ? (sel.par.simbolo === 'Zr' ? 'Zircônio' : 'Háfnio') : ''}>
    {#if sel?.tipo === 'ln'}
      {@const p = SERIE[sel.i]}
      {@const ln = LANTANIDEOS[sel.i]}
      <p>Raio (NC 8): <strong class="mono">{p.r} pm</strong> <span class="sec">(Housecroft Tab. 24.1, p. 742)</span></p>
      <p>Conferência CRC (Shannon), NC 8: {#if crc8(p.simbolo) !== null}<span class="mono">{crc8(p.simbolo)} pm</span>{:else}<span class="sec">o CRC não traz este íon</span>{/if}</p>
      <p>Íon: <span class="mono">{configuracaoLegivel(ln.M3)}</span> (Z = {ln.Z})</p>
      {#if sel.i > 0}<p>Já encolheu <strong class="mono">{LA - (p.r as number)} pm</strong> desde o La³⁺.</p>{/if}
    {:else if sel?.tipo === 'zh'}
      <p>Íon {sel.par.simbolo}⁴⁺ (NC 6): <strong class="mono">{sel.par.ionPm} pm</strong></p>
      <p>Metal (NC 12): <strong class="mono">{sel.par.metalPm} pm</strong></p>
      <p>
        {#if sel.par.simbolo === 'Hf'}Um período abaixo do Zr, mas do mesmo tamanho: os 4f preenchidos antes dele encolheram tudo. Por isso Zr e Hf têm química quase igual e são difíceis de separar (Housecroft p. 649; Cotton p. 1058).{:else}O Zr está no 5º período, antes dos lantanídeos. Compare com o Hf, logo abaixo.{/if}
      </p>
      <p class="sec">{FONTE_ZR_HF}.</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .contracao {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .rot {
    font-weight: 600;
    font-size: var(--tamanho-rotulo);
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .prever {
    display: grid;
    gap: var(--espaco-2);
  }
  .opcoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .palpite {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-2);
    min-height: var(--altura-toque);
    min-width: 9.5rem;
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .palpite polyline {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .palpite[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    font-weight: 700;
    box-shadow: inset 0 0 0 2px var(--area);
  }
  .retorno {
    margin: 0;
    min-height: 2.8em; /* reserva: o texto muda, o layout não pula */
    font-size: var(--tamanho-rotulo);
    color: var(--texto-corpo);
  }
  .corpo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-4);
    align-items: flex-start;
  }
  .grafico {
    flex: 3 1 24rem;
    min-width: 0;
    margin: 0;
    display: grid;
    gap: var(--espaco-2);
  }
  svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .grade {
    stroke: var(--borda);
    stroke-width: 1;
  }
  .marca,
  .eixo,
  .oculto,
  .cota text {
    font-family: var(--fonte-texto);
    font-size: 13px;
    fill: var(--texto-secundario);
  }
  .marca {
    font-family: var(--fonte-mono);
  }
  .eixo {
    fill: var(--texto);
  }
  .liga {
    fill: none;
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .ponto {
    cursor: pointer;
  }
  .ponto circle {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 2;
  }
  .ponto.ativo circle,
  .ponto:hover circle {
    fill: var(--area);
  }
  .ponto:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .cota line {
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .cota .tracejada {
    stroke: var(--texto-secundario);
    stroke-dasharray: 4 4;
    stroke-width: 1;
  }
  .cota text {
    fill: var(--texto);
    font-weight: 700;
  }
  .zrhf {
    flex: 1 1 13rem;
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-3);
    background: var(--fundo);
    border-radius: var(--raio-sm);
  }
  .par {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
    min-height: var(--altura-toque);
    padding: var(--espaco-1) var(--espaco-2);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
    text-align: left;
  }
  .par circle {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 2;
  }
  .par.ativo,
  .par:hover {
    border-color: var(--area);
  }
  .entre {
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
    padding-left: var(--espaco-2);
  }
  .palpite:focus-visible,
  .par:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: no-preference) {
    .ponto circle {
      transition: fill 0.15s;
    }
  }
</style>
