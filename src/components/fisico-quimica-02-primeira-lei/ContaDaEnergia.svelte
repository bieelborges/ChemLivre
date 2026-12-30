<script lang="ts">
  // Cena 1 (âncora): o mesmo gás se expande de três jeitos. O tanque ao lado é a energia interna: calor entra por cima, trabalho sai pelo lado.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import Cilindro from '../figura-viva/Cilindro.svelte';
  import { andar, criar } from '../fisico-quimica-05-misturas/particulas.svelte';
  import { correr } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { trabalhoExpansao, R } from '../../lib/fisico-quimica-02-primeira-lei';
  import { num as fmt } from '../figura-viva/num';
  let { descricao }: { descricao: string } = $props();
  type J = 'banho' | 'manta' | 'vacuo';
  let jeito = $state<J | null>(null), V = $state(10), solto = $state(false), feitos = $state<Record<string, { q: number; w: number; T: number }>>({});
  const U0 = (1.5 * R * 300) / 1000; // 1 mol de gás monoatômico a 300 K
  const s = $derived(!jeito || V <= 10.01 ? { w: 0, q: 0, T: 300 } : (() => { const r = trabalhoExpansao({ modo: jeito === 'banho' ? 'isotermica_rev' : jeito === 'manta' ? 'adiabatica_rev' : 'livre', n: 1, Ti: 300, Vi: 0.01, Vf: V / 1000, gamma: 5 / 3 }); return { w: r.w_J / 1000, q: r.q_J / 1000, T: r.Tf_K }; })());
  const yP = $derived(262 - V * 4.4), fim = $derived(V >= 39.9), U = $derived(U0 + s.q + s.w);
  const ps = $state(criar(16, () => 'g', () => ({ x0: 42, x1: 138, y0: 226, y1: 254 })));
  $effect(() => andar(ps, () => ({ x0: 42, x1: 138, y0: yP + 8, y1: 254 }), () => 46 * Math.sqrt(s.T / 300)));
  $effect(() => { if (jeito === 'vacuo' && solto && V < 40) return correr((dt) => { V = Math.min(40, V + 70 * dt); if (V === 40) guardar(); }); });
  const guardar = () => { if (jeito && V >= 39.9) feitos = { ...feitos, [jeito]: { q: s.q, w: s.w, T: s.T } }; };
  function ir(v: number) { V = lim(v, 10, 40); if (V > 39.4) V = 40; guardar(); }
  const PEC: { id: J; x: number; t: string }[] = [{ id: 'banho', x: 60, t: 'banho a 300 K' }, { id: 'manta', x: 200, t: 'manta isolante' }, { id: 'vacuo', x: 335, t: 'vácuo em cima' }];
  const h = (kJ: number) => (kJ / 5) * 92; // px por kJ no tanque
  const NOME: Record<J, string> = { banho: 'banho', manta: 'manta', vacuo: 'vácuo' };
</script>

