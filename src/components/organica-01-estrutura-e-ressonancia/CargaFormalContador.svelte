<script lang="ts">
  // Cena 2: contabilidade de elétrons — F = Z − U − S/2 átomo a átomo, na própria estrutura de Lewis.
  import dados from '../../data/organica-01-estrutura-e-ressonancia.json';
  import { calcularCargaFormal } from '../../lib/organica-01-estrutura-e-ressonancia';

  let { descricao }: { descricao: string } = $props();
  const Z = dados.eletrons_de_valencia as Record<string, number | string>;
  const EX = dados.cargas_formais_exemplos;
  // Desenho de Lewis (posições esquemáticas): átomo → índice em "atomos" do JSON (null = não se escolhe),
  // pares isolados como ângulos em graus (0 = direita, 90 = em cima); ligações [de, para, ordem].
  type A = { el: string; x: number; y: number; dado: number | null; pares: number[] };
  const L: Record<string, { atomos: A[]; ligs: [number, number, number][]; carga?: string }> = {
    nitrometano: {
      atomos: [
        { el: 'H₃C', x: 96, y: 130, dado: null, pares: [] },
        { el: 'N', x: 170, y: 130, dado: 0, pares: [] },
        { el: 'O', x: 228, y: 86, dado: 1, pares: [60, 150] },
        { el: 'O', x: 228, y: 174, dado: 2, pares: [-30, -90, -150] },
      ],
      ligs: [[0, 1, 1], [1, 2, 2], [1, 3, 1]],
    },
    bf4: {
      atomos: [
        { el: 'B', x: 180, y: 130, dado: 0, pares: [] },
        { el: 'F', x: 180, y: 78, dado: 1, pares: [0, 90, 180] },
        { el: 'F', x: 232, y: 130, dado: 1, pares: [0, 90, -90] },
        { el: 'F', x: 180, y: 182, dado: 1, pares: [0, 180, -90] },
        { el: 'F', x: 128, y: 130, dado: 1, pares: [90, 180, -90] },
      ],
      ligs: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]],
      carga: '−',
    },
    amonio: {
      atomos: [
        { el: 'N', x: 180, y: 130, dado: 0, pares: [] },
        { el: 'H', x: 180, y: 80, dado: 1, pares: [] },
        { el: 'H', x: 230, y: 130, dado: 1, pares: [] },
        { el: 'H', x: 180, y: 180, dado: 1, pares: [] },
        { el: 'H', x: 130, y: 130, dado: 1, pares: [] },
      ],
      ligs: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]],
      carga: '+',
    },
    hidronio: {
      atomos: [
        { el: 'O', x: 180, y: 130, dado: 0, pares: [90] },
        { el: 'H', x: 130, y: 150, dado: 1, pares: [] },
        { el: 'H', x: 230, y: 150, dado: 1, pares: [] },
        { el: 'H', x: 180, y: 182, dado: 1, pares: [] },
      ],
      ligs: [[0, 1, 1], [0, 2, 1], [0, 3, 1]],
      carga: '+',
    },
  };
  const CURTO: Record<string, string> = { nitrometano: 'CH₃NO₂', bf4: 'BF₄⁻', amonio: 'NH₄⁺', hidronio: 'H₃O⁺' };
  const OPCOES = [-1, 0, 1];

  let e = $state(0);
  let sel = $state(1); // índice do átomo no desenho
  let previu = $state<number | null>(null);
  const ex = $derived(EX[e]);
  const lw = $derived(L[ex.id]);
  const at = $derived(ex.atomos[lw.atomos[sel].dado ?? 0]);
  const f = $derived(calcularCargaFormal(Z[at.el] as number, at.nao, at.compartilhados));
  const sinal = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');
  const primeiro = (id: string) => L[id].atomos.findIndex((a) => a.dado !== null);
  const escolher = (k: number) => { e = k; sel = primeiro(EX[k].id); previu = null; };
  const marcar = (k: number) => { if (lw.atomos[k].dado === null) return; sel = k; previu = null; };
  const ativar = (ev: KeyboardEvent, fn: () => void) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); fn(); } };
  const rad = (g: number) => (g * Math.PI) / 180;
  // traços paralelos de uma ligação de ordem n
  function tracos(a: A, b: A, n: number) {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    const r = 15;
    return Array.from({ length: n }, (_, k) => {
      const o = (k - (n - 1) / 2) * 5;
      return { x1: a.x + ux * r + nx * o, y1: a.y + uy * r + ny * o, x2: b.x - ux * r + nx * o, y2: b.y - uy * r + ny * o, mx: (a.x + b.x) / 2 + nx * o, my: (a.y + b.y) / 2 + ny * o };
    });
  }
</script>

