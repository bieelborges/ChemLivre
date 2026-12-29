<script lang="ts">
  // Âncora: o grupo acila desce a escada sozinho; para subir, é preciso virar ácido e pegar o elevador (SOCl₂).
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados, passagem, type No } from '../../lib/organica-11-acidos-carboxilicos-e-derivados';
  let { descricao }: { descricao: string } = $props();
  const D = dados.escada.degraus, P: Record<string, { x: number; y: number }> = Object.fromEntries([...D.map((d, i) => [d.id, { x: 100 + i * 56, y: 66 + i * 42 }]), ['acido', { x: 40, y: 250 }]]);
  let em = $state<No>('amida'), erro = $state(''), n = $state(0), via = $state(''), ganhou = $state(false);
  const nome = (k: string) => (k === 'acido' ? 'ácido carboxílico' : D.find((d) => d.id === k)!.nome), Y = (k: string) => (k === 'acido' ? 'OH' : D.find((d) => d.id === k)!.Y);
  function vai(p: string) { const t = passagem(em, p as No); if (t === 'nao') { erro = em === 'acido' ? 'a' : 's'; return; } erro = ''; via = t; em = p as No; n++; if (p === 'ester') ganhou = true; }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A escada dos derivados">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="16" y="54" width="48" height="222" rx="8" class="poco" /><path d="M 40 214 V 84 m -8 13 l 8 -13 l 8 13" class="seta-f-c" /><text x="40" y="46" text-anchor="middle" class="rot-b">SOCl₂</text><text x="40" y="294" text-anchor="middle" class="rot-b">ácido</text>
    {#each D as d, i (d.id)}<rect x={72 + i * 56} y={88 + i * 42} width="56" height={196 - i * 42} class="deg" class:eu={em === d.id} /><text x={100 + i * 56} y={106 + i * 42} text-anchor="middle" class="rot">{['cloreto', 'anidrido', 'tioéster', 'éster', 'amida'][i]}</text>{/each}
    <text x="350" y="24" text-anchor="end" class="rot">mais reativo em cima</text><path d="M 64 284 H 352" class="lig" /><text x="350" y="306" text-anchor="end" class="rot-b">meta: chegar ao éster</text>
    <Peca casa={P[em]} w={58} h={52} raio={30} alvos={[...D.map((d) => ({ id: d.id, ...P[d.id], nome: d.nome })), { id: 'acido', ...P.acido, nome: 'ácido, com água' }].filter((a) => a.id !== em)} rotulo={`Grupo acila, agora ${nome(em)}`} aoencaixar={vai}><circle cx="-8" r="16" class="ac" /><text x="-8" y="4" text-anchor="middle" class="bola-t">RCO</text><rect x="4" y="-10" width={em === 'anidrido' ? 38 : 26} height="20" rx="8" class="y" /><text x={em === 'anidrido' ? 23 : 17} y="4" text-anchor="middle" class="mini">{Y(em)}</text></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if erro === 's'}Subir direto não dá: de {nome(em)} só se passa a algo menos reativo. Há outro caminho para o alto?
    {:else if erro}Do ácido, use o elevador: SOCl₂ troca OH por Cl e leva ao topo.
    {:else if ganhou && em === 'ester'}Amida virou éster em {n} passos: água, elevador e descida. Direto, seria impossível.
    {:else if via === 'agua'}A água desfez tudo em ácido. Nas amidas isso exige calor e ácido ou base fortes. E agora?
    {:else if via === 'elevador'}No topo, como cloreto de acila: daqui se desce para qualquer degrau. Falta pouco.
    {:else if n}{nome(em)[0].toUpperCase() + nome(em).slice(1)}: desceu fácil, sem empurrão. Passo {n}.
    {:else}Você tem uma amida, o degrau mais baixo, e quer um éster, logo acima. Tente subir.{/if}
  </p>
  {#if n}<button type="button" class="recomecar" onclick={() => { em = 'amida'; n = 0; erro = ''; via = ''; ganhou = false; }}>Recomeçar</button>{/if}
</section>

<style>
  .deg { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; } .deg.eu { fill: var(--acidos-suave); stroke: var(--acidos); } .poco { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.6; opacity: 0.7; } .ac { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .y { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .mini { font-size: 10px; font-weight: 700; fill: var(--texto); }
</style>
