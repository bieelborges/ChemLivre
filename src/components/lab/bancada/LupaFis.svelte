<script lang="ts">
  // LupaFis.svelte — o mecanismo em quatro quadros que se arrastam; o oxigênio do álcool vai marcado do começo ao fim.
  import Regua from '../../visuais/Regua.svelte';
  let p = $state(0);
  const T = ['O H⁺ se prende à carbonila: o carbono fica mais atraente.', 'O oxigênio do álcool ataca esse carbono.', 'Um H muda de lugar, e um OH do ácido vira água, pronta para sair.', 'A água sai e o H⁺ volta. O oxigênio marcado ficou no éster.'];
  const passo = $derived(Math.round(p));
</script>

<figure>
  <p><strong>Lupa: de quem é o oxigênio?</strong></p>
  <svg viewBox="0 0 300 128" role="img" aria-label={T[passo]}>
    <!-- carbono da carbonila no centro -->
    <line x1="120" y1="70" x2="78" y2="70" /><text x="60" y="75">CH₃</text>
    <line x1="126" y1="62" x2="126" y2="36" />{#if passo === 0 || passo === 3}<line x1="132" y1="62" x2="132" y2="36" />{/if}
    <text x="121" y="80" class="c">C</text>
    <text x="123" y="30">O{#if passo < 3}H{/if}</text>{#if passo === 0}<text x="146" y="20" class="mais">+</text>{/if}
    <g class="grupo" style={`transform: translate(${passo === 3 ? 62 : 0}px, ${passo === 3 ? 26 : 0}px)`}>{#if passo < 3}<line x1="126" y1="84" x2="126" y2="98" />{/if}<text x="117" y="114" class="ag">{passo >= 2 ? 'OH₂' : 'OH'}</text>{#if passo === 2}<text x="146" y="104" class="mais">+</text>{/if}</g>
    <g class="grupo" style={`transform: translate(${passo === 0 ? 44 : 0}px, ${passo === 0 ? 14 : 0}px)`}>{#if passo > 0}<line x1="138" y1="72" x2="160" y2="72" />{/if}<circle cx="171" cy="71" r="12" /><text x="165" y="76" class="o">O</text><text x="185" y="76">{passo < 2 ? 'H' : ''}–C₅H₁₁</text></g>
  </svg>
  <Regua valor={p} min={0} max={3} passo={1} marcas={[0, 1, 2, 3]} rotulo="Passo do mecanismo" falado={(v) => T[v]} onmudou={(v) => (p = v)} />
  <figcaption class="legenda">{passo + 1}. {T[passo]} Tudo pode voltar.</figcaption>
</figure>

<style>
  figure { margin: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-1); } figure p { margin: 0; }
  svg { display: block; width: 100%; max-width: 24rem; height: auto; background: var(--fundo); border-radius: 8px; }
  line { stroke: var(--texto); stroke-width: 2; }
  text { font-family: var(--fonte-texto); font-size: 15px; fill: var(--texto); }
  .c { font-weight: 700; } .ag { fill: #2f7bc4; font-weight: 700; } .mais { fill: var(--erro); font-weight: 700; }
  circle { fill: #e3a51c; } .o { font-weight: 700; fill: #1b1400; }
  .grupo { transition: transform 0.6s; }
  @media (prefers-reduced-motion: reduce) { .grupo { transition: none; } }
</style>
