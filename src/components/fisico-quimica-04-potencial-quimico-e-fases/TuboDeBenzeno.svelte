<script lang="ts">
  // Cena 5: tubo fechado de benzeno. O termômetro desenha ln p × 1/T; ao congelar (278,6 K) a reta quebra e fica mais íngreme.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Graos from './Graos.svelte';
  import { lim } from '../figura-viva/gesto';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { entalpiaDaReta, TF_BENZENO, vaporBenzeno } from '../../lib/fisico-quimica-04-figuras';
  import { SUBSTANCIAS } from '../../lib/fisico-quimica-04-potencial-quimico-e-fases';
  let { descricao }: { descricao: string } = $props();
  const Ta = 250, Tb = 353, B = SUBSTANCIAS.benzeno, INI = 333;
  let T = $state(INI), menor = $state(INI), maior = $state(INI), mira = $state(-0.02), mirou = $state(false);
  const p = $derived(vaporBenzeno(T) / 1000), solido = $derived(T < TF_BENZENO), congelou = $derived(menor < TF_BENZENO);
  const ln = (k: number) => Math.log(vaporBenzeno(k) / 1000);
  const gx = (k: number) => 44 + ((1000 / k - 2.8) / 1.25) * 216, gy = (v: number) => 250 - ((v + 1.5) / 6.5) * 226;
  const yt = (k: number) => 262 - ((k - Ta) / (Tb - Ta)) * 200;
  const linha = $derived.by(() => { const ks = [maior, ...(menor < TF_BENZENO && maior > TF_BENZENO ? [TF_BENZENO] : []), menor]; return ks.map((k) => `${gx(k)},${gy(ln(k))}`).join(' '); });
  function ir(k: number) { T = lim(k, Ta, Tb); menor = Math.min(menor, T); maior = Math.max(maior, T); }
  const hMira = $derived(entalpiaDaReta((mira - ln(TF_BENZENO)) / (1 / Ta - 1 / TF_BENZENO))), hSub = (B.dH_fus_J_mol + B.dH_vap_J_mol) / 1000, hVap = B.dH_vap_J_mol / 1000;
  const juizo = $derived(Math.abs(hMira - hSub) < 3 ? 'Sua mira acertou.' : hMira > hVap + 1.5 ? 'Sua mira foi para o lado certo.' : 'Compare com a sua mira.');
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Tubo fechado de benzeno">
  <div class="par">
    <svg viewBox="0 0 300 310" class="cena-svg" role="group" aria-label={descricao}>
      <rect x="112" y="36" width="140" height="250" rx="8" class="banho" class:frio={solido} /><path d="M 112 30 V 280 Q 112 290 122 290 H 242 Q 252 290 252 280 V 30" class="vidro-c" />
      <path d="M 134 62 Q 134 22 182 22 Q 230 22 230 62 V 256 Q 230 274 212 274 H 152 Q 134 274 134 256 Z" class="tubo" />
      <path d="M 135 204 H 229 V 256 Q 229 273 212 273 H 152 Q 135 273 135 256 Z" class={solido ? 'cond sol' : 'cond'} />
      <Graos tipo="benzeno" fase={solido ? 'solido' : 'liquido'} x0={138} x1={226} y0={206} y1={271} n={24} r={7} colunas={6} agito={0.5 + (T - Ta) / (Tb - Ta)} />
      <Graos tipo="benzeno" fase="gas" x0={138} x1={226} y0={40} y1={200} n={Math.max(1, Math.round((p / 101.3) * 26))} total={26} r={7} nasce={198} agito={0.6 + (T - Ta) / 160} />
      <text x="182" y="13" text-anchor="middle" class="rot-b">vapor: {fmt(p, p < 10 ? 1 : 0)} kPa</text>
      <rect x="37" y="52" width="14" height="216" rx="7" class="term" /><rect x="41" y={yt(T)} width="6" height={276 - yt(T)} class="merc" /><circle cx="44" cy="276" r="12" class="merc" />
      <path d={`M 51 ${yt(TF_BENZENO)} h 10`} class="eixo" /><text x="64" y={yt(TF_BENZENO) + 4} class="rot">{fmt(TF_BENZENO, 0)}</text><path d={`M 51 ${yt(353)} h 10`} class="eixo" /><text x="64" y={yt(353) + 4} class="rot">353</text>
      <circle cx="44" cy={yt(T)} r="11" class="alca" /><text x="44" y="32" text-anchor="middle" class="rot-b">{fmt(T, 0)} K</text>
      <Alca x={44} y={yt(T)} w={64} h={48} rotulo="Temperatura do tubo de benzeno" min={Ta} max={Tb} valor={Math.round(T)} texto={`${Math.round(T)} kelvin, ${solido ? 'sólido' : 'líquido'}, vapor a ${fmt(p, 1)} quilopascals`} cursor="ns-resize" aomover={(q) => ir(Ta + ((262 - q.y) / 200) * (Tb - Ta))} aoseta={(d) => ir(T + d * 3)} />
    </svg>
    <svg viewBox="0 0 280 300" class="cena-svg grafico" role="group" aria-label="Logaritmo da pressão contra o inverso da temperatura, com uma mira para prever a reta do sólido">
      <path d="M 44 16 V 250 H 268" class="eixo" /><text x="50" y="20" class="rot">ln (p/kPa)</text><text x="268" y="284" text-anchor="end" class="rot">1000/T (K⁻¹): mais frio →</text>
      {#each [0, 2, 4] as v (v)}<text x="37" y={gy(v) + 4} text-anchor="end" class="rot">{v}</text>{/each}{#each [3, 3.5, 4] as v (v)}<text x={gx(1000 / v)} y="266" text-anchor="middle" class="rot">{fmt(v, 1)}</text>{/each}
      <path d={`M ${gx(TF_BENZENO)} 34 V 250`} class="guia-c" /><text x={gx(TF_BENZENO) - 5} y="44" text-anchor="end" class="rot">líquido</text><text x={gx(TF_BENZENO) + 5} y="44" class="rot">sólido</text>
      <path d={`M ${gx(TF_BENZENO)} ${gy(ln(TF_BENZENO))} L ${gx(Ta)} ${gy(mira)}`} class="mira" />
      <polyline points={linha} class="reta" /><circle cx={gx(T)} cy={gy(ln(T))} r="6.500" class="ponto" />
      {#if !congelou}<circle cx={gx(Ta)} cy={gy(mira)} r="10" class="alca" class:vazia={!mirou} /><Alca x={gx(Ta)} y={gy(mira)} w={48} h={48} rotulo="Mira: para onde vai a reta quando o benzeno congelar" min={-12} max={18} valor={Math.round(mira * 10)} texto={`ln p igual a ${fmt(mira, 1)} em 250 kelvin`} cursor="ns-resize" aomover={(q) => { mira = lim(((250 - q.y) / 226) * 6.5 - 1.5, -1.2, 1.4); mirou = true; }} aoseta={(d) => { mira = lim(mira + d * 0.1, -1.2, 1.4); mirou = true; }} />{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if congelou && menor < 262}Congelado, o benzeno cai por uma reta mais íngreme: sair do sólido custa {fmt(hSub, 1)} kJ/mol, contra {fmt(hVap, 1)} para sair do líquido. {juizo}
    {:else if congelou}Congelou em 279 K. Esfrie mais um pouco e veja a nova inclinação.
    {:else if maior - menor < 18}Mexa no termômetro: o ponto do gráfico anda junto e deixa a sua linha.
    {:else if !mirou}No líquido, uma reta. Abaixo de 279 K o benzeno congela: a reta segue igual, cai mais depressa ou mais devagar? Arraste a mira, à direita do gráfico.
    {:else}Mira feita. Agora esfrie o tubo até congelar.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { T = menor = maior = INI; mira = -0.02; mirou = false; }}>Recomeçar</button>
</section>

<style>
  .banho { fill: var(--elementos-suave); transition: fill 0.4s; } .banho.frio { fill: var(--quimiometria-suave); } .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .cond { fill: var(--destaque-suave); } .cond.sol { fill: var(--quimiometria-suave); }
  .term { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; } .merc { fill: var(--erro); }
  .reta { fill: none; stroke: var(--redox); stroke-width: 3; stroke-linecap: round; } .mira { stroke: var(--destaque); stroke-width: 2; stroke-dasharray: 5 4; }
</style>
