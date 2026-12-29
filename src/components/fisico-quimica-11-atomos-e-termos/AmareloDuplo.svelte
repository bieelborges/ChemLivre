<script lang="ts">
  // Cena 5: o giro na órbita é um ímã; o spin é outro. A favor ou contra, o nível 3p muda um pouco, e o amarelo do sódio vira dois.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { semMovimento } from '../figura-viva/gesto';
  import { corDoComprimentoDeOnda, hex } from '../../lab/modelos/cor';
  import { dados } from '../../lib/fisico-quimica-11-atomos-e-termos';
  let { descricao }: { descricao: string } = $props();
  const S = dados.sodio, cor = hex(corDoComprimentoDeOnda(589)), FX = (nm: number) => 40 + ((nm - 588.9) / 1.1) * 280;
  let up = $state(true), g = $state([] as number[]), t = $state(0), mexeu = $state(false);
  $effect(() => { if (!semMovimento()) return animar((dt) => (t += dt * 1.6)); });
  const y = $derived(up ? 62 : 96), nm = $derived(up ? S.j32.nm : S.j12.nm);
  const vira = (b: boolean) => { up = b; mexeu = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O amarelo que são dois">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <ellipse cx="96" cy="140" rx="68" ry="22" class="orb" /><path d="M 96 128 V 40 m -8 13 l 8 -13 l 8 13" class="imL" /><text x="110" y="50" class="rot">giro na órbita</text><circle cx="96" cy="140" r="12" class="nuc" /><text x="96" y="144" text-anchor="middle" class="nt">Na</text><circle cx={96 + 68 * Math.cos(t)} cy={140 + 22 * Math.sin(t)} r="8" class="el" />
    <!-- agulha do spin, ampliada -->
    <text x="96" y="236" text-anchor="middle" class="rot">spin: arraste a ponta</text><g transform={`translate(${96} ${up ? 180 : 214})`}><path d={up ? 'M 0 38 V 0 m -9 13 l 9 -13 l 9 13' : 'M 0 -34 V 4 m -9 -13 l 9 13 l 9 -13'} class="sp" /></g><Alca x={96} y={up ? 180 : 214} w={60} h={44} rotulo="Spin do elétron" min={0} max={1} valor={up ? 1 : 0} texto={up ? 'a favor do giro da órbita' : 'contra o giro da órbita'} aomover={(p) => vira(p.y < 198)} aoseta={(d) => vira(d > 0)} />
    <!-- níveis -->
    <path d="M 224 62 H 336" class="nv" class:eu={up} /><path d="M 224 96 H 336" class="nv" class:eu={!up} /><path d="M 224 206 H 336" class="nv" /><text x="336" y="54" text-anchor="end" class="rot">3p, j = 3/2</text><text x="336" y="113" text-anchor="end" class="rot">3p, j = 1/2</text><text x="336" y="223" text-anchor="end" class="rot">3s</text><path d="M 240 {y} V 206" class="guia-c" />
    <rect x="16" y="256" width="328" height="42" rx="6" class="filme" />{#each g as n (n)}<path d={`M ${FX(n)} 260 V 294`} style={`stroke:${cor}`} class="risca" /><text x={FX(n)} y="316" text-anchor="middle" class="rot-b">{n.toFixed(2).replace('.', ',')}</text>{/each}{#if g.length < 2}<text x="180" y="316" text-anchor="middle" class="rot">{g.length ? '' : 'filme bem ampliado, em nm'}</text>{/if}
    <Peca casa={{ x: 262, y }} w={48} h={48} raio={40} mostrarLugares={true} alvos={[{ id: 's', x: 262, y: 206, nome: 'nível 3s' }]} rotulo="Elétron no nível 3p" aoencaixar={() => { if (!g.includes(nm)) g = [...g, nm]; mexeu = true; }}><circle r="12" class="el" /></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if g.length === 2}O amarelo dos postes são duas linhas, a 0,60 nm uma da outra. A diferença é só para onde o spin apontava.
    {:else if g.length}Uma linha em {g[0].toFixed(2).replace('.', ',')} nm. {g.includes(nm) ? 'Vire o spin e derrube o elétron outra vez.' : 'Spin virado: o nível mudou. Derrube o elétron.'}
    {:else if mexeu}{up ? 'Spin a favor do giro: os dois ímãs se empurram, e a energia sobe.' : 'Spin contra o giro: os ímãs se acomodam, e a energia desce.'} Agora derrube o elétron até 3s.
    {:else}Elétron que gira na órbita faz um ímã, e o spin é outro. Vire o spin, depois arraste o elétron do nível 3p ao 3s.{/if}
  </p>
  {#if g.length}<button type="button" class="recomecar" onclick={() => { g = []; up = true; mexeu = false; }}>Recomeçar</button>{/if}
</section>

<style>
  .orb { fill: none; stroke: var(--texto-secundario); stroke-width: 2; } .imL { fill: none; stroke: var(--redox); stroke-width: 5; stroke-linecap: round; } .nuc { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.2; } .nt { font-size: 10px; font-weight: 800; fill: var(--texto); } .el { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; } .sp { fill: none; stroke: var(--destaque); stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; } .nv { stroke: var(--texto-secundario); stroke-width: 3; } .nv.eu { stroke: var(--destaque); stroke-width: 5; } .filme { fill: #101014; stroke: var(--borda); } .risca { stroke-width: 5; }
</style>
