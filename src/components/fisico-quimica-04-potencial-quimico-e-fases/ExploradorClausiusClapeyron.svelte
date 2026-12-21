<script lang="ts">
  // Cena 5: ln p × 1/T é reta de inclinação −ΔH/R; sublimação (ΔsubH = ΔfusH + ΔvapH) é mais íngreme que vaporização.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  import { SUBSTANCIAS, clausiusClapeyronPressao, R } from '../../lib/fisico-quimica-04-potencial-quimico-e-fases';
  import { linear, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const b = SUBSTANCIAS.benzeno;
  const dHvap = b.dH_vap_J_mol, dHsub = b.dH_vap_J_mol + b.dH_fus_J_mol; // ΔsubH ≈ ΔfusH + ΔvapH (aprox.: ΔfusH a Tf)
  let modo = $state<'vap' | 'sub'>('vap'); let palpite = $state<string | null>(null);
  const dH = $derived(modo === 'vap' ? dHvap : dHsub);
  const W = 320, H = 170, M = 40;
  const T1 = 330, T2 = 370, Tr = 353.2;
  const invT = (T: number) => 1000 / T;
  const fx = linear(invT(T2), invT(T1), M, W - 12); const fy = linear(-1.5, 1.2, H - 24, 10);
  const lnp = (dh: number, T: number) => Math.log(clausiusClapeyronPressao(101.325, Tr, dh, T) / 101.325);
  const pontos = (dh: number) => `${fx(invT(T2))},${fy(lnp(dh, T2))} ${fx(invT(T1))},${fy(lnp(dh, T1))}`;
  const inclinacao = $derived(-dH / R / 1000); // d ln p / d(10³/T), em K·10⁻³... (adimensional por 10³/T)
  const p293 = $derived(clausiusClapeyronPressao(101e3, 353, dHvap, 293) / 1000);
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section role="group" class="bloco fq4" data-area="redox" aria-label="Clausius–Clapeyron">
  <svg viewBox="0 0 400 {palpite === null ? 100 : 44}" width="100%" role="group" aria-label="Escolhas e previsão" class="palco">
    <FichaSvg x={4} y={4} w={130} h={30} rotulo="Vaporização" ativa={modo === 'vap'} onescolher={() => mudar(() => (modo = 'vap'))} />
    <FichaSvg x={140} y={4} w={130} h={30} rotulo="Sublimação" ativa={modo === 'sub'} onescolher={() => mudar(() => (modo = 'sub'))} />
    {#if palpite === null}
      <text x="4" y="58" class="rot">Em ln p × 1/T, a reta da sublimação, ante a da vaporização, é…</text>
      <FichaSvg x={4} y={66} w={120} h={30} rotulo="mais íngreme" onescolher={() => { palpite = 'mais'; modo = 'sub'; }} />
      <FichaSvg x={130} y={66} w={120} h={30} rotulo="igual" onescolher={() => { palpite = 'igual'; modo = 'sub'; }} />
      <FichaSvg x={256} y={66} w={120} h={30} rotulo="menos íngreme" onescolher={() => { palpite = 'menos'; modo = 'sub'; }} />
    {/if}
  </svg>
  {#if palpite !== null}
    <svg viewBox="0 0 {W} {H}" role="img" aria-label={descricao}>
      <line x1={M} y1={H - 24} x2={W - 8} y2={H - 24} class="eixo" /><line x1={M} y1="6" x2={M} y2={H - 24} class="eixo" />
      <text x={W - 10} y={H - 8} text-anchor="end" class="rot">10³/T (K⁻¹) →</text><text x={M + 3} y="16" class="rot">ln(p/p*)</text>
      <polyline points={pontos(dHvap)} class="curva" class:sec={modo !== 'vap'} /><polyline points={pontos(dHsub)} class="curva" class:sec={modo !== 'sub'} />
      <text x={fx(invT(T1)) - 4} y={fy(lnp(dHvap, T1)) + 14} text-anchor="end" class="rot">vap.</text><text x={fx(invT(T1)) - 4} y={fy(lnp(dHsub, T1)) - 6} text-anchor="end" class="rot">sub.</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === 'mais' ? 'Acertou. ' : 'Não era isso. '}Inclinação = −ΔH/R: {modo === 'vap' ? 'vaporização' : 'sublimação'} com ΔH = {fmt(dH / 1000, 1)} kJ/mol dá {fmt(inclinacao, 2)} por 10³ K⁻¹.</strong>
      <span>Exemplo do benzeno (T<sub>b</sub> = 353 K; ΔvapH = 30,8 kJ/mol; ΔfusH = 10,59 kJ/mol, Tab. 2.3): a 293 K, p ≈ {fmt(p293, 0)} kPa (livro: 12 kPa; experimental 10 kPa, Ilustração 4.2). A reta de sublimação sai do mesmo ponto triplo, mas com ΔsubH = ΔfusH + ΔvapH, logo mais íngreme. Aqui o ponto de referência é o de ebulição, só para comparar as inclinações; a soma ΔfusH + ΔvapH usa valores de temperaturas diferentes (aproximação).</span>
    </div>
  {/if}
</section>
