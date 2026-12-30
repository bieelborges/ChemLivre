<script lang="ts">
  // Cena 1 (âncora): sangue entre o pulmão (CO₂) e o rim (HCO₃⁻). Cada ponto vale 0,2 mM; o pH sai da contagem dos dois.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { animar, correr } from '../figura-viva/animar';
  import { hendersonHasselbalch, BICARBONATO as B } from '../../lib/bioquimica-01-agua-tampoes-aminoacidos';
  import { gotaDeAcido } from '../../lib/bioquimica-01-figuras';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const FOLEGO = [
    { nome: 'respiração presa', p: null }, { nome: 'respiração rasa', p: 7.2 }, { nome: 'respiração normal', p: 4.8 },
    { nome: 'respiração funda', p: 4 }, { nome: 'respiração muito funda', p: 2.4 },
  ] as const;
  const DOSE = 4;
  let nivel = $state(2), hco3 = $state<number>(B.HCO3_mM_normal), co2 = $state<number>(B.CO2_dissolvido_mM_normal), t = $state(0), gotas = $state(0), aviso = $state(''), puxando = $state(false);
  const pH = $derived(hendersonHasselbalch(B.pK_combinado, hco3 / co2)), [f0, f1] = B.faixa_plasma_pH;
  const alvo = $derived(FOLEGO[nivel].p === null ? co2 : FOLEGO[nivel].p! * B.kHenry_mM_por_kPa), andando = $derived(Math.abs(alvo - co2) > 0.004);
  const onde = $derived(pH < f0 - 0.005 ? 'abaixo' : pH > f1 + 0.005 ? 'acima' : 'dentro');
  $effect(() => animar((dt) => (t += dt)));
  $effect(() => { if (andando && !puxando) return correr((dt) => { const d = alvo - co2; co2 = Math.abs(d) < 0.01 ? alvo : co2 + d * Math.min(1, 1.1 * dt); }); });
  const pega = (id: string) => {
    aviso = '';
    if (id === 'h') { if (hco3 - DOSE < 8) aviso = 'Chega de ácido: quase não sobra bicarbonato para gastar. Peça mais ao rim.'; else { ({ hco3, co2 } = gotaDeAcido({ hco3, co2 }, DOSE)); gotas++; } }
    else if (hco3 + DOSE > 32) aviso = 'O rim já devolveu bicarbonato demais; mais que isso não cabe neste desenho.'; else hco3 += DOSE;
  };
  // pulmão: o diafragma desce até a profundidade escolhida
  const fundo = (n: number) => 122 + n * 7, sobe = $derived(nivel ? (1 - Math.cos(t * 2.1)) / 2 : 0), dia = $derived(122 + (fundo(nivel) - 122) * sobe), esc = $derived(1 + ((dia - 122) / 28) * 0.16);
  // pontos no vaso: lugar fixo por índice e corrente lenta (traço de comprimento zero com ponta redonda = círculo)
  const X0 = 14, LV = 332, YV = 176, HV = 70;
  // ai-design-check-ignore-next-line locale-number-format -- coordenadas SVG, não texto
  const nuvem = (n: number, a: number, b: number, v: number) => Array.from({ length: n }, (_, i) => `M${(X0 + ((((i + 3) * a) % 1) * LV + t * v) % LV).toFixed(1)} ${(YV + 6 + (((i + 3) * b) % 1) * (HV - 12)).toFixed(1)}h0`).join('');
  const nH = $derived(Math.round(hco3 / 0.2)), nC = $derived(Math.round(co2 / 0.2));
  const xp = (v: number) => 20 + ((lim(v, 6, 8) - 6) / 2) * 320;
  const move = (p: { y: number }) => { puxando = true; nivel = lim(Math.round((p.y - 134) / 7), 0, 4); aviso = ''; };
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Sangue entre o pulmão e o rim">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    <!-- pulmões e diafragma -->
    <path d="M 82 6 V 40 M 82 40 L 62 56 M 82 40 L 102 56" class="traqueia" /><path d="M 82 6 V 40 M 82 40 L 62 56 M 82 40 L 102 56" class="traqueia dentro" />
    <g style={`transform: translate(82px, 34px) scale(${esc}) translate(-82px, -34px)`}>
      <path d="M 70 40 C 54 24 28 56 24 98 C 23 112 40 113 54 106 C 66 100 70 98 71 84 Z" class="pulmao" /><path d="M 94 40 C 110 24 136 56 140 98 C 141 112 124 113 110 106 C 98 100 94 98 93 84 Z" class="pulmao" />
      <path d="M 66 58 C 56 66 48 78 42 94 M 58 68 C 60 78 58 88 56 96 M 98 58 C 108 66 116 78 122 94 M 106 68 C 104 78 106 88 108 96" class="bronquio" />
    </g>
    <path d={`M 14 ${dia + 12} Q 82 ${dia - 14} 150 ${dia + 12}`} class="diafragma" />
    <path d={`M 14 ${fundo(nivel) + 12} Q 82 ${fundo(nivel) - 14} 150 ${fundo(nivel) + 12}`} class="guia-c" />
    <circle cx="150" cy={fundo(nivel) + 12} r="8" class="alca" />
    {#if co2 - alvo > 0.03}{#each [0, 1, 2] as i (i)}{@const u = (t * 0.5 + i / 3) % 1}<circle cx={82 + (i - 1) * 5 * u} cy={176 - u * 176} r="3.6" class="co2-sai" opacity={1 - u * 0.6} />{/each}{/if}
    <!-- rim -->
    <path d="M 262 34 C 292 14 326 36 326 74 C 326 112 292 132 266 116 C 250 106 268 92 270 76 C 271 62 246 50 262 34 Z" class="rim" /><path d="M 270 76 C 282 74 292 64 296 52 M 270 76 C 286 76 298 76 308 76 M 270 76 C 282 80 292 90 294 102" class="canais" /><path d="M 270 78 C 250 84 246 110 246 176" class="veia" />
    <!-- vaso -->
    <rect x="6" y={YV} width="348" height={HV} rx="12" class="plasma" /><path d={`M 6 ${YV} H 354 M 6 ${YV + HV} H 354`} class="parede" />
    <path d={nuvem(nH, 0.6180339, 0.7548777, 7)} class="p-hco3" /><path d={nuvem(nC, 0.7320508, 0.4142136, 7)} class="p-co2" />
    <text x="14" y={YV - 5} class="rot">sangue</text>
    <!-- régua de pH -->
    <line x1="20" y1="286" x2="340" y2="286" class="eixo" /><rect x={xp(f0)} y="278" width={xp(f1) - xp(f0)} height="16" class="faixa" />
    {#each [6, 6.5, 7, 7.5, 8] as v (v)}<line x1={xp(v)} y1="282" x2={xp(v)} y2="290" class="eixo" /><text x={xp(v)} y="307" text-anchor="middle" class="rot">{fmt(v, 1)}</text>{/each}
    <path d={`M ${xp(pH)} 280 l -7 -12 h 14 Z`} class="ponto" /><text x={lim(xp(pH), 44, 316)} y="265" text-anchor="middle" class="rot-b">pH {fmt(pH, 2)}</text>
    <Alca x={150} y={fundo(nivel) + 12} rotulo="Profundidade da respiração (diafragma)" min={0} max={4} valor={nivel} texto={FOLEGO[nivel].nome} cursor="ns-resize" aomover={move} aoseta={(d) => (nivel = lim(nivel + d, 0, 4))} aosoltar={() => (puxando = false)} />
    <text x="196" y="22" text-anchor="middle" class="rot">ácido</text>
    <Peca casa={{ x: 196, y: 52 }} alvos={[{ id: 'h', x: 180, y: 211, nome: 'sangue' }]} raio={70} rotulo="Gota de ácido, 4 mM de H⁺" aoencaixar={pega}>{#snippet children()}<path d="M 0 -20 C 10 -6 14 0 14 7 A 14 14 0 0 1 -14 7 C -14 0 -10 -6 0 -20 Z" class="gota" /><text y="12" text-anchor="middle" class="bola-t cl">H⁺</text>{/snippet}</Peca>
    <Peca casa={{ x: 304, y: 146 }} alvos={[{ id: 'b', x: 300, y: 211, nome: 'sangue' }]} raio={60} w={64} rotulo="Bicarbonato devolvido pelo rim, 4 mM" aoencaixar={pega}>{#snippet children()}<rect x="-29" y="-14" width="58" height="28" rx="14" class="bic" /><text y="4" text-anchor="middle" class="bola-t cl">HCO₃⁻</text>{/snippet}</Peca>
  </svg>
  <p class="conta"><span class="k h"></span>HCO₃⁻ {fmt(hco3, 0)} mM <span class="k c"></span>CO₂ {fmt(co2, 1)} mM <strong>{fmt(hco3 / co2, 0)} para 1</strong></p>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if andando}{co2 > alvo ? 'O CO₂ que sobra sai pela respiração, e o pH sobe.' : 'Respirando menos, o CO₂ se acumula, e o pH cai.'}
    {:else if nivel === 0 && gotas}Sem respirar, o CO₂ que o ácido formou fica preso no sangue: pH {fmt(pH, 2)}. Puxe o diafragma para baixo e solte o ar.
    {:else if nivel === 0}Respiração presa: o sangue virou um frasco fechado. Pingue o ácido agora e compare.
    {:else if !gotas && hco3 === 24 && nivel === 2}Vinte bicarbonatos para cada CO₂: pH 7,40. Arraste a gota de ácido até o sangue. Depois recomece, prenda a respiração (diafragma em cima) e pingue de novo.
    {:else if onde === 'dentro'}De volta à faixa do plasma, com {FOLEGO[nivel].nome}. O que conta é a razão entre os dois, não a quantidade de cada um.
    {:else if onde === 'abaixo'}Acidose. Dá para voltar por dois caminhos: respirar mais fundo ou receber bicarbonato do rim.
    {:else}Alcalose: falta CO₂ para tanto bicarbonato. Respire menos ou pingue ácido.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { nivel = 2; hco3 = 24; co2 = 1.2; gotas = 0; aviso = ''; }}>Recomeçar</button>
</section>

<style>
  .traqueia { fill: none; stroke: var(--texto); stroke-width: 11; stroke-linejoin: round; } .traqueia.dentro { stroke: var(--coordenacao-suave); stroke-width: 7; }
  .pulmao { fill: var(--coordenacao-suave); stroke: var(--texto); stroke-width: 2.2; stroke-linejoin: round; } .bronquio { fill: none; stroke: var(--coordenacao); stroke-width: 1.6; stroke-linecap: round; opacity: 0.7; }
  .diafragma { fill: none; stroke: var(--coordenacao); stroke-width: 4; stroke-linecap: round; }
  .rim { fill: var(--elementos-suave); stroke: var(--texto); stroke-width: 2.2; } .canais { fill: none; stroke: var(--elementos); stroke-width: 2.4; stroke-linecap: round; } .veia { fill: none; stroke: var(--elementos); stroke-width: 5; stroke-linecap: round; }
  .plasma { fill: var(--erro-suave); } .parede { stroke: var(--erro); stroke-width: 3; }
  .p-hco3 { stroke: var(--acidos); stroke-width: 5; stroke-linecap: round; fill: none; } .p-co2 { stroke: var(--texto); stroke-width: 9; stroke-linecap: round; fill: none; } .co2-sai { fill: var(--texto); }
  .faixa { fill: var(--acidos); opacity: 0.55; } .gota { fill: var(--erro); stroke: var(--texto); stroke-width: 1.4; } .bic { fill: var(--acidos); stroke: var(--texto); stroke-width: 1.4; } .cl { fill: var(--superficie); }
  .conta { margin: 0; display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; font-size: var(--tamanho-rotulo); font-variant-numeric: tabular-nums; } .k { width: 10px; height: 10px; border-radius: 50%; } .k.h { background: var(--acidos); } .k.c { background: var(--texto); margin-left: var(--espaco-2); }
</style>
