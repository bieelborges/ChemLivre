<script lang="ts">
  // Cena 2: nitrar cem anéis e ver onde os NO2 caem, conforme o grupo que já estava lá.
  import '../figura-viva/estilo.css';
  import Anel, { vert } from '../figura-viva/Anel.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { semMovimento } from '../figura-viva/gesto';
  import { dados, relacao } from '../../lib/organica-08-substituicao-aromatica';
  let { descricao }: { descricao: string } = $props();
  const G = dados.nitracao.itens, X = 160, Y = 128;
  let g = $state('CH3'), aposta = $state<number | null>(null), n = $state(0), indo = $state(false), feitos = $state<string[]>([]);
  const it = $derived(G.find((x) => x.id === g)!);
  // reparte os 100 de forma intercalada: orto e meta têm dois lados
  const cota = $derived([0, it.orto / 2, it.meta / 2, it.para, it.meta / 2, it.orto / 2]);
  const conta = $derived(cota.map((c) => (c * n) / 100));
  $effect(() => { if (indo) return animar((dt) => { n = Math.min(100, n + dt * 60); if (n >= 100) { indo = false; feitos = [...new Set([...feitos, g])]; } }); });
  const nitrar = () => { if (semMovimento()) { n = 100; feitos = [...new Set([...feitos, g])]; } else { n = 0; indo = true; } };
  const troca = (q: string) => { g = q; n = 0; indo = false; aposta = null; };
  const bola = (k: number, i: number) => { const c = vert(X, Y, 82, k), r = 3.7 * Math.sqrt(i + 0.3), t = i * 2.4; return { x: c.x + r * Math.cos(t), y: c.y + r * Math.sin(t) }; };
  const maior = $derived(it.meta > 50 ? 'meta' : 'orto e para'), acertou = $derived(aposta !== null && (relacao(0, aposta) === 'meta') === (maior === 'meta'));
  const RAP: Record<string, string> = { OH: 'E mil vezes mais depressa que no benzeno.', Cl: 'Mas 30 vezes mais devagar que no benzeno.', NO2: 'E mais de dez milhões de vezes mais devagar que no benzeno.', CH3: '', CHO: '' };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Onde cai o nitro">
  <svg viewBox="0 0 360 336" class="cena-svg" role="group" aria-label={descricao}>
    <Anel x={X} y={Y} subs={{ 0: it.rotulo }} />
    {#each [1, 2, 3, 4, 5] as k (k)}{#each Array(Math.round(conta[k])) as _, i (i)}{@const b = bola(k, i)}<circle cx={b.x} cy={b.y} r="3.2" class="nitro" />{/each}{/each}
    {#if n >= 100}<text x="358" y="76" text-anchor="end" class="rot-b">orto {it.orto}%</text><text x="358" y="204" text-anchor="end" class="rot-b">meta {it.meta}%</text><text x={X + 44} y="232" class="rot-b">para {it.para}%</text>{/if}
    <text x="10" y="272" class="rot">grupo que já está no anel</text>
    {#each G as q, k (q.id)}{#if q.id !== g}<Peca casa={{ x: 40 + k * 70, y: 306 }} w={64} h={46} raio={56} alvos={[{ id: q.id, x: X, y: 52, nome: 'topo do anel' }]} rotulo={`Grupo ${q.rotulo}`} aoencaixar={troca}><rect x="-29" y="-16" width="58" height="32" rx="16" class="etiq-c" /><text y="5" text-anchor="middle" class="bola-t">{q.rotulo}</text></Peca>{/if}{/each}
    {#if n === 0}<Peca casa={aposta === null ? { x: 40, y: 60 } : vert(X, Y, 80, aposta)} w={64} raio={42} alvos={[1, 2, 3, 4, 5].map((k) => ({ id: String(k), ...vert(X, Y, 80, k), nome: relacao(0, k) }))} rotulo="Aposta: onde o NO₂ entra mais" aoencaixar={(q) => (aposta = +q)}><rect x="-27" y="-14" width="54" height="28" rx="14" class="ap" /><text y="5" text-anchor="middle" class="bola-t">NO₂?</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if n >= 100}{aposta === null ? '' : acertou ? 'Você acertou. ' : 'Não foi aí. '}O {it.rotulo} manda para {maior}. {RAP[g]} {feitos.length < 3 ? 'Troque o grupo e aposte de novo.' : 'CH₃, OH e Cl: orto e para. NO₂ e CHO: meta.'}
    {:else if indo}Nitrando… {Math.round(n)} de 100 anéis.
    {:else if aposta !== null}Aposta na posição {relacao(0, aposta)}. Agora nitre cem anéis.
    {:else}Anel com {it.rotulo}. Leve a etiqueta NO₂ à posição que você acha que ele prefere.{/if}
  </p>
  <button type="button" class="recomecar" onclick={nitrar} disabled={indo}>Nitrar 100 anéis</button>
</section>

<style>
  .nitro { fill: var(--redox); stroke: var(--superficie); stroke-width: 0.8; } .ap { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.8; }
</style>
