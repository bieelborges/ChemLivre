<script lang="ts">
  // Cena 1 (âncora): o OH do C5 vai até o C1. A face de chegada decide α ou β; a mesma figura passa de Fischer a Haworth e a cadeira.
  import { Tween } from 'svelte/motion';
  import { cubicInOut } from 'svelte/easing';
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim, semMovimento } from '../figura-viva/gesto';
  let { descricao }: { descricao: string } = $props();

  type P = [number, number];
  type Forma = null | 'a' | 'b';
  const K = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'H2', 'H3', 'H4', 'H5', 'ka', 'kb', 'kc'] as const;
  const meio = (a: P, b: P, t = 0.5): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  function molde(v: number, f: Forma): Record<string, P> {
    let m: Record<string, P>;
    if (v === 0) {
      const c = (i: number): P => [170, 36 + 42 * (i - 1)], d = (i: number): P => [216, c(i)[1]], e = (i: number): P => [124, c(i)[1]], hd = (i: number): P => [196, c(i)[1]], he = (i: number): P => [144, c(i)[1]];
      m = { C1: c(1), C2: c(2), C3: c(3), C4: c(4), C5: c(5), C6: c(6), O1: f === 'a' ? d(1) : f === 'b' ? e(1) : [204, 14], O2: d(2), O3: e(3), O4: d(4), O5: f ? [268, 120] : d(5), O6: d(6), H2: he(2), H3: hd(3), H4: he(4), H5: he(5) };
      if (f) return { ...m, ka: [170, 10], kb: [268, 10], kc: [268, 204] };
    } else if (v === 1) {
      m = { C1: f ? [272, 130] : [288, 142], C2: f ? [226, 174] : [234, 178], C3: [134, 174], C4: [88, 130], C5: [134, 86], C6: [134, 44], O1: f === 'a' ? [272, 172] : f === 'b' ? [272, 88] : [326, 118], O2: [f ? 226 : 234, f ? 216 : 220], O3: [134, 132], O4: [88, 172], O5: f ? [226, 86] : [178, 66], O6: [92, 26], H2: [f ? 226 : 234, 152], H3: [134, 198], H4: [88, 106], H5: [134, 108] };
    } else {
      // cadeira ⁴C₁: C4 para cima, C1 para baixo, alternando
      const at = (g: number, alto: number): P => [180 + 104 * Math.cos((g * Math.PI) / 180), 130 + 38 * Math.sin((g * Math.PI) / 180) - alto * 15];
      const eq = (g: number, alto: number, r = 46): P => { const q = at(g, alto); return [q[0] + r * Math.cos((g * Math.PI) / 180), q[1] + r * 0.42 * Math.sin((g * Math.PI) / 180) + alto * 10]; };
      const ax = (g: number, alto: number, r = 40): P => { const q = at(g, alto); return [q[0], q[1] - alto * r]; };
      m = { C1: at(0, -1), C2: at(60, 1), C3: at(120, -1), C4: at(180, 1), C5: at(240, -1), O5: at(300, 1), C6: eq(240, -1, 58), O6: [84, 44], O1: f === 'b' ? eq(0, -1) : ax(0, -1), O2: eq(60, 1, 62), O3: eq(120, -1, 72), O4: eq(180, 1), H2: ax(60, 1, 26), H3: ax(120, -1, 26), H4: ax(180, 1, 26), H5: ax(240, -1, 26) };
    }
    return { ...m, ka: meio(m.C1, m.O5, 0.33), kb: meio(m.C1, m.O5, 0.66), kc: meio(m.C5, m.O5) };
  }
  let v = $state(0), forma = $state<Forma>(null), palpite = $state<Forma>(null), aviso = $state(''), vista = $state(0);
  let puxa = $state<{ k: string; x: number; y: number } | null>(null);
  const alvo = $derived(molde(v, forma));
  const plano = (m: Record<string, P>) => K.flatMap((k) => m[k]);
  const tw = new Tween(plano(molde(0, null)), { duration: 650, easing: cubicInOut });
  const ir = () => tw.set(plano(molde(v, forma)), { duration: semMovimento() ? 0 : 650 });
  const p = $derived(Object.fromEntries(K.map((k, i) => [k, puxa?.k === k ? [puxa.x, puxa.y] : [tw.current[2 * i], tw.current[2 * i + 1]]])) as Record<string, P>);
  const L = (...ks: string[]) => 'M ' + ks.map((k) => p[k].join(' ')).join(' L ');

  function ver(n: number) { n = lim(n, 0, 2); if (n === 2 && !forma) { aviso = 'A cadeira só existe com o anel fechado. Leve o OH do C5 até o C1.'; n = 1; } else if (n !== v) aviso = ''; vista = n; if (n !== v) { v = n; ir(); } }
  function mexe(k: string, q: { x: number; y: number } | null) { puxa = q ? { k, ...q } : null; if (q && !forma && v === 0) { v = 1; vista = 1; ir(); } }
  function fechar(face: string) {
    if (!palpite) { aviso = 'Primeiro o palpite: leve a etiqueta “OH do C1” para cima ou para baixo do C1.'; return; }
    forma = face === 'cima' ? 'a' : 'b'; v = vista = 1; aviso = ''; ir();
  }
  function abrir() { forma = null; palpite = null; v = vista = 1; aviso = 'O anel abriu e o C1 voltou a ser aldeído, plano: o OH pode chegar de novo por qualquer face.'; ir(); }
  function recomecar() { forma = null; palpite = null; v = vista = 0; aviso = ''; ir(); }
  const FACES = [{ id: 'cima', x: 288, y: 100, nome: 'C1, pela face de cima' }, { id: 'baixo', x: 288, y: 186, nome: 'C1, pela face de baixo' }];
  const pc = (k: string) => ({ x: alvo[k][0], y: alvo[k][1] });
  const COR: Record<string, string> = { C1: 'var(--destaque)', C2: 'var(--texto-secundario)', C3: 'var(--texto-secundario)', C4: 'var(--texto-secundario)', C5: 'var(--redox)', C6: 'var(--acidos)' };
  const VX = [70, 180, 290];
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Fechar o anel da glicose">
  <svg viewBox="0 0 400 338" class="cena-svg" role="group" aria-label={descricao}>
    <!-- hidrogênios, só o traço -->
    <path d={`${L('C2', 'H2')} ${L('C3', 'H3')} ${L('C4', 'H4')} ${L('C5', 'H5')}`} class="h" />
    <path d={`${L('C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'O6')} ${L('C2', 'O2')} ${L('C3', 'O3')} ${L('C4', 'O4')} ${L('C5', 'kc', 'O5')}`} class="lig" />
    {#if forma}<path d={L('C1', 'ka', 'kb', 'O5')} class="lig nova" /><path d={L('C1', 'O1')} class="lig anom" class:beta={forma === 'b'} />
    {:else}{@const n = Math.hypot(p.O1[0] - p.C1[0], p.O1[1] - p.C1[1]) || 1}{@const a = (-(p.O1[1] - p.C1[1]) / n) * 3}{@const b = ((p.O1[0] - p.C1[0]) / n) * 3}
      <path d={`M ${p.C1[0] + a} ${p.C1[1] + b} L ${p.O1[0] + a} ${p.O1[1] + b} M ${p.C1[0] - a} ${p.C1[1] - b} L ${p.O1[0] - a} ${p.O1[1] - b}`} class="lig" />{/if}
    {#if v > 0}<path d={L('C1', 'C2', 'C3', 'C4')} class="frente" />{/if}
    {#each ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'] as c (c)}<circle cx={p[c][0]} cy={p[c][1]} r="10.500" style={`fill:${COR[c]}`} class="c" /><text x={p[c][0]} y={p[c][1] + 4} text-anchor="middle" class="num">{c[1]}</text>{/each}
    {#each ['O2', 'O3', 'O4', 'O6'] as o (o)}{#if puxa?.k !== o}<circle cx={p[o][0]} cy={p[o][1]} r="11" class="fundo" /><text x={p[o][0]} y={p[o][1] + 4} text-anchor="middle" class="ox">OH</text>{/if}{/each}
    <circle cx={p.O1[0]} cy={p.O1[1]} r="11" class="fundo" /><text x={p.O1[0]} y={p.O1[1] + 4.500} text-anchor="middle" class="ox grande" class:alfa={forma === 'a'} class:beta={forma === 'b'}>{forma ? 'OH' : 'O'}</text>
    {#if forma && v}<text x={v === 2 && forma === 'b' ? 372 : p.O1[0] + 26} y={p.O1[1] + (v === 2 && forma === 'b' ? 5 : 7)} text-anchor="middle" class="grego" class:beta={forma === 'b'}>{forma === 'a' ? 'α' : 'β'}</text>{/if}
    {#if palpite && !forma && v}<g class="fantasma"><circle cx="312" cy={palpite === 'a' ? 188 : 88} r="14" /><text x="312" y={palpite === 'a' ? 192 : 92} text-anchor="middle" class="ox">OH</text></g><text x="332" y={palpite === 'a' ? 192 : 92} class="rot">palpite</text>{/if}

    <!-- giro da figura: Fischer, Haworth, cadeira -->
    <path d={`M ${VX[0]} 298 H ${VX[2]}`} class="trilho" />{#each VX as x, i (i)}<circle cx={x} cy="298" r="4" class="parada" /><text {x} y="326" text-anchor="middle" class={v === i ? 'rot-b' : 'rot'}>{['Fischer', 'Haworth', 'cadeira'][i]}</text>{/each}
    <circle cx={VX[0] + vista * 110} cy="298" r="11" class="alca" />
    <Alca x={VX[0] + vista * 110} y={298} rotulo="Vista da molécula" min={0} max={2} valor={v} texto={['Fischer', 'Haworth', 'cadeira'][v]} cursor="ew-resize"
      aomover={(q) => { vista = lim((q.x - VX[0]) / 110, 0, 2); const n = Math.round(vista); if (n !== v && !(n === 2 && !forma)) { v = n; aviso = ''; ir(); } }} aoseta={(d) => ver(v + d)} aosoltar={() => ver(Math.round(vista))} />

    {#if !forma}
      {#if !palpite}<Peca casa={{ x: 352, y: 240 }} w={76} h={46} raio={48} alvos={[{ id: 'b', x: 312, y: 88, nome: 'para cima do C1' }, { id: 'a', x: 312, y: 188, nome: 'para baixo do C1' }]} rotulo="Etiqueta de palpite: lado do OH do C1" aomover={(q) => { if (q && v === 0) ver(1); }} aoencaixar={(id) => { palpite = id as Forma; aviso = ''; }}><rect x="-36" y="-14" width="72" height="28" rx="14" class="etiq" /><text y="4" text-anchor="middle" class="etiq-t">OH do C1</text></Peca>{/if}
      {#each [['O2', 'O OH do C2 está perto demais: fecharia um anel de três átomos, muito tenso. Tente o do C5.'], ['O6', 'O OH do C6 alcança, mas daria um anel de sete átomos, menos estável que o de seis. Tente o do C5.']] as [o, razao] (o)}
        <Peca casa={pc(o)} w={44} h={44} alvos={FACES} rotulo={`OH do C${o[1]}`} aomover={(q) => mexe(o, q)} aoencaixar={() => (aviso = razao)}><circle r="11" class="fundo" /><text y="4" text-anchor="middle" class="ox">OH</text></Peca>
      {/each}
      <Peca casa={pc('O5')} alvos={FACES} raio={42} rotulo="OH do C5" aomover={(q) => mexe('O5', q)} aoencaixar={fechar}><circle r="14" class="vivo-o" /><text y="4.500" text-anchor="middle" class="ox grande">OH</text></Peca>
    {:else if v}
      <Peca casa={pc('O5')} alvos={[{ id: 'abrir', x: 186, y: 40, nome: 'longe do C1' }]} raio={46} rotulo="O do anel, para abrir" aomover={(q) => (puxa = q ? { k: 'O5', ...q } : null)} aoencaixar={abrir}><circle r="13" class="vivo-o" /><text y="4.500" text-anchor="middle" class="ox grande">O</text></Peca>
    {:else}<circle cx={p.O5[0]} cy={p.O5[1]} r="11" class="fundo" /><text x={p.O5[0]} y={p.O5[1] + 4} text-anchor="middle" class="ox grande">O</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !forma && !palpite}A glicose aberta tem um aldeído no C1. Se o OH do C5 chegar por cima do C1, para onde vai o OH novo? Leve a etiqueta ao seu palpite.
    {:else if !forma}Agora puxe o OH do C5 até o C1, por cima ou por baixo.
    {:else if v === 1}O OH do C5 chegou por {forma === 'a' ? 'cima' : 'baixo'} e empurrou o oxigênio do C1 para {forma === 'a' ? 'baixo: é a α' : 'cima: é a β'}-D-glicose. {palpite === forma ? 'Seu palpite bateu.' : 'Seu palpite era o outro lado.'} Gire a vista, ou puxe o O do anel para abrir.
    {:else if v === 2}{forma === 'b' ? 'Na β, todos os grupos grandes ficam para os lados, no equador, onde sobra espaço. É a forma mais estável.' : 'Na α, o OH do C1 fica em pé, no eixo, mais apertado. Os outros grupos estão no equador.'}
    {:else}Na projeção de Fischer, o anel vira uma ligação comprida. O OH do C1 está à {forma === 'a' ? 'direita, e direita vira “para baixo” no anel' : 'esquerda, e esquerda vira “para cima” no anel'}.{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .h { stroke: var(--texto-secundario); stroke-width: 1.4; opacity: 0.6; }
  .lig { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-linejoin: round; }
  .nova { stroke: var(--destaque); stroke-width: 2.8; }
  .anom { stroke: var(--redox); stroke-width: 3; } .anom.beta { stroke: var(--quimiometria); }
  .frente { fill: none; stroke: var(--texto); stroke-width: 5; stroke-linejoin: round; stroke-linecap: round; }
  .c { stroke: var(--superficie); stroke-width: 1.4; } .num { font-size: 12px; font-weight: 700; fill: var(--superficie); pointer-events: none; }
  .fundo { fill: var(--superficie); } .ox { font-size: 12px; font-weight: 700; fill: var(--erro); pointer-events: none; } .grande { font-size: 14px; }
  .alfa { fill: var(--redox); } .ox.beta { fill: var(--quimiometria); }
  .grego { font-size: 22px; font-weight: 700; fill: var(--redox); } .grego.beta { fill: var(--quimiometria); }
  .vivo-o { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2.4; }
  .fantasma circle { fill: none; stroke: var(--destaque); stroke-width: 1.8; stroke-dasharray: 4 3; }
  .trilho { stroke: var(--borda); stroke-width: 6; stroke-linecap: round; } .parada { fill: var(--texto-secundario); }
  .etiq { fill: var(--destaque); } .etiq-t { font-size: 12px; font-weight: 700; fill: var(--superficie); pointer-events: none; }
</style>
