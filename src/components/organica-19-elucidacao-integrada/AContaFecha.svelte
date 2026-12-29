<script lang="ts">
  // Âncora: cada sinal vira uma peça; as peças vão à balança até igualar a massa medida.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados, somaPecas } from '../../lib/organica-19-elucidacao-integrada';
  let { descricao }: { descricao: string } = $props();
  const D = dados.balanca, X = (d: number) => 338 - d * 58, HX: Record<string, number> = { co: 66, me: 164, ip: 278 }, W: Record<string, number> = { co: 60, me: 54, ip: 96 };
  let lidos = $state<string[]>([]), prato = $state<string[]>([]), ult = $state('');
  const soma = $derived(somaPecas(prato)), ang = $derived(((soma - D.massa) / D.massa) * 13), fecha = $derived(soma === D.massa);
  const tem = (id: string) => (id === 'co' ? lidos.includes('iv') : id === 'me' ? lidos.includes('2.1') : lidos.includes('2.4') && lidos.includes('1.2'));
  const le = (k: string) => { ult = k; if (!lidos.includes(k)) lidos = [...lidos, k]; };
  const SX: Record<string, number> = { co: -30, me: -30, ip: 22 };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A conta tem que fechar">
  <svg viewBox="0 0 360 368" class="cena-svg" role="group" aria-label={descricao}>
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <g role="button" tabindex="0" class="toque" aria-label="Banda no infravermelho em 1715" onclick={() => le('iv')} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); le('iv'); } }}><rect x="14" y="8" width="104" height="84" fill="transparent" /><path d="M 18 24 C 40 22 52 26 58 26 C 63 28 63 78 66 78 C 69 78 69 28 74 26 C 84 24 96 30 114 24" class="iv" class:on={lidos.includes('iv')} /><text x="66" y="100" text-anchor="middle" class="rot">IV: 1715</text></g>
    <path d="M 140 84 H 350" class="eixo" />{#each [0, 1, 2, 3] as d (d)}<text x={X(d)} y="102" text-anchor="middle" class="rot">{d}</text>{/each}
    {#each D.sinais as s, i (s.d)}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Sinal em ${s.d}, ${s.n} H`} onclick={() => le(String(s.d))} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); le(String(s.d)); } }}><rect x={i === 0 ? X(2.4) - 34 : i === 1 ? X(2.1) - 8 : X(1.2) - 26} y="6" width={i === 0 ? 42 : i === 1 ? 44 : 52} height="80" fill="transparent" />{#each Array.from({ length: s.l }, (_, k) => k) as k (k)}<path d={`M ${X(s.d) + (k - (s.l - 1) / 2) * 3.4} 84 v ${-(s.l === 7 ? [3, 7, 13, 17, 13, 7, 3][k] : s.l === 1 ? 44 : 50)}`} class="pk" class:on={lidos.includes(String(s.d))} />{/each}<text x={X(s.d) - (i === 0 ? 8 : 0)} y={i === 0 ? 58 : i === 1 ? 32 : 26} text-anchor="middle" class="rot-b">{s.n}H</text></g>{/each}
    <path d="M 180 208 L 164 262 H 196 Z" class="base" /><g class="bra" style={`transform: rotate(${-ang}deg)`}><path d="M 78 208 H 282" class="viga" /><path d="M 282 208 v 22" class="fio" /><rect x="250" y="230" width="64" height="32" rx="6" class="peso" /><text x="282" y="252" text-anchor="middle" class="rot-b">86</text><path d="M 78 208 v 22 M 22 232 H 134" class="viga" />{#each prato as id (id)}<g transform={`translate(${78 + (id === 'ip' ? 0 : SX[id] + (id === 'co' ? 0 : 60))} ${id === 'ip' ? 178 : 214})`}><rect x={-W[id] / 2} y="-16" width={W[id]} height="32" rx="8" class={'pc ' + id} /><text y="6" text-anchor="middle" class="rot-b">{D.pecas.find((p) => p.id === id)?.t}</text></g>{/each}</g><circle cx="180" cy="208" r="6" class="eix" />
    {#if fecha}<text x="180" y="146" text-anchor="middle" class="mol">CH₃–CO–CH(CH₃)₂</text>{/if}<text x="78" y="286" text-anchor="middle" class="rot-b">{soma}</text>
    {#each D.pecas as p (p.id)}{#if tem(p.id) && !prato.includes(p.id)}<Peca casa={{ x: HX[p.id], y: 324 }} w={W[p.id] + 6} h={50} raio={100} mostrarLugares={false} alvos={[{ id: 'p', x: 78, y: 214, nome: 'prato da balança' }]} rotulo={`Peça ${p.t}, massa ${p.m}`} aoencaixar={() => { prato = [...prato, p.id]; ult = 'p' + p.id; }}><rect x={-W[p.id] / 2} y="-18" width={W[p.id]} height="36" rx="9" class={'pc ' + p.id} /><text y="6" text-anchor="middle" class="rot-b">{p.t}</text></Peca><text x={HX[p.id]} y="362" text-anchor="middle" class="rot">{p.m}</text>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fecha}28 + 15 + 43 = 86. A conta fecha e não sobra peça: 3-metil-2-butanona. Três técnicas, uma só molécula.
    {:else if ult.startsWith('p')}Soma {soma}; faltam {D.massa - soma}. {prato.length + 1 < 3 || lidos.length < 4 ? 'Que sinal ainda não virou peça?' : 'Leve a última peça.'}
    {:else if ult === 'iv'}Banda forte em 1715: há uma carbonila, C=O. Leve a peça ao prato.
    {:else if ult === '2.1'}Três hidrogênios sem vizinhos: um CH₃ isolado, na região de quem está junto à C=O.
    {:else if (ult === '2.4' || ult === '1.2') && tem('ip')}Dubleto de 6H com septeto de 1H: dois CH₃ presos ao mesmo CH. Virou uma peça só.
    {:else if ult === '1.2'}Seis hidrogênios em dubleto: dois CH₃ iguais com um vizinho. Quem é o vizinho?
    {:else if ult === '2.4'}Um hidrogênio com sete linhas: seis vizinhos iguais. Quem são eles?
    {:else}Uma molécula desconhecida pesa 86. Toque nos sinais: cada pista vira uma peça para a balança.{/if}
  </p>
  {#if prato.length}<button type="button" class="recomecar" onclick={() => { prato = []; lidos = []; ult = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .iv { fill: none; stroke: var(--texto-secundario); stroke-width: 3; } .iv.on { stroke: var(--erro); } .pk { stroke: var(--texto-secundario); stroke-width: 2.4; } .pk.on { stroke: var(--destaque); } .base { fill: var(--borda); } .viga { stroke: var(--texto-secundario); stroke-width: 6; stroke-linecap: round; } .fio { stroke: var(--texto-secundario); stroke-width: 3; } .peso { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.6; } .bra { transform-origin: 180px 208px; transition: transform 0.6s; } .eix { fill: var(--texto); } .pc { fill: var(--superficie); stroke-width: 3; } .co { stroke: var(--erro); } .me { stroke: var(--acidos); } .ip { stroke: var(--destaque); } .mol { fill: var(--acidos); font-size: 19px; font-weight: 700; } @media (prefers-reduced-motion: reduce) { .bra { transition: none; } }
</style>
