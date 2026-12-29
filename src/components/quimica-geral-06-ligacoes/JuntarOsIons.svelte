<script lang="ts">
  // Cena 2: o elétron vai do Na ao Cl (custa 147 kJ/mol) e os íons se aproximam (a conta fica negativa).
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { custoDoEletron, dados, energiaPar } from '../../lib/quimica-geral-06-ligacoes';
  let { descricao }: { descricao: string } = $props();

  const LONGE = 1500, PERTO = dados.nacl.distancia_pm;
  let passou = $state(false), r = $state(LONGE), minimo = $state(LONGE);
  const XN = 62, Y = 108;
  // escala: distância real no eixo, com o tamanho dos íons só ilustrativo
  const xc = $derived(XN + 34 + (r / LONGE) * 214);
  const E = $derived(passou ? energiaPar(r) : 0);
  const juntos = $derived(r <= PERTO + 1);
  const ye = (e: number) => 72 - e * 0.27; // zero em y = 72
  const gx = (d: number) => 40 + (d / LONGE) * 186;
  const curva = Array.from({ length: 90 }, (_, k) => PERTO * 0.97 + ((LONGE - PERTO * 0.97) * k) / 89).map((d, k) => `${k ? 'L' : 'M'} ${gx(d).toFixed(1)} ${ye(energiaPar(d)).toFixed(1)}`).join(' ');
  function mudar(v: number) { r = lim(v, PERTO, LONGE); if (Math.abs(r - PERTO) < 22) r = PERTO; minimo = Math.min(minimo, r); }
  const kj = (e: number) => `${e < 0 ? '−' : '+'}${Math.abs(Math.round(e))} kJ/mol`;
  function recomecar() { passou = false; r = LONGE; minimo = LONGE; }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Tirar custa, juntar compensa">
  <div class="par">
    <svg viewBox="0 0 360 220" class="cena-svg" role="group" aria-label={descricao}>
      {#if passou}
        <line x1={XN} y1={Y + 62} x2={xc} y2={Y + 62} class="eixo" /><path d={`M ${XN} ${Y + 56} v 12 M ${xc} ${Y + 56} v 12`} class="eixo" />
        <text x={(XN + xc) / 2} y={Y + 80} text-anchor="middle" class="rot">{Math.round(r)} pm</text>
      {/if}
      <circle cx={XN} cy={Y} r={passou ? 20 : 34} class="bola na" class:ion={passou} /><text x={XN} y={Y + 5} text-anchor="middle" class="simb">{passou ? 'Na⁺' : 'Na'}</text>
      <circle cx={xc} cy={Y} r={passou ? 35 : 27} class="bola cl" class:ion={passou} /><text x={xc} y={Y + 5} text-anchor="middle" class="simb">{passou ? 'Cl⁻' : 'Cl'}</text>
      <text x="180" y="18" text-anchor="middle" class="rot-b">{!passou ? 'dois átomos neutros, longe um do outro' : juntos ? 'par iônico' : 'dois íons'}</text>
      {#if passou}
        {#if !juntos}<path d={`M ${XN + 24} ${Y - 40} h 26 m -7 -5 l 7 5 l -7 5 M ${xc - 24} ${Y - 40} h -26 m 7 -5 l -7 5 l 7 5`} class="forca" />{/if}
        <Alca x={xc} y={Y} w={72} h={72} rotulo="Íon cloreto: aproximar do sódio" min={236} max={LONGE} valor={Math.round(r)} texto={`${Math.round(r)} picômetros, ${kj(E)}`} cursor="ew-resize"
          aomover={(p) => mudar(((p.x - XN - 34) / 214) * LONGE)} aoseta={(d) => mudar(r + d * (r > 500 ? 100 : 25))} />
      {:else}
        <Peca casa={{ x: XN + 34, y: Y - 14 }} alvos={[{ id: 'cl', x: xc, y: Y, nome: 'átomo de cloro' }]} raio={52} rotulo="Elétron de valência do sódio" aoencaixar={() => (passou = true)}>
          <circle r="7" class="eletron" /><path d="M -3 0 h 6" class="menos" />
        </Peca>
      {/if}
    </svg>
    <svg viewBox="0 0 240 220" class="cena-svg grafico" role="img" aria-label={`Energia agora: ${kj(E)}, em relação aos átomos neutros separados.`}>
      <path d="M 40 12 V 206" class="eixo" /><path d={`M 40 ${ye(0)} H 232`} class="eixo zero" />
      <text x="36" y={ye(0) + 4} text-anchor="end" class="rot">0</text><text x="46" y="14" class="rot">energia</text>
      <text x="46" y={ye(0) - 6} class="rot">átomos neutros</text>
      {#if minimo < LONGE}<path d={curva} class="curva-e" />{/if}
      <text x="232" y="210" text-anchor="end" class="rot">distância →</text>
      <circle cx={gx(passou ? r : LONGE)} cy={ye(E)} r="7" class="ponto" />
      <text x={passou && r < 700 ? gx(r) + 14 : 226} y={passou && r < 700 ? ye(E) + 4 : ye(E) - 14} text-anchor={passou && r < 700 ? 'start' : 'end'} class="rot-b" class:oculto={!passou}>{kj(E)}</text>
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if !passou}O sódio tem um elétron de valência. Arraste-o até o cloro. A energia vai subir ou descer?
    {:else if r === LONGE}Subiu {custoDoEletron} kJ/mol: arrancar do sódio custa {dados.nacl.ionizar_na_kJ}, e o cloro só devolve {dados.nacl.ganho_cl_kJ}. Trocar o elétron, sozinho, não compensa. Agora aproxime os íons.
    {:else if juntos}{kj(E)} a {Math.round(PERTO)} pm. A atração entre os íons pagou o elétron e ainda sobrou: é ela que segura a ligação.
    {:else if E > 0}Ainda acima dos átomos neutros ({kj(E)}). Continue aproximando.
    {:else}Abaixo de zero ({kj(E)}): daqui para dentro, os íons são mais estáveis que os átomos neutros.{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .na { fill: var(--borda); } .cl { fill: var(--acidos-suave); stroke: var(--acidos); }
  .na.ion { fill: var(--erro-suave); stroke: var(--erro); }
  .bola { transition: r 0.4s; }
  .simb { font-size: 15px; font-weight: 700; fill: var(--texto); pointer-events: none; }
  .eletron { fill: var(--quimiometria); stroke: var(--superficie); stroke-width: 1.2; } .menos { stroke: var(--superficie); stroke-width: 1.6; }
  .forca { fill: none; stroke: var(--destaque); stroke-width: 2.4; }
  .zero { stroke-dasharray: 4 4; }
  .ponto { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; }
  .oculto { opacity: 0; }
  @media (prefers-reduced-motion: reduce) { .bola { transition: none; } }
</style>
