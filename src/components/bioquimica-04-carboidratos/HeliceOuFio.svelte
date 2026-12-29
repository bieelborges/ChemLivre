<script lang="ts">
  // Cena 5: puxar a ponta acrescenta glicoses. Em α cada uma gira 60° (hélice); em β, 180° (fio). O iodo só entra na hélice; dois fios se prendem lado a lado.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { geometriaCadeia } from '../../lib/bioquimica-04-carboidratos';
  let { descricao }: { descricao: string } = $props();

  let na = $state(3), nb = $state(3), iodo = $state(false), par = $state(false), aviso = $state('');
  const MA = 24, MB = 12, PA = 12.500, PB = 25, X0 = 38, YA = 74, R = 32, YB = 206;
  // hélice em 2,5D: a altura vem do seno e a profundidade do cosseno
  const a = $derived(geometriaCadeia('alfa', na).map((g, i) => { const t = (g * Math.PI) / 180; return { i, x: X0 + i * PA, y: YA - R * Math.cos(t), z: Math.sin(t) }; }));
  const segs = $derived(a.slice(1).map((q, i) => ({ p: a[i], q, z: (a[i].z + q.z) / 2 })));
  const voltas = $derived(Math.floor(na / 6));
  const fioA = $derived({ x: X0 + (na - 1) * PA + 26, y: YA }), fioB = $derived({ x: X0 + (nb - 1) * PB + 28, y: YB });
  function poeIodo(id: string) {
    if (id === 'b') { aviso = 'No fio reto não há canal: o iodo fica solto e a cor azul não aparece.'; return; }
    if (voltas < 2) { aviso = 'A hélice ainda está curta para guardar o iodo. Puxe mais unidades.'; return; }
    iodo = true; aviso = '';
  }
  function encosta(id: string) {
    if (id === 'a') { aviso = 'A hélice é curva: o fio só a toca em poucos pontos e não se prende.'; return; }
    if (nb < 6) { aviso = 'Com um fio tão curto, há poucas ligações de hidrogênio. Alongue a celulose primeiro.'; return; }
    par = true; aviso = '';
  }
  const mudaA = (n: number) => { na = lim(Math.round(n), 2, MA); if (na < 12) iodo = false; aviso = ''; };
  const mudaB = (n: number) => { nb = lim(Math.round(n), 2, MB); if (nb < 6) par = false; aviso = ''; };
</script>