{#snippet desenho(id: string)}{#if id === 'banho'}<path d="M -34 -12 V 14 H 34 V -12" class="cuba" /><path d="M -32 -4 q 8 -5 16 0 t 16 0 t 16 0 t 16 0 V 12 H -32 Z" class="agua" />{:else if id === 'manta'}<path d="M -26 -16 V 14 H 26 V -16" class="manta" />{:else}<path d="M -28 14 V -8 Q -28 -18 -18 -18 H 18 Q 28 -18 28 -8 V 14 Z" class="camara" /><text y="4" text-anchor="middle" class="rot">p = 0</text>{/if}{/snippet}

<section role="group" class="bloco fv" data-area="redox" aria-label="Para onde vai a energia">
  <svg viewBox="0 0 400 372" class="cena-svg" role="group" aria-label={descricao}>
    {#if jeito === 'banho'}<path d="M 10 210 V 288 H 170 V 210" class="cuba" /><rect x="12" y="222" width="156" height="64" class="agua" />{/if}
    <Cilindro x={34} w={112} base={262} topo={62} y={yP} calor={lim((s.T - 100) / 400, 0, 1)} haste={jeito === 'vacuo' ? 0 : 30} isolado={jeito === 'manta'}>{#snippet dentro()}{#each ps as p (p.id)}<circle cx={p.x} cy={p.y} r="4" class="mol" />{/each}{/snippet}</Cilindro>
    {#if jeito === 'vacuo'}<path d="M 32 62 Q 32 40 50 40 H 130 Q 148 40 148 62" class="vidro-c" /><text x="90" y={Math.min(yP - 26, 128)} text-anchor="middle" class="rot">vácuo</text>{/if}
    <text x="90" y="12" text-anchor="middle" class="rot-b">{fmt(V, 0)} dm³ · {fmt(s.T, 0)} K</text>
    {#if jeito && jeito !== 'vacuo'}<circle cx="90" cy={yP - 44} r="11" class="alca" /><Alca x={90} y={yP - 44} rotulo="Haste do êmbolo" min={10} max={40} valor={Math.round(V)} texto={`${fmt(V, 0)} decímetros cúbicos, ${fmt(s.T, 0)} kelvin`} cursor="ns-resize" aomover={(q) => ir((262 - q.y - 44) / 4.4)} aoseta={(d) => ir(V + d * 3)} />
    {:else if jeito === 'vacuo' && !solto}<path d={`M 28 ${yP - 18} h 14 M 138 ${yP - 18} h 14`} class="trava" /><rect x="60" y={yP - 40} width="60" height="44" class="toque" style="cursor:pointer" role="button" tabindex="0" aria-label="Soltar as travas do êmbolo" onclick={() => (solto = true)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); solto = true; } }} /><text x="90" y={yP - 24} text-anchor="middle" class="rot-b">toque: soltar</text>{/if}
    <!-- tanque da energia interna -->
    <path d="M 236 128 V 262 H 330 V 128" class="vidro-c" /><rect x="238" y={260 - h(Math.min(U, U0))} width="90" height={h(Math.min(U, U0))} class="ene" /><path d={`M 230 ${260 - h(U0)} H 336`} class="guia-c" /><text x="283" y="254" text-anchor="middle" class="rot-b">U = {fmt(U, 2)} kJ</text>
    <!-- calor que entrou e trabalho que saiu -->
    <path d="M 262 40 V 112 m -7 -11 l 7 11 l 7 -11" class="cano" style={`stroke-width:${2 + h(s.q) * 0.16}`} opacity={s.q > 0.01 ? 1 : 0.25} /><text x="254" y="62" text-anchor="end" class="rot">calor</text><text x="254" y="78" text-anchor="end" class="rot-b">{fmt(s.q, 2)} kJ</text>
    <path d="M 334 238 H 390 m -11 -7 l 11 7 l -11 7" class="cano t" style={`stroke-width:${2 + h(-s.w) * 0.16}`} opacity={s.w < -0.01 ? 1 : 0.25} /><text x="366" y="206" text-anchor="middle" class="rot">trabalho</text><text x="366" y="221" text-anchor="middle" class="rot-b">{fmt(-s.w, 2)} kJ</text>
    {#if !jeito}{#each PEC as p (p.id)}<text x={p.x} y="352" text-anchor="middle" class="rot">{p.t}</text><Peca casa={{ x: p.x, y: 320 }} alvos={[{ id: 'c', x: 90, y: 190, nome: 'cilindro' }]} raio={104} w={76} rotulo={p.t} mostrarLugares={false} aoencaixar={() => { jeito = p.id; V = 10; solto = false; }}>{#snippet children()}{@render desenho(p.id)}{/snippet}</Peca>{/each}
    {:else}{#each PEC.filter((p) => feitos[p.id]) as p, i (p.id)}<text x="18" y={314 + i * 19} class="rot-b">{NOME[p.id]}</text><text x="80" y={314 + i * 19} class="rot">calor {fmt(feitos[p.id]!.q, 2)}</text><text x="178" y={314 + i * 19} class="rot">trabalho {fmt(-feitos[p.id]!.w, 2)}</text><text x="300" y={314 + i * 19} class="rot">fim: {fmt(feitos[p.id]!.T, 0)} K</text>{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !jeito}{Object.keys(feitos).length === 3 ? 'Banho e vácuo terminam no mesmo estado, com o mesmo U, e trocaram quantidades diferentes de calor e trabalho. A manta terminou mais fria: outro estado.' : `Leve ao cilindro ${Object.keys(feitos).length ? 'outra' : 'uma'} das peças: o banho, a manta ou o vácuo.`}
    {:else if jeito === 'vacuo'}{fim ? 'O êmbolo voou sem empurrar nada: trabalho zero, calor zero, e o tanque não mudou.' : solto ? 'Sem nada em cima, o gás não faz força contra ninguém…' : 'Não há ar em cima do êmbolo. Solte as travas.'}
    {:else if V < 11}Puxe a haste devagar, até 40 dm³, e olhe o tanque.
    {:else if jeito === 'banho'}{fim ? 'Todo o trabalho que saiu voltou como calor do banho. O tanque ficou no mesmo nível: ΔU = 0.' : 'Sai trabalho, e o banho repõe com calor na mesma medida.'}
    {:else}{fim ? 'Sem calor para repor, o trabalho saiu do próprio tanque: ΔU = w, e o gás esfriou.' : 'A manta não deixa entrar calor. De onde sai a energia do trabalho?'}{/if}
  </p>
  <div class="linha">{#if fim}<button type="button" class="recomecar" onclick={() => { jeito = null; V = 10; solto = false; }}>Voltar a 10 dm³ e trocar a peça</button>{/if}<button type="button" class="recomecar" onclick={() => { jeito = null; V = 10; solto = false; feitos = {}; }}>Recomeçar</button></div>
</section>

<style>
  .mol { fill: var(--redox); } .cuba { fill: none; stroke: var(--texto-secundario); stroke-width: 3; } .agua { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1; } .manta { fill: none; stroke: var(--solidos); stroke-width: 11; stroke-dasharray: 5 2; } .camara { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .ene { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 1.6; } .cano { fill: none; stroke: var(--erro); stroke-linecap: round; stroke-linejoin: round; } .cano.t { stroke: var(--destaque); } .trava { stroke: var(--texto); stroke-width: 6; }
</style>
