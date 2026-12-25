<script lang="ts">
  // Cena 5: levar a alça molhada no sal até a chama. A alça "?" é identificada devolvendo-a ao pote do sal com a mesma cor.
  import './estilo.css';
  import { CHAMAS } from '../../lib/analitica-qualitativa';
  import { Arrasto } from './arrasto.svelte';
  import { cor } from './visual';
  let { descricao }: { descricao: string } = $props();
  const arrasto = new Arrasto();
  const POTES = [...CHAMAS, { id: '?', ion: '?', cor: '' }];
  const px = (i: number) => 34 + i * 66.4;
  const YA = 164, FX = 200, FY = 74; // ponta da alça em repouso e centro da chama
  let incognita = $state(3), vistos = $state<string[]>([]), naChama = $state<string | null>(null), escolha = $state<number | null>(null);
  let msg = $state('Arraste a alça de um sal até a chama. Depois descubra o sal da alça "?".');
  const corDe = (id: string) => (id === '?' ? CHAMAS[incognita].cor : CHAMAS.find((c) => c.id === id)!.cor);
  const perto = (x: number, y: number) => Math.abs(x - FX) < 34 && y > 10 && y < 134;
  // enquanto a alça está sobre a chama, a cor aparece ao vivo
  const viva = $derived.by(() => {
    if (!arrasto.id) return naChama;
    const i = POTES.findIndex((p) => p.id === arrasto.id);
    return perto(px(i) + arrasto.dx, YA + arrasto.dy) ? arrasto.id : null;
  });
  const corChama = $derived(viva ? corDe(viva) : null);
  function queimar(id: string) {
    naChama = id; escolha = null;
    if (!vistos.includes(id)) vistos = [...vistos, id];
    msg = id === '?' ? `Chama ${corDe(id)}. Que sal dá esta cor? Leve a alça "?" até o pote dele (no teclado, setas e Enter).` : `${CHAMAS.find((c) => c.id === id)!.ion}: chama ${corDe(id)}.`;
  }
  function responder(i: number) {
    escolha = null;
    if (!vistos.includes('?')) { msg = 'Queime a alça "?" antes de dizer qual é o sal.'; return; }
    if (i === incognita) {
      msg = `Certo: a chama ${CHAMAS[i].cor} é do ${CHAMAS[i].ion}. A alça "?" já tem outro sal: queime de novo.`;
      incognita = (incognita + 1 + Math.floor(Math.random() * (CHAMAS.length - 1))) % CHAMAS.length;
      vistos = vistos.filter((v) => v !== '?'); naChama = null;
    } else msg = `O ${CHAMAS[i].ion} dá ${CHAMAS[i].cor}, e a alça "?" deu ${corDe('?')}. Compare de novo.`;
  }
  function soltar(i: number) {
    const s = arrasto.soltar();
    if (!s) return;
    const id = POTES[i].id, x = px(i) + s.dx, y = YA + s.dy;
    if (Math.hypot(s.dx, s.dy) < 4 || perto(x, y)) return queimar(id);
    const k = CHAMAS.findIndex((_, j) => Math.abs(px(j) - x) < 33);
    if (id === '?' && y > 134 && k >= 0) responder(k);
  }
  function tecla(e: KeyboardEvent, i: number) {
    const id = POTES[i].id;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (id === '?' && escolha !== null) responder(escolha); else queimar(id); }
    else if (id === '?' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault();
      escolha = ((escolha ?? (e.key === 'ArrowRight' ? -1 : 0)) + (e.key === 'ArrowRight' ? 1 : -1) + CHAMAS.length) % CHAMAS.length;
      msg = `Pote do ${CHAMAS[escolha].ion} escolhido. Enter confirma.`;
    }
  }
</script>

