<script lang="ts">
  // Cena 3: queimar 1 g de cada combustível sob 1 kg de água; por grama, a ordem não é a do calor por mol.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { aquece, dados, porGrama } from '../../lib/quimica-geral-08-termoquimica';
  let { descricao }: { descricao: string } = $props();
  const C = dados.combustiveis.itens;
  let f = $state(''), p = $state(1), feitos = $state<string[]>([]), t = $state(0);
  const it = $derived(C.find((x) => x.id === f)), q = $derived(it ? porGrama(it.dH, it.M) : 0), dT = $derived(aquece(q) * p);
  $effect(() => { if (it && p < 1) return animar((d) => { t += d; p = Math.min(1, p + d * 0.7); if (p >= 1 && !feitos.includes(f)) feitos = [...feitos, f]; }); });
  const poe = (id: string) => { f = id; p = 0; }, cx = (k: number) => 40 + k * 70;
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Um grama de fogo">
  <svg viewBox="0 0 360 336" class="cena-svg" role="group" aria-label={descricao}>
    <!-- chaleira -->
    <path d="M 26 40 H 126 V 112 Q 126 124 114 124 H 38 Q 26 124 26 112 Z" class="panela" /><path d="M 29 58 H 123 V 112 Q 123 121 114 121 H 38 Q 29 121 29 112 Z" class="agua" class:quente={dT > 6} /><path d="M 126 60 h 24" class="cabo" /><text x="76" y="82" text-anchor="middle" class="rot">1 kg de água</text><text x="76" y="104" text-anchor="middle" class="rot-b">+{dT.toFixed(1).replace('.', ',')} °C</text>
    {#if it && p < 1}{@const h = 22 + Math.min(16, q * 0.16) + 4 * Math.sin(t * 17)}<path d={`M 60 172 Q 54 152 76 ${168 - h} Q 98 152 92 172 Z`} class="fogo" /><path d={`M 68 172 Q 66 160 76 ${172 - h * 0.5} Q 86 160 84 172 Z`} class="fogo2" />{/if}
    <path d="M 48 174 H 104 L 98 184 H 54 Z" class="bico" /><path d="M 36 124 V 188 M 116 124 V 188" class="tripe" />
    <!-- barras -->
    <path d="M 176 40 V 188 H 352" class="eixo" /><text x="352" y="30" text-anchor="end" class="rot">kJ por grama</text>
    {#each C as c, k (c.id)}{#if feitos.includes(c.id)}{@const v = porGrama(c.dH, c.M)}<rect x={182 + k * 34} y={188 - v} width="26" height={v} class="barra" class:on={c.id === f} /><text x={195 + k * 34} y={182 - v} text-anchor="middle" class="rot-b">{Math.round(v)}</text>{/if}{/each}
    {#each C as c, k (c.id)}<text x={cx(k)} y="290" text-anchor="middle" class="rot-b">{c.formula}</text><text x={cx(k)} y="310" text-anchor="middle" class="rot">−{-c.dH}</text>{/each}<text x="180" y="330" text-anchor="middle" class="rot">embaixo: kJ por mol queimado</text>
    {#each C as c, k (c.id)}<text x={195 + k * 34} y="206" text-anchor="middle" class="rot">{['H₂', 'met', 'oct', 'eta', 'gli'][k]}</text>{/each}
    {#each C as c, k (c.id)}<Peca casa={{ x: cx(k), y: 248 }} w={58} h={50} raio={70} alvos={[{ id: c.id, x: 76, y: 170, nome: 'queimador' }]} rotulo={`Um grama de ${c.nome}`} aoencaixar={poe}><rect x="-20" y="-16" width="40" height="32" rx="6" class="peso" /><path d="M -7 -16 V -21 H 7 V -16" class="alca-p" /><text y="5" text-anchor="middle" class="bola-t">1 g</text></Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if it && p < 1}Queimando 1 g de {it.nome}…
    {:else if feitos.length === 5}Por mol, o octano ganha de longe. Por grama, o hidrogênio dá três vezes mais que ele. Depende do que você precisa carregar.
    {:else if it}Um grama de {it.nome}: {q.toFixed(1).replace('.', ',')} kJ. {it.id === 'gli' || it.id === 'eto' ? 'Já tem oxigênio na molécula, então chega meio queimado.' : it.id === 'h2' ? 'É muito, mas esse grama ocupa 12 litros.' : 'Só carbono e hidrogênio: queima inteiro.'} Teste outro.
    {:else}Cinco combustíveis, 1 g de cada. Embaixo está o calor por mol. Qual aquecerá mais a água? Leve-o ao queimador.{/if}
  </p>
</section>

<style>
  .panela { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .agua { fill: var(--destaque-suave); } .agua.quente { fill: var(--erro-suave); } .cabo { stroke: var(--texto); stroke-width: 7; stroke-linecap: round; } .fogo { fill: var(--aviso); } .fogo2 { fill: var(--erro); } .bico { fill: var(--borda); stroke: var(--texto); stroke-width: 2; } .tripe { stroke: var(--texto); stroke-width: 3; } .barra { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 1.8; } .barra.on { fill: var(--solidos); } .peso { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .alca-p { fill: none; stroke: var(--aviso); stroke-width: 2.4; }
</style>
