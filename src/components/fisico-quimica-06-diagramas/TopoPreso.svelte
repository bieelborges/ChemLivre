<script lang="ts">
  // Cena 3: 1-butanol e clorobenzeno. Prever o que sai no topo, escolher o balão e ligar o fogo: a escada sempre para no azeótropo.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { azeotropo, dados, ebulicao, pratos } from '../../lib/fisico-quimica-06-diagramas';
  let { descricao }: { descricao: string } = $props();

  const P = dados.butanol_clorobenzeno.pontos, N = 60;
  let z = $state(0.2), chute = $state(0.95), n = $state(-1), lados = $state<string[]>([]);
  const X = $derived(pratos(P, z, N));
  const topo = $derived(n >= 0 ? X[n] : null), parou = $derived(n >= N);
  $effect(() => {
    if (n < 0 || n >= N) return;
    if (semMovimento()) { n = N; return; }
    const t = setTimeout(() => (n = Math.min(N, n < 6 ? n + 1 : n + 3)), 110); return () => clearTimeout(t);
  });
  $effect(() => { if (parou) { const l = z < azeotropo ? 'e' : 'd'; if (!lados.includes(l)) lados = [...lados, l]; } });
  const cor = (x: number) => `color-mix(in srgb, var(--acidos) ${Math.round(x * 100)}%, var(--redox))`;
  const rx = (x: number) => 60 + x * 240;
  const gx = (x: number) => 34 + x * 172, gy = (T: number) => 176 - ((T - 387) / 18.5) * 152;
  const linha = (c: number) => P.map((p) => `${gx(p[c])},${gy(p[0])}`).join(' ');
  const escada = $derived.by(() => { let d = `M ${gx(z)} 180 V ${gy(ebulicao(P, z))}`; for (let k = 1; k <= n; k++) d += ` H ${gx(X[k])} V ${gy(ebulicao(P, X[k]))}`; return d; });
  const v = (x: number) => x.toFixed(2).replace('.', ',');
  const ligar = () => { if (n < 0) n = 0; };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="O topo que não passa">
  <div class="par">
    <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
      <!-- régua do topo: previsão e resultado -->
      <line x1={rx(0)} x2={rx(1)} y1="44" y2="44" class="barra" /><text x={rx(0)} y="64" class="rot">clorobenzeno</text><text x={rx(1)} y="64" text-anchor="end" class="rot">1-butanol</text>
      <path d={`M ${rx(chute)} 36 l -9 -14 h 18 Z`} class="alca vazia" /><text x={rx(chute)} y="16" text-anchor="middle" class="rot">previsão</text>
      {#if topo !== null}<circle cx={rx(topo)} cy="44" r="9" class="gota" style={`fill:${cor(topo)}`} />{/if}
      <!-- coluna, com anéis, e balão -->
      <path d="M 162 82 V 196 Q 126 206 126 236 Q 126 266 180 266 Q 234 266 234 236 Q 234 206 198 196 V 82 Z" class="vidro-c" />
      {#each Array(8) as _, i (i)}<rect x="165" y={184 - i * 13} width="30" height="9" rx="4" class="anel" style={n > i ? `fill:${cor(X[Math.round(((i + 1) * n) / 8)])}` : ''} />{/each}
      <path d="M 128 232 H 232 Q 232 264 180 264 Q 128 264 128 232 Z" style={`fill:${cor(z)}`} /><path d="M 180 82 V 70" class="lig" />
      <!-- fogo -->
      <path d="M 160 298 V 284 H 200 V 298" class="vidro-c" />{#if n >= 0}<path d="M 180 268 Q 166 280 172 288 H 188 Q 194 280 180 268 Z" class="fogo" />{/if}
      {#if n < 0}<rect x="146" y="268" width="68" height="44" class="toque" role="button" tabindex="0" aria-label="Acender o fogo" onclick={ligar} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ligar(); } }} />{/if}
      <text x="250" y="236" class="rot">no balão:</text><text x="250" y="252" class="rot-b">{v(z)} de butanol</text><path d={`M ${128 + z * 104} 230 l -8 -13 h 16 Z`} class="alca" />
      {#if n < 0}<Alca x={128 + z * 104} y={224} rotulo="Composição do balão: fração de 1-butanol" min={5} max={95} valor={Math.round(z * 100)} texto={v(z)} cursor="ew-resize" aomover={(p) => (z = lim((p.x - 128) / 104, 0.05, 0.95))} aoseta={(d) => (z = lim(z + d * 0.05, 0.05, 0.95))} />
        <Alca x={rx(chute)} y={30} rotulo="Previsão: fração de 1-butanol no topo" min={0} max={100} valor={Math.round(chute * 100)} texto={v(chute)} cursor="ew-resize" aomover={(p) => (chute = lim((p.x - 60) / 240, 0, 1))} aoseta={(d) => (chute = lim(chute + d * 0.05, 0, 1))} />{/if}
    </svg>
    <svg viewBox="0 0 220 200" class="cena-svg grafico" role="img" aria-label={`Diagrama com mínimo em ${v(azeotropo)}. ${n >= 0 ? `Topo em ${v(topo!)}.` : ''}`}>
      <path d="M 34 14 V 180 H 212" class="eixo" /><polyline points={linha(1)} class="liq" /><polyline points={linha(2)} class="vap" /><text x="4" y="12" class="rot">T / K</text>
      <line x1={gx(azeotropo)} x2={gx(azeotropo)} y1={gy(388.6)} y2="180" class="guia-c" /><path d={escada} class="escada" />{#if topo !== null}<circle cx={gx(topo)} cy={gy(ebulicao(P, topo))} r="4.5" class="ponto" />{/if}
      <text x="34" y="196" class="rot">clorobenzeno</text><text x="212" y="196" text-anchor="end" class="rot">1-butanol</text>
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if n < 0}Marque no alto o que você espera que saia no topo da coluna, escolha a mistura do balão e toque no queimador.
    {:else if !parou}A bolha sobe de anel em anel: {v(topo!)} de butanol.
    {:else}O topo parou em {v(topo!)}. Ali o vapor sai praticamente igual ao líquido, e mais pratos não ajudam: é o azeótropo, perto de {v(azeotropo)}. {lados.length < 2 ? `Recomece com ${z < azeotropo ? 'mais' : 'menos'} butanol no balão e veja se dá para chegar pelo outro lado.` : 'Dos dois lados, a coluna leva ao mesmo ponto.'}{/if}
  </p>
  {#if n >= 0}<button type="button" class="recomecar" onclick={() => (n = -1)}>Apagar o fogo e recomeçar</button>{/if}
</section>

<style>
  .barra { stroke: var(--borda); stroke-width: 10; stroke-linecap: round; } .gota { stroke: var(--texto); stroke-width: 1.6; } .anel { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1; }
  .fogo { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .liq, .vap { fill: none; stroke-width: 2.2; stroke: var(--destaque); } .vap { stroke: var(--quimiometria); } .escada { fill: none; stroke: var(--erro); stroke-width: 1.6; }
</style>
