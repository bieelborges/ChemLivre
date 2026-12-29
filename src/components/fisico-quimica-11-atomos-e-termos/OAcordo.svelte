<script lang="ts">
  // Cena 3: campo autoconsistente do hélio com um parâmetro por elétron. Um se ajusta ao outro, por turnos, até ninguém querer mudar.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, melhor, total, umEletron } from '../../lib/fisico-quimica-11-atomos-e-termos';
  let { descricao }: { descricao: string } = $props();
  const a0 = dados.constantes.a0_pm, H = dados.constantes.hartree_eV, C = { x: 180, y: 112 }, K = 1.3, med = -(dados.helio.ionizacao_kJ[0] + dados.helio.ionizacao_kJ[1]) / dados.constantes.hartree_kJ;
  let z = $state([2, 1.05]), v = $state(1), t = $state(0), fim = $state(false), mud = $state(0), ini = $state(1.05), mexeu = $state(false);
  const R = (q: number) => ((1.5 * a0) / q) * K, raio = (q: number) => (1.5 * a0) / q, outro = $derived(z[1 - v]), alvo = $derived(melhor(outro)), f = $derived(umEletron(z[v], outro) - umEletron(alvo, outro));
  // poço de energia do elétron da vez, em função do raio
  const QX = (r: number) => 40 + ((r - 36) / 42) * 280, QY = (e: number) => 300 - Math.min(e, 0.2) * 420, curva = $derived(Array.from({ length: 43 }, (_, i) => { const r = 36 + i; return `${QX(r)},${QY(umEletron((1.5 * a0) / r, outro) - umEletron(alvo, outro))}`; }).join(' '));
  const poe = (r: number) => { z = z.map((q, i) => (i === v ? (1.5 * a0) / lim(r, 37, 77) : q)); mexeu = true; };
  function solta() { if (fim || Math.abs(raio(z[v]) - raio(alvo)) > 2) return; const m = melhor(z[1 - v]); z = z.map((q, i) => (i === v ? m : q)); mud = Math.abs(raio(m) - raio(ini)); t++; if (t > 1 && mud < 1) { fim = true; return; } v = 1 - v; ini = z[v]; }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O acordo">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <circle cx={C.x} cy={C.y} r={R(z[0])} class="n0" class:vez={v === 0 && !fim} /><circle cx={C.x} cy={C.y} r={R(z[1])} class="n1" class:vez={v === 1 && !fim} /><circle cx={C.x} cy={C.y} r="11" class="nuc" /><text x={C.x} y={C.y + 4} text-anchor="middle" class="nt">2+</text>
    <text x="10" y="22" class="rot-b a">elétron A</text><text x="10" y="40" class="rot">{raio(z[0]).toFixed(1).replace('.', ',')} pm</text><text x="350" y="22" text-anchor="end" class="rot-b b">elétron B</text><text x="350" y="40" text-anchor="end" class="rot">{raio(z[1]).toFixed(1).replace('.', ',')} pm</text>
    {#if !fim}<polyline points={curva} class="curva-e" /><circle cx={QX(raio(z[v]))} cy={QY(f) - 8} r="8" class={'bo b' + v} /><text x="180" y="324" text-anchor="middle" class="rot">energia do elétron {v ? 'B' : 'A'}, por raio</text>
      <g transform={`translate(${C.x + (v ? 1 : -1) * R(z[v])} ${C.y})`}><circle r="12" class="pega" /><path d="M -5 -4 L -9 0 L -5 4 M 5 -4 L 9 0 L 5 4" class="traco" /></g><Alca x={C.x + (v ? 1 : -1) * R(z[v])} y={C.y} w={52} h={64} rotulo={`Tamanho da nuvem do elétron ${v ? 'B' : 'A'}`} min={37} max={77} valor={Math.round(raio(z[v]))} texto={`${Math.round(raio(z[v]))} picômetros`} aomover={(p) => poe(Math.abs(p.x - C.x) / K)} aoseta={(d) => poe(raio(z[v]) + d)} aosoltar={solta} />
    {:else}<path d="M 60 292 H 300" class="eixo" />{#each [[total(z[0], z[1]), 'este acordo', 'q1'], [med, 'medida', 'q2']] as [e, n, k], i (k)}{@const x = 300 + (((e as number) * H + 77) / 3) * 240}<circle cx={x} cy="292" r="8" class={k as string} /><text {x} y={i ? 318 : 274} text-anchor="middle" class="rot">{n}: {((e as number) * H).toFixed(1).replace('-', '−').replace('.', ',')} eV</text>{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim}Ninguém quer mudar mais: as nuvens concordam em {raio(z[0]).toFixed(0)} pm. A energia fica 2% acima da medida, porque cada um só viu a média do outro.
    {:else if t}{v ? 'A' : 'B'} mudou {mud.toFixed(1).replace('.', ',')} pm. Agora {v ? 'B' : 'A'} sente uma blindagem diferente, e o seu fundo de poço mudou. {mexeu ? 'Ache de novo.' : ''}
    {:else if mexeu}{Math.abs(raio(z[v]) - raio(alvo)) < 4 ? 'Quase no fundo: ajuste fino e solte.' : raio(z[v]) > raio(alvo) ? 'Longe demais do núcleo. Encolha.' : 'Apertado demais, custa energia. Solte um pouco.'}
    {:else}Cada elétron só enxerga o núcleo e a nuvem média do outro. Puxe a borda da nuvem B até a bolinha cair no fundo do poço.{/if}
  </p>
  {#if t}<button type="button" class="recomecar" onclick={() => { z = [2, 1.05]; v = 1; t = 0; fim = false; ini = 1.05; mexeu = false; }}>Recomeçar</button>{/if}
</section>

<style>
  .n0 { fill: var(--redox); fill-opacity: 0.2; stroke: var(--redox); stroke-width: 2; } .n1 { fill: var(--destaque); fill-opacity: 0.2; stroke: var(--destaque); stroke-width: 2; } .vez { stroke-width: 4; } .nuc { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .nt { font-size: 11px; font-weight: 800; fill: var(--texto); } .a { fill: var(--redox); } .b { fill: var(--destaque); } .bo.b0 { fill: var(--redox); } .bo.b1 { fill: var(--destaque); } .pega { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .q1 { fill: var(--aviso); } .q2 { fill: var(--acidos); }
</style>
