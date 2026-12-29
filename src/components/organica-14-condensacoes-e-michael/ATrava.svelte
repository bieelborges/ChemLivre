<script lang="ts">
  // Cena 4: Claisen. A junção de dois ésteres se desfaz, a menos que a base tire o H entre as duas carbonilas.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { correr } from '../figura-viva/animar';
  let { descricao }: { descricao: string } = $props();
  const TT = 7;
  let f = $state(0), t = $state(0), desfez = $state(0);
  $effect(() => { if (f === 1) return correr((dt) => { t += dt; if (t > TT) { f = 0; t = 0; desfez++; } }); });
</script>

{#snippet at(x: number, y: number, t: string, k: string, r = 16)}<circle cx={x} cy={y} {r} class={'g ' + k} /><text {x} y={y + 5} text-anchor="middle" class="bola-t">{t}</text>{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="A trava">
  <svg viewBox="0 0 360 306" class="cena-svg" role="group" aria-label={descricao}>
    {#if f === 0}<path d="M 60 112 L 112 86 L 164 112 M 108 86 V 34 M 116 86 V 34" class="lig" />{@render at(60, 112, 'CH₃', '')}{@render at(112, 34, 'O', 'o')}{@render at(112, 86, 'C', 'e')}{@render at(168, 112, 'OEt', 'et', 19)}
      <Peca casa={{ x: 200, y: 228 }} w={150} h={104} raio={52} mostrarLugares={false} alvos={[{ id: 'c', x: 138, y: 112, nome: 'carbonila do outro éster' }]} rotulo="Enolato do éster" aoencaixar={() => { f = 1; t = 0; }}><path d="M 0 0 L 52 -26 L 104 0 M 48 -26 V -72 M 56 -26 V -72" class="lig" />{@render at(0, 0, 'CH₂⁻', 'n', 19)}{@render at(52, -26, 'C', '')}{@render at(52, -72, 'O', 'o', 14)}{@render at(104, 0, 'OEt', '', 19)}</Peca>
    {:else}<path d="M 52 122 L 104 96 L 156 122 L 208 96 L 260 122 M 100 96 V 44 M 108 96 V 44 M 204 96 V 44 M 212 96 V 44" class="lig" /><path d="M 104 96 L 156 122" class="nov" />{@render at(52, 122, 'CH₃', '')}{@render at(104, 96, 'C', '')}{@render at(104, 42, f === 2 ? 'O⁻' : 'O', 'o')}{@render at(156, 122, f === 2 ? 'CH⁻' : 'CH', f === 2 ? 'n' : '')}{@render at(208, 96, 'C', '')}{@render at(208, 42, f === 2 ? 'O⁻' : 'O', 'o')}{@render at(264, 122, 'OEt', '', 19)}{#if f !== 2}<path d="M 156 138 V 158" class="lig" />{@render at(156, 170, 'H', 'h', 13)}{/if}
      {#if f === 1}<rect x="40" y="282" width="280" height="12" rx="6" class="ca" /><rect x="40" y="282" width={280 * (1 - t / TT)} height="12" rx="6" class="re" /><text x="40" y="274" class="rot">até se desfazer</text><Peca casa={{ x: 292, y: 226 }} w={62} h={62} raio={44} mostrarLugares={false} alvos={[{ id: 'h', x: 156, y: 166, nome: 'H entre as carbonilas' }, { id: 'm', x: 52, y: 128, nome: 'CH₃ da ponta' }]} rotulo="Etóxido" aoencaixar={(k) => { if (k === 'h') f = 2; }}>{@render at(0, 0, 'EtO⁻', 'et', 21)}</Peca>{/if}
      {#if f >= 2}<g transform="translate(180 226)"><path d="M -46 -8 V -22 a 12 12 0 0 1 24 0 V -8" class="cad" class:ab={f === 3} /><rect x="-54" y="-10" width="40" height="32" rx="6" class="cadc" /></g><text x="180" y="232" class="rot-b">{f === 2 ? 'travado' : 'acetoacetato de etila'}</text>{/if}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if f === 3}Com ácido, o H volta ao lugar e o produto se isola: 75% no livro. A base gasta na trava é a razão de ela entrar em quantidade igual, e não só uma pitada.
    {:else if f === 2}Travou! Este H, entre duas C=O, é o mais ácido de todos, e a base o leva sem volta. Agora junte ácido.
    {:else if f === 1}Juntou e expulsou o EtO⁻. Mas ele pode atacar de volta! Use-o para tirar o H mais ácido da molécula.
    {:else if desfez}Desfez-se: o EtO⁻ atacou de volta. Junte de novo e trave a tempo.
    {:else}Dois ésteres. Um já perdeu um H e virou enolato. Leve-o à carbonila do outro.{/if}
  </p>
  {#if f === 2}<button type="button" class="recomecar" onclick={() => (f = 3)}>Juntar ácido</button>{:else if f === 3}<button type="button" class="recomecar" onclick={() => { f = 0; desfez = 0; }}>Recomeçar</button>{/if}
</section>

<style>
  .g { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .g.o { fill: var(--erro-suave); stroke: var(--erro); } .g.n, .g.h { fill: var(--destaque-suave); stroke: var(--destaque); } .g.e { fill: var(--aviso-suave); stroke: var(--aviso); } .g.et { fill: var(--redox-suave); stroke: var(--redox); } .nov { stroke: var(--acidos); stroke-width: 5; } .ca { fill: none; stroke: var(--borda); stroke-width: 1.4; } .re { fill: var(--aviso); } .cad { fill: none; stroke: var(--acidos); stroke-width: 5; } .cad.ab { transform: rotate(-24deg); transform-origin: -46px -8px; } .cadc { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.6; }
</style>
