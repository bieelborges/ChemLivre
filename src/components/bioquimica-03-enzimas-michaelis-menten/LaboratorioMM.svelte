<script lang="ts">
  // Cenas 2 e 3: hipérbole de Michaelis–Menten e gráfico de Lineweaver–Burk lado a lado; no modo "inibicao", entra o inibidor.
  import './estilo.css';
  import { velocidadeMichaelisMenten, inibidorPorTipo, eficienciaCatalitica, pontosLineweaverBurk, type TipoInibidor } from '../../lib/bioquimica-03-enzimas-michaelis-menten';
  import { linear, polilinha, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao, modo = 'basico' }: { descricao: string; modo?: 'basico' | 'inibicao' } = $props();
  let km = $state(2); let kcat = $state(100); let tipo = $state<TipoInibidor>('nenhum'); let x = $state(2); let palpite = $state<string | null>(null);
  const ET = 1; // µM: [E]t fixo; Vmax = kcat·[E]t
  const vmax = $derived(kcat * ET);
  const inib = $derived(modo === 'inibicao' ? inibidorPorTipo(tipo, x) : undefined);
  const ap = $derived(velocidadeMichaelisMenten(1, vmax, km, inib));
  const SS = [0.5, 1, 2, 4, 8, 16, 32];
  const pts = $derived(Array.from({ length: 161 }, (_, k) => { const s = k * 0.2; return { x: s, y: velocidadeMichaelisMenten(s, vmax, km, inib).v0 }; }));
  const ctl = $derived(Array.from({ length: 161 }, (_, k) => { const s = k * 0.2; return { x: s, y: velocidadeMichaelisMenten(s, vmax, km).v0 }; }));
  const lb = $derived(pontosLineweaverBurk(SS.map((s) => ({ s, v0: velocidadeMichaelisMenten(s, vmax, km, inib).v0 }))));
  const lb0 = $derived(pontosLineweaverBurk(SS.map((s) => ({ s, v0: velocidadeMichaelisMenten(s, vmax, km).v0 }))));
  const W = 300, H = 200, fx = linear(0, 32, 38, W - 8), fy = linear(0, 1.1 * 250 * ET, H - 28, 10);
  const gx = linear(-1, 2, 38, W - 8);
  const topo = $derived(1.05 * Math.max(lb.interceptoY + 2 * lb.inclinacao, lb0.interceptoY + 2 * lb0.inclinacao));
  const gy = $derived(linear(0, topo, H - 28, 10));
  const reta = (a: ReturnType<typeof pontosLineweaverBurk>) => [Math.max(-1, a.interceptoX), 2].map((v) => ({ x: v, y: a.interceptoY + a.inclinacao * v }));
  // alça arrastável: horizontal = Km, vertical = Vmax/2 (muda kcat, com [E]t fixo)
  let svgEsq: SVGSVGElement;
  const KM_MIN = 0.5, KM_MAX = 16, KC_MIN = 25, KC_MAX = 250;
  const limitar = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  const arrastar = (e: PointerEvent) => {
    const r = svgEsq.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W, py = ((e.clientY - r.top) / r.height) * H;
    km = limitar(Math.round(((px - 38) / (W - 8 - 38)) * 32 * 2) / 2, KM_MIN, KM_MAX);
    kcat = limitar(Math.round((((H - 28 - py) / (H - 38)) * 1.1 * 250 * 2) / 5) * 5, KC_MIN, KC_MAX);
  };
  const teclas = (e: KeyboardEvent) => {
    const d: Record<string, [number, number]> = { ArrowRight: [0.5, 0], ArrowLeft: [-0.5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] };
    const m = d[e.key]; if (!m) return;
    e.preventDefault();
    km = limitar(km + m[0], KM_MIN, KM_MAX); kcat = limitar(kcat + m[1], KC_MIN, KC_MAX);
  };
  const certa = $derived<TipoInibidor>('competitivo');
  const OPC: [TipoInibidor, string][] = [['competitivo', 'competitivo'], ['incompetitivo', 'incompetitivo'], ['misto', 'misto']];
  const NOME: Record<TipoInibidor, string> = { nenhum: 'sem inibidor', competitivo: 'competitivo', incompetitivo: 'incompetitivo', misto: 'misto' };
  const cruzam = $derived(tipo === 'competitivo' ? 'As retas cruzam no eixo 1/v0: o mesmo 1/Vmax.' : tipo === 'incompetitivo' ? 'As retas ficam paralelas: Km e Vmax caem juntos.' : tipo === 'misto' ? 'As retas cruzam fora dos eixos, à esquerda do eixo 1/v0.' : 'Só a reta de controle.');
</script>

