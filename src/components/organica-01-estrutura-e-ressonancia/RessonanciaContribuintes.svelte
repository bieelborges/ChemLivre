<script lang="ts">
  // Cena 3: estrutura de partida ↔ candidata, desenhadas lado a lado a partir do JSON (átomos, H, pares, ligações).
  // O aluno julga a candidata antes de o modelo dar o veredito; depois os átomos que mudaram ficam marcados.
  import dados from '../../data/organica-01-estrutura-e-ressonancia.json';
  import { avaliarContribuinteRessonancia, calcularCargaFormal, type Estrutura, type ErroRessonancia } from '../../lib/organica-01-estrutura-e-ressonancia';

  let { descricao }: { descricao: string } = $props();
  const CASOS = dados.estruturas_ressonancia.casos;
  const VAL = dados.eletrons_de_valencia as Record<string, number | string>;
  const CURTO: Record<string, string> = { enolato: 'Enolato', acetato: 'Acetato', alila: 'Alila (+)', nitrometano: 'Nitrometano' };
  let c = $state(0);
  let k = $state(0);
  let palpite = $state<boolean | null>(null);
  const caso = $derived(CASOS[c]);
  const cand = $derived(caso.candidatas[k]);
  const r = $derived(avaliarContribuinteRessonancia(caso.base as Estrutura, cand as Estrutura));
  const MOTIVO: Record<ErroRessonancia, string> = {
    'violacao-octeto': 'Um átomo da segunda linha passou de oito elétrons: só há quatro orbitais de valência.',
    'movimento-de-atomo': 'Um átomo mudou de lugar. Ressonância só move elétrons; mudar núcleo é outra espécie (tautômero).',
    'carga-liquida-alterada': 'A carga total mudou: contribuintes de um mesmo híbrido têm a mesma carga líquida.',
  };
  const PESO = { principal: 'e pesa mais que a estrutura de partida (carga em átomo mais eletronegativo).', equivalente: 'e é equivalente à de partida: a carga se reparte igualmente.', minor: 'mas pesa menos que a de partida.', invalida: '' };
  const trocarCaso = (n: number) => { c = n; k = 0; palpite = null; };
  const proximo = () => { palpite = null; if (k < caso.candidatas.length - 1) k++; else { k = 0; c = (c + 1) % CASOS.length; } };
  const ativar = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };

  type At = { id: string; el: string; h: number; nao: number };
  type Est = { atomos: At[]; ligacoes: (string | number)[][] };
  const rad = (g: number) => (g * Math.PI) / 180;
  const dif = (a: number, b: number) => { const d = Math.abs(((a - b) % 360 + 360) % 360); return Math.min(d, 360 - d); };
  // Desenho genérico: o átomo com mais ligações no centro; vizinhos em zigue-zague (2) ou em "Y" (3).
  function desenho(e: Est, cx: number, base: Est) {
    const grau = (id: string) => e.ligacoes.filter((l) => l[0] === id || l[1] === id).length;
    const centro = [...e.atomos].sort((a, b) => grau(b.id) - grau(a.id))[0];
    const viz = e.atomos.filter((a) => a.id !== centro.id);
    const ANG = viz.length === 2 ? [210, 330] : [180, 45, -45];
    const pos: Record<string, { x: number; y: number; ang: number[] }> = { [centro.id]: { x: cx, y: 122, ang: [] } };
    viz.forEach((a, n) => {
      const g = ANG[n];
      pos[a.id] = { x: cx + 48 * Math.cos(rad(g)), y: 122 - 48 * Math.sin(rad(g)), ang: [g + 180] };
      pos[centro.id].ang.push(g);
    });
    const ligs = e.ligacoes.map(([a, b, o]) => ({ a: pos[a as string], b: pos[b as string], o: o as number }));
    const atomos = e.atomos.map((a) => {
      const soma = e.ligacoes.filter((l) => l[0] === a.id || l[1] === a.id).reduce((s, l) => s + (l[2] as number), 0);
      const q = calcularCargaFormal(VAL[a.el] as number, a.nao, 2 * (soma + a.h));
      const livres = [90, 270, 0, 180, 135, 45, 225, 315].sort((x, y) => Math.min(...pos[a.id].ang.map((g) => dif(y, g)), 999) - Math.min(...pos[a.id].ang.map((g) => dif(x, g)), 999));
      const b0 = base.atomos.find((z) => z.id === a.id);
      return { ...a, ...pos[a.id], q, pares: livres.slice(0, a.nao / 2), rotulo: a.el + (a.h ? 'H' + (a.h > 1 ? ['', '', '₂', '₃'][a.h] : '') : ''), mudou: !!b0 && (b0.nao !== a.nao || b0.h !== a.h), eletrons: a.nao + 2 * (soma + a.h), estoura: ['C', 'N', 'O'].includes(a.el) && a.nao + 2 * (soma + a.h) > 8 };
    });
    return { ligs, atomos };
  }
  function tracos(a: { x: number; y: number }, b: { x: number; y: number }, n: number) {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux, r = 15;
    return Array.from({ length: n }, (_, j) => { const o = (j - (n - 1) / 2) * 5; return { x1: a.x + ux * r + nx * o, y1: a.y + uy * r + ny * o, x2: b.x - ux * r + nx * o, y2: b.y - uy * r + ny * o }; });
  }
  const lados = $derived([
    { t: 'partida', d: desenho(caso.base as Est, 90, caso.base as Est) },
    { t: `candidata ${k + 1} de ${caso.candidatas.length}`, d: desenho(cand as Est, 270, caso.base as Est) },
  ]);
  const sinal = (q: number) => (q > 0 ? (q > 1 ? `${q}+` : '+') : q < 0 ? (q < -1 ? `${-q}−` : '−') : '');
