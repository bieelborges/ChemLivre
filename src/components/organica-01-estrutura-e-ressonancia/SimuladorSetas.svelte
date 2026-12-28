<script lang="ts">
  // Cena 4: o aluno arrasta uma seta curva de um sítio a outro, no próprio desenho; o modelo valida.
  import { validarSetaCurva, type TipoSitio, type ErroSeta } from '../../lib/organica-01-estrutura-e-ressonancia';

  let { descricao }: { descricao: string } = $props();
  const SITIOS: { id: string; texto: string; tipo: TipoSitio; x: number; y: number }[] = [
    { id: 'o-oh', texto: 'Par isolado do O do OH⁻', tipo: 'par-isolado', x: 52, y: 58 },
    { id: 'o-eter', texto: 'Par isolado do O do éter dimetílico', tipo: 'par-isolado', x: 180, y: 52 },
    { id: 'pi', texto: 'Ligação π do eteno', tipo: 'ligacao-pi', x: 300, y: 80 },
    { id: 'h-hcl', texto: 'H do HCl', tipo: 'proton-acido', x: 46, y: 178 },
    { id: 'b-bf3', texto: 'Orbital vazio do B no BF₃', tipo: 'orbital-vazio', x: 180, y: 178 },
    { id: 'c-ch4', texto: 'Carbono do CH₄ (quatro ligações)', tipo: 'carbono-saturado', x: 300, y: 178 },
  ];
  let de = $state<string | null>(null);
  let para = $state<string | null>(null);
  let ponta = $state<[number, number] | null>(null);
  const sd = $derived(SITIOS.find((s) => s.id === de));
  const sp = $derived(SITIOS.find((s) => s.id === para));
  const v = $derived(sd && sp ? validarSetaCurva(sd, sp) : null);
  const MOTIVO: Record<ErroSeta, string> = {
    'seta-invertida-eletrofilo-para-nucleofilo': 'A seta sai de quem recebe elétrons ou chega em quem já os tem. Ela deve sair do nucleófilo (par ou ligação π) e chegar no eletrófilo.',
    'carbono-pentavalente': 'O carbono ficaria com cinco ligações. Só é possível se outra ligação se romper ao mesmo tempo (um grupo de saída).',
    'origem-sem-eletrons': 'Um orbital vazio não tem elétrons para mover. A seta nasce em par isolado ou em ligação.',
  };
  const trocar = () => { if (de && para) { const t = de; de = para; para = t; } };

  let svgN: SVGSVGElement;
  const pSvg = (e: PointerEvent): [number, number] => {
    const m = svgN.getScreenCTM();
    if (!m) return [0, 0];
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [q.x, q.y];
  };
  const perto = (p: [number, number]) => SITIOS.find((s) => Math.hypot(s.x - p[0], s.y - p[1]) < 22.5);
  function baixo(e: PointerEvent, id: string) { de = id; para = null; ponta = pSvg(e); svgN.setPointerCapture(e.pointerId); }
  const move = (e: PointerEvent) => { if (ponta) ponta = pSvg(e); };
  function solta(e: PointerEvent) {
    if (!ponta) return;
    const s = perto(pSvg(e));
    if (s && s.id !== de) para = s.id;
    ponta = null;
  }
  function tecla(e: KeyboardEvent, id: string) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!de || para) { de = id; para = null; } else if (id !== de) para = id;
  }
  const curva = (a: [number, number], b: [number, number]) => {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    return `M${a[0]},${a[1]} Q${mx - (dy / n) * 40},${my + (dx / n) * 40} ${b[0]},${b[1]}`;
  };
  const alvo = $derived<[number, number] | null>(sp ? [sp.x, sp.y] : ponta);
</script>

