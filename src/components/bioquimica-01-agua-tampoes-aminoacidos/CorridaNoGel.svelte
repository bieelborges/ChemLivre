<script lang="ts">
  // Cena 5: tira de gel com gradiente de pH. O aluno põe cada molécula onde acha que ela vai parar e liga a fonte.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { correr } from '../figura-viva/animar';
  import { cargaLiquida, pontoIsoeletrico } from '../../lib/bioquimica-01-agua-tampoes-aminoacidos';
  import { CORREDORES, andarNoGel, PARADO } from '../../lib/bioquimica-01-figuras';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const A = 2, Bf = 12, X0 = 32, X1 = 328, x = (v: number) => X0 + ((v - A) / (Bf - A)) * (X1 - X0), inv = (p: number) => A + ((p - X0) / (X1 - X0)) * (Bf - A), yl = (i: number) => 46 + i * 34;
  let pos = $state([7, 7, 7, 7, 7]), palpite = $state<number[] | null>(null), ligado = $state(false), preso = $state(-1), mexeu = $state(false), ultimo = $state(-1);
  const Z = $derived(pos.map((p, i) => cargaLiquida(p, CORREDORES[i].grupos)));
  const parados = $derived(Z.every((z) => Math.abs(z) < PARADO));
  $effect(() => { if (ligado && !parados) return correr((dt) => { pos = pos.map((p, i) => (i === preso ? p : lim(andarNoGel(p, CORREDORES[i].grupos, dt), A, Bf))); }); });
  const ligar = () => { if (!palpite) palpite = [...pos]; ligado = true; ultimo = -1; };
  const por = (i: number, v: number) => { pos[i] = lim(v, A, Bf); mexeu = true; ultimo = i; };
  const certos = $derived(palpite ? palpite.filter((p, i) => Math.abs(p - pontoIsoeletrico(CORREDORES[i].grupos)) < 1).length : 0);
  const sinal = (z: number) => (Math.abs(z) < 0.05 ? '0' : `${z > 0 ? '+' : '−'}${fmt(Math.abs(z), 1)}`);
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Corrida no gel com gradiente de pH">
  <svg viewBox="0 0 360 312" class="cena-svg" role="group" aria-label={descricao}>
    <!-- fios e eletrodos -->
    <path d="M 14 200 V 276 H 128 M 346 200 V 276 H 206" class="cabo" class:on={ligado} />
    <rect x="7" y="22" width="13" height="180" rx="3" class="eletrodo mais" /><rect x="340" y="22" width="13" height="180" rx="3" class="eletrodo menos" /><text x="13.5" y="17" text-anchor="middle" class="simb">+</text><text x="346.5" y="17" text-anchor="middle" class="simb">−</text>
    <!-- gel: a cor da faixa é o pH -->
    {#each Array.from({ length: 20 }, (_, i) => i) as i (i)}<rect x={X0 - 8 + i * 15.6} y="22" width="15.9" height="180" class={i < 10 ? 'azedo' : 'basico'} style={`opacity:${Math.abs(i - 9.5) / 12}`} />{/each}
    <rect x={X0 - 8} y="22" width={X1 - X0 + 16} height="180" rx="4" class="gel" />
    {#each [2, 4, 6, 8, 10, 12] as v (v)}<path d={`M ${x(v)} 202 v 6`} class="eixo" /><text x={x(v)} y="221" text-anchor="middle" class="rot">{v}</text>{/each}<text x="180" y="237" text-anchor="middle" class="rot">pH dentro do gel</text>
    {#each CORREDORES as c, i (c.id)}
      <path d={`M ${X0} ${yl(i)} H ${X1}`} class="raia" />
      {#if palpite}<path d={`M ${x(palpite[i])} ${yl(i) - 11} v 22`} class="chute" />{/if}
      {@const w = c.id.length > 4 ? 78 : 36}
      {#if ligado && Math.abs(Z[i]) >= 0.05}<path d={Z[i] > 0 ? `M ${x(pos[i]) + w / 2 + 3} ${yl(i)} h 13 m -5 -5 l 5 5 l -5 5` : `M ${x(pos[i]) - w / 2 - 3} ${yl(i)} h -13 m 5 -5 l -5 5 l 5 5`} class="seta-f-c" />{/if}
      <rect x={x(pos[i]) - w / 2} y={yl(i) - 12} width={w} height="24" rx="12" class="mol" class:pos={Z[i] >= 0.05} class:neg={Z[i] <= -0.05} /><text x={x(pos[i])} y={yl(i) + 4} text-anchor="middle" class="bola-t">{c.id}</text>
      {#if ligado}<text x={x(pos[i])} y={yl(i) - 14} text-anchor="middle" class="rot q">{sinal(Z[i])}</text>{/if}
      <Alca x={x(pos[i])} y={yl(i)} w={Math.max(w, 48)} h={34} rotulo={`${c.nome} no gel`} min={A} max={Bf} valor={Math.round(pos[i] * 10) / 10} texto={`pH ${fmt(pos[i], 1)}, carga ${sinal(Z[i])}`} cursor="ew-resize" aomover={(p) => { preso = i; por(i, inv(p.x)); }} aoseta={(d) => por(i, pos[i] + d * 0.5)} aosoltar={() => (preso = -1)} />
    {/each}
    <!-- fonte e plugue -->
    <rect x="128" y="250" width="78" height="52" rx="8" class="fonte" /><circle cx="146" cy="264" r="4" class="luz" class:on={ligado} /><text x="172" y="268" text-anchor="middle" class="rot-b">fonte</text><rect x="152" y="276" width="30" height="18" rx="4" class="tomada" /><path d="M 161 281 v 8 M 173 281 v 8" class="furos" />
    {#if ligado}<rect x="153" y="272" width="28" height="22" rx="5" class="plugue" /><path d="M 167 294 Q 170 310 210 308" class="cabo on" />
    {:else}<Peca casa={{ x: 272, y: 262 }} alvos={[{ id: 'f', x: 167, y: 284, nome: 'tomada da fonte' }]} raio={55} w={64} h={52} rotulo="Plugue da fonte" aoencaixar={ligar}>{#snippet children()}<path d="M 0 8 Q 4 26 40 24" class="cabo" /><path d="M -6 -16 v 8 M 6 -16 v 8" class="pino" /><rect x="-14" y="-10" width="28" height="20" rx="5" class="plugue" />{/snippet}</Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !ligado && !mexeu}Cinco moléculas no meio do gel, que é ácido à esquerda e básico à direita. Arraste cada uma até onde você acha que ela vai parar.
    {:else if !ligado}Palpites no lugar? Leve o plugue até a tomada para ligar o campo elétrico.
    {:else if !parados}Quem está positivo anda para o polo −; quem está negativo, para o polo +. No caminho o pH muda, e a carga também.
    {:else if ultimo === 1}A glicina parou sem voltar ao mesmo ponto: entre pH 4 e 8 a carga dela é quase zero, e quase nada a empurra.
    {:else if ultimo >= 0}{CORREDORES[ultimo].id} voltou para o pH {fmt(pos[ultimo], 1)}, onde a carga some. Não importa de que lado sai.
    {:else}Todas pararam onde a carga some: é o pI de cada uma. Você chegou perto em {certos} de 5 (traços). Puxe uma para fora do lugar e solte.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { pos = [7, 7, 7, 7, 7]; palpite = null; ligado = mexeu = false; ultimo = -1; }}>Recomeçar</button>
</section>

<style>
  .azedo { fill: var(--erro); } .basico { fill: var(--quimiometria); } .gel { fill: none; stroke: var(--texto); stroke-width: 2; } .raia { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 2 5; }
  .eletrodo { stroke: var(--texto); stroke-width: 1.6; } .mais { fill: var(--erro); } .menos { fill: var(--texto-secundario); }
  .cabo { fill: none; stroke: var(--texto-secundario); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; } .cabo.on { stroke: var(--destaque); }
  .mol { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; } .mol.pos { fill: var(--quimiometria-suave); stroke: var(--quimiometria); } .mol.neg { fill: var(--erro-suave); stroke: var(--erro); }
  .chute { stroke: var(--texto); stroke-width: 3; opacity: 0.55; } .rot.q { fill: var(--texto); font-weight: 600; paint-order: stroke; stroke: var(--superficie); stroke-width: 3px; }
  .fonte { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .luz { fill: var(--borda); stroke: var(--texto); stroke-width: 1; } .luz.on { fill: var(--acidos); } .tomada { fill: var(--borda); } .furos { stroke: var(--texto); stroke-width: 2.4; } .plugue { fill: var(--destaque); stroke: var(--texto); stroke-width: 1.4; } .pino { stroke: var(--texto); stroke-width: 3; }
</style>
