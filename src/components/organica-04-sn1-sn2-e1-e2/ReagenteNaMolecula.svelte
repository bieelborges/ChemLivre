<script lang="ts">
  // Âncora da cena 1: tudo no desenho. Escolha o substrato (fichas), o solvente (banho) e o calor (chama); ARRASTE o reagente
  // até a molécula e veja o produto aparecer. O mecanismo vem da regra prática do modelo (preverMecanismoDominante).
  import { preverMecanismoDominante, type Substrato, type Reagente, type Solvente, type Temperatura } from '../../lib/organica-04-sn1-sn2-e1-e2';
  import { DESENHO_SUBSTRATO as DS, DESENHO_REAGENTE as DR, PRODUTO } from '../../lib/organica-04-desenho';
  let { descricao }: { descricao: string } = $props();
  const SUBS: Substrato[] = ['metila', '1ario', '2ario', '3ario', 'neopentila', 'alilico-benzilico', 'vinilico-arilico'];
  const CURTO: Record<Substrato, string> = { metila: 'Metila', '1ario': 'Primário', '2ario': 'Secund.', '3ario': 'Terciário', neopentila: 'Neopent.', 'alilico-benzilico': 'Alil/Benz', 'vinilico-arilico': 'Vinil/Aril' };
  const REAG = Object.keys(DR) as Reagente[];
  let substrato = $state<Substrato>('2ario');
  let solvente = $state<Solvente>('aprotico-polar');
  let temperatura = $state<Temperatura>('ambiente');
  let reagente = $state<Reagente | null>(null); // só há produto depois de soltar um reagente na molécula
  let arrasto = $state<{ r: Reagente; x: number; y: number } | null>(null);
  let svg: SVGSVGElement;
  const p = $derived(reagente ? preverMecanismoDominante({ substrato, reagente, solvente, temperatura }) : null);
  const d = $derived(DS[substrato]);
  const quente = $derived(temperatura === 'aquecimento');

  const aoSvg = (e: PointerEvent) => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(svg.getScreenCTM()!.inverse()); return { x: q.x, y: q.y }; };
  const pegar = (e: PointerEvent, r: Reagente) => { (e.currentTarget as Element).setPointerCapture(e.pointerId); arrasto = { r, ...aoSvg(e) }; };
  const mover = (e: PointerEvent) => { if (arrasto) arrasto = { r: arrasto.r, ...aoSvg(e) }; };
  const soltar = () => {
    if (arrasto && arrasto.x > 150 && arrasto.x < 330 && arrasto.y > 70 && arrasto.y < 230) reagente = arrasto.r;
    arrasto = null;
  };
  const tecla = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };
  const nu = $derived(reagente ? DR[reagente].nu : '');
  const nomeMec = $derived(p?.principal === 'sem-reacao' ? 'sem reação' : p?.principal);
  // posições dos substituintes do carbono α: cima, baixo, esquerda
  const POS = [[-38, -44], [-38, 44], [-62, 0]] as const;
  const trocar = (f: () => void) => { f(); reagente = null; };
</script>

