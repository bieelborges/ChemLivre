<script lang="ts">
  // Cena 5: Cl• e Br• diante do mesmo alcano. O marcador prevê; cem moléculas mostram; os perfis explicam.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { abstracao, dados } from '../../lib/organica-06-alquinos-radicais';
  let { descricao }: { descricao: string } = $props();

  type X = 'Cl' | 'Br';
  let chute = $state(10), at = $state<X | null>(null), vistos = $state<X[]>([]);
  const pct = (x: X) => (x === 'Cl' ? dados.isobutano.cloro_terciario_pct : dados.isobutano.bromo_terciario_pct);
  const n = $derived(at ? pct(at) : 0);
  function atirar(x: X) { at = x; if (!vistos.includes(x)) vistos = [...vistos, x]; }
  // perfis: a altura final vem de ΔH; a barreira é só ilustrativa (cedo no Cl, tarde no Br)
  const y = (e: number) => 110 - e * 1.1;
  const PERFIL: Record<X, string> = { Cl: `M 24 110 C 50 110 52 98 68 98 S 110 ${y(-42)} 150 ${y(-42)} H 200`, Br: `M 24 110 C 90 110 104 58 130 58 S 158 ${y(24)} 172 ${y(24)} H 200` };
  function recomecar() { chute = 10; at = null; vistos = []; }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quem perde o hidrogênio">
  <div class="par">
    <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
      <!-- 2-metilpropano -->
      <g transform="translate(180 82)">
        {#each [[-62, 26], [62, 26], [0, 52]] as [x, yy], k (k)}<line x2={x} y2={yy} class="lig" /><circle cx={x} cy={yy} r="19" class="bola grupo" /><text {x} y={yy + 5} text-anchor="middle" class="bola-t">CH₃</text>{/each}
        <line y2="-42" class="lig" /><circle cy="-46" r="12" class="bola terc" /><text y="-42" text-anchor="middle" class="bola-t">H</text><circle r="14" class="bola carb" /><text y="5" text-anchor="middle" class="bola-t claro">C</text>
        <text x="18" y="-42" class="rot">1 H terciário</text><text x="86" y="30" class="rot">9 H primários</text>
      </g>
      {#each ['Cl', 'Br'] as x, k (x)}
        <Peca casa={{ x: k ? 316 : 44, y: 64 }} raio={70} alvos={[{ id: 'm', x: 180, y: 90, nome: '2-metilpropano' }]} rotulo={`Radical ${x === 'Cl' ? 'cloro' : 'bromo'}`} aoencaixar={() => atirar(x as X)}><circle r="20" class={`bola ${x}`} /><text y="5" text-anchor="middle" class="bola-t">{x}•</text></Peca>
      {/each}
      <!-- cem moléculas -->
      {#each Array(100) as _, k (k)}<circle cx={32 + (k % 25) * 12.3} cy={176 + Math.floor(k / 25) * 12} r="4.6" class="m" class:t={at && k < n} class:p={at && k >= n} />{/each}
      <!-- barra de previsão -->
      <line x1="32" y1="250" x2="328" y2="250" class="barra" />{#if at}<line x1="32" y1="250" x2={32 + n * 2.96} y2="250" class="barra feita" />{/if}
      <path d={`M ${32 + chute * 2.96} 244 l -9 -14 h 18 Z`} class="alca" /><text x="32" y="276" class="rot">0%</text><text x="328" y="276" text-anchor="end" class="rot">100% no carbono terciário</text>
      <Alca x={32 + chute * 2.96} y={242} rotulo="Previsão: porcentagem no carbono terciário" min={0} max={100} valor={Math.round(chute)} texto={`${Math.round(chute)} por cento`} cursor="ew-resize" aomover={(p) => (chute = lim((p.x - 32) / 2.96, 0, 100))} aoseta={(d) => (chute = lim(chute + d * 5, 0, 100))} />
    </svg>
    <svg viewBox="0 0 220 200" class="cena-svg grafico" role="img" aria-label="Energia ao tirar o H terciário: com cloro desce 42, com bromo sobe 24 quilojoules por mol.">
      <path d="M 14 10 V 186 H 212" class="eixo" /><text x="20" y="16" class="rot">energia</text><text x="212" y="199" text-anchor="end" class="rot">H saindo →</text>
      {#each vistos as v (v)}<path d={PERFIL[v]} class={`perfil p${v}`} /><text x="206" y={y(abstracao(v)) + (v === 'Cl' ? 16 : -34)} text-anchor="end" class="rot-b">{v}: {abstracao(v) < 0 ? '−' : '+'}{Math.abs(abstracao(v))}</text>{/each}
      {#if !vistos.length}<text x="112" y="100" text-anchor="middle" class="rot">lance um radical</text>{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if !at}Há nove H primários e um só terciário. Marque quantos por cento do produto você espera no carbono terciário e lance um radical.
    {:else if at === 'Cl'}Cloro: 35% no terciário. Seriam 10% se todo H valesse igual. O Cl• reage descendo a energia, com pressa, e escolhe pouco. {vistos.length < 2 ? 'Marque de novo e lance o bromo.' : ''}
    {:else}Bromo: mais de 99% no terciário. Tirar o H aqui sobe a energia; no topo o radical já está quase formado, e o mais estável ganha de longe. {vistos.length < 2 ? 'Marque de novo e lance o cloro.' : ''}{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .bola { fill: var(--superficie); } .carb.bola { fill: var(--texto-secundario); } .claro { fill: var(--superficie); } .grupo.bola { fill: var(--borda); }
  .terc.bola { fill: var(--destaque-suave); stroke: var(--destaque); } .Cl.bola { fill: var(--acidos-suave); stroke: var(--acidos); } .Br.bola { fill: var(--redox-suave); stroke: var(--redox); }
  .m { fill: none; stroke: var(--texto-secundario); } .m.t { fill: var(--destaque); stroke: none; } .m.p { fill: var(--texto-secundario); stroke: none; opacity: 0.5; }
  .barra { stroke: var(--borda); stroke-width: 9; stroke-linecap: round; } .feita { stroke: var(--destaque); }
  .perfil { fill: none; stroke-width: 2.6; } .pCl { stroke: var(--acidos); } .pBr { stroke: var(--redox); }
</style>
