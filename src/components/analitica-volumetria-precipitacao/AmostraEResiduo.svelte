<script lang="ts">
  // Cena 6: leve cada amostra ao erlenmeyer do método que a aguenta; depois, o que sobrou ao frasco de resíduo certo.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  const M = ['Mohr', 'Fajans', 'Volhard'], X = [72, 200, 328];
  const AM = [{ t: 'cloreto em ácido nítrico', ok: 2, e: ['Em ácido, o cromato vira HCrO₄⁻ e chega tarde.', 'Em meio tão ácido a fluoresceína não se ioniza.', ''], c: 'O Volhard trabalha em ácido.' }, { t: 'água com carbonato', ok: 2, e: ['O carbonato também precipita a prata.', 'O carbonato também precipita a prata.', ''], c: 'Em meio ácido o carbonato não incomoda.' }, { t: 'água de poço, pH 8', ok: 0, e: ['', 'Também serviria; aqui o laboratório só tem cromato.', 'Serviria, mas com filtração e duas soluções padrão.'], c: 'pH na janela e titulação direta: Mohr.' }, { t: 'pH 8, laboratório sem cromo', ok: 1, e: ['O Mohr usa Cr(VI), cancerígeno.', '', 'Serviria, mas com filtração e duas soluções padrão.'], c: 'O Fajans dispensa o cromato.' }];
  const LX = [{ t: 'pia', ok: false }, { t: 'prata', ok: true }, { t: 'prata + Cr(VI)', ok: true }];
  let k = $state(0), usou = $state<number | null>(null), msg = $state('');
  const a = $derived(AM[k]), RES = $derived(usou === 0 ? 2 : 1);
  function escolher(id: number) { if (id === a!.ok) { usou = id; msg = `${a!.c} Agora o resíduo: para onde vai?`; } else msg = `${a!.e[id]} Tente outro.`; }
  function jogar(id: number) { if (id === RES) { k++; usou = null; msg = k < AM.length ? 'Certo: resíduo guardado para recuperar a prata. Próxima amostra.' : ''; } else msg = id === 0 ? 'Pia, nunca: a prata é tóxica para a vida na água e pode ser recuperada.' : usou === 0 ? 'Este tem cromato: precisa de frasco próprio.' : 'Este não tem cromo; não misture resíduos.'; }
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Escolher o método e guardar o resíduo">
  <svg viewBox="0 0 400 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each M as m, i (m)}<g transform={`translate(${X[i]} 60)`}><path d="M -10 -38 V -14 L -34 30 Q -37 40 -27 40 H 27 Q 37 40 34 30 L 10 -14 V -38" class="vidro-c" /><path d="M -22 8 H 22 L 33 30 Q 36 39 27 39 H -27 Q -36 39 -33 30 Z" class={`m${i}`} class:vivo={usou === i} /><text y="60" text-anchor="middle" class="rot-b">{m}</text></g>{/each}
    {#each LX as l, i (l.t)}<g transform={`translate(${X[i]} 262)`}>{#if i === 0}<path d="M -40 -16 H 40 L 30 14 H 8 V 30 H -8 V 14 H -30 Z" class="pia" /><path d="M -12 -16 V -36 H 6 V -28" class="cano" />{:else}<path d="M -24 -18 Q -24 -26 -12 -28 V -36 H 12 V -28 Q 24 -26 24 -18 V 30 H -24 Z" class="fr" /><rect x="-14" y="-42" width="28" height="8" rx="2" class="tp" /><rect x="-22" y="-8" width="44" height="22" class={`et e${i}`} />{/if}<text y="50" text-anchor="middle" class="rot-b">{l.t}</text></g>{/each}
    {#if a}{#if usou === null}<text x="200" y="196" text-anchor="middle" class="rot-b">{a.t}</text><Peca casa={{ x: 200, y: 160 }} alvos={M.map((m, i) => ({ id: String(i), x: X[i]!, y: 64, nome: m }))} raio={64} rotulo={`Amostra: ${a.t}`} aoencaixar={(id) => escolher(+id)}>{#snippet children()}<path d="M -13 -20 V 14 Q -13 20 -7 20 H 7 Q 13 20 13 14 V -20 Z" class="fr" /><rect x="-12" y="-4" width="24" height="23" class="ag" />{/snippet}</Peca>
      {:else}<text x="200" y="196" text-anchor="middle" class="rot-b">resíduo do {M[usou]}</text><Peca casa={{ x: 200, y: 160 }} alvos={LX.map((l, i) => ({ id: String(i), x: X[i]!, y: 262, nome: l.t }))} raio={72} rotulo={`Resíduo do ${M[usou]}`} aoencaixar={(id) => jogar(+id)}>{#snippet children()}<path d="M -20 -14 V 12 Q -20 18 -14 18 H 14 Q 20 18 20 12 V -14 Z" class="fr" /><path d="M -19 6 Q 0 0 19 6 V 12 Q 19 17 14 17 H -14 Q -19 17 -19 12 Z" class={`m${usou}`} />{/snippet}</Peca>{/if}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">{#if k >= AM.length}Quatro amostras, três métodos e nenhuma prata na pia.{:else}{msg || `Primeira amostra: ${a!.t}. Leve o tubo ao método que a aguenta.`}{/if}</p>
  <button type="button" class="recomecar" onclick={() => { k = 0; usou = null; msg = ''; }}>Recomeçar</button>
</section>

<style>.m0 { fill: #f0b429; opacity: 0.7; } .m1 { fill: #c6d93b; opacity: 0.6; } .m2 { fill: #c0392b; opacity: 0.55; } .vivo { opacity: 1; } .pia { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 2; stroke-linejoin: round; } .cano { fill: none; stroke: var(--texto-secundario); stroke-width: 6; } .fr { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; } .ag { fill: var(--destaque-suave); } .tp { fill: var(--texto-secundario); } .et { fill: var(--borda); } .e2 { fill: #f0b429; }</style>
