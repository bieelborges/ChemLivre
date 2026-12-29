<script lang="ts">
  // Cena 4: HETCOR/HSQC. Pôr cada grupo na mancha que cruza o δ do H com o δ do C.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados } from '../../lib/organica-19-elucidacao-integrada';
  let { descricao }: { descricao: string } = $props();
  const H = dados.mapa.h, X = (c: number) => 330 - (c / 80) * 250, Y = (d: number) => 214 - ((d - 0.7) / 3.7) * 168, PX = [70, 180, 290], COR: Record<string, string> = { me: 'var(--acidos)', cl: 'var(--destaque)', ch: 'var(--erro)' };
  let ok = $state<string[]>([]), erro = $state<[string, string] | null>(null), ult = $state('');
  const g = (id: string) => H.find((h) => h.id === id)!, br = (x: number) => String(x).replace('.', ',');
  function poe(id: string, onde: string) { if (id === onde) { ok = [...ok, id]; ult = id; erro = null; } else erro = [id, onde]; }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Cada hidrogênio no seu carbono">
  <svg viewBox="0 0 360 340" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="80" y="30" width="262" height="196" class="qd" />{#each H as h (h.id)}<path d={`M 74 ${Y(h.d)} h -20`} class="pk" style={`stroke: ${COR[h.id]}`} /><text x="48" y={Y(h.d) + (h.id === 'cl' ? 14 : h.id === 'ch' ? -2 : 5)} text-anchor="end" class="rot-b">{br(h.d)}</text><path d={`M ${X(h.c)} 232 v 20`} class="pk" style={ok.includes(h.id) ? `stroke: ${COR[h.id]}` : ''} /><text x={X(h.c)} y="270" text-anchor="middle" class="rot-b">{h.c}</text>
      {#if ok.includes(h.id)}<path d={`M 80 ${Y(h.d)} H ${X(h.c)} V 226`} class="gu" style={`stroke: ${COR[h.id]}`} />{/if}<g class="ma"><ellipse cx={X(h.c)} cy={Y(h.d)} rx="10" ry="8" /><ellipse cx={X(h.c)} cy={Y(h.d)} rx="5" ry="4" /></g>{#if ok.includes(h.id)}<text x={X(h.c) + (h.id === 'cl' ? 42 : 0)} y={Y(h.d) + (h.id === 'cl' ? 5 : -14)} text-anchor="middle" class="rot-b">{h.t}</text>{/if}{/each}
    <text x="8" y="22" class="rot">δ do H</text><text x="342" y="248" text-anchor="end" class="rot">δ do C</text>
    {#each ['me', 'cl', 'ch'] as id, i (id)}{#if !ok.includes(id)}<Peca casa={{ x: PX[i], y: 306 }} w={82} h={50} raio={28} mostrarLugares={false} alvos={H.filter((h) => !ok.includes(h.id)).map((h) => ({ id: h.id, x: X(h.c), y: Y(h.d), nome: `mancha H ${br(h.d)}, C ${h.c}` }))} rotulo={`Grupo ${g(id).t}`} aoencaixar={(o) => poe(id, o)}><rect x="-36" y="-18" width="72" height="36" rx="9" class="pc" style={`stroke: ${COR[id]}`} /><text y="6" text-anchor="middle" class="rot-b">{g(id).t}</text></Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok.length === 3}Os três carbonos têm nome: 20, 51 e 67. O carbono com oxigênio é o mais à esquerda.
    {:else if erro}O {g(erro[0]).t} tem hidrogênio em {br(g(erro[0]).d)}, e essa mancha está na altura de {br(g(erro[1]).d)}.
    {:else if ult}{g(ult).t}: seguindo a mancha para baixo, o carbono está em {g(ult).c}. {ok.length === 2 ? 'Falta um.' : 'Faltam dois.'}
    {:else}Você já sabe de quem é cada hidrogênio. E os carbonos? Cada mancha cruza um H com o carbono em que ele está preso. Ponha os grupos.{/if}
  </p>
  {#if ok.length}<button type="button" class="recomecar" onclick={() => { ok = []; erro = null; ult = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .qd { fill: var(--superficie); stroke: var(--borda); stroke-width: 2; } .pk { stroke: var(--texto-secundario); stroke-width: 5; } .ma ellipse { fill: none; stroke: var(--texto); stroke-width: 2.4; } .gu { fill: none; stroke-width: 2.4; stroke-dasharray: 5 4; } .pc { fill: var(--superficie); stroke-width: 3; }
</style>
