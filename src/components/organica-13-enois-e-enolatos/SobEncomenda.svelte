<script lang="ts">
  // Cena 5: sínteses malônica e acetoacética: escolher o éster e o tamanho da cadeia para atender o pedido.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { PEDIDOS, produto, type Ester } from '../../lib/organica-13-enois-e-enolatos';
  let { descricao }: { descricao: string } = $props();
  let n = $state(1), es = $state<Ester>('malonato'), k = $state(0), feito = $state(false), toc = $state(false), fim = $state(false);
  const alvo = $derived(PEDIDOS[k]), ac = $derived(alvo.startsWith('ácido')), nA = $derived([1, 2, 3, 4, 5].find((i) => produto(ac ? 'malonato' : 'acetoacetato', i).nome === alvo)!), p = $derived(produto(es, n)), ok = $derived(p.nome === alvo);
  const zz = (x0: number, y0: number, de: number, ate: number) => Array.from({ length: ate - de + 1 }, (_, i) => `${x0 + (de + i) * 26},${y0 + ((de + i) % 2 ? -13 : 0)}`).join(' ');
  const poe = (v: number) => { n = lim(Math.round(v), 1, 5); toc = true; feito = false; };
  const troca = () => { es = es === 'malonato' ? 'acetoacetato' : 'malonato'; toc = true; feito = false; };
</script>

{#snippet mol(x0: number, y0: number, e: Ester, m: number)}{@const q = produto(e, m)}{@const c = q.carbonila}{@const cy = y0 + (c % 2 ? -13 : 0)}{@const s = c % 2 ? -1 : 1}
  <polyline points={zz(x0, y0, 0, m)} class="r" />{#if m === 1}<circle cx={x0} cy={y0} r="3.5" class="rp" />{/if}<polyline points={zz(x0, y0, m, m + 2)} class="es" /><path d={`M ${x0 + c * 26 - 3} ${cy} v ${s * 20} M ${x0 + c * 26 + 3} ${cy} v ${s * 20}`} class="es" /><text x={x0 + c * 26} y={cy + (s > 0 ? 34 : -24)} text-anchor="middle" class="simb">O</text>{#if e === 'malonato'}<text x={x0 + (c + 1) * 26 + 3} y={y0 + ((c + 1) % 2 ? -13 : 0) + 5} class="simb">OH</text>{/if}{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="Sob encomenda">
  <svg viewBox="0 0 360 322" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="8" y="6" width="344" height="100" rx="12" class="ped" /><text x="20" y="26" class="rot">pedido {k + 1} de {PEDIDOS.length}</text><text x="340" y="26" text-anchor="end" class="rot-b">{alvo}</text>{@render mol(76, 72, ac ? 'malonato' : 'acetoacetato', nA)}
    {#if feito}{@render mol(76, 172, es, n)}<text x="180" y="226" text-anchor="middle" class="rot-b">{p.nome}</text><g><circle cx="322" cy="140" r="18" class="co2" /><text x="322" y="144" text-anchor="middle" class="bola-t">CO₂</text></g>
    {:else}<polyline points={zz(24, 172, 0, Math.max(n - 1, 0))} class="r" />{#if n === 1}<circle cx="24" cy="172" r="4" class="rp" />{/if}<path d={`M ${24 + (n - 1) * 26} ${172 + ((n - 1) % 2 ? -13 : 0)} L ${24 + n * 26} ${172 + (n % 2 ? -13 : 0)}`} class="r" /><circle cx={24 + n * 26 + 8} cy={172 + (n % 2 ? -13 : 0)} r="16" class="brb" /><text x={24 + n * 26 + 8} y={176 + (n % 2 ? -13 : 0)} text-anchor="middle" class="bola-t">Br</text><text x="24" y="214" class="rot">{n} {n === 1 ? 'carbono' : 'carbonos'}</text>
      <Alca x={24 + n * 26 + 8} y={166} w={54} h={54} rotulo="Tamanho da cadeia com bromo" min={1} max={5} valor={n} texto={`${n} carbonos`} aomover={(q) => poe((q.x - 32) / 26)} aoseta={(d) => poe(n + d)} />{/if}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <g role="button" tabindex="0" class="toque" aria-label={`Éster: ${es}. Tocar para trocar`} onclick={troca} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); troca(); } }}><rect x="40" y="244" width="280" height="62" rx="14" class="est" /><text x="180" y="270" text-anchor="middle" class="simb">{es === 'malonato' ? 'EtO₂C–CH₂–CO₂Et' : 'EtO₂C–CH₂–CO–CH₃'}</text><text x="180" y="292" text-anchor="middle" class="rot">{es} ⇄</text></g>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim}Pedidos entregues. O malonato soma dois carbonos e termina em ácido; o acetoacetato soma três e termina em metilcetona. O CO₂ vai embora.
    {:else if feito && ok}É o pedido! Em azul, o que veio do éster; em laranja, a cadeia do bromo. O outro grupo éster saiu como CO₂.
    {:else if feito}Saiu {p.nome}. {ac !== (es === 'malonato') ? 'O fim da molécula não é o do pedido: troque o éster.' : `A cadeia ficou ${n > nA ? 'longa' : 'curta'} demais.`}
    {:else if toc}{es === 'malonato' ? 'Malonato' : 'Acetoacetato'} com cadeia de {n}. Junte e aqueça.
    {:else if k}Novo pedido: {alvo}. Qual éster e qual cadeia?
    {:else}Puxe a cadeia com bromo até o tamanho certo, escolha o éster com um toque e junte. Atenção: o éster também traz carbonos.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { if (!feito) { feito = true; if (ok && k === 2) fim = true; } else if (ok) { k = (k + 1) % 3; feito = false; fim = false; toc = false; n = 1; } else feito = false; }}>{!feito ? 'Juntar e aquecer' : ok ? (fim ? 'Recomeçar' : 'Próximo pedido') : 'Tentar de novo'}</button>
</section>

<style>
  .ped { fill: none; stroke: var(--borda); stroke-width: 1.8; } .r { fill: none; stroke: var(--aviso); stroke-width: 4; stroke-linejoin: round; } .rp { fill: var(--aviso); } .es { fill: none; stroke: var(--destaque); stroke-width: 4; stroke-linejoin: round; } .brb { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.4; } .est { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; } .co2 { fill: none; stroke: var(--texto-secundario); stroke-width: 2.2; stroke-dasharray: 4 3; }
</style>
