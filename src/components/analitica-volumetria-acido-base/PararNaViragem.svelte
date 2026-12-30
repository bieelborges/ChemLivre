<script lang="ts">
  // Cena 2: pingue um indicador, titule e pare quando a cor virar. Depois a curva mostra se a viragem caiu no salto.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Titulador from '../figura-viva/Titulador.svelte';
  import ContaGotas from '../figura-viva/ContaGotas.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { corDoIndicador, indicador, phEmVolume, volumeEmPh, sistemaFraco, sistemaHCl } from '../../lib/analitica-volumetria-acido-base';
  let { descricao }: { descricao: string } = $props();
  const A = [{ n: 'ácido acético 0,1 mol/L', s: sistemaFraco(4.757), c: 0.1, v0: 25, ct: 0.1, vq: 25 }, { n: 'HCl 0,0005 mol/L', s: sistemaHCl(), c: 0.0005, v0: 50, ct: 0.001, vq: 25 }];
  const IND = ['vermelho-de-metila', 'azul-de-bromotimol', 'fenolftaleina'].map(indicador), MAX = 40;
  let k = $state(0), i = $state<number | null>(null), v = $state(0), parou = $state(false), notas = $state<{ k: number; i: number; v: number }[]>([]);
  const a = $derived(A[k]!), pH = $derived(phEmVolume(a.s, a.c, a.v0, a.ct, v)), ind = $derived(i === null ? null : IND[i]!), cor = $derived(ind ? corDoIndicador(ind, pH) : null);
  const fx = linear(0, MAX, 30, 210), fy = linear(0, 14, 180, 14), tra = $derived(Array.from({ length: 201 }, (_, j) => (MAX * j) / 200).map((q) => `${fx(q).toFixed(1)},${fy(phEmVolume(a.s, a.c, a.v0, a.ct, q)).toFixed(1)}`).join(' '));
  const zera = () => { i = null; v = 0; parou = false; }, virou = $derived(ind ? pH > ind.faixa[0] : false);
  // volumes em que a faixa de viragem começa e termina
  const vf = $derived(ind ? ind.faixa.map((p) => volumeEmPh(a.s, a.c, a.v0, a.ct, p)) : [0, 0]), serve = $derived(Math.abs(vf[0]! - a.vq) < 0.13 && Math.abs(vf[1]! - a.vq) < 0.13);
  const daqui = $derived(notas.filter((n) => n.k === k));
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Parar na viragem">
  <div class="par">
    <svg viewBox="0 0 240 326" class="cena-svg" role="group" aria-label={descricao}>
      <Titulador x={84} {v} vMax={MAX} nome="NaOH" para={i === null || parou} cor={cor ? cor.hex : 'var(--destaque-suave)'} opaco={cor ? 0.25 + 0.7 * cor.opacidade : 0.6} aogotejar={(d) => (v = Math.min(MAX, v + d))} />
      <text x="84" y="318" text-anchor="middle" class="rot-b">{a.n}</text>
      {#if i === null}{#each IND as q, j (q.id)}{@const y = 52 + j * 62}<text x="196" y={y + 34} text-anchor="middle" class="rot">{q.nome.split(' ').pop()}</text><Peca casa={{ x: 196, y }} alvos={[{ id: 'e', x: 84, y: 262, nome: 'erlenmeyer' }]} raio={80} rotulo={q.nome} mostrarLugares={false} aoencaixar={() => (i = j)}>{#snippet children()}<ContaGotas cor={corDoIndicador(q, q.faixa[1] + 1).hex} />{/snippet}</Peca>{/each}
      {:else if cor}<circle cx="196" cy="250" r="26" fill={cor.hex} opacity={0.15 + 0.8 * cor.opacidade} /><circle cx="196" cy="250" r="26" class="lupa" /><text x="196" y="296" text-anchor="middle" class="rot">cor no frasco</text>{/if}
    </svg>
    <svg viewBox="0 0 230 212" class="grafico cena-svg" role="img" aria-label="A curva aparece depois que você para, com a faixa de viragem do indicador">
      <path d="M 30 8 V 180 H 214" class="eixo" />{#each [0, 7, 14] as p (p)}<text x="25" y={fy(p) + 4} text-anchor="end" class="rot">{p}</text>{/each}<text x="214" y="200" text-anchor="end" class="rot">mL</text><text x="36" y="16" class="rot">pH</text>
      {#if parou && ind}<rect x="30" y={fy(ind.faixa[1])} width="182" height={fy(ind.faixa[0]) - fy(ind.faixa[1])} class="fx" /><path d={`M ${fx(a.vq)} 180 V 14`} class="guia-c" /><polyline points={tra} class="curva-e" />{#each daqui as n, j (j)}<circle cx={fx(n.v)} cy={fy(phEmVolume(a.s, a.c, a.v0, a.ct, n.v))} r="5" class="ponto" />{/each}<text x={fx(a.vq) + 4} y="172" class="rot">equivalência</text>{:else}<text x="122" y="96" text-anchor="middle" class="rot">pare para ver a curva</text>{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if i === null}Pingue um dos indicadores no erlenmeyer. Você vai titular às cegas, só pela cor.
    {:else if parou}Você parou em {fmt(v)} mL; a equivalência é em {fmt(a.vq)}. {!virou ? `A cor ainda nem tinha virado: isso só começa em ${fmt(vf[0]!, 1)} mL.` : v > vf[1]! + 0.4 ? `Passou: a cor terminou de virar em ${fmt(vf[1]!, 1)} mL.` : serve ? `A viragem do indicador (${ind!.nome}) cabe no salto: ele serve.` : `Este indicador vira aos poucos, de ${fmt(vf[0]!, 1)} a ${fmt(vf[1]!, 1)} mL, fora do salto. Capricho na torneira não resolve.`}
    {:else if v < 0.3}Abra a torneira. Pare assim que a cor mudar de vez.
    {:else if virou}A cor está mudando. Pare quando achar que virou.
    {:else}Nada ainda…{/if}
  </p>
  <div class="linha">{#if i !== null && !parou && v > 0.3}<button type="button" class="recomecar" onclick={() => { parou = true; notas = [...notas, { k, i: i!, v }]; }}>Parei aqui</button>{/if}{#if parou}<button type="button" class="recomecar" onclick={zera}>Outro indicador</button>{/if}<button type="button" class="recomecar" onclick={() => { k = 1 - k; zera(); }}>Trocar a amostra</button></div>
</section>

<style>.lupa { fill: none; stroke: var(--texto); stroke-width: 2; } .fx { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 1; }</style>