<section role="group" class="seta" data-area="estrutura" aria-label="Simulador de setas curvas">
  <svg bind:this={svgN} viewBox="0 0 360 262" role="group" aria-label={descricao} onpointermove={move} onpointerup={solta} onpointercancel={() => (ponta = null)}>
    <defs>
      <marker id="ponta-seta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="cabeca" /></marker>
    </defs>
    <rect x="2" y="2" width="356" height="216" rx="8" class="palco" />

    <!-- HO⁻ -->
    <line x1="64" y1="80" x2="84" y2="80" class="lig" />
    <text x="52" y="85" text-anchor="middle" class="sim">O</text><text x="92" y="85" text-anchor="middle" class="sim">H</text>
    <circle cx="48" cy="64" r="2.3" class="el" /><circle cx="56" cy="64" r="2.3" class="el" />
    <circle cx="36" cy="76" r="2.3" class="el" /><circle cx="36" cy="84" r="2.3" class="el" />
    <circle cx="48" cy="96" r="2.3" class="el" /><circle cx="56" cy="96" r="2.3" class="el" />
    <text x="66" y="68" class="mini forte">−</text>
    <text x="64" y="122" text-anchor="middle" class="mini">hidróxido</text>
    <!-- éter -->
    <line x1="150" y1="88" x2="172" y2="76" class="lig" /><line x1="188" y1="76" x2="210" y2="88" class="lig" />
    <text x="180" y="78" text-anchor="middle" class="sim">O</text>
    <text x="140" y="98" text-anchor="middle" class="sim">H₃C</text><text x="220" y="98" text-anchor="middle" class="sim">CH₃</text>
    <circle cx="176" cy="58" r="2.3" class="el" /><circle cx="184" cy="58" r="2.3" class="el" />
    <circle cx="176" cy="92" r="2.3" class="el" /><circle cx="184" cy="92" r="2.3" class="el" />
    <text x="180" y="122" text-anchor="middle" class="mini">éter dimetílico</text>
    <!-- eteno -->
    <line x1="284" y1="76" x2="316" y2="76" class="lig" /><line x1="284" y1="84" x2="316" y2="84" class="lig pi" />
    {#each [[284, -1], [316, 1]] as [c, s]}{#each [-1, 1] as w}<line x1={c} y1="80" x2={c + s * 14} y2={80 + w * 18} class="lig" /><text x={c + s * 19} y={80 + w * 22 + 4} text-anchor="middle" class="mini forte">H</text>{/each}{/each}
    <text x="300" y="122" text-anchor="middle" class="mini">eteno</text>
    <!-- HCl -->
    <line x1="54" y1="180" x2="70" y2="180" class="lig" />
    <text x="46" y="185" text-anchor="middle" class="sim">H</text><text x="82" y="185" text-anchor="middle" class="sim">Cl</text>
    {#each [[82, 164], [98, 180], [82, 196]] as [x, y]}<circle cx={x - (y === 180 ? 0 : 4)} cy={y - (y === 180 ? 4 : 0)} r="2.3" class="el" /><circle cx={x + (y === 180 ? 0 : 4)} cy={y + (y === 180 ? 4 : 0)} r="2.3" class="el" />{/each}
    <text x="64" y="214" text-anchor="middle" class="mini">ácido clorídrico</text>
    <!-- BF3 -->
    {#each [[180, 150], [156, 194], [204, 194]] as [x, y]}<line x1="180" y1="178" x2={x} y2={y} class="lig" /><circle cx={x} cy={y} r="9" class="fundo" /><text x={x} y={y + 4} text-anchor="middle" class="sim">F</text>{/each}
    <circle cx="180" cy="178" r="14" class="vazio" /><circle cx="180" cy="178" r="8" class="fundo" /><text x="180" y="182" text-anchor="middle" class="sim">B</text>
    <text x="180" y="214" text-anchor="middle" class="mini">BF₃ (orbital p vazio)</text>
    <!-- CH4 -->
    {#each [[300, 154], [324, 178], [300, 202], [276, 178]] as [x, y]}<line x1="300" y1="178" x2={x} y2={y} class="lig" /><circle cx={x} cy={y} r="7" class="fundo" /><text x={x} y={y + 4} text-anchor="middle" class="mini forte">H</text>{/each}
    <circle cx="300" cy="178" r="8" class="fundo" /><text x="300" y="182" text-anchor="middle" class="sim">C</text>
    <text x="300" y="214" text-anchor="middle" class="mini">metano</text>

    {#if sd && alvo}
      <path d={curva([sd.x, sd.y], alvo)} class="curva" class:ok={v?.valida} class:erro={v && !v.valida} marker-end="url(#ponta-seta)" />
    {/if}
    {#each SITIOS as s}
      <g class="alvo" role="button" tabindex="0" aria-label={`${s.texto}${de === s.id ? ', início da seta' : para === s.id ? ', fim da seta' : ''}`}
        onpointerdown={(e) => baixo(e, s.id)} onkeydown={(e) => tecla(e, s.id)}>
        <circle cx={s.x} cy={s.y} r="22.5" fill="transparent" />
        <circle cx={s.x} cy={s.y} r="16" class="sitio" class:de={de === s.id} class:para={para === s.id} />
      </g>
    {/each}

    <text x="10" y="240" class="mini">Arraste do par de elétrons até o destino.</text>
    <text x="10" y="254" class="mini">Teclado: Enter no início e Enter no fim.</text>
    <g class:apagada={!de || !para}><rect x="262" y="228" width="92" height="28" rx="6" class="ficha" /><text x="308" y="246" text-anchor="middle" class="mini forte">Inverter a seta</text></g>
    <rect x="260" y="217" width="96" height="45" class="toque" role="button" tabindex="0" aria-label="Inverter a seta" aria-disabled={!de || !para} onclick={trocar} onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), trocar())} />
  </svg>

  <div class="resultado" role="status" aria-live="polite">
    {#if !v}
      <span>{sd ? `Seta saindo de: ${sd.texto}. Leve até o destino.` : 'Escolha de onde sai e aonde chega a seta de um par de elétrons.'}</span>
    {:else if v.valida}
      <strong>✔ {sd?.texto} → {sp?.texto}</strong>
      <span>Seta válida: um par de elétrons vai do doador para o receptor e forma uma ligação nova.</span>
    {:else}
      <strong>✘ {sd?.texto} → {sp?.texto}</strong>
      <span>{MOTIVO[v.erro as ErroSeta]}</span>
    {/if}
  </div>
</section>

<style>
  .seta { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; max-height: 420px; touch-action: none; user-select: none; }
  .palco { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .lig { stroke: var(--texto); stroke-width: 2.5; }
  .lig.pi { stroke: var(--area); }
  .el { fill: var(--texto); }
  .fundo { fill: var(--area-suave); }
  .vazio { fill: none; stroke: var(--area); stroke-width: 1.5; stroke-dasharray: 3 3; }
  .sim { font-size: 12px; font-weight: 700; fill: var(--texto); pointer-events: none; }
  .mini { font-size: 10px; fill: var(--texto-secundario); pointer-events: none; }
  .forte { font-weight: 600; fill: var(--texto); }
  .sitio { fill: transparent; stroke: var(--area); stroke-width: 1.5; stroke-dasharray: 2 3; cursor: grab; }
  .sitio.de, .sitio.para { stroke-width: 3; stroke-dasharray: none; }
  .alvo { outline: none; cursor: grab; }
  .alvo:focus-visible .sitio { outline: var(--contorno-foco, 2px) solid var(--destaque); }
  .curva { fill: none; stroke: var(--texto-secundario); stroke-width: 3; pointer-events: none; }
  .curva.ok { stroke: var(--area); }
  .curva.erro { stroke-dasharray: 6 4; }
  .cabeca { fill: var(--area); }
  .ficha { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .apagada { opacity: 0.45; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
