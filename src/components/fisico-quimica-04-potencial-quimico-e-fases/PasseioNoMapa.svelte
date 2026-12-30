<script lang="ts">
  // Cena 2: o ponto do mapa p–T é a alça; a janela da célula mostra a amostra naquele ponto. Por cima do ponto crítico, líquido vira gás sem ferver.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import Graos from './Graos.svelte';
  import { lim } from '../figura-viva/gesto';
  import { correr } from '../figura-viva/animar';
  import { ATM, faseEm, gerarDiagramaPT, temperaturaFusao, type ChaveSubstancia, type Fase, type PontoTp } from '../../lib/fisico-quimica-04-potencial-quimico-e-fases';
  import { enchimento, fasesNoTrecho, temFronteira } from '../../lib/fisico-quimica-04-figuras';
  import { fmt, linear, logaritmica, polilinha } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const E = {
    co2: { T: [150, 370], p: [1e4, 1e8], ini: { T: 170, p: ATM }, dT: 4, tT: [150, 200, 250, 300, 350], tp: [[1e4, '0,1'], [1e5, '1'], [1e6, '10'], [1e7, '100'], [1e8, '1000']], reg: [['sólido', 178, 6e6], ['líquido', 254, 1.6e7], ['gás', 290, 4e5], ['supercrítico', 338, 2.4e7]] },
    agua: { T: [150, 850], p: [1e2, 2e8], ini: { T: 250, p: ATM }, dT: 10, tT: [200, 400, 600, 800], tp: [[1e3, '0,01'], [1e5, '1'], [1e7, '100']], reg: [['sólido', 209, 1e7], ['líquido', 400, 1.5e7], ['gás', 520, 6e3], ['supercrítico', 752, 7e7]] },
  } as const;
  const NOME: Record<Fase, string> = { solido: 'sólido', liquido: 'líquido', gas: 'gás', supercritico: 'fluido supercrítico' }, PESO: Record<Fase, number> = { solido: 3, liquido: 2, supercritico: 1, gas: 0 };
  let c = $state<ChaveSubstancia>('co2'), q = $state<PontoTp>({ ...E.co2.ini }), rastro = $state.raw<PontoTp[]>([{ ...E.co2.ini }]);
  let antes = $state<Fase>('solido'), tr = $state(1), ultima = $state<Fase[]>([]), liso = false, proeza = $state(false), viuLiq = $state(false);
  const e = $derived(E[c]), fase = $derived(faseEm(c, q.T, q.p)), diag = $derived(gerarDiagramaPT(c)), cheio = $derived(enchimento(c, q.T, q.p));
  const fx = $derived(linear(e.T[0], e.T[1], 40, 270)), fy = $derived(logaritmica(e.p[0], e.p[1], 262, 20));
  const X = { a: 296, b: 386, t: 62, f: 242 };
  $effect(() => { if (tr < 1) return correr((dt) => (tr = Math.min(1, tr + dt * 1.3))); });
  function ir(n: PontoTp) {
    n = { T: lim(n.T, e.T[0] + 2, e.T[1] - 2), p: lim(n.p, e.p[0] * 1.1, e.p[1] / 1.1) };
    const seq = fasesNoTrecho(c, q, n);
    for (let i = 1; i < seq.length; i++) {
      const a = seq[i - 1]!, b = seq[i]!;
      if (temFronteira(a, b)) liso = false;
      if (b === 'liquido') { liso = true; viuLiq = true; }
      if (b === 'gas' && liso) { proeza = true; liso = false; }
      antes = a; tr = temFronteira(a, b) ? 0 : 1; ultima = [a, b];
    }
    q = n; const u = rastro[rastro.length - 1]!;
    if (Math.hypot(fx(n.T) - fx(u.T), fy(n.p) - fy(u.p)) > 3) rastro = [...rastro.slice(-160), n];
  }
  function trocar(k: ChaveSubstancia) { c = k; q = { ...E[k].ini }; rastro = [{ ...E[k].ini }]; ultima = []; tr = 1; liso = false; proeza = false; viuLiq = false; }
  const naTela = (y: number) => e.p[0] * (e.p[1] / e.p[0]) ** ((262 - y) / 242);
  // fronteira visível durante a troca: o mais denso fica embaixo
  const sobe = $derived(PESO[fase] > PESO[antes]), nivel = $derived(X.f - (sobe ? tr : 1 - tr) * (X.f - X.t)), baixo = $derived(sobe ? fase : antes), alto = $derived(sobe ? antes : fase);
  const fusao = $derived(Array.from({ length: 41 }, (_, i) => { const p = diag.triplo.p * (e.p[1] / diag.triplo.p) ** (i / 40); return `${fx(temperaturaFusao(c, p))},${fy(p)}`; }).filter((v) => +v.split(',')[0]! >= 40).join(' '));
  const passou = $derived(ultima.join('>'));
  const DITO: Record<string, string> = {
    'solido>gas': 'Sublimou: do sólido direto para o gás.', 'gas>solido': 'O gás virou cristal direto, sem líquido.', 'solido>liquido': 'Fundiu.', 'liquido>solido': 'Congelou.',
    'liquido>gas': 'Ferveu: o menisco desceu até o fundo.', 'gas>liquido': 'Condensou: o menisco subiu.', 'liquido>supercritico': 'Passou da temperatura crítica sem menisco nenhum: agora é fluido supercrítico.', 'gas>supercritico': 'O gás foi ficando denso, sem condensar: é fluido supercrítico.', 'supercritico>liquido': 'Esfriou até virar líquido, sem gota nem menisco.',
  };
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Passeio no diagrama de fases">
  <svg viewBox="0 0 400 344" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 40 14 V 262 H 274" class="eixo" /><text x="46" y="12" class="rot">p (bar, escala log)</text><text x="270" y="294" text-anchor="end" class="rot">T (K)</text>
    {#each e.tT as t (t)}<text x={fx(t)} y="278" text-anchor="middle" class="rot">{t}</text>{/each}{#each e.tp as [v, r] (v)}<text x="35" y={fy(v) + 4} text-anchor="end" class="rot">{r}</text>{/each}
    <path d={`M ${fx(diag.critico.T)} ${fy(e.p[1])} V ${fy(diag.critico.p)} H 270`} class="guia-c fraca" />
    <path d={`M 40 ${fy(ATM)} H 270`} class="guia-c" /><text x="268" y={fy(ATM) - 5} text-anchor="end" class="rot">1 atm</text>
    <polyline points={polilinha(diag.sublimacao.map((v) => ({ x: v.T, y: v.p })).filter((v) => v.y >= e.p[0] && v.x >= e.T[0]), fx, fy)} class="fr" /><polyline points={polilinha(diag.vaporizacao.map((v) => ({ x: v.T, y: v.p })), fx, fy)} class="fr" /><polyline points={fusao} class="fr" />
    {#each e.reg as [r, t, v] (r)}<text x={fx(t)} y={fy(v)} text-anchor="middle" class="rot">{r}</text>{/each}
    <circle cx={fx(diag.triplo.T)} cy={fy(diag.triplo.p)} r="4" class="no" /><circle cx={fx(diag.critico.T)} cy={fy(diag.critico.p)} r="4" class="no" />
    <polyline points={polilinha(rastro.map((v) => ({ x: v.T, y: v.p })), fx, fy)} class="rastro" />
    <!-- célula de aço com janela -->
    <rect x="284" y="50" width="114" height="204" rx="14" class="aco" /><rect x={X.a} y={X.t} width={X.b - X.a} height={X.f - X.t} class={`f-${fase}`} />
    {#if tr < 1}<rect x={X.a} y={nivel} width={X.b - X.a} height={X.f - nivel} class={`f-${baixo}`} /><rect x={X.a} y={X.t} width={X.b - X.a} height={nivel - X.t} class={`f-${alto}`} /><path d={`M ${X.a} ${nivel} H ${X.b}`} class="menisco" />{/if}
    {#key c}<Graos tipo={c} {fase} x0={X.a + 1} x1={X.b - 1} y0={X.t + 1} y1={X.f - 1} n={Math.round(cheio * 72)} total={72} r={c === 'agua' ? 5.4 : 6} colunas={6} aberta={c === 'agua'} agito={0.6 + (q.T - e.T[0]) / (e.T[1] - e.T[0])} />{/key}
    <rect x={X.a} y={X.t} width={X.b - X.a} height={X.f - X.t} rx="3" class="janela" />{#each [[290, 56], [392, 56], [290, 248], [392, 248]] as [a, b], i (i)}<circle cx={a} cy={b} r="2.600" class="paraf" />{/each}
    <text x="341" y="22" text-anchor="middle" class="rot-b">{NOME[fase]}</text><text x="341" y="40" text-anchor="middle" class="rot">{fmt(q.T, 0)} K, {fmt(q.p / 1e5, q.p < 1e5 ? 2 : q.p < 2e6 ? 1 : 0)} bar</text>
    <circle cx={fx(q.T)} cy={fy(q.p)} r="10" class="alca" />
    <Alca x={fx(q.T)} y={fy(q.p)} rotulo="Ponto da amostra no mapa: as setas mudam a temperatura. A pressão tem alça própria no eixo" min={e.T[0]} max={e.T[1]} valor={Math.round(q.T)} texto={`${Math.round(q.T)} kelvin, ${fmt(q.p / 1e5, 1)} bar, ${NOME[fase]}`} cursor="move" aomover={(v) => ir({ T: e.T[0] + ((v.x - 40) / 230) * (e.T[1] - e.T[0]), p: naTela(v.y) })} aoseta={(d) => ir({ T: q.T + d * e.dT, p: q.p })} />
    <Alca x={18} y={fy(q.p)} w={34} h={40} rotulo="Pressão da amostra" min={0} max={100} valor={Math.round(((262 - fy(q.p)) / 242) * 100)} texto={`${fmt(q.p / 1e5, 1)} bar, ${NOME[fase]}`} cursor="ns-resize" aomover={(v) => ir({ T: q.T, p: naTela(v.y) })} aoseta={(d) => ir({ T: q.T, p: naTela(fy(q.p) - d * 6) })} />
    <path d={`M 40 ${fy(q.p)} l -9 -6 v 12 Z`} class="ponto" />
    {#each ['co2', 'agua'] as k (k)}{#if k !== c}<text x="268" y="324" text-anchor="end" class="rot">trocar a amostra</text><Peca casa={{ x: 304, y: 316 }} alvos={[{ id: k, x: 341, y: 152, nome: 'célula' }]} raio={90} w={58} h={52} rotulo={k === 'agua' ? 'Frasco de água' : 'Frasco de CO₂'} aoencaixar={(id) => trocar(id as ChaveSubstancia)}>{#snippet children()}<path d="M -10 -22 H 10 V -14 Q 22 -10 22 0 V 18 Q 22 22 18 22 H -18 Q -22 22 -22 18 V 0 Q -22 -10 -10 -14 Z" class="frasco" /><text y="9" text-anchor="middle" class="bola-t">{k === 'agua' ? 'H₂O' : 'CO₂'}</text>{/snippet}</Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if proeza}Conseguiu: o líquido virou gás e nenhuma linha foi cruzada, então nada ferveu. {c === 'co2' ? 'Com a água dá para fazer o mesmo, só que bem mais quente.' : ''}
    {:else if !ultima.length && c === 'co2'}CO₂ sólido a 1 atm. Arraste o ponto para a direita, pela linha tracejada, até 300 K. Ele derrete?
    {:else if !ultima.length}Gelo a 1 atm. Arraste o ponto para a direita, pela linha tracejada, e conte as fronteiras.
    {:else}{DITO[passou] ?? ''} {!viuLiq ? 'A 1 atm não há líquido. Suba a pressão até achá-lo.' : fase === 'liquido' ? 'Desafio: leve este líquido até o gás sem ferver, contornando o ponto crítico.' : fase === 'supercritico' ? 'Agora baixe a pressão, sem cruzar a linha.' : 'Volte ao líquido e tente chegar ao gás sem cruzar nenhuma linha.'}{/if}
  </p>
</section>

<style>
  .fr { fill: none; stroke: var(--redox); stroke-width: 2.6; stroke-linejoin: round; } .fraca { opacity: 0.45; } .no { fill: var(--texto); }
  .rastro { fill: none; stroke: var(--destaque); stroke-width: 2.4; opacity: 0.5; stroke-linejoin: round; }
  .aco { fill: var(--borda); stroke: var(--texto); stroke-width: 2.4; } .paraf { fill: var(--texto-secundario); } .janela { fill: none; stroke: var(--texto); stroke-width: 2; }
  .f-solido { fill: var(--quimiometria-suave); } .f-liquido { fill: var(--destaque-suave); } .f-gas { fill: var(--superficie); } .f-supercritico { fill: var(--redox-suave); } .menisco { stroke: var(--destaque); stroke-width: 3; }
  .frasco { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; stroke-linejoin: round; }
</style>
