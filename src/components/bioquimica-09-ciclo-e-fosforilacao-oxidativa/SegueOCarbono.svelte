<script lang="ts">
  // Cena 2 (âncora): girar a roda do ciclo e seguir os dois carbonos que entraram.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, roda } from '../../lib/bioquimica-09-ciclo-e-fosforilacao-oxidativa';
  let { descricao }: { descricao: string } = $props();
  const O = { x: 138, y: 166 }, R = 122, NC = [4, 6, 6, 5, 4, 4, 4, 4];
  let k = $state(0);
  const r = $derived(roda(k)), st = $derived(k % 8), pos = (i: number, q = R) => ({ x: O.x + q * Math.sin((i * Math.PI) / 4), y: O.y - q * Math.cos((i * Math.PI) / 4) }), H = $derived(pos(st)), passo = $derived(k ? dados.ciclo.passos[(k - 1) % 8] : null);
  const move = (p: { x: number; y: number }) => { const s = ((Math.round((Math.atan2(p.x - O.x, O.y - p.y) * 4) / Math.PI) % 8) + 8) % 8; if (s === (st + 1) % 8) k = lim(k + 1, 0, 16); else if (s === (st + 7) % 8) k = lim(k - 1, 0, 16); };
  const x0 = $derived(O.x - ((r.cadeia.length - 1) * 26) / 2), cy = (i: number) => O.y + (i % 2 ? -8 : 8);
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Siga o carbono">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <circle cx={O.x} cy={O.y} r={R} class="aro" />{#if st}<path d={`M ${O.x} ${O.y - R} A ${R} ${R} 0 ${st > 4 ? 1 : 0} 1 ${H.x} ${H.y}`} class="feito" />{/if}
    {#each NC as n, i (i)}{@const p = pos(i)}<circle cx={p.x} cy={p.y} r="13" class="est" /><text x={p.x} y={p.y + 4} text-anchor="middle" class="bola-t">{n}C</text>{/each}
    {#each r.cadeia as c, i (i)}{#if i}<path d={`M ${x0 + (i - 1) * 26} ${cy(i - 1)} L ${x0 + i * 26} ${cy(i)}`} class="lig" />{/if}{/each}{#if r.ramo}<path d={`M ${x0 + 52} ${cy(2)} V ${cy(2) + 28}`} class="lig" /><circle cx={x0 + 52} cy={cy(2) + 30} r="10" class={'c ' + r.ramo} />{/if}{#each r.cadeia as c, i (i)}<circle cx={x0 + i * 26} cy={cy(i)} r="10" class={'c ' + c} />{/each}
    <text x={O.x} y={O.y - 34} text-anchor="middle" class="rot-b">{r.nome}</text>
    {#if st === 0}<g transform={`translate(${O.x} ${O.y + 58})`}><path d="M -11 0 H 11" class="lig" /><circle cx="-13" r="9" class={'c ' + (k < 8 ? 'a' : 'b')} /><circle cx="13" r="9" class={'c ' + (k < 8 ? 'a' : 'b')} /><text y="26" text-anchor="middle" class="rot">{k >= 16 ? '' : 'acetil esperando'}</text></g>{:else if passo?.ganho}<text x={O.x} y={O.y + 66} text-anchor="middle" class="rot-b g">+ {passo.ganho}</text>{/if}
    <circle cx={H.x} cy={H.y} r="17" class="alca vazia" /><Alca x={H.x} y={H.y} w={56} h={56} rotulo="Posição no ciclo" min={0} max={16} valor={k} texto={`${r.nome}, passo ${k}`} aomover={move} aoseta={(d) => (k = lim(k + d, 0, 16))} />
    <text x="352" y="42" text-anchor="end" class="rot-b">CO₂ fora</text>{#each r.co2 as c, i (i)}<circle cx={344 - i * 20} cy="60" r="8" class={'c ' + c} />{/each}
    <text x="352" y="112" text-anchor="end" class="rot-b">NADH {r.nadh}</text><text x="352" y="138" text-anchor="end" class="rot-b">FADH₂ {r.fadh2}</text><text x="352" y="164" text-anchor="end" class="rot-b">GTP {r.gtp}</text>
    <text x="352" y="250" text-anchor="end" class="rot">volta</text><text x="352" y="272" text-anchor="end" class="simb">{k < 8 ? 1 : k < 16 ? 2 : '2 ✓'}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if k === 0}Gire a roda a partir do alto. Dois carbonos laranja vão entrar, e dois sairão como CO₂. Serão os mesmos?
    {:else if k === 8}Uma volta completa: saíram dois CO₂, mas os laranja continuam aqui. Quem saiu já estava na roda. Dê outra volta.
    {:else if k === 16}Agora sim: um laranja saiu nesta volta. A roda termina sempre com quatro carbonos, prontos para receber mais dois.
    {:else if passo?.nome === 'α-cetoglutarato' || passo?.nome === 'succinil-CoA'}Saiu um CO₂, e os elétrons foram para o NAD⁺: {r.nome}. De que cor era o carbono?
    {:else if st === 1}O acetil juntou-se ao oxaloacetato: {r.nome}, com seis carbonos.
    {:else}{r.nome[0].toUpperCase() + r.nome.slice(1)}, pela {passo?.enzima}.{passo?.ganho ? ` Rendeu ${passo.ganho}.` : ' Só rearruma, para a próxima oxidação.'}{/if}
  </p>
</section>

<style>
  .aro { fill: none; stroke: var(--borda); stroke-width: 5; } .feito { fill: none; stroke: var(--acidos); stroke-width: 5; } .est { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; } .c { stroke: var(--texto); stroke-width: 1.8; } .v { fill: var(--borda); } .a { fill: var(--aviso); } .b { fill: var(--redox); } .g { fill: var(--acidos); }
</style>
