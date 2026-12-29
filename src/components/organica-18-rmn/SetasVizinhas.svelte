<script lang="ts">
  // Cena 3: cada combinação dos spins vizinhos empilha um bloco; o multipleto é a contagem.
  import '../figura-viva/estilo.css';
  import { pascal } from '../../lib/organica-18-rmn';
  let { descricao }: { descricao: string } = $props();
  let n = $state(2), s = $state([1, 1, 1]), vis = $state<string[]>(['11']), mexeu = $state(false), feitos = $state<number[]>([]);
  const cod = $derived(s.slice(0, n).join('')), PX = (i: number) => 180 + (i - (n - 1) / 2) * 66;
  const baixo = (c: string) => [...c].filter((x) => x === '0').length, CX = (k: number) => 180 + (k - n / 2) * 52;
  const pilha = $derived(Array.from({ length: n + 1 }, (_, k) => vis.filter((c) => baixo(c) === k))), tudo = $derived(vis.length === 2 ** n);
  function vira(i: number) { s[i] = 1 - s[i]; mexeu = true; const c = s.slice(0, n).join(''); if (!vis.includes(c)) vis = [...vis, c]; if (vis.length === 2 ** n && !feitos.includes(n)) feitos = [...feitos, n]; }
  const olha = (q: number) => { n = q; s = [1, 1, 1]; vis = ['1'.repeat(q)]; mexeu = false; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="As setas vizinhas">
  <svg viewBox="0 0 360 334" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 118 32 H 156 M 200 32 H 238" class="lig" /><text x="254" y="38" text-anchor="middle" class="rot-b">Br</text>
    {#each [[2, 'CH₃', 94], [3, 'CH₂', 178]] as [q, t, x] (q)}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Olhar o sinal do ${t}`} onclick={() => olha(q as number)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); olha(q as number); } }}><circle cx={x} cy="32" r="23" class="gr" class:at={n === q} class:ok={feitos.includes(q as number)} /><text {x} y="38" text-anchor="middle" class="rot-b">{t}</text></g>{/each}
    <text x="20" y="84" class="rot">hidrogênios vizinhos</text><path d="M 336 140 V 78 m -6 9 l 6 -9 l 6 9" class="campo" /><text x="326" y="84" text-anchor="end" class="rot">ímã</text>
    {#each Array.from({ length: n }, (_, i) => i) as i (i)}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Virar o vizinho ${i + 1}`} onclick={() => vira(i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vira(i); } }}><circle cx={PX(i)} cy="118" r="25" class="sp" class:dn={!s[i]} /><path d={s[i] ? `M ${PX(i)} 134 V 102 m -8 11 l 8 -11 l 8 11` : `M ${PX(i)} 102 V 134 m -8 -11 l 8 11 l 8 -11`} class="st" class:dn={!s[i]} /></g>{/each}
    <path d="M 40 300 H 320" class="eixo" />{#each pilha as p, k (k)}{#each p as c, j (c)}<g class="bl" class:at={c === cod}><rect x={CX(k) - 22} y={268 - j * 32} width="44" height="29" rx="6" />{#each [...c] as b, q (q)}<path d={b === '1' ? `M ${CX(k) + (q - (n - 1) / 2) * 12} ${290 - j * 32} v -15 m -4 5 l 4 -5 l 4 5` : `M ${CX(k) + (q - (n - 1) / 2) * 12} ${275 - j * 32} v 15 m -4 -5 l 4 5 l 4 -5`} />{/each}</g>{/each}<text x={CX(k)} y="322" text-anchor="middle" class="rot-b">{p.length || ''}</text>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if feitos.length === 2}Dois vizinhos dão três linhas; três vizinhos dão quatro. Conte os vizinhos, some um.
    {:else if tudo}Todas as combinações: {pascal(n).join(':')}. O sinal do {n === 2 ? 'CH₃' : 'CH₂'} se abre em {n + 1} linhas. Toque no outro grupo da molécula.
    {:else if mexeu}{vis.length} de {2 ** n} combinações. Cada uma soma campos diferentes e empilha no seu lugar. Quais faltam?
    {:else}O {n === 2 ? 'CH₃ tem dois vizinhos' : 'CH₂ tem três vizinhos'}, cada um um ímã a favor ou contra. Quantas linhas haverá? Aposte e vire as setas.{/if}
  </p>
</section>

<style>
  .gr { fill: var(--superficie); stroke: var(--borda); stroke-width: 2.4; } .gr.ok { stroke: var(--acidos); } .gr.at { stroke: var(--destaque); stroke-width: 5; } .sp { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.6; } .sp.dn { fill: var(--aviso-suave); stroke: var(--aviso); } .st { fill: none; stroke: var(--destaque); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; } .st.dn { stroke: var(--aviso); } .campo { fill: none; stroke: var(--texto-secundario); stroke-width: 3; } .bl rect { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.8; } .bl path { fill: none; stroke: var(--texto); stroke-width: 1.8; } .bl.at rect { stroke: var(--erro); stroke-width: 3.4; }
</style>
