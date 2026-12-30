<script lang="ts">
  // Cena 1 (âncora): abra a torneira e a curva se desenha. Depois, deslize a régua tangente: a inclinação máxima é o ponto de equivalência.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Titulador from '../figura-viva/Titulador.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { lim } from '../figura-viva/gesto';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { curvaTitulacaoExata, leituraEmVolume, phEmVolume, sistemaDeFamilia, sistemaFraco, sistemaHCl, sistemaNa2CO3 } from '../../lib/analitica-volumetria-acido-base';
  let { descricao }: { descricao: string } = $props();
  const A = [{ n: 'HCl', t: 'NaOH', s: sistemaHCl(), max: 40 }, { n: 'ácido acético', t: 'NaOH', s: sistemaFraco(4.757), max: 40 }, { n: 'H₃PO₄', t: 'NaOH', s: sistemaDeFamilia('fosforico'), max: 60 }, { n: 'Na₂CO₃', t: 'HCl', s: sistemaNa2CO3(), max: 60 }];
  let k = $state(0), v = $state(0), reg = $state(0), achou = $state<number[]>([]);
  const a = $derived(A[k]!), c = $derived(curvaTitulacaoExata(a.s, 0.1, 25, 0.1, a.max)), pH = $derived(phEmVolume(a.s, 0.1, 25, 0.1, v)), fim = $derived(v >= a.max - 1e-6), veq = $derived(c.equivalencias.filter((e) => e.nitidez !== 'ausente').map((e) => e.v));
  const fx = $derived(linear(0, a.max, 30, 210)), fy = linear(0, 14, 180, 14), inc = (q: number) => (phEmVolume(a.s, 0.1, 25, 0.1, q + 0.04) - phEmVolume(a.s, 0.1, 25, 0.1, Math.max(0, q - 0.04))) / 0.08;
  const pts = $derived(Array.from({ length: 241 }, (_, i) => (a.max * i) / 240)), tra = $derived([...pts.filter((q) => q < v), v].map((q) => `${fx(q).toFixed(1)},${fy(phEmVolume(a.s, 0.1, 25, 0.1, q)).toFixed(1)}`).join(' '));
  const morro = $derived(fim ? pts.filter((q) => q <= reg).map((q) => `${fx(q).toFixed(1)},${(180 - 46 * Math.min(1, Math.sqrt(Math.abs(inc(q)) / 20))).toFixed(1)}`).join(' ') : '');
  const m = $derived(inc(reg)), th = $derived(Math.atan2(-m * (166 / 14), 180 / a.max)), py = $derived(fy(phEmVolume(a.s, 0.1, 25, 0.1, reg)));
  function rolar(q: number) { reg = lim(q, 0, a.max); for (const e of veq) if (Math.abs(reg - e) < 0.35) { reg = e; if (!achou.includes(e)) achou = [...achou, e]; } }
  // universal só na aparência: verde-azulado neutro, sem indicador
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Titular e achar a inclinação máxima">
  <div class="par">
    <svg viewBox="0 0 240 326" class="cena-svg" role="group" aria-label={descricao}>
      <Titulador x={84} {v} vMax={a.max} nome={a.t} para={fim} aogotejar={(d) => { v = Math.min(a.max, v + d); reg = 0; }} />
      <text x="106" y="44" class="rot-b">{a.t}</text><text x="106" y="59" class="rot">0,100 mol/L</text><text x="84" y="318" text-anchor="middle" class="rot-b">25 mL de {a.n}</text>
      <path d="M 98 282 L 116 214 Q 122 204 134 214 L 168 226" class="fio" /><rect x="93" y="262" width="7" height="26" rx="3" class="ele" transform="rotate(14 96 275)" /><rect x="164" y="212" width="68" height="44" rx="6" class="peag" /><text x="198" y="241" text-anchor="middle" class="simb">{fmt(pH)}</text><text x="198" y="272" text-anchor="middle" class="rot">pH</text>
    </svg>
    <svg viewBox="0 0 230 212" class="grafico cena-svg" role="group" aria-label="pH por volume de titulante, com a régua tangente">
      <path d="M 30 8 V 180 H 214" class="eixo" />{#each [0, 7, 14] as p (p)}<text x="25" y={fy(p) + 4} text-anchor="end" class="rot">{p}</text>{/each}<text x="214" y="200" text-anchor="end" class="rot">mL</text>{#each [0, a.max / 2, a.max] as q (q)}{#if q === 0 || (q < a.max && !achou.length)}<text x={fx(q)} y="200" text-anchor="middle" class="rot">{q}</text>{/if}{/each}
      {#if morro}<polyline points={`30,180 ${morro} ${fx(reg)},180`} class="morro" />{/if}<polyline points={tra} class="curva-e" />
      {#if fim}{#each achou as e (e)}<path d={`M ${fx(e)} 180 V ${fy(phEmVolume(a.s, 0.1, 25, 0.1, e))}`} class="guia-c" /><text x={fx(e)} y="200" text-anchor="middle" class="rot-b">{fmt(e, 0)}</text>{/each}
        <path d={`M ${fx(reg) - 34 * Math.cos(th)} ${py - 34 * Math.sin(th)} L ${fx(reg) + 34 * Math.cos(th)} ${py + 34 * Math.sin(th)}`} class="regua" /><circle cx={fx(reg)} cy={py} r="9" class="alca" /><Alca x={fx(reg)} y={py} w={44} h={44} rotulo="Régua tangente" min={0} max={a.max} valor={Math.round(reg * 10) / 10} texto={`${fmt(reg, 1)} mL, inclinação ${fmt(m, 1)}`} cursor="ew-resize" aomover={(q) => rolar(((q.x - 30) / 180) * a.max)} aoseta={(d) => rolar(reg + d)} />
      {:else}<circle cx={fx(v)} cy={fy(pH)} r="5" class="ponto" />{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if v < 0.5}Segure a torneira azul e puxe: quanto mais aberta, mais rápido cai. Olhe o visor do peagâmetro.
    {:else if !fim}{Math.abs(inc(v)) > 1 ? 'Agora cada gota muda muito o pH.' : 'O pH quase não se mexe. Continue até esvaziar.'}
    {:else if !achou.length}Curva pronta. Deslize a régua tangente sobre ela e pare onde ficar mais em pé.
    {:else if achou.length < veq.length}Equivalência em {fmt(achou[0]!, 0)} mL. Há outra subida: continue com a régua.
    {:else}{veq.length > 1 ? `Duas equivalências, em ${fmt(Math.min(...achou), 0)} e ${fmt(Math.max(...achou), 0)} mL` : `Equivalência em ${fmt(achou[0]!, 0)} mL`}, no pico da inclinação, que é a primeira derivada. Titule outra amostra.{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => { v = reg = 0; achou = []; }}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { k = (k + 1) % A.length; v = reg = 0; achou = []; }}>Trocar a amostra</button></div>
</section>

<style>.fio { fill: none; stroke: var(--texto-secundario); stroke-width: 2; } .ele { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.4; } .peag { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 3; } .morro { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1.4; } .regua { stroke: var(--erro); stroke-width: 4; stroke-linecap: round; }</style>
