<script lang="ts">
  // Mesa de tubos: suporte com tubos em cima, frascos conta-gotas embaixo. Soltar um frasco num tubo pinga o reagente.
  // Quem decide o que acontece é o modelo puro da cena (src/lib/analitica-qualitativa.ts); aqui só se desenha e arrasta.
  import './estilo.css';
  import type { Snippet } from 'svelte';
  import type { Tubo } from '../../lib/analitica-qualitativa';
  import { Arrasto } from './arrasto.svelte';
  import FrascoSvg from './FrascoSvg.svelte';
  import TuboSvg from './TuboSvg.svelte';
  import { cor } from './visual';

  let { titulo, descricao, tubos, frascos, msg, amostra, onpingar, onnova, rodape }: {
    titulo: string; descricao: string;
    tubos: (Tubo & { id: string })[];
    frascos: { id: string; rotulo: string; sub?: string; liquido?: string; alvo: string; nome: string }[];
    msg: string; amostra: string;
    onpingar: (frasco: string, tubo: string) => void; onnova: () => void; rodape?: Snippet;
  } = $props();

  const arrasto = new Arrasto();
  const X0 = 96, passoT = $derived((392 - X0) / tubos.length), passoF = $derived(396 / frascos.length);
  const tx = (i: number) => X0 + passoT * (i + 0.5);
  const fx = (i: number) => 2 + passoF * (i + 0.5);
  const YT = 18, HT = 112, YF = 192;
  let gota = $state<{ x: number; cor: string; n: number } | null>(null);
  let n = 0;

  const maisPerto = (x: number, y: number) => {
    if (y > YT + HT + 34) return -1;
    let melhor = -1, d = passoT / 2 + 14;
    tubos.forEach((_, i) => { const e = Math.abs(tx(i) - x); if (e < d) { d = e; melhor = i; } });
    return melhor;
  };
  function pingar(frasco: string, i: number, liquido: string) {
    gota = { x: tx(i), cor: cor(liquido), n: ++n };
    onpingar(frasco, tubos[i].id);
  }
  // tubo sob a peça arrastada
  const alvo = $derived.by(() => {
    if (!arrasto.id) return -1;
    const i = frascos.findIndex((f) => f.id === arrasto.id);
    const x = i < 0 ? 44 : fx(i), y = i < 0 ? 40 : YF;
    return maisPerto(x + arrasto.dx, y + 22 + arrasto.dy);
  });
</script>

<section role="group" class="aq" data-area="acidos" aria-label={titulo}>
  <svg viewBox="0 0 400 272" role="group" aria-label={descricao}>
    <rect x={X0 - 4} y={YT + 26} width={398 - X0} height="7" rx="2" class="madeira" />
    <rect x={X0 - 4} y={YT + HT + 4} width={398 - X0} height="8" rx="2" class="madeira" />
    {#each tubos as t, i (t.id)}
      {#if alvo === i}<rect x={tx(i) - 25} y={YT - 8} width="50" height={HT + 14} rx="8" class="alvo" />{/if}
      <TuboSvg x={tx(i)} y={YT} w={32} h={HT} liquido={t.cor} nivel={t.nivel} solidos={t.solidos} bolhas={t.bolhas} anel={t.anel} />
      <text x={tx(i)} y={YT + HT + 27} text-anchor="middle" class="rb">{t.nome}</text>
      <text x={tx(i)} y={YT + HT + 40} text-anchor="middle" class="r">{t.anel ? 'anel marrom' : t.bolhas ? 'bolhas' : t.solidos.map((s) => s.nome).join(' + ')}</text>
    {/each}
    {#if gota}{#key gota.n}<circle cx={gota.x} cy={YT + 20} r="4" class="gota" style={`fill:${gota.cor}; stroke: var(--texto)`} />{/key}{/if}

    <line x1="4" y1={YF + 48} x2="396" y2={YF + 48} class="contorno" style="stroke: var(--borda)" />
    <FrascoSvg id="nova" x={44} y={40} rotulo={amostra} tipo="amostra" larguraToque={62} {arrasto} aria={`${amostra}: arraste até um tubo, ou Enter, para recomeçar`}
      onsoltar={(x, y) => { if (maisPerto(x, y) >= 0) onnova(); }} onativar={onnova} />
    {#each frascos as f, i (f.id)}
      <FrascoSvg id={f.id} x={fx(i)} y={YF} rotulo={f.rotulo} sub={f.sub} liquido={f.liquido} larguraToque={Math.min(64, passoF - 1)} {arrasto}
        aria={`${f.nome}: arraste até um tubo, ou Enter para pingar no tubo ${tubos.find((t) => t.id === f.alvo)?.nome}`}
        onsoltar={(x, y) => { const k = maisPerto(x, y); if (k >= 0) pingar(f.id, k, f.liquido ?? 'agua'); }}
        onativar={() => pingar(f.id, tubos.findIndex((t) => t.id === f.alvo), f.liquido ?? 'agua')} />
    {/each}
  </svg>
  {@render rodape?.()}
  <p class="msg" role="status" aria-live="polite">{msg}</p>
</section>
