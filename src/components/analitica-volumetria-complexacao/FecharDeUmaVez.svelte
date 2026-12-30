<script lang="ts">
  // Cena 2: seis metais com quatro lugares. Uma dose é 10 mL: um ligante de quatro dentes ou quatro de um dente. Mesma constante global, 10²⁰.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { num as fmt } from '../figura-viva/num';
  import { pMEtapas, volumesDaCurva } from '../../lib/analitica-volumetria-complexacao';
  import { fracoes } from '../../lib/equilibrio-complexos';
  let { descricao }: { descricao: string } = $props();
  const CASO = { um: { betas: [1e20], cL: 0.02 }, quatro: { betas: [1e8, 1e14, 1e18, 1e20], cL: 0.08 } };
  let solto = $state(false), n = $state(0), feitas = $state<boolean[]>([]);
  const p = (s: boolean, v: number) => { const c = s ? CASO.quatro : CASO.um, t = 60 + v; return pMEtapas(c.betas, 1.2 / t, (c.cL * v) / t); };
  // quantos ligantes em cada um dos seis metais: distribuição do modelo no volume atual
  const oc = $derived.by(() => { if (!solto) return Array.from({ length: 6 }, (_, i) => (i < n ? 4 : 0)); if (!n) return Array(6).fill(0) as number[];
    const v = n * 10, t = 60 + v, b = CASO.quatro.betas; let lo = -12, hi = 0; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2, L = 10 ** m, f = fracoes(b, L), g = L + (1.2 / t) * f.reduce((s, q, j) => s + q * j, 0) - (0.08 * v) / t; if (g > 0) hi = m; else lo = m; }
    const f = fracoes(b, 10 ** lo); return Array.from({ length: 6 }, (_, i) => { const q = 1 - (i + 0.5) / 6; let s = 0; for (let j = 0; j < 5; j++) { s += f[j]!; if (s >= q) return j; } return 4; }); });
  const cheios = $derived(oc.filter((q) => q === 4).length), fim = $derived(n >= 8);
  const fx = linear(0, 80, 32, 214), fy = linear(0, 20, 176, 14), linha = (s: boolean, ate: number) => [...volumesDaCurva(60, 80, 90).filter((q) => q < ate), ate].map((q) => `${fx(q).toFixed(1)},${fy(p(s, q)).toFixed(1)}`).join(' ');
  const pos = (i: number) => ({ x: 52 + (i % 3) * 78, y: 60 + Math.floor(i / 3) * 86 }), D4 = [[-20, -20], [20, -20], [20, 20], [-20, 20]];
  function dose() { n++; if (n === 8 && !feitas.includes(solto)) feitas = [...feitas, solto]; }
</script>

<section role="group" class="bloco fv" data-area="coordenacao" aria-label="Fechar de uma vez ou aos poucos">
  <div class="par">
    <svg viewBox="0 0 260 300" class="cena-svg" role="group" aria-label={descricao}>
      <rect x="8" y="14" width="244" height="180" rx="12" class="sol" />
      {#each oc as q, i (i)}{@const c = pos(i)}<g transform={`translate(${c.x} ${c.y})`}>{#each D4 as d, j (j)}<circle cx={d[0]} cy={d[1]} r="8" class={j < q ? 'lg' : 'vaga'} />{/each}{#if !solto && q === 4}<path d="M -20 -20 H 20 V 20 H -20" class="fio" />{/if}<circle r="15" class="me" /><text y="4" text-anchor="middle" class="bola-t">M</text></g>{/each}
      {#if !fim}<text x="130" y="290" text-anchor="middle" class="rot">{solto ? 'quatro ligantes de um dente' : 'um ligante de quatro dentes'}</text><Peca casa={{ x: 130, y: 240 }} alvos={[{ id: 'b', x: 130, y: 104, nome: 'solução' }]} raio={120} w={64} h={60} rotulo="Dose de ligante" mostrarLugares={false} aoencaixar={dose}>{#snippet children()}{#if !solto}<path d="M -16 -16 H 16 V 16 H -16" class="fio" />{/if}{#each D4 as d, j (j)}<circle cx={d[0]! * 0.8} cy={d[1]! * 0.8} r="9" class="lg" />{/each}{/snippet}</Peca>{/if}
    </svg>
    <svg viewBox="0 0 230 206" class="grafico cena-svg" role="img" aria-label="pM por volume de ligante">
      <path d="M 32 8 V 176 H 216" class="eixo" />{#each [0, 10, 20] as q (q)}<text x="27" y={fy(q) + 4} text-anchor="end" class="rot">{q}</text>{/each}<text x="38" y="14" class="rot">pM</text><path d={`M ${fx(60)} 176 V 14`} class="guia-c" /><text x={fx(60)} y="193" text-anchor="middle" class="rot">60</text><text x="216" y="193" text-anchor="end" class="rot">mL</text>
      {#each feitas.filter((s) => s !== solto) as s (s)}<polyline points={linha(s, 80)} class="velha" />{/each}{#if n}<polyline points={linha(solto, n * 10)} class="curva-e" /><circle cx={fx(n * 10)} cy={fy(p(solto, n * 10))} r="5" class="ponto" />{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if n === 0}{solto ? 'Mesma força total, agora em quatro peças soltas. Leve a primeira dose.' : 'Seis metais, quatro lugares em cada um. Leve a primeira dose.'}
    {:else if n < 6}{cheios} de 6 metais completos. {solto ? 'As peças se espalham e deixam metais pela metade.' : 'Um metal fecha por inteiro a cada dose.'}
    {:else if n === 6}Dose da equivalência. {solto ? 'Ainda há metais incompletos.' : 'Todos fechados. A próxima dose sobra inteira.'}
    {:else}{solto ? 'As etapas se sobrepõem, e o degrau some.' : `O pM saltou de ${fmt(p(false, 50), 1)} para ${fmt(p(false, 70), 1)}: um degrau só.`} {feitas.length < 2 ? 'Troque o ligante e compare.' : 'Por isso o EDTA, que fecha de uma vez, é o titulante.'}{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => (n = 0)}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { solto = !solto; n = 0; }}>Trocar o ligante</button></div>
</section>

<style>.sol { fill: var(--destaque-suave); stroke: var(--borda); stroke-width: 2; } .me { fill: var(--coordenacao-suave); stroke: var(--coordenacao); stroke-width: 2.4; } .lg { fill: var(--redox); stroke: var(--superficie); stroke-width: 1; } .vaga { fill: none; stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 3 3; } .fio { fill: none; stroke: var(--redox); stroke-width: 4; stroke-linejoin: round; } .velha { fill: none; stroke: var(--coordenacao); stroke-width: 2; opacity: 0.7; }</style>
