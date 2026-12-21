<script lang="ts">
  // Cena 4: mecanismo da quimotripsina no próprio sítio ativo. Toque numa seta (para onde vão os elétrons) ou num grupo
  // (o que ele faz); os 7 passos ficam na faixa do desenho. Estado e setas: src/lib/bioquimica-03-sitio.ts.
  import './estilo.css';
  import { PASSOS_QUIMOTRIPSINA as P } from '../../lib/bioquimica-03-enzimas-michaelis-menten';
  import { ESTADOS, GRUPOS, LARGURA, ALTURA, POS, SETAS } from '../../lib/bioquimica-03-sitio';
  let { descricao }: { descricao: string } = $props();
  let i = $state(0); let palpite = $state<string | null>(null);
  let toque = $state<string | null>(null); // texto da seta ou do grupo tocado
  const passo = $derived(P[i]);
  const e = $derived(ESTADOS[passo.id]);
  const setas = $derived(SETAS.filter((s) => s.passo === passo.id));
  const ir = (k: number) => { i = Math.min(P.length - 1, Math.max(0, k)); toque = null; };
  const caminho = (s: (typeof SETAS)[number]) => `M${s.de[0]} ${s.de[1]} Q${s.curva[0]} ${s.curva[1]} ${s.para[0]} ${s.para[1]}`;
  const tecla = (ev: KeyboardEvent, f: () => void) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
  const nomeGrupo = (id: string) => GRUPOS.find((g) => g.id === id)!;
  const { serO, serH, serC, hisNe, hisNd, hisCentro, aspC, carbC, oxiO, saida, R, agua, buraco } = POS;
  const anel = [[-30, -6], [-12, -30], [20, -22], [26, 10], [-6, 26]].map(([dx, dy]) => `${hisCentro[0] + dx},${hisCentro[1] + dy}`).join(' ');
</script>

