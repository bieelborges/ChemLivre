<script lang="ts">
  // Cena 3: transaminação. O PLP é um gancho: pega o NH₂ de um aminoácido e o entrega ao α-cetoglutarato.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  const AA = [{ id: 'alanina', ceto: 'piruvato', x: 50 }, { id: 'aspartato', ceto: 'oxaloacetato', x: 130 }], G = { x: 180, y: 118 };
  let cheio = $state(false), foi = $state<string[]>([]), glu = $state(0), m = $state('');
  const poe = (id: string) => { if (cheio) { m = 'ocupado'; return; } cheio = true; foi = [...foi, id]; m = 'pegou'; };
  const kg = () => { if (!cheio) { m = 'vazio'; return; } cheio = false; glu++; m = 'deu'; };
</script>

{#snippet mol(n: boolean, c: string)}<rect x="-24" y="-13" width="48" height="26" rx="13" class={'esq ' + c} />{#if n}<path d="M 0 -13 V -22" class="lig" /><circle cy="-30" r="11" class="nn" /><text y="-26" text-anchor="middle" class="mini">NH₂</text>{:else}<path d="M -3 -13 V -22 M 3 -13 V -22" class="lig" /><circle cy="-30" r="9" class="oo" /><text y="-26" text-anchor="middle" class="mini">O</text>{/if}{/snippet}
<section role="group" class="bloco fv" data-area="acidos" aria-label="O gancho de nitrogênio">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 96 40 Q 180 -8 264 40 Q 296 96 262 150 L 226 150 Q 232 96 180 92 Q 128 96 134 150 L 98 150 Q 64 96 96 40 Z" class="enz" /><text x="180" y="42" text-anchor="middle" class="rot">enzima</text>
    <path d="M 180 58 L 198 68 V 84 L 180 92 L 162 84 V 68 Z" class="anel" /><text x="180" y="79" text-anchor="middle" class="mini">PLP</text><path d="M 180 92 V 106" class="lig" />{#if cheio}<circle cx="180" cy="117" r="12" class="nn" /><text x="180" y="121" text-anchor="middle" class="mini">NH₂</text>{:else}<path d="M 180 106 q 0 14 12 12 q 8 -3 4 -11" class="gan" />{/if}
    <!-- saídas -->
    {#each AA.filter((a) => foi.includes(a.id)) as a, i (a.id)}<g transform={`translate(${44 + i * 0} ${84 + i * 66})`}>{@render mol(false, 'c' + AA.indexOf(a))}<text y="4" text-anchor="middle" class="mini">{a.ceto === 'piruvato' ? 'piruvato' : 'oxaloac.'}</text></g>{/each}
    {#each Array.from({ length: glu }) as _, i (i)}<g transform={`translate(316 ${84 + i * 66})`}>{@render mol(true, 'k')}<text y="4" text-anchor="middle" class="mini">glutam.</text></g>{/each}
    <path d="M 8 206 H 352" class="eixo" />
    {#each AA as a, i (a.id)}{#if !foi.includes(a.id)}<Peca casa={{ x: a.x, y: 274 }} w={62} h={70} raio={52} alvos={[{ id: 'g', ...G, nome: 'gancho da enzima' }]} rotulo={a.id[0].toUpperCase() + a.id.slice(1)} aoencaixar={() => poe(a.id)}><g transform="translate(0 10)">{@render mol(true, 'c' + i)}<text y="4" text-anchor="middle" class="mini">{a.id === 'aspartato' ? 'aspart.' : a.id}</text></g></Peca>{/if}{/each}
    {#if glu < 2}<Peca casa={{ x: 300, y: 274 }} w={66} h={70} raio={52} alvos={[{ id: 'g', ...G, nome: 'gancho da enzima' }]} rotulo="Alfa-cetoglutarato" aoencaixar={kg}><g transform="translate(0 10)">{@render mol(false, 'k')}<text y="4" text-anchor="middle" class="mini">α-cetogl.</text></g></Peca>{/if}<text x="90" y="318" text-anchor="middle" class="rot">aminoácidos</text><text x="300" y="318" text-anchor="middle" class="rot">quem recebe</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if glu === 2}Dois aminoácidos diferentes, um só tipo de coletor: glutamato. O nitrogênio nunca ficou solto. Os esqueletos vão virar energia ou açúcar.
    {:else if m === 'ocupado'}O gancho já segura um NH₂. Um de cada vez: falta entregá-lo.
    {:else if m === 'vazio'}Gancho vazio: não há NH₂ para entregar. Traga antes um aminoácido.
    {:else if m === 'pegou'}{foi[foi.length - 1] === 'alanina' ? 'A alanina deixou o NH₂ no gancho e saiu como piruvato.' : 'O aspartato deixou o NH₂ e saiu como oxaloacetato.'} Quem vai recebê-lo?
    {:else if m === 'deu'}O α-cetoglutarato levou o NH₂ e virou glutamato. O gancho está livre outra vez.
    {:else}Para queimar um aminoácido, é preciso tirar o NH₂. Leve um aminoácido ao gancho da enzima.{/if}
  </p>
  {#if foi.length}<button type="button" class="recomecar" onclick={() => { cheio = false; foi = []; glu = 0; m = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .enz { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.2; } .anel { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .gan { fill: none; stroke: var(--destaque); stroke-width: 4.4; stroke-linecap: round; } .nn { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; } .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.2; } .esq { stroke-width: 2.4; fill: var(--superficie); } .c0 { stroke: var(--aviso); } .c1 { stroke: var(--solidos); } .k { stroke: var(--redox); } .mini { font-size: 10px; font-weight: 700; fill: var(--texto); }
</style>