<section role="group" class="aq" data-area="acidos" aria-label="Ensaio de chama">
  <svg viewBox="0 0 400 268" role="group" aria-label={descricao}>
    <!-- bico de Bunsen -->
    <path d={`M ${FX - 24} 150 H ${FX + 24} L ${FX + 18} 141 H ${FX - 18} Z`} class="metal" /><rect x={FX - 6} y="110" width="12" height="32" class="metal" /><rect x={FX - 8.5} y="126" width="17" height="8" class="metal" />
    <path d={`M ${FX} 12 C ${FX + 10} 42 ${FX + 23} 62 ${FX + 21} 86 C ${FX + 19} 102 ${FX + 10} 109 ${FX} 109 C ${FX - 10} 109 ${FX - 19} 102 ${FX - 21} 86 C ${FX - 23} 62 ${FX - 10} 42 ${FX} 12 Z`} class="fogo" style={corChama ? `fill:${cor(corChama)}; fill-opacity:.95` : ''} />
    <path d={`M ${FX} 62 C ${FX + 6} 76 ${FX + 11} 86 ${FX + 9} 97 C ${FX + 7} 107 ${FX - 7} 107 ${FX - 9} 97 C ${FX - 11} 86 ${FX - 6} 76 ${FX} 62 Z`} class="cone" />
    <text x={FX + 34} y={FY} class="rb">{corChama ?? 'chama sem sal'}</text>
    {#if viva}<text x={FX + 34} y={FY + 14} class="r">{viva === '?' ? 'sal desconhecido' : POTES.find((p) => p.id === viva)!.ion}</text>{/if}

    {#each POTES as p, i (p.id)}
      {#if escolha === i}<rect x={px(i) - 29} y="190" width="58" height="72" rx="8" class="alvo" />{/if}
      <g class:volta={arrasto.id !== p.id} style:transform={arrasto.de(p.id)}>
        <line x1={px(i)} y1={YA + 5} x2={px(i)} y2={YA + 40} style="stroke: var(--texto); stroke-width: 1.8" />
        <circle cx={px(i)} cy={YA} r="5" style="fill: var(--aq-agua); stroke: var(--texto); stroke-width: 1.8" />
        <rect x={px(i) - 3.5} y={YA + 30} width="7" height="30" rx="2" style="fill: var(--texto-secundario)" />
      </g>
      <path d={`M ${px(i) - 16} 200 V 224 Q ${px(i) - 16} 229 ${px(i) - 11} 229 H ${px(i) + 11} Q ${px(i) + 16} 229 ${px(i) + 16} 224 V 200 Z`} class="vidro" />
      <rect x={px(i) - 14.5} y="212" width="29" height="15.5" rx="3" style="fill: var(--aq-agua)" />
      <text x={px(i)} y="244" text-anchor="middle" class="rb">{p.ion}</text>
      {#if vistos.includes(p.id)}
        <circle cx={px(i)} cy="219" r="5.5" style={`fill:${cor(corDe(p.id))}; stroke: var(--texto); stroke-width: 1`} />
        <text x={px(i)} y="258" text-anchor="middle" class="r">{corDe(p.id).split('-')[0]}</text>
      {/if}
      <rect x={px(i) - 30} y={YA - 12} width="60" height="78" class="toque" class:preso={arrasto.id === p.id} role="button" tabindex="0"
        aria-label={p.id === '?' ? 'Alça com sal desconhecido: Enter leva à chama; setas escolhem o pote e Enter confirma' : `Alça com sal de ${p.ion}: arraste ou Enter para levar à chama`}
        onpointerdown={(e) => { naChama = null; arrasto.pegar(p.id, e); }} onpointermove={(e) => arrasto.mover(e)} onpointerup={() => soltar(i)} onpointercancel={() => arrasto.soltar()} onkeydown={(e) => tecla(e, i)} />
    {/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">{msg}</p>
</section>

<style>
  .fogo { fill: var(--destaque); fill-opacity: 0.28; stroke: var(--texto-secundario); stroke-width: 1; transition: fill 0.25s, fill-opacity 0.25s; }
  .cone { fill: var(--destaque); fill-opacity: 0.55; }
  @media (prefers-reduced-motion: reduce) { .fogo { transition: none; } }
</style>
