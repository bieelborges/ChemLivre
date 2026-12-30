<script lang="ts">
  // Cena 6a: três metais no mesmo frasco e três titulações (Recuadro 17.6). Leve os reagentes na ordem que conta um metal de cada vez.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { mascaramentoSequencial } from '../../lib/analitica-volumetria-complexacao';
  let { descricao }: { descricao: string } = $props();
  const R = mascaramentoSequencial();
  let e = $state(0), msg = $state('Pb²⁺, Mg²⁺ e Zn²⁺ juntos. O EDTA agarraria os três. Esconda o zinco primeiro.');
  // e: 0 início · 1 com CN⁻ · 2 Pb e Mg titulados · 3 BAL tomou o Pb · 4 HCHO soltou o Zn · 5 Zn titulado
  const F = [{ id: 'cn', n: 'CN⁻', c: 'cn' }, { id: 'ed', n: 'EDTA', c: 'ed' }, { id: 'ba', n: 'BAL', c: 'ba' }, { id: 'fo', n: 'HCHO', c: 'fo' }, { id: 'ac', n: 'ácido', c: 'ac' }];
  function por(id: string) {
    if (id === 'ac') { msg = e > 0 && e < 5 ? 'Nunca. Ácido com cianeto libera HCN, um gás que mata.' : 'Não precisa de ácido aqui, e perto de cianeto ele é proibido.'; return; }
    if (e === 0) { if (id === 'cn') { e = 1; msg = 'O cianeto prendeu só o zinco, em Zn(CN)₄²⁻. Agora titule com EDTA.'; } else msg = id === 'ed' ? 'Assim os três entrariam na mesma conta. Esconda o zinco antes.' : 'Ainda não há o que soltar. Esconda o zinco primeiro.'; }
    else if (e === 1) { if (id === 'ed') { e = 2; msg = `1ª titulação: ${fmt(R.mmolPbMg, 4)} mmol, chumbo e magnésio somados. Falta separá-los: o BAL gosta do chumbo.`; } else msg = 'Primeiro titule os dois que estão à mostra.'; }
    else if (e === 2) { if (id === 'ba') { e = 3; msg = `O BAL tomou o chumbo, e o EDTA que sobrou solto mede ${fmt(R.mmolPb, 4)} mmol de Pb. O magnésio sai por diferença. Agora solte o zinco.`; } else msg = id === 'fo' ? 'Isso soltaria o zinco com o chumbo ainda no EDTA. Tome o chumbo antes.' : 'Não muda nada agora. Tome o chumbo do EDTA.'; }
    else if (e === 3) { if (id === 'fo') { e = 4; msg = 'O formaldeído consumiu o cianeto, e o zinco apareceu. Titule-o.'; } else msg = 'O zinco continua escondido. Quem destrói o cianeto?'; }
    else if (e === 4) { if (id === 'ed') { e = 5; msg = `3ª titulação: ${fmt(R.mmolZn, 4)} mmol de Zn. Na amostra: ${fmt(R.percent.Pb, 2)} % Pb, ${fmt(R.percent.Mg, 2)} % Mg, ${fmt(R.percent.Zn, 2)} % Zn. Resíduo com cianeto vai para frasco próprio.`; } else msg = 'O zinco está à mostra: falta só o EDTA.'; }
  }
  const pb = $derived(e < 2 ? '' : e === 2 ? 'ed' : 'ba'), mg = $derived(e < 2 ? '' : 'ed'), zn = $derived(e === 0 || e === 4 ? '' : e === 5 ? 'ed' : 'cn');
</script>

{#snippet metal(x: number, t: string, c: string, capa: string, com: string)}<g transform={`translate(${x} 118)`}>{#if capa === 'cn'}{#each [[0, -34], [34, 0], [0, 34], [-34, 0]] as d (d.join())}<circle cx={d[0]} cy={d[1]} r="13" class="cn" /><text x={d[0]} y={d[1]! + 4} text-anchor="middle" class="bola-t">CN</text>{/each}{:else if capa === 'ed'}<path d="M -24 24 Q -42 -28 0 -31 Q 42 -28 24 24" class="gar ed" />{:else if capa === 'ba'}<path d="M -28 -22 V 22 M 28 -22 V 22 M -28 0 H 28" class="gar ba" />{/if}<circle r="20" class={c} /><text y="5" text-anchor="middle" class="rot-b">{t}</text><text y="66" text-anchor="middle" class="rot">{com}</text></g>{/snippet}

<section role="group" class="bloco fv" data-area="coordenacao" aria-label="Esconder o zinco">
  <svg viewBox="0 0 400 304" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 24 30 V 196 Q 24 208 36 208 H 364 Q 376 208 376 196 V 30" class="vidro-c" /><path d="M 25 48 H 375 V 196 Q 375 207 364 207 H 36 Q 25 207 25 196 Z" class="sol" />
    {@render metal(90, 'Pb²⁺', 'pb', pb, pb === 'ed' ? 'com EDTA' : pb === 'ba' ? 'com BAL' : 'à mostra')}{@render metal(200, 'Mg²⁺', 'mg', mg, mg ? 'com EDTA' : 'à mostra')}{@render metal(310, 'Zn²⁺', 'zn', zn, zn === 'cn' ? 'escondido' : zn ? 'com EDTA' : 'à mostra')}
    {#if e < 5}{#each F as f, i (f.id)}<Peca casa={{ x: 48 + i * 76, y: 258 }} alvos={[{ id: f.id, x: 200, y: 118, nome: 'frasco da amostra' }]} raio={170} w={56} h={60} rotulo={f.n} mostrarLugares={false} aoencaixar={por}>{#snippet children()}<path d="M -19 -12 Q -19 -18 -9 -20 V -27 H 9 V -20 Q 19 -18 19 -12 V 27 H -19 Z" class="fr" /><rect x="-19" y="-4" width="38" height="20" class={`et ${f.c}`} /><text y="10" text-anchor="middle" class="bola-t">{f.n}</text>{/snippet}</Peca>{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">{msg}</p>
  <button type="button" class="recomecar" onclick={() => { e = 0; msg = 'Pb²⁺, Mg²⁺ e Zn²⁺ juntos. Esconda o zinco primeiro.'; }}>Recomeçar</button>
</section>

<style>.sol { fill: var(--destaque-suave); opacity: 0.6; } .pb { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 2.4; } .mg { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 2.4; } .zn { fill: var(--coordenacao-suave); stroke: var(--coordenacao); stroke-width: 2.4; } .cn { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .gar { fill: none; stroke-width: 6; stroke-linecap: round; } .gar.ed { stroke: var(--redox); } .gar.ba { stroke: var(--acidos); } .fr { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; } .et { stroke: none; } .et.ed { fill: var(--redox-suave); } .et.ba { fill: var(--acidos-suave); } .et.fo { fill: var(--elementos-suave); } .et.ac { fill: var(--erro-suave); }</style>
