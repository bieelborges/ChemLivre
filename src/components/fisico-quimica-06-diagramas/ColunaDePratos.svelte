<script lang="ts">
  // Cena 1 (âncora): coluna de destilação do ar. Cada bolha levada ao prato de cima é um degrau da escada no diagrama T–x.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados, ebulicao, pratos } from '../../lib/fisico-quimica-06-diagramas';
  let { descricao }: { descricao: string } = $props();

  const P = dados.ar.pontos, N = 6, X = pratos(P, 0.82, N), META = 4;
  let nivel = $state(0), bandeira = $state<number | null>(null), aviso = $state('');
  const yp = (k: number) => 246 - k * 36; // k = 0 é o balão
  const cor = (x: number) => `color-mix(in srgb, var(--destaque) ${Math.round(x * 100)}%, var(--superficie))`;
  function subir() { if (bandeira === null) { aviso = 'Antes, finque a bandeira no prato em que você espera 98% de N₂.'; return; } aviso = ''; nivel++; }
  // diagrama
  const gx = (x: number) => 34 + x * 172, gy = (T: number) => 176 - ((T - 76) / 16) * 152;
  const linha = (c: number) => P.map((p) => `${gx(p[c])},${gy(p[0])}`).join(' ');
  const escada = $derived.by(() => { let d = `M ${gx(X[0])} 180 V ${gy(ebulicao(P, X[0]))}`; for (let k = 1; k <= nivel; k++) d += ` H ${gx(X[k])} V ${gy(ebulicao(P, X[k]))}`; return d; });
  const pct = (x: number) => { const v = 100 * (1 - x); return v > 95 ? v.toFixed(1).replace('.', ',') : String(Math.round(v)); };
  function recomecar() { nivel = 0; bandeira = null; aviso = ''; }
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Coluna de pratos">
  <div class="par">
    <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
      <path d="M 130 30 V 226 Q 90 236 90 262 Q 90 288 124 288 H 236 Q 270 288 270 262 Q 270 236 230 226 V 30 Q 230 16 180 16 Q 130 16 130 30 Z" class="vidro-c" />
      <path d="M 93 256 H 267 Q 270 286 236 286 H 124 Q 90 286 93 256 Z" style={`fill:${cor(X[0])}`} />
      {#each Array(N - 1) as _, i (i)}{@const k = i + 1}
        <path d={`M 132 ${yp(k) + 8} H 228`} class="lig" />{#each [150, 180, 210] as x (x)}<rect x={x - 3} y={yp(k) + 6} width="6" height="4" class="furo" />{/each}
        {#if k <= nivel}<rect x="132" y={yp(k) - 4} width="96" height="11" style={`fill:${cor(X[k])}`} class="poca" /><text x="122" y={yp(k) + 6} text-anchor="end" class="rot-b">{pct(X[k])}% N₂</text>{:else}<text x="122" y={yp(k) + 6} text-anchor="end" class="rot">prato {k}</text>{/if}
      {/each}
      <text x="180" y="278" text-anchor="middle" class="rot-b">{pct(X[0])}% N₂</text>
      {#if bandeira}<g transform={`translate(238 ${yp(bandeira) + 8})`}><path d="M 0 0 V -26 L 24 -19 L 0 -12" class="band" /><text x="28" y="-14" class="rot">98%?</text></g>
      {:else}<Peca casa={{ x: 312, y: 240 }} raio={40} alvos={[1, 2, 3, 4, 5].map((k) => ({ id: `${k}`, x: 246, y: yp(k) - 4, nome: `prato ${k}` }))} rotulo="Bandeira da previsão" aoencaixar={(i) => { bandeira = Number(i); aviso = ''; }}><path d="M -8 18 V -18 L 18 -10 L -8 -2" class="band" /><text x="0" y="34" text-anchor="middle" class="rot">98% N₂?</text></Peca>{/if}
      {#if nivel < N - 1}<Peca casa={{ x: 180, y: yp(nivel) - (nivel ? 2 : -4) }} w={90} h={36} raio={30} alvos={[{ id: 's', x: 180, y: yp(nivel + 1) + 2, nome: `prato ${nivel + 1}` }]} rotulo="Bolha de vapor" aoencaixar={subir}>{#each [[-16, 2, 8], [0, -3, 10], [17, 3, 7]] as [x, y, r] (x)}<circle cx={x} cy={y} {r} class="bolha" style={`fill:${cor(X[nivel + 1])}`} />{/each}</Peca>{/if}
    </svg>
    <svg viewBox="0 0 220 200" class="cena-svg grafico" role="img" aria-label={`Temperatura contra fração de O₂. A escada tem ${nivel} degraus.`}>
      <path d="M 34 14 V 180 H 212" class="eixo" /><polyline points={linha(1)} class="liq" /><polyline points={linha(2)} class="vap" />
      <text x="4" y="12" class="rot">T / K</text><text x="30" y={gy(90)} text-anchor="end" class="rot">90</text><text x="30" y={gy(78) + 4} text-anchor="end" class="rot">78</text>
      <text x="150" y={gy(89.5)} text-anchor="end" class="rot">vapor</text><text x="150" y={gy(78.6)} class="rot">líquido</text>
      <path d={escada} class="escada" /><circle cx={gx(X[nivel])} cy={gy(ebulicao(P, X[nivel]))} r="5" class="ponto" /><text x="34" y="196" class="rot">N₂</text><text x="212" y="196" text-anchor="end" class="rot">O₂</text>
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !nivel}No balão há ar líquido com muito O₂. O vapor que sai dele é mais rico em N₂, que ferve antes. {bandeira ? 'Leve a bolha ao primeiro prato.' : 'Em que prato o líquido chega a 98% de N₂? Finque a bandeira.'}
    {:else if nivel < META}No prato {nivel}, o vapor condensou: {pct(X[nivel])}% de N₂. Esse líquido ferve de novo, mais frio. Leve a próxima bolha.
    {:else if nivel === META}{pct(X[nivel])}% de N₂ em quatro pratos. {bandeira === META ? 'Bem onde estava a sua bandeira.' : `Sua bandeira estava no prato ${bandeira}.`} Cada degrau da escada é um prato.
    {:else}{pct(X[nivel])}% de N₂. Os degraus ficaram minúsculos: o último trecho de pureza é o que mais custa.{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .furo { fill: var(--superficie); } .poca { stroke: var(--texto); stroke-width: 0.8; } .bolha { stroke: var(--destaque); stroke-width: 1.4; } .band { fill: var(--quimiometria); stroke: var(--texto); stroke-width: 1.6; }
  .liq, .vap { fill: none; stroke-width: 2.2; stroke: var(--destaque); } .vap { stroke: var(--quimiometria); } .escada { fill: none; stroke: var(--erro); stroke-width: 1.8; }
</style>
