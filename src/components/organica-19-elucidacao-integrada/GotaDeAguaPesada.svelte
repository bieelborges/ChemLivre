<script lang="ts">
  // Cena 2: apostar qual sinal é o OH e pingar água pesada; o H do OH vira D e some.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados } from '../../lib/organica-19-elucidacao-integrada';
  let { descricao }: { descricao: string } = $props();
  const G = dados.agua.sinais, X = (d: number) => 340 - d * 52, br = (x: number) => String(x).replace('.', ',');
  let ap = $state(-1), d2o = $state(false);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A gota de água pesada">
  <svg viewBox="0 0 360 340" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 20 140 H 350" class="eixo" />{#each [1, 2, 3, 4, 5, 6] as d (d)}<text x={X(d)} y="160" text-anchor="middle" class="rot">{d}</text>{/each}
    {#each G as s, i (s.d)}{@const w = i === 0 ? 40 : i === 1 ? 40 : i === 2 ? 30 : i === 3 ? 40 : 50}{@const x0 = i === 0 ? X(s.d) - 1 : i === 1 ? X(s.d) - 38 : i === 2 ? X(s.d) - 8 : i === 3 ? X(s.d) - 32 : X(s.d) - 25}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Apostar no sinal em ${br(s.d)}`} onclick={() => { if (!d2o) ap = i; }} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!d2o) ap = i; } }}><rect x={x0} y="16" width={Math.max(w, 26)} height="126" fill="transparent" />{#if s.oh}<path d={`M ${X(s.d) - 14} 140 Q ${X(s.d) - 5} 140 ${X(s.d)} 112 Q ${X(s.d) + 5} 140 ${X(s.d) + 14} 140`} class="pk la" class:ap={ap === i} class:some={d2o} />{:else}<path d={`M ${X(s.d)} 140 V ${140 - s.n * 28}`} class="pk" class:ap={ap === i} />{/if}{#if !(d2o && s.oh)}<text x={X(s.d) + (i === 0 ? 14 : i === 1 ? -12 : 0)} y={(s.oh ? 104 : 132 - s.n * 28) - (i < 2 ? 0 : 0)} text-anchor="middle" class="rot-b" class:tap={ap === i}>{s.n}H</text>{/if}</g>{/each}
    <path d="M 116 196 V 300 a 16 16 0 0 0 32 0 V 196" class="vidro-c" /><path d="M 119 232 V 299 a 13 13 0 0 0 26 0 V 232 Z" class="liq" class:d={d2o} />
    <text x="170" y="258" class="mo">(CH₃)₂C=CH–CH₂–O–<tspan class={d2o ? 'dd' : 'hh'}>{d2o ? 'D' : 'H'}</tspan></text>{#if !d2o}<Peca casa={{ x: 46, y: 250 }} w={60} h={70} raio={90} mostrarLugares={false} alvos={[{ id: 't', x: 132, y: 220, nome: 'tubo da amostra' }]} rotulo="Gota de água pesada" aoencaixar={() => (d2o = true)}><path d="M 0 -26 C 14 -6 20 4 20 12 A 20 20 0 0 1 -20 12 C -20 4 -14 -6 0 -26 Z" class="gota" /><text y="19" text-anchor="middle" class="rot-b">D₂O</text></Peca><text x="46" y="312" text-anchor="middle" class="rot">gota</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if d2o && ap >= 0}{G[ap].oh ? 'Acertou: era 3,83.' : `Era 3,83, e não ${br(G[ap].d)}.`} O H do OH troca com a água pesada; o deutério não aparece neste espectro, e o sinal some.
    {:else if d2o}O sinal em 3,83 sumiu. O H do OH foi trocado por deutério, que não aparece neste espectro.
    {:else if ap >= 0}Aposta: o sinal em {br(G[ap].d)} é o OH. Confirme com a gota de água pesada.
    {:else}O infravermelho acusa um OH nesta molécula. Qual dos cinco sinais é dele? Toque para apostar e pingue a gota.{/if}
  </p>
  {#if d2o}<button type="button" class="recomecar" onclick={() => { d2o = false; ap = -1; }}>Recomeçar</button>{/if}
</section>

<style>
  .pk { fill: none; stroke: var(--texto-secundario); stroke-width: 4; transition: opacity 0.9s; } .pk.ap { stroke: var(--aviso); } .pk.some { opacity: 0; } .tap { fill: var(--aviso); } .liq { fill: var(--destaque-suave); } .liq.d { fill: var(--redox-suave); } .gota { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.6; } .mo { fill: var(--texto); font-size: 15px; font-weight: 700; } .hh { fill: var(--erro); } .dd { fill: var(--redox); } @media (prefers-reduced-motion: reduce) { .pk { transition: none; } }
</style>
