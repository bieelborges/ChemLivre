<script lang="ts">
  // Cena 6: titule o I₂ com tiossulfato e escolha a hora de pingar o amido.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import ContaGotas from '../figura-viva/ContaGotas.svelte';
  import Titulador from '../figura-viva/Titulador.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { ascorbicoPorIodo, hipocloritoPorTiossulfato } from '../../lib/analitica-volumetria-redox';
  let { descricao }: { descricao: string } = $props();
  const MAX = 15, VE = 10; // exemplo nosso: 10,00 mL de S₂O₃²⁻ 0,1000 M para 25,00 mL de ClO⁻
  let dir = $state(false), kI = $state(false), v = $state(0), am = $state<number | null>(null);
  const r = $derived(Math.max(0, 1 - v / VE)), cedo = $derived(!dir && am !== null && am < 8), fim = $derived(v >= VE), pronto = $derived(dir || kI);
  const cor = $derived(dir ? (am !== null && v > VE + 0.02 ? '#27306f' : v > VE + 0.02 ? '#f0d469' : '#f3f5f6') : !kI ? '#f3f5f6' : am !== null ? (r > 0 || (cedo && v < VE + 1.5) ? '#27306f' : '#f3f5f6') : r > 0.45 ? `color-mix(in srgb, #7a3310 ${Math.round((r - 0.45) * 180)}%, #c97b1f)` : r > 0 ? `color-mix(in srgb, #c97b1f ${Math.round(r * 160)}%, #f7e48b)` : '#f3f5f6'), op = $derived(cor === '#f3f5f6' ? 0.9 : 0.9);
  const para = $derived(!pronto || v >= MAX || (dir ? am !== null && v > VE + 0.02 : am !== null && cor === '#f3f5f6'));
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="A hora do amido">
  <svg viewBox="0 0 400 330" class="cena-svg" role="group" aria-label={descricao}>
    <Titulador x={92} {v} vMax={MAX} nome={dir ? 'I₃⁻' : 'S₂O₃²⁻'} corTit={dir ? '#b0561c' : undefined} {cor} opaco={op} {para} dose={0.5} aogotejar={(d) => (v = Math.min(MAX, v + d))} />
    <text x="114" y="38" class="rot-b">{dir ? 'I₃⁻' : 'S₂O₃²⁻'} 0,100 mol/L</text><text x="92" y="318" text-anchor="middle" class="rot-b">{dir ? 'ácido ascórbico' : kI ? 'I₂ liberado pelo ClO⁻' : 'ClO⁻, meio ácido'}</text>
    <!-- lupa: moléculas -->
    <path d="M 128 272 L 220 200" class="guia-c" /><circle cx="292" cy="150" r="82" class="lupa" />
    {#if !dir && !kI}{#each Array(5) as _, i (i)}<g transform={`translate(${248 + (i % 3) * 44} ${128 + Math.floor(i / 3) * 44})`}><circle r="16" class="clo" /><text y="4" text-anchor="middle" class="bola-t">ClO⁻</text></g>{/each}
    {:else if !dir}{#each Array(5) as _, i (i)}{@const sai = i >= Math.ceil(r * 5)}<g transform={`translate(${248 + (i % 3) * 44} ${112 + Math.floor(i / 3) * 44})`}>{#if sai}<circle cx="-9" r="9" class="io" /><circle cx="11" r="9" class="io" /><text x="1" y="24" text-anchor="middle" class="rot">I⁻ I⁻</text>{:else}<path d="M -8 0 H 8" class="lig" /><circle cx="-8" r="10" class="i2" /><circle cx="8" r="10" class="i2" /><text y="24" text-anchor="middle" class="rot">I₂</text>{/if}</g>{/each}
    {:else}{#each Array(5) as _, i (i)}{@const ox = i < Math.floor((v / VE) * 5 + 0.01)}<g transform={`translate(${248 + (i % 3) * 44} ${120 + Math.floor(i / 3) * 44})`}><rect x="-17" y="-13" width="34" height="26" rx="6" class={ox ? 'ao' : 'aa'} /><text y="4" text-anchor="middle" class="bola-t">{ox ? 'oxid.' : 'vit. C'}</text></g>{/each}{/if}
    {#if am !== null}<path d="M 232 206 q 8 -12 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0" class={cor === '#27306f' ? 'amido az' : 'amido'} /><text x="292" y="226" text-anchor="middle" class="rot">amido</text>{/if}
    {#if !dir && !kI}<text x="230" y="318" text-anchor="middle" class="rot-b">KI</text><Peca casa={{ x: 230, y: 274 }} alvos={[{ id: 'f', x: 92, y: 262, nome: 'erlenmeyer' }]} raio={80} rotulo="KI em excesso" mostrarLugares={false} aoencaixar={() => (kI = true)}>{#snippet children()}<path d="M -20 -10 Q -20 -16 -9 -18 V -25 H 9 V -18 Q 20 -16 20 -10 V 26 H -20 Z" class="fr" /><rect x="-20" y="-2" width="40" height="18" class="et" /><text y="11" text-anchor="middle" class="bola-t">KI</text>{/snippet}</Peca>{/if}
    {#if am === null}<text x="340" y="318" text-anchor="middle" class="rot-b">amido</text><Peca casa={{ x: 340, y: 270 }} alvos={[{ id: 'f', x: 92, y: 262, nome: 'erlenmeyer' }]} raio={90} rotulo="Conta-gotas com amido" mostrarLugares={false} aoencaixar={() => (am = v)}>{#snippet children()}<ContaGotas cor="#dfe6ec" />{/snippet}</Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if dir}{#if am === null}{v > VE ? 'Sem amido, o fim é só um amarelo pálido, fácil de perder.' : 'Aqui o iodo é o titulante. O amido pode entrar já: não há iodo sobrando no frasco.'}{:else if !para}O iodo que cai é gasto na hora, e a solução segue incolor.{:else}Azul: o primeiro excesso de iodo. {fmt(ascorbicoPorIodo(0.1, VE), 2)} mmol de ácido ascórbico.{/if}
    {:else if !kI}Leve o KI ao frasco: o ClO⁻ arranca elétrons do I⁻ e libera I₂.
    {:else if am === null}{r > 0.45 ? 'Marrom: há muito I₂. Titule e guarde o amido.' : r > 0 ? 'Amarelo: é a hora do amido.' : 'Ficou incolor sem amido, e o fim passou quase invisível. Recomece e pingue no amarelo.'}
    {:else if !para}{cedo ? 'Cedo demais: com muito I₂ o amido se decompõe, e o azul vai demorar a sair.' : 'Azul-escuro: o amido segura o último I₂. Vá devagar.'}
    {:else if am >= VE}Não havia mais I₂ para o amido mostrar: o fim já tinha passado. Recomece e pingue no amarelo.
    {:else}{cedo ? `Só ficou incolor em ${fmt(v)} mL. Com o amido estragado, o fim atrasou.` : `Incolor em ${fmt(v)} mL: ${fmt(hipocloritoPorTiossulfato(0.1, v, 25), 4)} mol/L de ClO⁻ (dois tiossulfatos para cada um).`}{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => { v = 0; am = null; kI = false; }}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { dir = !dir; v = 0; am = null; kI = false; }}>{dir ? 'Iodometria do ClO⁻' : 'Iodimetria da vitamina C'}</button></div>
</section>

<style>.lupa { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .clo { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2; } .i2 { fill: #8a3d14; stroke: var(--texto); stroke-width: 1; } .io { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.8; } .aa { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .ao { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 2; } .amido { fill: none; stroke: var(--texto-secundario); stroke-width: 4; } .az { stroke: #27306f; } .fr { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; } .et { fill: var(--redox-suave); }</style>