<section role="group" class="cf" data-area="estrutura" aria-label="Carga formal átomo a átomo">
  <svg viewBox="0 0 360 290" role="group" aria-label={descricao}>
    {#each EX as x, k}
      <g class:marcada={e === k}><rect x={6 + k * 88} y="4" width="84" height="28" rx="6" class="ficha" /><text x={48 + k * 88} y="22" text-anchor="middle" class="rot">{CURTO[x.id] ?? x.texto}</text></g>
      <rect x={6 + k * 88} y="-4" width="84" height="46" class="toque" role="button" tabindex="0" aria-label={`Espécie ${x.texto}`} aria-pressed={e === k} onclick={() => escolher(k)} onkeydown={(ev) => ativar(ev, () => escolher(k))} />
    {/each}

    <rect x="2" y="42" width="356" height="178" rx="8" class="palco" />
    {#each lw.ligs as [i, j, n]}
      {#each tracos(lw.atomos[i], lw.atomos[j], n) as t}
        {@const meu = previu !== null && (i === sel || j === sel)}
        <line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} class="lig" />
        {#if meu}
          {@const dono = i === sel ? [t.x1, t.y1] : [t.x2, t.y2]}
          <line x1={dono[0]} y1={dono[1]} x2={t.mx} y2={t.my} class="lig metade" />
        {/if}
      {/each}
    {/each}
    {#if lw.carga}
      <path d="M100 66 h-8 v128 h8 M260 66 h8 v128 h-8" class="colchete" />
      <text x="276" y="72" class="rot">{lw.carga}</text>
    {/if}
    {#each lw.atomos as a, k}
      {@const pode = a.dado !== null}
      {#each a.pares as g}
        {@const cx = a.x + 22 * Math.cos(rad(g))}{@const cy = a.y - 22 * Math.sin(rad(g))}
        {@const px = -Math.sin(rad(g)) * 3.5}{@const py = -Math.cos(rad(g)) * 3.5}
        <circle cx={cx + px} cy={cy + py} r="2.4" class="el" class:meu={previu !== null && k === sel} />
        <circle cx={cx - px} cy={cy - py} r="2.4" class="el" class:meu={previu !== null && k === sel} />
      {/each}
      <circle cx={a.x} cy={a.y} r={a.el.length > 1 ? 18 : 13} class="atomo" class:sel={k === sel} class:fixo={!pode} />
      <text x={a.x} y={a.y + 5} text-anchor="middle" class="sim">{a.el}</text>
      {#if previu !== null && k === sel}
        <circle cx={a.x + 14} cy={a.y - 14} r="9" class="selo" /><text x={a.x + 14} y={a.y - 10} text-anchor="middle" class="mini claro">{sinal(f)}</text>
      {/if}
      {#if pode}
        <circle cx={a.x} cy={a.y} r="22.5" class="toque" role="button" tabindex="0" aria-label={`Átomo ${a.el}${k === sel ? ', escolhido' : ''}`} aria-pressed={k === sel} onclick={() => marcar(k)} onkeydown={(ev) => ativar(ev, () => marcar(k))} />
      {/if}
    {/each}

    <text x="10" y="252" class="mini">Carga formal do {lw.atomos[sel].el} marcado?</text>
    {#each OPCOES as o, j}
      <g class:marcada={previu === o}><rect x={196 + j * 54} y="236" width="48" height="28" rx="6" class="ficha" /><text x={220 + j * 54} y="255" text-anchor="middle" class="rot">{sinal(o)}</text></g>
      <rect x={194 + j * 54} y="227" width="52" height="46" class="toque" role="button" tabindex="0" aria-label={`Prever carga ${sinal(o)}`} aria-pressed={previu === o} onclick={() => (previu = o)} onkeydown={(ev) => ativar(ev, () => (previu = o))} />
    {/each}
  </svg>

  <div class="resultado" role="status" aria-live="polite">
    {#if previu === null}
      <span>Toque num átomo da estrutura e preveja a carga formal dele embaixo. {at.el}: {Z[at.el]} elétrons de valência.</span>
    {:else}
      <strong>F = {Z[at.el]} − {at.nao} − {at.compartilhados}/2 = {sinal(f)} {previu === f ? '(acertou)' : `(a previsão era ${sinal(previu)})`}</strong>
      <span>Em destaque estão os elétrons que contam para o átomo: os pares isolados inteiros ({at.nao}) e metade de cada ligação ({at.compartilhados} compartilhados ÷ 2).</span>
      <span>Carga formal é contabilidade: divide os elétrons de ligação igualmente. A carga real depende da eletronegatividade e fica mais espalhada.</span>
    {/if}
  </div>
</section>

<style>
  .cf { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { overflow: visible; width: 100%; height: auto; max-height: 440px; user-select: none; }
  .palco { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .lig { stroke: var(--texto); stroke-width: 2.5; }
  .lig.metade { stroke: var(--area); stroke-width: 5; stroke-linecap: round; }
  .colchete { fill: none; stroke: var(--texto); stroke-width: 2; }
  .el { fill: var(--texto); }
  .el.meu { fill: var(--area); }
  .atomo { fill: var(--fundo); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .atomo.sel { stroke: var(--area); stroke-width: 3; }
  .atomo.fixo { stroke-dasharray: 3 3; }
  .sim { font-size: 13px; font-weight: 700; fill: var(--texto); pointer-events: none; }
  .selo { fill: var(--area); }
  .claro { fill: var(--fundo) !important; font-weight: 700; }
  .rot { font-size: 11px; font-weight: 600; fill: var(--texto); pointer-events: none; }
  .mini { font-size: 10px; fill: var(--texto-secundario); pointer-events: none; }
  .ficha { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marcada .ficha { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