</script>

<section role="group" class="res" data-area="estrutura" aria-label="Contribuintes de ressonância">
  <svg viewBox="0 0 360 262" role="group" aria-label={descricao}>
    {#each CASOS as x, n}
      <g class:marcada={c === n}><rect x={6 + n * 88} y="4" width="84" height="28" rx="6" class="ficha" /><text x={48 + n * 88} y="22" text-anchor="middle" class="mini forte">{CURTO[x.id] ?? x.nome}</text></g>
      <rect x={6 + n * 88} y="-4" width="84" height="46" class="toque" role="button" tabindex="0" aria-label={x.nome} aria-pressed={c === n} onclick={() => trocarCaso(n)} onkeydown={(e) => ativar(e, () => trocarCaso(n))} />
    {/each}
    <rect x="2" y="42" width="356" height="160" rx="8" class="palco" />
    <text x="180" y="128" text-anchor="middle" class="seta">↔</text>
    {#each lados as lado, n}
      <text x={90 + n * 180} y="60" text-anchor="middle" class="tit">{lado.t}</text>
      {#each lado.d.ligs as l}{#each tracos(l.a, l.b, l.o) as t}<line {...t} class="lig" />{/each}{/each}
      {#each lado.d.atomos as a}
        {#each a.pares as g}
          {@const cx = a.x + 21 * Math.cos(rad(g))}{@const cy = a.y - 21 * Math.sin(rad(g))}
          {@const px = Math.sin(rad(g)) * 3.5}{@const py = Math.cos(rad(g)) * 3.5}
          <circle cx={cx + px} cy={cy + py} r="2.3" class="el" /><circle cx={cx - px} cy={cy - py} r="2.3" class="el" />
        {/each}
        <circle cx={a.x} cy={a.y} r={a.rotulo.length > 1 ? 16 : 12} class="atomo" class:mudou={palpite !== null && n === 1 && a.mudou} class:estoura={palpite !== null && n === 1 && a.estoura} />
        {#if palpite !== null && n === 1 && a.estoura}<text x={a.x} y={a.y + 30} text-anchor="middle" class="mini forte">{a.eletrons} e⁻</text>{/if}
        <text x={a.x} y={a.y + 4} text-anchor="middle" class="sim">{a.rotulo}</text>
        {#if a.q}<circle cx={a.x + 14} cy={a.y - 14} r="7" class="selo" /><text x={a.x + 14} y={a.y - 10.5} text-anchor="middle" class="mini claro">{sinal(a.q)}</text>{/if}
      {/each}
    {/each}
    {#if palpite === null}
      <text x="10" y="232" class="mini">A candidata é contribuinte válido?</text>
      {#each [[true, 'É válido'], [false, 'Não é válido']] as [v, t], j}
        <rect x={190 + j * 86} y="216" width="80" height="28" rx="6" class="ficha" /><text x={230 + j * 86} y="234" text-anchor="middle" class="mini forte">{t}</text>
        <rect x={188 + j * 86} y="207" width="84" height="46" class="toque" role="button" tabindex="0" aria-label={`Prever: ${t}`} onclick={() => (palpite = v as boolean)} onkeydown={(e) => ativar(e, () => (palpite = v as boolean))} />
      {/each}
    {:else}
      <text x="10" y="232" class="mini">{r.valida ? 'Válido: só os elétrons andaram.' : 'Inválido: veja o átomo marcado.'}</text>
      <g class="marcada"><rect x="232" y="216" width="120" height="28" rx="6" class="ficha" /><text x="292" y="234" text-anchor="middle" class="mini forte">Próxima candidata</text></g>
      <rect x="230" y="207" width="124" height="46" class="toque" role="button" tabindex="0" aria-label="Próxima candidata" onclick={proximo} onkeydown={(e) => ativar(e, proximo)} />
    {/if}
  </svg>

  <div class="resultado" role="status" aria-live="polite">
    {#if palpite === null}
      <span><strong>{caso.nome}.</strong> Compare a candidata com a partida; decida embaixo e o modelo confere elétron por elétron.</span>
    {:else}
      <strong>{palpite === r.valida ? 'Acertou.' : 'Não era isso.'} {r.valida ? 'É válido ' + PESO[r.pesoRelativo] : 'Não é válido.'}</strong>
      {#each r.erros as er}<span>{MOTIVO[er]}</span>{/each}
      <span class="peq">Contorno forte: o átomo mudou (pares ou H); tracejado: passou de oito elétrons. Setas ↔ ligam contribuintes de um mesmo híbrido; nunca é um equilíbrio ⇌.</span>
    {/if}
  </div>
</section>

<style>
  .res { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { overflow: visible; width: 100%; height: auto; max-height: 420px; user-select: none; }
  .palco { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .lig { stroke: var(--texto); stroke-width: 2.5; }
  .el { fill: var(--texto); }
  .atomo { fill: var(--fundo); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .atomo.mudou { stroke: var(--area); stroke-width: 3.5; }
  .atomo.estoura { stroke: var(--area); stroke-width: 3.5; stroke-dasharray: 4 2; }
  .sim { font-size: 11px; font-weight: 700; fill: var(--texto); pointer-events: none; }
  .selo { fill: var(--area); }
  .claro { fill: var(--fundo) !important; font-weight: 700; }
  .seta { font-size: 22px; fill: var(--area); }
  .tit { font-size: 11px; fill: var(--texto-secundario); }
  .mini { font-size: 10px; fill: var(--texto-secundario); pointer-events: none; }
  .forte { font-weight: 600; fill: var(--texto); }
  .ficha { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marcada .ficha { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .peq { font-size: 0.85em; color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
