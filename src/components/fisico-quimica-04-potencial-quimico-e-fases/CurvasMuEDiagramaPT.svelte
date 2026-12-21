<script lang="ts">
  // Cena 1 (âncora): μ(T) de sólido e líquido (esquemático) acoplado ao diagrama p–T da água ou do CO₂.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  import { SUBSTANCIAS, gerarDiagramaPT, temperaturaFusao, pontoTriplo, pontoCritico, type ChaveSubstancia } from '../../lib/fisico-quimica-04-potencial-quimico-e-fases';
  import { linear, logaritmica, polilinha } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const NIVEIS = [{ r: '1 bar', p: 1e5, k: 0 }, { r: '500 bar', p: 5e7, k: 1 }, { r: '1000 bar', p: 1e8, k: 2 }];
  const AMP: Record<ChaveSubstancia, number> = { agua: 8, co2: 3 };
  const AXES: Record<ChaveSubstancia, { T: [number, number]; p: [number, number]; reg: Record<string, [number, number]> }> = {
    agua: { T: [200, 700], p: [1e2, 1e9], reg: { sólido: [235, 1e6], líquido: [320, 1e7], gás: [520, 1e3], supercrítico: [640, 1e8] } },
    co2: { T: [150, 350], p: [1e4, 1e9], reg: { sólido: [175, 1e7], líquido: [250, 5e6], gás: [260, 1e5], supercrítico: [330, 2e7] } },
  };
  let c = $state<ChaveSubstancia>('agua'); let nivel = $state(0); let palpite = $state<string | null>(null);
  const diag = $derived(gerarDiagramaPT(c));
  const ax = $derived(AXES[c]);
  const W = 300, H = 200, M = 34;
  const fx = $derived(linear(ax.T[0], ax.T[1], M, W - 10));
  const fy = $derived(logaritmica(ax.p[0], ax.p[1], H - 26, 10));
  const triplo = $derived(pontoTriplo(c)); const crit = $derived(pontoCritico(c));
  const pFus = $derived(NIVEIS[nivel].p);
  const Tfus = $derived(temperaturaFusao(c, pFus, AMP[c]));
  const sub = $derived(SUBSTANCIAS[c]);
  const razaoV = $derived(sub.rho_liquido_kg_m3 / sub.rho_solido_kg_m3); // Vs/Vl
  // μ(T) esquemático: S_s = 1, S_l = 2 (unidades arbitrárias); deslocamento Vm·Δp exagerado (×4 por nível).
  const sh = $derived({ s: razaoV * nivel * 4, l: nivel * 4 });
  const xc = $derived((sh.l - sh.s) / (2 - 1)); // cruzamento relativo à referência a 1 bar (x = 0)
  const MW = 300, MH = 150;
  const gx = linear(-3, 3, 24, MW - 10), gy = linear(-6, 4, MH - 20, 8);
  const mu = (S: number, shift: number, x: number) => -S * x + shift;
  const reta = (S: number, shift: number) => `${gx(-3)},${gy(mu(S, shift, -3))} ${gx(3)},${gy(mu(S, shift, 3))}`;
  const gas = $derived(`${gx(-3)},${gy(mu(5, -2, -3) - 0)} ${gx(3)},${gy(mu(5, -2, 3))}`);
  const desce = $derived(Tfus < triplo.T);
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section role="group" class="bloco fq4" data-area="redox" aria-label="Potencial químico e diagrama de fases">
  <svg viewBox="0 0 400 {palpite === null ? 100 : 44}" width="100%" role="group" aria-label="Escolhas e previsão" class="palco">
    <FichaSvg x={4} y={4} w={90} h={30} rotulo="Água" ativa={c === 'agua'} onescolher={() => mudar(() => { c = 'agua'; nivel = 0; })} />
    <FichaSvg x={100} y={4} w={90} h={30} rotulo="CO₂" ativa={c === 'co2'} onescolher={() => mudar(() => { c = 'co2'; nivel = 0; })} />
    {#if palpite === null}
      <text x="4" y="58" class="rot">Comprimindo de 1 a 1000 bar, a temperatura de fusão…</text>
      <FichaSvg x={4} y={66} w={110} h={30} rotulo="sobe" onescolher={() => { palpite = 'sobe'; nivel = 2; }} />
      <FichaSvg x={120} y={66} w={110} h={30} rotulo="desce" onescolher={() => { palpite = 'desce'; nivel = 2; }} />
      <FichaSvg x={236} y={66} w={110} h={30} rotulo="não muda" onescolher={() => { palpite = 'igual'; nivel = 2; }} />
    {/if}
  </svg>
  {#if palpite !== null}
    <svg viewBox="0 0 400 76" width="100%" role="group" aria-label="Pistão: pressão aplicada" class="palco">
      <text x="4" y="12" class="rot">pressão aplicada: arraste o pistão (← comprime)</text>
      <PistaoSvg x={4} y={20} w={260} h={36} valores={[2, 1, 0]} atual={nivel} rotulo={(i) => NIVEIS[i].r} aria="Pistão: pressão aplicada" onescolher={(i) => (nivel = i)} />
    </svg>
    <div class="painel2">
      <svg viewBox="0 0 {MW} {MH}" role="img" aria-label={descricao}>
        <line x1="24" y1={MH - 20} x2={MW - 6} y2={MH - 20} class="eixo" /><line x1="24" y1="6" x2="24" y2={MH - 20} class="eixo" />
        <text x={MW - 8} y={MH - 6} text-anchor="end" class="rot">T →</text><text x="28" y="14" class="rot">μ</text>
        <polyline points={gas} class="curva sec" /><text x={gx(-2.9)} y={gy(mu(5, -2, -2.9)) + 12} class="rot">gás</text>
        <polyline points={reta(1, sh.s)} class="curva" /><text x={gx(1.2)} y={gy(mu(1, sh.s, 1.2)) - 5} class="rot">sólido</text>
        <polyline points={reta(2, sh.l)} class="curva sec" /><text x={gx(-2.9)} y={gy(mu(2, sh.l, -2.9)) - 5} class="rot">líquido</text>
        <line x1={gx(xc)} y1="8" x2={gx(xc)} y2={MH - 20} class="ref" /><circle cx={gx(xc)} cy={gy(mu(1, sh.s, xc))} r="4" class="ponto" />
        <text x={gx(xc)} y={MH - 8} text-anchor="middle" class="rot">T de fusão</text>
      </svg>
      <svg viewBox="0 0 {W} {H}" role="img" aria-label="Diagrama de fases pressão contra temperatura">
        <line x1={M} y1={H - 26} x2={W - 6} y2={H - 26} class="eixo" /><line x1={M} y1="6" x2={M} y2={H - 26} class="eixo" />
        <text x={W - 8} y={H - 12} text-anchor="end" class="rot">T (K) →</text><text x={M + 3} y="14" class="rot">p (escala log)</text>
        <polyline points={polilinha(diag.vaporizacao.map((q) => ({ x: q.T, y: q.p })), fx, fy)} class="curva" />
        <polyline points={polilinha(diag.sublimacao.map((q) => ({ x: q.T, y: q.p })), fx, fy)} class="curva" />
        <polyline points="{fx(triplo.T)},{fy(triplo.p)} {fx(temperaturaFusao(c, ax.p[1], AMP[c]))},{fy(ax.p[1])}" class="curva" />
        {#each Object.entries(ax.reg) as [nome, v]}<text x={fx(v[0])} y={fy(v[1])} class="regiao" text-anchor="middle">{nome}</text>{/each}
        <circle cx={fx(triplo.T)} cy={fy(triplo.p)} r="3" class="ponto" /><circle cx={fx(crit.T)} cy={fy(crit.p)} r="3" class="ponto" />
        <circle cx={fx(Tfus)} cy={fy(pFus)} r="5" class="ponto" /><line x1={M} y1={fy(pFus)} x2={fx(Tfus)} y2={fy(pFus)} class="ref" />
      </svg>
    </div>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === (desce ? 'desce' : 'sobe') ? 'Acertou. ' : 'Não era isso. '}{c === 'agua' ? 'No gelo V' : 'No sólido V'}<sub>m</sub> {c === 'agua' ? '>' : '<'} V<sub>m</sub> do líquido: {c === 'agua' ? 'a pressão eleva μ do gelo mais que μ da água, e a fusão ocorre a temperatura menor.' : 'a pressão eleva μ do sólido menos que μ do líquido, e a fusão ocorre a temperatura maior.'}</strong>
      <span>(∂μ/∂T)<sub>p</sub> = −S<sub>m</sub> (retas descem, mais íngremes para o gás) e (∂μ/∂p)<sub>T</sub> = V<sub>m</sub>. Esquemático: inclinações e deslocamentos fora de escala (na realidade, dp/dT ≈ −13,4 MPa/K na água e ≈ +4,68 MPa/K no ponto triplo do CO₂, Span & Wagner / NIST). Pontos: triplo ({c === 'agua' ? '273,16 K; 611 Pa' : '216,8 K; 5,11 atm'}) e crítico ({c === 'agua' ? '647,4 K; 218,3 atm' : '304,2 K; 72,9 atm'}).</span>
    </div>
  {/if}
</section>