<section role="group" class="bloco bq3 tri" data-area="acidos" aria-label="Mecanismo da quimotripsina">
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: quem ataca o carbono do C=O do substrato?</span>
      {#each ['Asp102', 'His57', 'Ser195'] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o)}>{o}</button>{/each}</div>
  {:else}
    <svg viewBox="0 0 {LARGURA} {ALTURA}" role="group" aria-label={descricao}>
      <defs><marker id="ponta" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ponta" /></marker></defs>

      <!-- Asp102 e His57 -->
      <g role="button" tabindex="0" class="grp" aria-label="Asp102: tocar para ler o papel" onclick={() => (toque = nomeGrupo('asp').texto)} onkeydown={(ev) => tecla(ev, () => (toque = nomeGrupo('asp').texto))}>
        <rect x="14" y="182" width="92" height="52" class="alvo" />
        <line x1={aspC[0]} y1={aspC[1]} x2={aspC[0] - 22} y2={aspC[1] + 18} class="lig" /><line x1={aspC[0]} y1={aspC[1]} x2={aspC[0] + 22} y2={aspC[1] + 14} class="lig" />
        <text x={aspC[0] - 34} y={aspC[1] + 30} class="at">O⁻</text><text x={aspC[0] + 24} y={aspC[1] + 28} class="at">O</text>
        <text x={aspC[0] - 30} y={aspC[1] - 8} class="nome">Asp102</text>
      </g>
      <line x1={aspC[0] + 22} y1={aspC[1] + 14} x2={hisNd[0] - 6} y2={hisNd[1] + 6} class="hb" />
      <g role="button" tabindex="0" class="grp" aria-label="His57: tocar para ler o papel" onclick={() => (toque = nomeGrupo('his').texto)} onkeydown={(ev) => tecla(ev, () => (toque = nomeGrupo('his').texto))}>
        <rect x="76" y="100" width="150" height="100" class="alvo" />
        <polygon points={anel} class="anel" />
        <text x={hisNd[0] - 4} y={hisNd[1] + 14} class="at">N–H</text>
        <text x={hisNe[0] - 4} y={hisNe[1] - 6} class="at">N{e.hisProt ? '–H⁺' : ''}</text>
        <text x={hisCentro[0] - 22} y={hisCentro[1] + 6} class="nome">His57</text>
      </g>

      <!-- Ser195 -->
      <g role="button" tabindex="0" class="grp" aria-label="Ser195: tocar para ler o papel" onclick={() => (toque = nomeGrupo('ser').texto)} onkeydown={(ev) => tecla(ev, () => (toque = nomeGrupo('ser').texto))}>
        <rect x="216" y="22" width="130" height="66" class="alvo" />
        <line x1={serC[0]} y1={serC[1]} x2={serO[0] + 8} y2={serO[1] - 6} class="lig" />
        <text x={serO[0] - 6} y={serO[1] + 6} class="at">O{!e.serH && !e.serLigada ? '⁻' : ''}</text>
        {#if e.serH}<line x1={serO[0] - 4} y1={serO[1] - 4} x2={serH[0] + 6} y2={serH[1] + 4} class="lig" /><text x={serH[0] - 8} y={serH[1]} class="at">H</text>{/if}
        <text x={serC[0] + 2} y={serC[1] - 8} class="nome">Ser195</text>
      </g>

      <!-- substrato -->
      <g role="button" tabindex="0" class="grp" aria-label="Substrato: tocar para ler o papel" onclick={() => (toque = nomeGrupo('sub').texto)} onkeydown={(ev) => tecla(ev, () => (toque = nomeGrupo('sub').texto))}>
        <rect x="236" y="104" width="110" height="104" class="alvo" />
        <text x={carbC[0] - 5} y={carbC[1] + 5} class="at">C</text>
        <line x1={carbC[0] + 8} y1={carbC[1] - 2} x2={R[0] - 4} y2={R[1] + 6} class="lig" /><text x={R[0]} y={R[1]} class="at">R</text>
        <line x1={carbC[0] + 8} y1={carbC[1] + 4} x2={oxiO[0] - 8} y2={oxiO[1] - 8} class="lig" />
        {#if e.oxi === 'C=O'}<line x1={carbC[0] + 10} y1={carbC[1] + 9} x2={oxiO[0] - 6} y2={oxiO[1] - 3} class="lig" />{/if}
        <text x={oxiO[0] - 6} y={oxiO[1] + 6} class="at">O{e.oxi === 'C-O-' ? '⁻' : ''}</text>
        {#if e.serLigada}<line x1={carbC[0]} y1={carbC[1] - 8} x2={serO[0]} y2={serO[1] + 8} class="lig lig-ser" />{/if}
        {#if e.saida === 'ligada'}<line x1={carbC[0] - 6} y1={carbC[1] + 8} x2={saida[0] + 8} y2={saida[1] - 8} class="lig" /><text x={saida[0] - 6} y={saida[1] + 8} class="at">X</text>{/if}
        {#if e.agua === 'ligada'}<line x1={carbC[0] - 6} y1={carbC[1] + 8} x2={agua[0] + 14} y2={agua[1] - 8} class="lig" /><text x={agua[0]} y={agua[1] + 8} class="at">OH</text>{/if}
      </g>
      {#if e.saida === 'fora' && !e.produtoSai && e.agua === 'ausente'}<text x="120" y="244" class="sai">XH sai</text>{/if}
      {#if e.agua === 'perto'}<text x={agua[0] - 6} y={agua[1] + 8} class="at">H₂O</text>{/if}
      {#if e.produtoSai}<text x="120" y="244" class="sai">R–COOH sai</text>{/if}

      <!-- buraco do oxiânion -->
      <g role="button" tabindex="0" class="grp" aria-label="Buraco do oxiânion: tocar para ler o papel" onclick={() => (toque = nomeGrupo('buraco').texto)} onkeydown={(ev) => tecla(ev, () => (toque = nomeGrupo('buraco').texto))}>
        <rect x="352" y="192" width="100" height="40" class="alvo" />
        <text x={buraco[0] - 28} y={buraco[1] + 4} class="nome">N–H  N–H</text>
        {#if e.oxi === 'C-O-'}<line x1={oxiO[0] + 8} y1={oxiO[1] + 4} x2={buraco[0] - 28} y2={buraco[1] - 8} class="hb" /><line x1={oxiO[0] + 8} y1={oxiO[1] + 6} x2={buraco[0] + 6} y2={buraco[1] - 8} class="hb" />{/if}
      </g>

      <!-- setas de elétrons do passo atual (tocar para ler) -->
      {#each setas as s (s.id)}
        <g role="button" tabindex="0" class="seta-g" aria-label={`Seta de elétrons: ${s.texto}`} onclick={() => (toque = s.texto)} onkeydown={(ev) => tecla(ev, () => (toque = s.texto))}>
          <path d={caminho(s)} class="toque" />
          <path d={caminho(s)} class="seta" marker-end="url(#ponta)" class:sel={toque === s.texto} />
        </g>
      {/each}

      <!-- faixa dos 7 passos -->
      {#each P as p, k}
        <g role="button" tabindex="0" class="pas" aria-label={`Passo ${k + 1}: ${p.titulo}`} aria-pressed={i === k} onclick={() => ir(k)} onkeydown={(ev) => tecla(ev, () => ir(k))}>
          <circle cx={232 + k * 24} cy="258" r="9" class="passo" class:sel={k === i} /><text x={232 + k * 24} y="262" text-anchor="middle" class="rot">{k + 1}</text>
        </g>
      {/each}
      <text x="232" y="244" class="rot">acilação</text><text x={232 + 4 * 24} y="244" class="rot">desacilação</text>
    </svg>
    <div class="grupo" role="group" aria-label="Passos">
      <button type="button" class="botao botao-secundario" onclick={() => ir(i - 1)} disabled={i === 0}>‹ Passo anterior</button>
      <button type="button" class="botao botao-secundario" onclick={() => ir(i + 1)} disabled={i === P.length - 1}>Próximo passo ›</button>
    </div>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{i === 0 ? (palpite === 'Ser195' ? 'Acertou. ' : 'Não era isso. ') : ''}Passo {i + 1}: {passo.titulo}.</strong>
      <span>{passo.texto}</span>
      <span>{toque ?? (setas.length ? 'Toque numa seta para ver para onde vão os elétrons, ou num grupo para ver o seu papel.' : 'Neste passo não há seta: toque num grupo para ver o seu papel.')}</span>
      <span>A Asp102 não ataca: ela orienta e estabiliza a His57. O nucleófilo covalente é a Ser195, que forma a acil-enzima.</span>
    </div>
  {/if}
</section>

<style>
  .tri .lig { stroke: var(--texto); stroke-width: 2.2; }
  .tri .lig-ser { stroke: var(--area); stroke-width: 3; }
  .tri .hb { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .tri .anel { fill: var(--area-suave); stroke: var(--texto); stroke-width: 2; }
  .tri .at { font-size: 13px; fill: var(--texto); font-weight: 600; }
  .tri .nome { font-size: 11px; fill: var(--texto-secundario); }
  .tri .sai { font-size: 11px; fill: var(--texto-secundario); font-style: italic; }
  .tri .alvo { fill: transparent; stroke: none; }
  .tri .grp, .tri .seta-g, .tri .pas { cursor: pointer; outline: none; }
  .tri .grp:hover .alvo, .tri .grp:focus-visible .alvo { stroke: var(--area); stroke-dasharray: 4 3; }
  .tri .pas:focus-visible circle { outline: 2px solid var(--destaque); outline-offset: 2px; }
  .tri .seta { fill: none; stroke: var(--destaque); stroke-width: 2.4; }
  .tri .seta.sel { stroke-width: 4; }
  .tri .seta-g:focus-visible .seta { stroke-width: 4; }
  .tri .toque { fill: none; stroke: transparent; stroke-width: 18; }
  .tri .ponta { fill: var(--destaque); }
</style>