<section role="group" class="bloco bq3" data-area="acidos" aria-label="Laboratório de Michaelis–Menten">
  {#if modo === 'inibicao'}
    {#if palpite === null}
      <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: um inibidor que só atrapalha o encaixe do substrato no sítio ativo é…</span>
        {#each OPC as o}<button type="button" class="botao botao-secundario" onclick={() => { palpite = o[0]; tipo = 'competitivo'; }}>{o[1]}</button>{/each}</div>
    {:else}
      <div class="grupo" role="group" aria-label="Tipo de inibidor"><span class="et">Inibidor</span>{#each (['nenhum', 'competitivo', 'incompetitivo', 'misto'] as TipoInibidor[]) as t}<button type="button" class="botao botao-secundario" aria-pressed={tipo === t} onclick={() => (tipo = t)}>{NOME[t]}</button>{/each}</div>
      <div class="grupo" role="group" aria-label="[I]/KI"><span class="et">[I]/KI</span>{#each [1, 2, 4] as v}<button type="button" class="botao botao-secundario" aria-pressed={x === v} onclick={() => (x = v)}>{v}</button>{/each}</div>
    {/if}
  {/if}
  {#if modo === 'basico' || palpite !== null}
    <div class="painel2">
      <svg bind:this={svgEsq} viewBox="0 0 {W} {H}" role="group" aria-label={descricao + ' Painel da esquerda: velocidade contra [S]. Arraste a alça azul: para os lados muda Km; para cima ou para baixo muda Vmax.'}>
        <line x1="38" y1={H - 28} x2={W - 8} y2={H - 28} class="eixo" /><line x1="38" y1="10" x2="38" y2={H - 28} class="eixo" />
        <line x1="38" y1={fy(ap.vmaxAp)} x2={W - 8} y2={fy(ap.vmaxAp)} class="ref" />
        {#if modo === 'inibicao' && tipo !== 'nenhum'}<polyline points={polilinha(ctl, fx, fy)} class="curva sec" />{/if}
        <polyline points={polilinha(pts, fx, fy)} class="curva" />
        <circle cx={fx(ap.kmAp)} cy={fy(ap.vmaxAp / 2)} r="4" class="ponto" />
        <circle cx={fx(km)} cy={fy(vmax / 2)} r="11" class="alca" aria-hidden="true" />
        <circle cx={fx(km)} cy={fy(vmax / 2)} r="27" fill="transparent" style="cursor:grab;touch-action:none" role="slider" tabindex="0" aria-label="Alça de Km e Vmax" aria-valuetext={`Km ${fmt(km, 1)} micromolar, Vmax ${fmt(vmax, 0)} micromolar por segundo`} aria-valuenow={km}
          onpointerdown={(e) => { (e.currentTarget as Element).setPointerCapture(e.pointerId); }} onpointermove={(e) => { if (e.buttons) arrastar(e); }} onkeydown={teclas} />
        <text x={fx(km)} y={fy(vmax / 2) + 24} text-anchor="middle" class="rot">arraste</text>
        <text x={W - 8} y={fy(ap.vmaxAp) - 4} text-anchor="end" class="rot">Vmax{tipo === 'nenhum' || modo === 'basico' ? '' : ' ap'} = {fmt(ap.vmaxAp, 0)}</text>
        {#each [0, 8, 16, 24, 32] as t}<text x={fx(t)} y={H - 14} text-anchor="middle" class="rot">{t}</text>{/each}
        <text x={(38 + W) / 2} y={H - 2} text-anchor="middle" class="rot">[S] (µM)</text><text x="4" y="14" class="rot">v0 (µM/s)</text>
      </svg>
      <svg viewBox="0 0 {W} {H}" role="img" aria-label="Painel da direita: gráfico duplo-recíproco de Lineweaver–Burk, 1 sobre v0 contra 1 sobre [S].">
        <line x1="38" y1={H - 28} x2={W - 8} y2={H - 28} class="eixo" /><line x1={gx(0)} y1="10" x2={gx(0)} y2={H - 28} class="eixo" />
        {#if modo === 'inibicao' && tipo !== 'nenhum'}<polyline points={polilinha(reta(lb0), gx, gy)} class="reta ctl" />{/if}
        <polyline points={polilinha(reta(lb), gx, gy)} class="reta" />
        <circle cx={gx(0)} cy={gy(lb.interceptoY)} r="4" class="ponto" />
        <text x={gx(0) + 6} y={gy(lb.interceptoY) - 4} class="rot">1/Vmax</text>
        <text x="4" y="14" class="rot">1/v0</text><text x={W - 40} y={H - 14} class="rot">1/[S]</text>
        <text x={gx(0) - 6} y={H - 14} text-anchor="end" class="rot">0</text>
      </svg>
    </div>
    <div class="resultado" role="status" aria-live="polite">
      {#if modo === 'basico'}
        <strong>Km = {fmt(km, 1)} µM é a [S] em que v0 = Vmax/2; Vmax = kcat·[E]t = {fmt(vmax, 0)} µM/s.</strong>
        <span>Eficiência kcat/Km = {fmt(eficienciaCatalitica(kcat, km * 1e-6) / 1e6, 1)} × 10⁶ M⁻¹ s⁻¹ (o limite de difusão é 10⁸ a 10⁹). No gráfico de Lineweaver–Burk a reta corta o eixo vertical em 1/Vmax = {fmt(lb.interceptoY, 3)} e o horizontal em −1/Km = {fmt(lb.interceptoX, 2)}; a inclinação é Km/Vmax = {fmt(lb.inclinacao, 3)}.</span>
      {:else}
        <strong>{palpite === certa ? 'Acertou. ' : 'Não era isso. '}Inibidor {NOME[tipo]}: Vmax aparente = {fmt(ap.vmaxAp, 0)} µM/s e Km aparente = {fmt(ap.kmAp, 2)} µM.</strong>
        <span>{cruzam} O inibidor só liga em E (competitivo), só em ES (incompetitivo) ou nos dois (misto). Vmax,ap = Vmax/α' e Km,ap = αKm/α' (Eq. 6-30). Para o misto do desenho, K'I = 4·KI (escolha minha).</span>
      {/if}
      {#if modo === 'inibicao'}<button type="button" class="botao botao-secundario" onclick={() => { palpite = null; tipo = 'nenhum'; x = 2; }}>Prever de novo</button>{/if}
    </div>
  {/if}
</section>
