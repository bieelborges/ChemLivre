<script lang="ts">
  // Cena 3: tesoura sobre a ligação que se rompe; o ¹⁸O marcado denuncia onde foi.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  // ligações candidatas: posição do corte e se é a certa
  const R = [
    { t: 'éster + NaOH: onde o éster se parte?', at: [{ x: 60, y: 132, s: 'C₂H₅' }, { x: 126, y: 100, s: 'C' }, { x: 192, y: 132, s: 'O', m: true }, { x: 272, y: 100, s: 'CH₂CH₃' }], b: [[0, 1], [1, 2], [2, 3]], certo: 1, p: ['C₂H₅CO₂⁻', 'HO–CH₂CH₃'], marca: 1, ok: 'O ¹⁸O saiu inteiro com o álcool. Quem se partiu foi a ligação do lado do C=O.', no: 'Se fosse aí, o ¹⁸O ficaria no ácido. A experiência achou todo ele no etanol.' },
    { t: 'ácido + CH₃¹⁸OH: de onde sai a água?', at: [{ x: 60, y: 132, s: 'C₆H₅' }, { x: 126, y: 100, s: 'C' }, { x: 192, y: 132, s: 'OH' }], b: [[0, 1], [1, 2]], alc: true, certo: 1, p: ['C₆H₅CO–OCH₃', 'H₂O'], marca: 0, ok: 'O ¹⁸O do metanol foi para o éster, e a água saiu sem marca. O OH que sai é o do ácido.', no: 'Se o metanol perdesse o seu OH, a água sairia marcada. Ela sai comum.' },
  ];
  let r = $state(0), ok = $state(false), erro = $state(false);
  const q = $derived(R[r]), cortes = $derived([...q.b.map(([a, b], i) => ({ id: String(i), x: (q.at[a].x + q.at[b].x) / 2, y: (q.at[a].y + q.at[b].y) / 2, nome: `ligação ${q.at[a].s}–${q.at[b].s}` })), ...(q.alc ? [{ id: 'm', x: 296, y: 196, nome: 'ligação CH₃–O do metanol' }] : [])]);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Onde a tesoura corta">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <text x="180" y="22" text-anchor="middle" class="rot-b">{q.t}</text>
    {#each q.b as [a, b], i (`${r}${i}`)}<path d={`M ${q.at[a].x} ${q.at[a].y} L ${q.at[b].x} ${q.at[b].y}`} class={ok && i === q.certo ? 'cortada' : 'lig'} />{/each}<path d="M 122 96 V 58 M 130 96 V 58" class="lig" /><circle cx="126" cy="50" r="15" class="oo" /><text x="126" y="55" text-anchor="middle" class="bola-t">O</text>
    {#each q.at as a (a.s + a.x)}<circle cx={a.x} cy={a.y} r={a.s.length > 2 ? 26 : 15} class={a.m ? 'oo marc' : a.s === 'O' || a.s === 'OH' ? 'oo' : 'cc'} /><text x={a.x} y={a.y + 4} text-anchor="middle" class="bola-t">{a.m ? '¹⁸O' : a.s}</text>{/each}
    {#if q.alc}<path d="M 262 196 H 328" class="lig" /><circle cx="262" cy="196" r="17" class="cc" /><text x="262" y="200" text-anchor="middle" class="bola-t">CH₃</text><circle cx="330" cy="196" r="19" class="oo marc" /><text x="330" y="200" text-anchor="middle" class="bola-t">¹⁸OH</text>{/if}
    {#if ok}{#each q.p as s, i (s)}<rect x={8 + i * 174} y="240" width="170" height="42" rx="12" class="prod" class:marc={i === q.marca} /><text x={93 + i * 174} y="266" text-anchor="middle" class="rot-b">{s}{i === q.marca ? ' com ¹⁸O' : ''}</text>{/each}
    {:else}<g><Peca casa={{ x: 180, y: 262 }} w={60} h={60} raio={26} alvos={cortes} rotulo="Tesoura" aoencaixar={(i) => { ok = +i === q.certo; erro = !ok; }}><path d="M -14 -16 L 6 8 M 14 -16 L -6 8" class="tes" /><circle cx="-10" cy="14" r="6.5" class="cabo" /><circle cx="10" cy="14" r="6.5" class="cabo" /></Peca></g><text x="180" y="306" text-anchor="middle" class="rot">tesoura: leve à ligação que se rompe</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok}{q.ok}
    {:else if erro}{q.no} Tente outra ligação.
    {:else}Um oxigênio foi marcado com o isótopo 18, mais pesado. {r ? 'Agora o éster é formado, e a marca está no metanol.' : 'O éster vai se partir com base.'} Corte onde você acha que a ligação se rompe.{/if}
  </p>
  {#if ok}<button type="button" class="recomecar" onclick={() => { r = 1 - r; ok = false; erro = false; }}>{r ? 'Recomeçar' : 'Agora, formar um éster'}</button>{/if}
</section>

<style>
  .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .oo.marc { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 3.4; } .cc { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .cortada { stroke: var(--erro); stroke-width: 3; stroke-dasharray: 4 7; } .tes { stroke: var(--destaque); stroke-width: 5; stroke-linecap: round; } .cabo { fill: none; stroke: var(--destaque); stroke-width: 3.4; } .prod { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; } .prod.marc { fill: var(--redox-suave); stroke: var(--redox); }
</style>
