<script lang="ts">
  // Cena 2: treze doses de Ag⁺ (0,50 mmol) para 5 I⁻ (ou Br⁻) e 8 Cl⁻. Quem agarra a prata primeiro é o sal menos solúvel.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { num as fmt } from '../figura-viva/num';
  import { fracoesPrecipitadas, pAgEmVolume, sal } from '../../lib/analitica-volumetria-precipitacao';
  let { descricao }: { descricao: string } = $props();
  let br = $state(false), n = $state(0);
  const an = $derived([{ c: 0.05, ksp: sal(br ? 'AgBr' : 'AgI').ksp }, { c: 0.08, ksp: sal('AgCl').ksp }]), X = $derived(br ? 'Br⁻' : 'I⁻');
  const f = $derived(n ? fracoesPrecipitadas(an, 50, 0.1, Math.min(n, 13) * 5) : [0, 0]), p1 = $derived(Math.min(5, Math.round(f[0]! * 5))), p2 = $derived(Math.max(0, Math.min(n, 13) - p1)), sobra = $derived(Math.max(0, n - 13));
  const p = (q: number) => pAgEmVolume(an, 50, 0.1, Math.max(0.3, q)), fx = linear(0, 80, 30, 210), fy = linear(0, 16, 180, 14), tra = $derived(Array.from({ length: 200 }, (_, i) => (n * 5 * (i + 1)) / 200).map((q) => `${fx(q).toFixed(1)},${fy(p(q)).toFixed(1)}`).join(' '));
  const sol = (i: number) => ({ x: 46 + (i % 6) * 34, y: 96 + Math.floor(i / 6) * 34 }), so = (i: number) => ({ x: 44 + (i % 7) * 29, y: 232 - Math.floor(i / 7) * 25 });
  const livres = $derived([...Array<string>(5 - p1).fill('x'), ...Array<string>(8 - Math.min(8, p2)).fill('c')]), solidos = $derived([...Array<string>(p1).fill('x'), ...Array<string>(Math.min(8, p2)).fill('c')]);
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Quem precipita primeiro">
  <div class="par">
    <svg viewBox="0 0 260 330" class="cena-svg" role="group" aria-label={descricao}>
      <path d="M 20 60 V 238 Q 20 250 32 250 H 236 Q 248 250 248 238 V 60" class="vidro-c" /><path d="M 21 74 H 247 V 238 Q 247 249 236 249 H 32 Q 21 249 21 238 Z" class="liq" />
      {#each livres as t, i (i)}{@const q = sol(i)}<circle cx={q.x} cy={q.y} r="13" class={t} /><text x={q.x} y={q.y + 4} text-anchor="middle" class="bola-t">{t === 'x' ? X : 'Cl⁻'}</text>{/each}
      {#each Array(sobra) as _, i (i)}<circle cx={60 + i * 34} cy="100" r="10" class="ag" /><text x={60 + i * 34} y="104" text-anchor="middle" class="bola-t">Ag⁺</text>{/each}
      {#each solidos as t, i (i)}{@const q = so(i)}<rect x={q.x - 13} y={q.y - 11} width="13" height="23" class="ags" /><rect x={q.x} y={q.y - 11} width="13" height="23" class={t} />{/each}
      {#if n < 16}<text x="134" y="322" text-anchor="middle" class="rot">Ag⁺ (5 mL)</text><Peca casa={{ x: 134, y: 286 }} alvos={[{ id: 'b', x: 134, y: 150, nome: 'béquer' }]} raio={130} rotulo="Dose de Ag⁺" mostrarLugares={false} aoencaixar={() => n++}>{#snippet children()}<circle r="18" class="ag" /><text y="5" text-anchor="middle" class="rot-b">Ag⁺</text>{/snippet}</Peca>{/if}
    </svg>
    <svg viewBox="0 0 230 212" class="grafico cena-svg" role="img" aria-label="pAg por volume de nitrato de prata">
      <path d="M 30 8 V 180 H 214" class="eixo" />{#each [0, 8, 16] as q (q)}<text x="25" y={fy(q) + 4} text-anchor="end" class="rot">{q}</text>{/each}{#each [25, 65] as q (q)}<path d={`M ${fx(q)} 180 V 14`} class="guia-c" /><text x={fx(q)} y="200" text-anchor="middle" class="rot">{q}</text>{/each}<text x="36" y="10" class="rot">pAg</text><text x="230" y="200" text-anchor="end" class="rot">mL</text>{#if n}<polyline points={tra} class="curva-e" /><circle cx={fx(n * 5)} cy={fy(p(n * 5))} r="5" class="ponto" />{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if !n}Cinco {X} e oito Cl⁻ esperam na solução. Solte o primeiro Ag⁺: quem vai agarrá-lo?
    {:else if n < 5}{p2 ? `Já há ${p2} Cl⁻ no sólido, antes de o ${X} acabar: os Kps são próximos.` : `Só o ${X} vai para o sólido. O Cl⁻ espera.`}
    {:else if n === 5}{br ? `No volume que gastaria todo o Br⁻, ${fmt((1 - f[0]!) * 100, 1)} % dele ainda está em solução. O degrau é curto.` : 'O iodeto acabou, e quase nenhum cloreto saiu. O pAg despenca: primeiro degrau.'}
    {:else if n < 13}Agora é a vez do Cl⁻. {13 - n} doses para o segundo degrau.
    {:else}Segundo degrau. {br ? 'Com brometo, os dois sais se misturam no sólido.' : 'Dois saltos, duas dosagens numa bureta só. Troque o iodeto por brometo.'}{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => (n = 0)}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { br = !br; n = 0; }}>{br ? 'Usar iodeto' : 'Usar brometo'}</button></div>
</section>

<style>.liq { fill: var(--destaque-suave); opacity: 0.5; } .x { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2; } .c { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2; } .ag { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 2; } .ags { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1; }</style>
