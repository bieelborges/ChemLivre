<script lang="ts">
  // Cena 3: eletrocíclica. Girar as duas pontas até lóbulos de mesmo sinal se encontrarem; calor ou luz muda o orbital.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { encontro, homo, metilas, pontasIguais } from '../../lib/organica-15-acoplamentos-e-periciclicas';
  let { descricao }: { descricao: string } = $props();
  let n = $state(6), luz = $state(false), a = $state(0), b = $state(0), vistos = $state<string[]>([]);
  const ig = $derived(pontasIguais(n, homo(n, luz))), prontos = $derived(Math.abs(a) >= 80 && Math.abs(b) >= 80), r = $derived(encontro(n, luz, a, b)), liga = $derived(prontos && r.liga), cis = $derived(metilas(a, b)), ch = $derived(`${n}${luz ? 'L' : 'C'}`);
  const XE = 118, XD = 242, Y0 = 122;
  const marca = () => { if (Math.abs(a) >= 80 && Math.abs(b) >= 80 && encontro(n, luz, a, b).liga && !vistos.includes(ch)) vistos = [...vistos, ch]; };
  const giraE = (v: number) => { a = Math.abs(v) > 62 ? Math.sign(v) * 90 : lim(v, -90, 90); marca(); }, giraD = (v: number) => { b = Math.abs(v) > 62 ? Math.sign(v) * 90 : lim(v, -90, 90); marca(); };
  const zera = () => { a = 0; b = 0; }, lampada = () => { luz = !luz; zera(); };
</script>

{#snippet ponta(x: number, g: number, cima: boolean, fora: number)}<g transform={`translate(${x} ${Y0}) rotate(${g})`}><path d="M 0 0 C -30 -18 -24 -58 0 -58 S 30 -18 0 0" class="lo" class:mais={cima} /><path d="M 0 0 C -30 18 -24 58 0 58 S 30 18 0 0" class="lo" class:mais={!cima} /><path d={`M 0 0 H ${fora * 46}`} class="lig" /><g transform={`translate(${fora * 56} 0) rotate(${-g})`}><circle r="15" class="me" /><text y="5" text-anchor="middle" class="bola-t">CH₃</text></g><circle r="6" class="no" /></g>{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="Girar as pontas">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <text x="14" y="22" class="rot-b">{n} elétrons π</text>
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <g role="button" tabindex="0" class="toque" aria-label={luz ? 'Lâmpada ultravioleta acesa. Trocar por calor' : 'Chama acesa. Trocar por luz ultravioleta'} onclick={lampada} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lampada(); } }}><rect x="246" y="2" width="110" height="46" rx="12" class="cx" />{#if luz}<circle cx="272" cy="25" r="9" class="uv" />{#each [0, 1, 2, 3, 4, 5, 6, 7] as k (k)}<path d={`M ${272 + 12 * Math.cos(k * 0.785)} ${25 + 12 * Math.sin(k * 0.785)} L ${272 + 18 * Math.cos(k * 0.785)} ${25 + 18 * Math.sin(k * 0.785)}`} class="rai" />{/each}{:else}<path d="M 272 8 C 284 20 286 30 280 38 H 264 C 258 30 262 22 272 8 Z" class="cha" />{/if}<text x="298" y="30" class="rot-b">{luz ? 'luz' : 'calor'}</text></g>
    <path d={`M ${XE} ${Y0} C ${XE + 10} 226 ${XD - 10} 226 ${XD} ${Y0}`} class="cadeia" /><text x="180" y="220" text-anchor="middle" class="rot">resto da cadeia</text>
    {#if liga}<path d={`M ${XE + 6} ${Y0} H ${XD - 6}`} class="nov" />{/if}{@render ponta(XE, a, true, -1)}{@render ponta(XD, b, ig, 1)}{#if prontos && !liga}<path d="M 170 112 l 20 20 m 0 -20 l -20 20" class="xis" />{/if}
    {#each [{ x: XE, g: a, id: 'e' }, { x: XD, g: b, id: 'd' }] as c (c.id)}<path d={`M ${c.x - 45} 246 H ${c.x + 45}`} class="eixo" /><circle cx={c.x + c.g / 2} cy="246" r="12" class="pega" />{/each}<text x="180" y="286" text-anchor="middle" class="rot">gire cada ponta</text>
    {#each ['6C', '6L', '4C', '4L'] as c, i (c)}<circle cx={150 + i * 20} cy="304" r="6" class="feito" class:sim={vistos.includes(c)} />{/each}
    <Alca x={XE + a / 2} y={246} rotulo="Ponta esquerda" min={-90} max={90} valor={a} texto={`${a} graus`} cursor="ew-resize" aomover={(p) => giraE((p.x - XE) * 2)} aoseta={(d) => giraE(d * 90)} />
    <Alca x={XD + b / 2} y={246} rotulo="Ponta direita" min={-90} max={90} valor={b} texto={`${b} graus`} cursor="ew-resize" aomover={(p) => giraD((p.x - XD) * 2)} aoseta={(d) => giraD(d * 90)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if liga && vistos.length === 4}Os quatro casos feitos. Trocar calor por luz, ou somar uma dupla, inverte o giro. Trocar os dois ao mesmo tempo deixa tudo igual.
    {:else if liga}Fechou! Pontas {r.giro === 'dis' ? 'em sentidos opostos (disrotatório)' : 'no mesmo sentido (conrotatório)'}: as metilas ficam {cis === 'cis' ? 'do mesmo lado, cis' : 'em lados opostos, trans'}. {vistos.includes(`${n}${luz ? 'C' : 'L'}`) ? 'Troque de molécula.' : `Toque ${luz ? 'na lâmpada' : 'na chama'} e tente de novo.`}
    {:else if prontos}Cores diferentes se repelem: não há ligação. Inverta o giro de uma das pontas.
    {:else if a || b}Uma ponta girou. Gire a outra de modo que cores iguais fiquem frente a frente.
    {:else}Para fechar o anel, lóbulos da mesma cor precisam se encontrar no meio. Para que lado gira cada ponta?{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { n = n === 6 ? 4 : 6; luz = false; zera(); }}>{n === 6 ? 'Trocar por um dieno' : 'Voltar ao trieno'}</button>
</section>

<style>
  .lo { fill: var(--superficie); stroke: var(--redox); stroke-width: 2.4; } .lo.mais { fill: var(--redox); } .me { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .me + text { font-size: 11px; } .no { fill: var(--texto); } .cadeia { fill: none; stroke: var(--texto); stroke-width: 3; stroke-dasharray: 2 6; stroke-linecap: round; } .nov { stroke: var(--acidos); stroke-width: 7; stroke-linecap: round; } .xis { stroke: var(--erro); stroke-width: 5; stroke-linecap: round; } .pega { fill: var(--destaque); } .cx { fill: var(--superficie); stroke: var(--borda); stroke-width: 1.8; } .cha { fill: var(--aviso); } .uv { fill: var(--redox); } .rai { stroke: var(--redox); stroke-width: 2.4; } .feito { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .feito.sim { fill: var(--acidos); stroke: var(--acidos); }
</style>
