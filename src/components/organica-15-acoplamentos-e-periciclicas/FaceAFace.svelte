<script lang="ts">
  // Cena 4: cicloadição. Descer uma molécula sobre a outra; HOMO e LUMO precisam casar nas duas pontas.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { animar } from '../figura-viva/animar';
  import { face } from '../../lib/organica-15-acoplamentos-e-periciclicas';
  let { descricao }: { descricao: string } = $props();
  const Y0 = 84, YF = 134, YB = 214, XS = { 4: [112, 157, 203, 248], 2: [112, 248] };
  let n = $state<2 | 4>(4), luz = $state(false), y = $state(Y0), solto = $state(true), feito = $state(false), bateu = $state(false), vistos = $state<string[]>([]);
  const o = $derived(face(n, 2, luz)), ok = $derived(o.pontas.every(Boolean)), ch = $derived(`${n}${luz}`);
  const poe = (v: number) => { if (feito) return; y = lim(v, Y0, YF); solto = false; if (y >= YF - 1) { if (!vistos.includes(ch)) vistos = [...vistos, ch]; if (ok) feito = true; else bateu = true; } };
  const larga = () => { if (!feito) { solto = true; if (bateu) y = Y0 + 10; } };
  $effect(() => { if (solto && bateu && !feito && y > Y0) return animar((dt) => { y = Math.max(Y0, y - dt * 60); }); });
  const zera = () => { y = Y0; feito = false; bateu = false; solto = true; }, lampada = () => { luz = !luz; zera(); };
</script>

{#snippet orb(x: number, yy: number, s: number, m: number)}<g transform={`translate(${x} ${yy}) scale(${m})`}><ellipse cy="-21" rx="13" ry="20" class="lo" class:mais={s > 0} /><ellipse cy="21" rx="13" ry="20" class="lo" class:mais={s < 0} /></g>{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="Face a face">
  <svg viewBox="0 0 360 290" class="cena-svg" role="group" aria-label={descricao}>
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <g role="button" tabindex="0" class="toque" aria-label={luz ? 'Lâmpada ultravioleta acesa. Trocar por calor' : 'Chama acesa. Trocar por luz ultravioleta'} onclick={lampada} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lampada(); } }}><rect x="4" y="4" width="92" height="46" rx="12" class="cx" />{#if luz}<circle cx="26" cy="27" r="9" class="uv" />{#each [0, 1, 2, 3, 4, 5, 6, 7] as k (k)}<path d={`M ${26 + 12 * Math.cos(k * 0.785)} ${27 + 12 * Math.sin(k * 0.785)} L ${26 + 18 * Math.cos(k * 0.785)} ${27 + 18 * Math.sin(k * 0.785)}`} class="rai" />{/each}{:else}<path d="M 26 10 C 38 22 40 32 34 40 H 18 C 12 32 16 24 26 10 Z" class="cha" />{/if}<text x="50" y="32" class="rot-b">{luz ? 'luz' : 'calor'}</text></g>
    <path d={`M 112 ${YB} H 248`} class="esq" />{#each XS[n] as x, i (n + '-' + i)}{@render orb(x, YB, o.lumo[i], n === 4 && (i === 1 || i === 2) ? 0.7 : 1)}{/each}<path d={`M 112 ${y} H 248`} class="esq" />{#each XS[2] as x, i (i)}{@render orb(x, y, o.homo[i], 1)}{/each}
    {#if feito}{#each XS[2] as x (x)}<path d={`M ${x} ${y + 6} V ${YB - 6}`} class="nov" />{/each}{:else if bateu || y > Y0 + 26}{#each XS[2] as x, i (x)}{#if o.pontas[i]}<path d={`M ${x - 9} ${(y + YB) / 2} l 7 8 l 12 -15`} class="sim" />{:else}<path d={`M ${x - 8} ${(y + YB) / 2 - 8} l 16 16 m 0 -16 l -16 16`} class="xis" />{/if}{/each}{/if}
    <text x="272" y={y - 6} class="rot-b">alceno</text><text x="272" y={y + 12} class="rot">{luz ? 'novo ' : ''}HOMO</text><text x="272" y={YB - 2} class="rot-b">{n === 4 ? 'dieno' : 'alceno'}</text><text x="272" y={YB + 16} class="rot">LUMO</text>
    {#each ['4false', '4true', '2false', '2true'] as c, i (c)}<circle cx={150 + i * 20} cy="276" r="6" class="feito" class:sim={vistos.includes(c)} />{/each}
    <Alca x={180} {y} w={180} h={60} rotulo="Alceno de cima" min={0} max={100} valor={Math.round(((y - Y0) / (YF - Y0)) * 100)} texto={`${Math.round(((y - Y0) / (YF - Y0)) * 100)}% do caminho`} aomover={(p) => poe(p.y)} aoseta={(d) => poe(y - d * 17)} aosoltar={larga} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if vistos.length === 4}Quatro encontros testados: com calor, seis elétrons fecham e quatro não. Com luz, é o contrário.
    {:else if feito && n === 4}As duas pontas casam, e o anel de seis se fecha de uma vez só: é a Diels–Alder. E com luz?
    {:else if feito}Fechou um anel de quatro. A luz subiu um elétron, e o novo HOMO casa nas duas pontas.
    {:else if bateu}Uma ponta casa, a outra repele: não fecha face a face. {luz ? 'Troque de par.' : 'Toque na chama e tente com luz.'}
    {:else if y > Y0}Olhe as cores que vão se tocar em cada ponta. Continue descendo.
    {:else}O de cima traz os elétrons (HOMO), o de baixo o espaço vazio (LUMO). Desça o alceno: as cores vão casar nas duas pontas?{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { n = n === 4 ? 2 : 4; luz = false; zera(); }}>{n === 4 ? 'Trocar o dieno por um alceno' : 'Voltar ao dieno'}</button>
</section>

<style>
  .lo { fill: var(--superficie); stroke: var(--redox); stroke-width: 2.2; } .lo.mais { fill: var(--redox); } .esq { stroke: var(--texto); stroke-width: 3.4; } .nov { stroke: var(--acidos); stroke-width: 7; stroke-linecap: round; } .xis { stroke: var(--erro); stroke-width: 5; stroke-linecap: round; } .sim { fill: none; stroke: var(--acidos); stroke-width: 5; stroke-linecap: round; } .cx { fill: var(--superficie); stroke: var(--borda); stroke-width: 1.8; } .cha { fill: var(--aviso); } .uv { fill: var(--redox); } .rai { stroke: var(--redox); stroke-width: 2.4; } .feito { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .feito.sim { fill: var(--acidos); stroke: var(--acidos); }
</style>