{#snippet hex(x: number, y: number, vira: boolean, k: number)}<g transform={`translate(${x} ${y}) scale(${k} ${vira ? -k : k})`}><path d="M 11 0 L 5.500 -7 H -5.500 L -11 0 L -5.500 7 H 5.500 Z" class="glic" /><path d="M -5.500 -7 V -14" class="braco" /><circle cx="-5.500" cy="-15" r="2.600" class="ch" /></g>{/snippet}
{#snippet fio(y: number, n: number, x0: number)}<line x1={x0} y1={y} x2={x0 + (n - 1) * PB} y2={y} class="esp" />{#each geometriaCadeia('beta', n) as g, i (i)}{@render hex(x0 + i * PB, y, g === 180, 1)}{/each}{/snippet}

<section role="group" class="bloco fv" data-area="acidos" aria-label="Hélice da amilose e fio da celulose">
  <svg viewBox="0 0 400 344" class="cena-svg" role="group" aria-label={descricao}>
    <text x="14" y="18" class="rot-b">α(1→4): amilose, {na} glicoses</text>
    {#each segs.filter((s) => s.z < 0) as s (s.p.i)}<line x1={s.p.x} y1={s.p.y} x2={s.q.x} y2={s.q.y} class="el tras" class:azul={iodo} />{/each}
    {#each a.filter((q) => q.z < -0.1) as q (q.i)}<circle cx={q.x} cy={q.y} r="6" class="un tras" class:azul={iodo} />{/each}
    {#if iodo}{#each Array(Math.floor((na * PA - 20) / 24)) as _, i (i)}<g transform={`translate(${X0 + 16 + i * 24} ${YA})`}><circle cx="-5" r="6.500" class="i" /><circle cx="5" r="6.500" class="i" /></g>{/each}{/if}
    {#each segs.filter((s) => s.z >= 0) as s (s.p.i)}<line x1={s.p.x} y1={s.p.y} x2={s.q.x} y2={s.q.y} class="el" class:azul={iodo} />{/each}
    {#each a.filter((q) => q.z >= -0.1) as q (q.i)}<circle cx={q.x} cy={q.y} r="7.500" class="un" class:azul={iodo} />{/each}
    <path d={`M ${a[na - 1].x} ${a[na - 1].y} L ${fioA.x} ${fioA.y}`} class="puxe" /><circle cx={fioA.x} cy={fioA.y} r="11" class="alca" /><path d={`M ${fioA.x - 5} ${fioA.y} h 10 m -4 -4 l 4 4 l -4 4`} class="bico" />

    <text x="14" y="166" class="rot-b">β(1→4): celulose, {nb} glicoses</text>
    {@render fio(YB, nb, X0)}
    {#if par}{@render fio(YB + 44, nb, X0)}{#each Array(nb) as _, i (i)}<line x1={X0 + i * PB + 8} y1={YB + 9} x2={X0 + i * PB + 8} y2={YB + 35} class="pontes" />{/each}<text x={X0 + ((nb - 1) * PB) / 2} y={YB + 78} text-anchor="middle" class="rot">ligações de hidrogênio</text>{/if}
    <path d={`M ${X0 + (nb - 1) * PB + 11} ${YB} L ${fioB.x} ${fioB.y}`} class="puxe" /><circle cx={fioB.x} cy={fioB.y} r="11" class="alca" /><path d={`M ${fioB.x - 5} ${fioB.y} h 10 m -4 -4 l 4 4 l -4 4`} class="bico" />

    {#if !iodo}<text x="70" y="334" text-anchor="middle" class="rot">iodo</text>{/if}{#if !par}<text x="258" y="334" text-anchor="middle" class="rot">outro fio de celulose</text>{/if}
    <Alca x={fioA.x} y={fioA.y} rotulo="Ponta da cadeia α: puxe para acrescentar glicoses" min={2} max={MA} valor={na} texto={`${na} glicoses, ${voltas} voltas`} cursor="ew-resize" aomover={(q) => mudaA((q.x - 26 - X0) / PA + 1)} aoseta={(d) => mudaA(na + d)} />
    <Alca x={fioB.x} y={fioB.y} rotulo="Ponta da cadeia β: puxe para acrescentar glicoses" min={2} max={MB} valor={nb} texto={`${nb} glicoses, fio reto`} cursor="ew-resize" aomover={(q) => mudaB((q.x - 28 - X0) / PB + 1)} aoseta={(d) => mudaB(nb + d)} />
    {#if !iodo}<Peca casa={{ x: 70, y: 302 }} raio={64} w={56} mostrarLugares={false} alvos={[{ id: 'a', x: X0 + 60, y: YA, nome: 'cadeia α' }, { id: 'b', x: X0 + 60, y: YB, nome: 'cadeia β' }]} rotulo="Iodo" aoencaixar={poeIodo}><circle cx="-8" r="11" class="i solto" /><circle cx="8" r="11" class="i solto" /></Peca>{/if}
    {#if !par}<Peca casa={{ x: 258, y: 302 }} raio={78} w={150} h={50} mostrarLugares={false} alvos={[{ id: 'a', x: X0 + 110, y: YA, nome: 'cadeia α' }, { id: 'b', x: X0 + 110, y: YB + 40, nome: 'cadeia β' }]} rotulo="Outro fio de celulose" aoencaixar={encosta}>{@render fio(0, 6, -62)}</Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if iodo && par}A mesma glicose, dois destinos: a hélice guarda o iodo e fica azul; os fios se prendem e viram fibra. Só o lado da ligação mudou.
    {:else if iodo}O iodo entrou no canal e a hélice ficou azul: é o teste do amido. Agora encoste o outro fio na celulose.
    {:else if par}Fios retos se encostam de ponta a ponta, e as ligações de hidrogênio prendem um ao outro: é o começo da fibra de celulose.
    {:else if na >= 6 && nb >= 6}Em α, cada glicose gira 60° e a cadeia se enrola: {voltas} {voltas === 1 ? 'volta' : 'voltas'}. Em β, gira 180° e segue reta. Em qual das duas o iodo cabe? Arraste-o.
    {:else}Puxe a ponta das duas cadeias. As glicoses são iguais; só o lado da ligação muda. Que forma cada cadeia vai tomar?{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { na = 3; nb = 3; iodo = false; par = false; aviso = ''; }}>Recomeçar</button>
</section>

<style>
  .el { stroke: var(--acidos); stroke-width: 6; stroke-linecap: round; } .el.tras { opacity: 0.35; stroke-width: 4; } .el.azul { stroke: var(--destaque); }
  .un { fill: var(--acidos); stroke: var(--superficie); stroke-width: 1.6; } .un.tras { opacity: 0.45; } .un.azul { fill: var(--destaque); }
  .i { fill: var(--redox); } .i.solto { stroke: var(--superficie); stroke-width: 1.4; }
  .glic { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2; } .braco { stroke: var(--acidos); stroke-width: 1.8; } .ch { fill: var(--acidos); }
  .esp { stroke: var(--acidos); stroke-width: 3; }
  .puxe { stroke: var(--destaque); stroke-width: 1.6; stroke-dasharray: 3 3; fill: none; } .bico { fill: none; stroke: var(--superficie); stroke-width: 2; pointer-events: none; }
  .pontes { stroke: var(--destaque); stroke-width: 2; stroke-dasharray: 3 3; }
</style>