<section role="group" class="rm" data-area="estrutura" aria-label="Reagente arrastado até o haleto de alquila">
  <svg bind:this={svg} viewBox="0 0 480 330" role="group" aria-label={descricao} onpointermove={mover} onpointerup={soltar} onpointercancel={() => (arrasto = null)}>
    <!-- bandeja de reagentes (arrastar até a molécula; Enter solta direto) -->
    <text x="14" y="22" class="rot">Reagente (arraste)</text>
    {#each REAG as r, k}
      <g role="button" tabindex="0" class="ficha reag" class:sel={reagente === r} aria-label={`Reagente ${DR[r].rotulo}: arraste até a molécula ou aperte Enter`} onpointerdown={(e) => pegar(e, r)} onkeydown={(e) => tecla(e, () => (reagente = r))}>
        <rect x="10" y={34 + k * 46} width="104" height="38" rx="19" /><text x="62" y={58 + k * 46} text-anchor="middle">{DR[r].rotulo}</text>
        <!-- toque: vão entre fichas; as pontas crescem para fora -->
        <rect x="10" y={k === 0 ? 11 : 30 + k * 46} width="104" height={k === 0 || k === REAG.length - 1 ? 65 : 46} class="toque" />
      </g>
    {/each}

    <!-- molécula -->
    <rect x="150" y="70" width="180" height="160" class="zona" class:viva={arrasto !== null} />
    <g transform="translate(240 150)">
      <text x="-5" y="5" class="at" text-anchor="middle">C</text>
      {#each d.sub as s, k}
        <line x1="-6" y1="0" x2={POS[k][0] + (POS[k][0] < -40 ? 12 : 10)} y2={POS[k][1] * 0.85} class="lig" />
        <text x={POS[k][0] - 4} y={POS[k][1] + (POS[k][1] > 0 ? 14 : -4)} class="at" text-anchor="middle">{s === 'H' ? 'H' : k === 0 && d.beta ? 'CH₂–H' : 'R'}</text>
      {/each}
      <line x1="8" y1="0" x2="58" y2="0" class="lig" /><text x="70" y="5" class="at">Br</text>
      {#if d.beta}<text x="-70" y="-62" class="peq">H β disponível</text>{:else}<text x="-70" y="-62" class="peq">sem H β</text>{/if}
    </g>
    <text x="240" y="250" text-anchor="middle" class="rot">{DS[substrato].nome}</text>

    <!-- produto -->
    {#if p && reagente}
      <g transform="translate(400 150)">
        {#if p.principal === 'SN2'}
          <text x="-18" y="5" class="at" text-anchor="end">{nu}</text><line x1="-14" y1="0" x2="2" y2="0" class="lig" /><text x="8" y="5" class="at">C</text>
          <line x1="14" y1="-2" x2="40" y2="-26" class="lig" /><line x1="14" y1="4" x2="40" y2="26" class="lig" /><line x1="14" y1="0" x2="44" y2="0" class="lig" />
          <path d="M30 -52 Q60 -20 30 -42" class="seta" /><text x="-30" y="-48" class="peq">inversão</text><text x="-30" y="62" class="peq">+ Br⁻</text>
        {:else if p.principal === 'E2'}
          <text x="-30" y="5" class="at">C</text><line x1="-20" y1="-2" x2="6" y2="-2" class="lig" /><line x1="-20" y1="3" x2="6" y2="3" class="lig" /><text x="10" y="5" class="at">C</text>
          <text x="-40" y="52" class="peq">+ {nu}–H + Br⁻</text>
        {:else if p.principal === 'SN1'}
          <text x="-36" y="5" class="at">C⁺</text><line x1="-30" y1="-12" x2="-30" y2="-28" class="lig" /><line x1="-30" y1="12" x2="-30" y2="28" class="lig" />
          <path d="M-60 -60 Q-30 -40 -30 -22" class="seta" /><path d="M-60 60 Q-30 40 -30 22" class="seta" /><text x="-10" y="-56" class="at">{nu}</text><text x="-10" y="66" class="at">{nu}</text>
          <text x="-44" y="-76" class="peq">cátion plano: ataque dos dois lados</text>
        {:else if p.principal === 'E1'}
          <text x="-36" y="5" class="at">C⁺</text><text x="-8" y="5" class="peq">→</text><text x="14" y="5" class="at">C</text><line x1="26" y1="-2" x2="46" y2="-2" class="lig" /><line x1="26" y1="3" x2="46" y2="3" class="lig" /><text x="50" y="5" class="at">C</text>
          <text x="-30" y="52" class="peq">+ H⁺ (cátion primeiro)</text>
        {:else}
          <text x="-30" y="5" class="peq">nada ocorre</text>
        {/if}
      </g>
      <text x="400" y="250" text-anchor="middle" class="rot">{PRODUTO[p.principal].titulo}</text>
    {:else}
      <text x="400" y="154" text-anchor="middle" class="peq">o produto aparece aqui</text>
    {/if}

    <!-- fichas de substrato -->
    {#each SUBS as s, k}
      <g role="button" tabindex="0" class="ficha" class:sel={substrato === s} aria-pressed={substrato === s} aria-label={`Substrato ${DS[s].nome}`} onclick={() => trocar(() => (substrato = s))} onkeydown={(e) => tecla(e, () => trocar(() => (substrato = s)))}>
        <rect x={10 + k * 66} y="268" width="62" height="24" rx="12" /><rect x={8 + k * 66} y="233" width="66" height="65" class="toque" /><text x={41 + k * 66} y="284" text-anchor="middle" class="mini">{CURTO[s]}</text>
      </g>
    {/each}
    <!-- solvente: dois banhos; calor: chama -->
    {#each [['aprotico-polar', 'aprótico (DMSO)'], ['protico-polar', 'prótico (H₂O, ROH)']] as [v, n], k}
      <g role="button" tabindex="0" class="ficha banho" class:sel={solvente === v} aria-pressed={solvente === v} aria-label={`Solvente ${n}`} onclick={() => trocar(() => (solvente = v as Solvente))} onkeydown={(e) => tecla(e, () => trocar(() => (solvente = v as Solvente)))}>
        <rect x={10 + k * 150} y="300" width="144" height="24" rx="4" /><rect x={10 + k * 150} y="298" width="144" height="65" class="toque" /><text x={82 + k * 150} y="316" text-anchor="middle" class="mini">{n}</text>
      </g>
    {/each}
    <g role="button" tabindex="0" class="ficha chama" class:sel={quente} aria-pressed={quente} aria-label="Aquecer" onclick={() => trocar(() => (temperatura = quente ? 'ambiente' : 'aquecimento'))} onkeydown={(e) => tecla(e, () => trocar(() => (temperatura = quente ? 'ambiente' : 'aquecimento')))}>
      <rect x="320" y="300" width="150" height="24" rx="12" /><rect x="320" y="298" width="150" height="65" class="toque" /><text x="395" y="316" text-anchor="middle" class="mini">{quente ? 'aquecendo (Δ)' : 'temperatura ambiente'}</text>
    </g>

    {#if arrasto}<g class="fantasma" transform={`translate(${arrasto.x} ${arrasto.y})`}><rect x="-52" y="-19" width="104" height="38" rx="19" /><text text-anchor="middle" y="5">{DR[arrasto.r].rotulo}</text></g>{/if}
  </svg>
  <div class="resultado" role="status" aria-live="polite">
    {#if p && reagente}
      <strong>Principal: {nomeMec}{p.secundario ? `; secundário: ${p.secundario}` : ''}.</strong>
      <span>{p.justificativa}</span>
      {#if p.principal !== 'sem-reacao'}<span>Estereoquímica: {p.estereoquimica}{p.regiosseletividade ? ` Regiosseletividade: ${p.regiosseletividade}.` : ''}</span>{/if}
      <span class="peq">Regra prática qualitativa (McMurry, seção 11.12, p. 393–395, faixa do contrato).</span>
    {:else}
      <span>Arraste um reagente até a molécula (ou aperte Enter na ficha dele). Antes de soltar, pense: SN2, SN1, E2 ou E1?</span>
    {/if}
  </div>
</section>

<style>
  .rm { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { overflow: visible; width: 100%; height: auto; touch-action: none; user-select: none; }
  @media (max-width: 520px) { svg { margin-bottom: 10px; } } /* espaço para o toque das fichas de baixo */
  .rot { font-size: 11px; fill: var(--texto-secundario); }
  .peq { font-size: 10px; fill: var(--texto-secundario); }
  .at { font-size: 15px; font-weight: 600; fill: var(--texto); }
  .lig { stroke: var(--texto); stroke-width: 2.2; }
  .seta { fill: none; stroke: var(--destaque); stroke-width: 2; }
  .zona { fill: none; stroke: var(--borda); stroke-width: 1.5; stroke-dasharray: 5 4; }
  .zona.viva { stroke: var(--area); fill: var(--area-suave); }
  .ficha { cursor: pointer; outline: none; }
  .ficha.reag { cursor: grab; touch-action: none; }
  .ficha rect { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .ficha text { font-size: 12px; fill: var(--texto); }
  .ficha .mini { font-size: 10px; }
  .ficha.sel rect { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.5; }
  .ficha:focus-visible rect { outline: 2px solid var(--destaque); outline-offset: 2px; }
  .ficha rect.toque { fill: transparent; stroke: none; outline: none; }
  .fantasma rect { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.5; }
  .fantasma text { font-size: 12px; fill: var(--texto); pointer-events: none; }
  .resultado { display: grid; gap: 6px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); justify-items: start; }
</style>
