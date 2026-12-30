<script lang="ts">
  // Cena 5: deslize o prumo pelo diagrama log C–pH até o cruzamento que resolve cada solução; o frasco mostra quem está lá dentro.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { lim } from '../figura-viva/gesto';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { alfasEmPh, familia, logConcentracao, phDeSolucao } from '../../lib/analitica-volumetria-acido-base';
  let { descricao }: { descricao: string } = $props();
  const kas = familia('maleico').kas, C = 0.1, NM = ['H₂M', 'HM⁻', 'M²⁻'];
  // para cada solução, as duas retas que se cruzam no pH aproximado (Recuadro 15.4, p. 429–430)
  const SOL = [{ n: 'H₂M', na: 0, a: 'H₃O⁺', b: 'HM⁻', d: 'cada HM⁻ que surge solta um H₃O⁺' }, { n: 'NaHM', na: 1, a: 'H₂M', b: 'M²⁻', d: 'o HM⁻ se divide: metade ganha o próton que a outra metade perde' }, { n: 'Na₂M', na: 2, a: 'HM⁻', b: 'OH⁻', d: 'cada próton tirado da água deixa um OH⁻' }];
  let k = $state(0), pH = $state(7), ok = $state(false);
  const s = $derived(SOL[k]!), val = (id: string, p: number) => (id === 'H₃O⁺' ? -p : id === 'OH⁻' ? p - 14 : logConcentracao(kas, C, p, NM.indexOf(id)));
  const alvo = $derived((() => { let a = 0, b = 14; const f = (p: number) => val(s.a, p) - val(s.b, p), s0 = Math.sign(f(a)); for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (Math.sign(f(m)) === s0) a = m; else b = m; } return (a + b) / 2; })()), exato = $derived(phDeSolucao(kas, C, s.na * C));
  const fx = linear(0, 14, 34, 376), fy = linear(-8, 0, 236, 16), al = $derived(alfasEmPh(kas, pH));
  const lin = (id: string) => Array.from({ length: 141 }, (_, i) => i / 10).map((p) => ({ p, y: val(id, p) })).filter((q) => q.y >= -8).map((q) => `${fx(q.p).toFixed(1)},${fy(q.y).toFixed(1)}`).join(' ');
  const ir = (v: number) => { pH = lim(v, 0, 14); ok = Math.abs(pH - alvo) < 0.14; if (ok) pH = alvo; };
  const ROT: [string, number, number][] = [['H₂M', 0.12, -1.5], ['HM⁻', 4, -1.45], ['M²⁻', 11, -1.45], ['H₃O⁺', 6.7, -6.2], ['OH⁻', 7.5, -7.3]];
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Achar o cruzamento">
  <svg viewBox="0 0 400 356" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 34 10 V 236 H 382" class="eixo" />{#each [0, 2, 4, 6, 8, 10, 12, 14] as p (p)}<text x={fx(p)} y="252" text-anchor="middle" class="rot">{p}</text>{/each}{#each [0, -2, -4, -6, -8] as q (q)}<text x="29" y={fy(q) + 4} text-anchor="end" class="rot">{fmt(q, 0)}</text>{/each}<text x="8" y="8" class="rot">log C</text><text x="382" y="268" text-anchor="end" class="rot">pH</text>
    {#each ['H₂M', 'HM⁻', 'M²⁻', 'H₃O⁺', 'OH⁻'] as id, i (id)}<polyline points={lin(id)} class={`l l${i}`} class:sim={id === s.a || id === s.b} />{/each}
    {#each ROT as [id, p, q], i (id)}<text x={fx(p)} y={fy(q)} class={`rot-b t${i}`}>{id}</text>{/each}
    <!-- prumo -->
    <path d={`M ${fx(pH)} 10 V 236`} class="prumo" class:ok />{#if ok}<circle cx={fx(alvo)} cy={fy(val(s.a, alvo))} r="8" class="cruz" />{/if}
    <circle cx={fx(pH)} cy="22" r="11" class="alca" /><Alca x={fx(pH)} y={22} rotulo="Prumo do pH" min={0} max={14} valor={Math.round(pH * 10) / 10} texto={`pH ${fmt(pH, 1)}${ok ? ', no cruzamento' : ''}`} cursor="ew-resize" aomover={(q) => ir(((q.x - 34) / 342) * 14)} aoseta={(d) => ir(pH + d * 0.3)} />
    <!-- composição -->
    {#each al as a, i (i)}{@const x0 = 34 + 342 * al.slice(0, i).reduce((x, y) => x + y, 0)}<rect x={x0} y="284" width={342 * a} height="26" class={`c${i}`} />{#if a > 0.14}<text x={x0 + 171 * a} y="302" text-anchor="middle" class="rot-b">{NM[i]} {fmt(a * 100, 0)} %</text>{/if}{/each}<rect x="34" y="284" width="342" height="26" rx="4" class="vidro-c" /><text x="205" y="334" text-anchor="middle" class="simb">solução de {s.n} 0,10 mol/L</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok}Achou: [{s.a}] = [{s.b}] em pH {fmt(alvo, 1)}. O cálculo completo dá {fmt(exato)}. {k < 2 ? 'Agora outra solução.' : ''}
    {:else}Pus {s.n} em água: {s.d}. Logo [{s.a}] = [{s.b}]. Leve o prumo até onde essas duas linhas grossas se cruzam.{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => { k = 0; pH = 7; ok = false; }}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { k = (k + 1) % 3; pH = 7; ok = false; }}>Trocar a solução</button></div>
</section>

<style>.l { fill: none; stroke-width: 1.6; opacity: 0.45; } .l.sim { stroke-width: 4; opacity: 1; } .l0 { stroke: var(--acidos); } .l1 { stroke: var(--solidos); } .l2 { stroke: var(--destaque); } .l3 { stroke: var(--erro); } .l4 { stroke: var(--redox); } .t0 { fill: var(--acidos); } .t1 { fill: var(--solidos); } .t2 { fill: var(--destaque); } .t3 { fill: var(--erro); } .t4 { fill: var(--redox); } .c0 { fill: var(--acidos-suave); } .c1 { fill: var(--solidos-suave); } .c2 { fill: var(--destaque-suave); } .prumo { stroke: var(--texto); stroke-width: 2; stroke-dasharray: 6 4; } .prumo.ok { stroke: var(--acidos); stroke-dasharray: none; stroke-width: 3; } .cruz { fill: none; stroke: var(--acidos); stroke-width: 3; }</style>
