<script lang="ts">
  // ============================================================
  // MecanismosCoprecipitacao.svelte — cena 3 do módulo 5 da Analítica.
  // Os quatro tipos de coprecipitação (Skoog et al., 8ª ed., Seção 12A.5, p. 324–327) em esquemas de rede cristalina, e o que a digestão
  // na água-mãe faz com cada um (p. 323–326). Esquema fora de escala; as quantidades de impurezas desenhadas são só ilustração.
  // Dados: MECANISMOS (src/lib/analitica-gravimetria.ts). Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { MECANISMOS } from '../../lib/analitica-gravimetria';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let iMec = $state(0);
  let digestao = $state(false);
  const mec = $derived(MECANISMOS[iMec]);

  const COLS = 7;
  const LIN = 5;
  const P = 22;
  const X0 = 56;
  const Y0 = 52;
  interface Ion { x: number; y: number; cat: boolean }
  interface Imp { x: number; y: number }

  const cena = $derived.by(() => {
    const ions: Ion[] = [];
    const imps: Imp[] = [];
    const livre = (c: number, l: number): boolean => {
      if (mec.id === 'oclusao') return !((c === 3 || c === 4) && l === 2 && !digestao);
      if (mec.id === 'misto') return !(c === 3 && l === 2);
      return true;
    };
    const desloc = (c: number) => (mec.id === 'atrapamento' && c >= 4 ? (digestao ? 0 : P) : 0);
    for (let l = 0; l < LIN; l++) {
      for (let c = 0; c < COLS; c++) {
        if (livre(c, l)) ions.push({ x: X0 + c * P + desloc(c), y: Y0 + l * P, cat: (c + l) % 2 === 0 });
      }
    }
    if (mec.id === 'adsorcao') {
      const alvo = digestao ? [0, 6] : [0, 2, 4, 6];
      for (const c of alvo) imps.push({ x: X0 + c * P, y: Y0 - 20 });
      if (!digestao) imps.push({ x: X0 - 20, y: Y0 + 2 * P }, { x: X0 + 6 * P + 20, y: Y0 + 2 * P });
    } else if (mec.id === 'misto') {
      imps.push({ x: X0 + 3 * P, y: Y0 + 2 * P });
    } else if (mec.id === 'oclusao') {
      if (digestao) imps.push({ x: X0 + 3 * P, y: Y0 + 5 * P + 2 }, { x: X0 + 4 * P, y: Y0 + 5 * P + 2 });
      else imps.push({ x: X0 + 3 * P, y: Y0 + 2 * P }, { x: X0 + 4 * P, y: Y0 + 2 * P });
    } else {
      if (digestao) imps.push({ x: X0 + 6 * P + 24, y: Y0 + P }, { x: X0 + 6 * P + 24, y: Y0 + 3 * P });
      else imps.push({ x: X0 + 4 * P, y: Y0 + P }, { x: X0 + 4 * P, y: Y0 + 2 * P }, { x: X0 + 4 * P, y: Y0 + 3 * P });
    }
    return { ions, imps };
  });
  const bolsao = $derived(mec.id === 'oclusao' && !digestao ? { x: X0 + 3 * P - 11, y: Y0 + 2 * P - 11, w: 2 * P, h: 22 } : null);
  const fenda = $derived(mec.id === 'atrapamento' && !digestao ? { x: X0 + 3 * P + 10, y: Y0 - 11, w: 2 * P - 20, h: LIN * P } : null);

  const veredito = $derived(
    mec.digestao === 'ajuda'
      ? digestao ? 'Com a digestão a impureza diminui ou sai.' : 'A digestão a quente ajuda a reduzir este tipo.'
      : 'A digestão não resolve: o íon estranho faz parte da rede.'
  );
  const leitura = $derived(
    `${mec.rotulo} (${mec.controle}). Onde: ${mec.onde}. Exemplo: ${mec.exemplo}. Remédio: ${mec.remedio}. Digestão ${digestao ? 'aplicada' : 'não aplicada'}: ${veredito}`
  );
</script>

<section class="cop" data-area="solidos" aria-label="Quatro mecanismos de coprecipitação e digestão">
  <div class="botoes" role="group" aria-label="Mecanismo de coprecipitação">
    {#each MECANISMOS as m, i (m.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={iMec === i} onclick={() => (iMec = i)}>{m.rotulo}</button>
    {/each}
  </div>
  <div class="botoes">
    <button type="button" class="botao botao-secundario" aria-pressed={digestao} onclick={() => (digestao = !digestao)}>
      Digestão na água-mãe: {digestao ? 'ligada' : 'desligada'}
    </button>
  </div>

  <svg viewBox="0 0 360 215" width="100%" role="img" aria-label={`${descricao} Agora: ${leitura}`} class="fig">
    {#if bolsao}<rect x={bolsao.x} y={bolsao.y} width={bolsao.w} height={bolsao.h} class="bolsao" />{/if}
    {#if fenda}<rect x={fenda.x} y={fenda.y} width={fenda.w} height={fenda.h} class="bolsao" />{/if}
    {#each cena.ions as io, k (k)}
      <circle cx={io.x} cy={io.y} r="8" class={io.cat ? 'cat' : 'ani'} />
    {/each}
    {#each cena.imps as im, k (k)}
      <path d={`M ${im.x} ${im.y - 8} L ${im.x + 8} ${im.y} L ${im.x} ${im.y + 8} L ${im.x - 8} ${im.y} Z`} class="imp" />
    {/each}
    <text x="12" y="14" class="legenda">● cátion da rede   ○ ânion da rede   ◆ impureza</text>
    <text x="180" y="204" text-anchor="middle" class="legenda">{mec.controle === 'equilíbrio' ? 'processo em equilíbrio' : 'controlado pela cinética de crescimento'}</text>
  </svg>

  <dl class="ficha">
    <div><dt>Onde</dt><dd>{mec.onde}</dd></div>
    <div><dt>Exemplo</dt><dd>{mec.exemplo}</dd></div>
    <div><dt>Como reduzir</dt><dd>{mec.remedio}</dd></div>
  </dl>
  <p class="leitura" aria-live="polite"><strong>{veredito}</strong></p>
</section>

<style>
  .cop {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .botao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
  .botao:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  .fig {
    max-width: 32rem;
    height: auto;
    overflow: visible;
  }
  .cat {
    fill: var(--area);
    stroke: var(--texto);
    stroke-width: 1;
  }
  .ani {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .imp {
    fill: var(--destaque);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .bolsao {
    fill: var(--area-suave);
    stroke: var(--texto-secundario);
    stroke-dasharray: 3 2;
  }
  .legenda {
    font-size: 11px;
    fill: var(--texto-secundario);
  }
  .ficha {
    display: grid;
    gap: var(--espaco-2);
    margin: 0;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
  .ficha div {
    display: grid;
    grid-template-columns: 7.5rem 1fr;
    gap: var(--espaco-2);
  }
  dt {
    font-weight: 700;
  }
  dd {
    margin: 0;
  }
  .leitura {
    margin: 0;
    min-height: 2.5em;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
</style>
