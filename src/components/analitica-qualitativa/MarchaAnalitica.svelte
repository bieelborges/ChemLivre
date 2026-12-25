<script lang="ts">
  // Âncora: pingar reagentes no tubo, levar o tubo turvo à centrífuga (o sólido vai para o frasco do grupo) e, no fim, à chama.
  // Cada coluna de baixo é um grupo: reagente em cima, frasco do sólido embaixo. O modelo puro decide o que precipita.
  import './estilo.css';
  import { CATIONS, REAGENTES, centrifugar, iniciarMarcha, ionDe, pingar, prontoParaChama, separou, sortearAmostra, type Cation, type Marcha, type Solido } from '../../lib/analitica-qualitativa';
  import { Arrasto } from './arrasto.svelte';
  import FrascoSvg from './FrascoSvg.svelte';
  import TuboSvg from './TuboSvg.svelte';
  import { cor, semMovimento } from './visual';
  let { descricao }: { descricao: string } = $props();

  const TODOS = CATIONS.map((c) => c.id);
  const col = (i: number) => 40 + i * 80;
  const TX = 196, TY = 14, CX = 326, CY = 78, FX = col(4), FY = 210;
  const INICIO = 'O tubo tem Ag⁺, Cu²⁺, Zn²⁺, Ba²⁺ e Na⁺. Por qual reagente você começa? Arraste um frasco até o tubo.';
  const arrasto = new Arrasto();
  let amostra = $state<Cation[]>(TODOS), secreta = $state(false), m = $state<Marcha>(iniciarMarcha(TODOS));
  let girando = $state(false), chama = $state<'sem' | 'amarela' | 'azul'>('sem'), marcados = $state<Cation[]>([]), msg = $state(INICIO);
  let gota = $state({ n: 0, cor: '' });
  let espera: ReturnType<typeof setTimeout> | undefined;
  $effect(() => () => clearTimeout(espera));

  const acertou = $derived(chama !== 'sem' && marcados.length === amostra.length && marcados.every((c) => amostra.includes(c)));
  const oculto = $derived(secreta && !acertou);
  const nome = (s: Solido[]) => (oculto ? `sólido ${[...new Set(s.map((x) => x.cor))].join(' e ')}` : s.map((x) => `${x.formula} (${x.cor})`).join(', '));

  function nova(incognita: boolean) {
    clearTimeout(espera);
    girando = false; chama = 'sem'; marcados = []; secreta = incognita;
    amostra = incognita ? sortearAmostra() : TODOS;
    m = iniciarMarcha(amostra);
    msg = incognita ? 'Amostra incógnita: de dois a quatro dos cinco cátions. Faça a marcha e marque abaixo os que você encontrou.' : INICIO;
  }
  function soltarReagente(id: string) {
    if (girando) return;
    const r = REAGENTES.find((x) => x.id === id)!;
    const n = pingar(m, id);
    if (!n) { msg = m.suspenso.length ? 'O tubo está turvo. Leve-o à centrífuga antes de pingar outro reagente.' : 'Este reagente já foi usado: o líquido não tem mais nada que ele precipite.'; return; }
    m = n; chama = 'sem'; gota = { n: gota.n + 1, cor: cor('agua') };
    if (!n.suspenso.length) msg = `${r.rotulo} (${r.sub}): o tubo continuou límpido. Nada do Grupo ${r.grupo} nesta solução.`;
    else if (n.suspenso.length === 1) msg = `Turvou: ${nome(n.suspenso)}. Leve o tubo à centrífuga.`;
    else msg = oculto ? `Turvou: ${nome(n.suspenso)}. Leve o tubo à centrífuga.` : `Caíram ${n.suspenso.length} sólidos juntos: ${nome(n.suspenso)}. Este reagente veio cedo demais e não separa mais esses cátions.`;
  }
  function centrifuga() {
    if (girando) return;
    if (!m.suspenso.length) { msg = 'O tubo está límpido: não há sólido para a centrífuga separar.'; return; }
    girando = true;
    const fim = () => {
      const antes = m, n = centrifugar(m)!;
      const r = REAGENTES.find((x) => x.id === antes.reagente)!;
      m = n; girando = false;
      const mistura = !oculto && antes.suspenso.length > 1;
      msg = `O sólido foi para o frasco do Grupo ${r.grupo}${mistura ? ', misturado' : ''}. ${prontoParaChama(n) ? 'Só falta a chama: leve o tubo até o bico.' : oculto ? 'O líquido segue para o próximo reagente.' : `No líquido ficou ${n.liquido.map(ionDe).join(', ')}.`}`;
    };
    if (semMovimento()) fim(); else espera = setTimeout(fim, 1100);
  }
  function queimar() {
    if (girando) return;
    if (!prontoParaChama(m)) { msg = 'Deixe a chama para o fim: ela só identifica o que sobrou depois dos quatro reagentes de grupo.'; return; }
    const sodio = m.liquido.includes('Na');
    chama = sodio ? 'amarela' : 'azul';
    const fecho = secreta ? ' Marque os cátions que você encontrou.' : separou(m) ? ' Marcha completa: um cátion em cada etapa.' : ' Mas há frascos com sólidos misturados: recomece pela amostra e tente outra ordem.';
    msg = (sodio ? 'Chama amarela: Na⁺ no líquido final.' : 'A chama não mudou: não há Na⁺ no líquido final.') + fecho;
  }
  function tuboEnter() {
    if (m.suspenso.length) centrifuga(); else if (prontoParaChama(m)) queimar(); else msg = 'O tubo está límpido. Pingue um reagente de grupo que ainda não foi usado.';
  }
  const sobre = (x: number, y: number) => (Math.abs(x - CX) < 56 && y < 150 ? 'centrifuga' : Math.abs(x - FX) < 44 && y > 165 ? 'chama' : null);
  const alvoTubo = $derived(arrasto.id === 'tubo' ? sobre(TX + arrasto.dx, TY + 60 + arrasto.dy) : null);
  const noTubo = (x: number, y: number) => Math.abs(x - TX) < 44 && y < 165;
  function soltarTubo() {
    const s = arrasto.soltar();
    if (!s) return;
    if (Math.hypot(s.dx, s.dy) < 4) return tuboEnter();
    const a = sobre(TX + s.dx, TY + 60 + s.dy);
    if (a === 'centrifuga') centrifuga(); else if (a === 'chama') queimar();
  }
  function marcar(c: Cation) {
    if (!secreta || acertou) return;
    marcados = marcados.includes(c) ? marcados.filter((x) => x !== c) : [...marcados, c];
    if (chama === 'sem') return;
    const certo = marcados.length === amostra.length && marcados.every((x) => amostra.includes(x));
    msg = certo ? `Certo: a amostra tinha ${amostra.map(ionDe).join(', ')}.${separou(m) ? '' : ' Mas a ordem usada misturou sólidos: numa amostra real, faltaria separá-los.'}` : 'Ainda não bate com os frascos e a chama. Reveja o que apareceu em cada grupo.';
  }
</script>

<section role="group" class="aq" data-area="acidos" aria-label="Marcha analítica dos cátions">
  <svg viewBox="0 0 400 346" role="group" aria-label={descricao}>
    <!-- centrífuga -->
    {#if alvoTubo === 'centrifuga'}<rect x={CX - 56} y="18" width="112" height="118" rx="12" class="alvo" />{/if}
    <path d={`M ${CX - 48} ${CY} V 118 Q ${CX - 48} 126 ${CX - 40} 126 H ${CX + 40} Q ${CX + 48} 126 ${CX + 48} 118 V ${CY} Z`} class="metal" />
    <ellipse cx={CX} cy={CY} rx="48" ry="17" class="metal" />
    <ellipse cx={CX} cy={CY} rx="39" ry="12.5" style="fill: var(--texto-secundario)" />
    <g style={`transform: translate(${CX}px, ${CY}px) scale(1, 0.32)`}>
      <g class:girando>
        {#each [0, 60, 120, 180, 240, 300] as a (a)}<g transform={`rotate(${a})`}><rect x="12" y="-4.5" width="20" height="9" rx="4" style={`fill:${girando && a === 0 ? cor(m.suspenso[0]?.cor ?? 'branco') : 'var(--superficie)'}; stroke: var(--texto)`} /></g>{/each}
        <circle r="7" style="fill: var(--superficie); stroke: var(--texto)" />
      </g>
    </g>
    <text x={CX} y="114" text-anchor="middle" class="rb">centrífuga</text>

    <!-- bico de Bunsen: Grupo V -->
    {#if alvoTubo === 'chama'}<rect x={FX - 37} y="168" width="74" height="128" rx="10" class="alvo" />{/if}
    <path d={`M ${FX - 20} 292 H ${FX + 20} L ${FX + 15} 284 H ${FX - 15} Z`} class="metal" /><rect x={FX - 5} y="256" width="10" height="29" class="metal" />
    <path d={`M ${FX} 176 C ${FX + 8} 200 ${FX + 18} 216 ${FX + 16} 236 C ${FX + 14} 250 ${FX + 7} 255 ${FX} 255 C ${FX - 7} 255 ${FX - 14} 250 ${FX - 16} 236 C ${FX - 18} 216 ${FX - 8} 200 ${FX} 176 Z`} class="fogo" class:amarela={chama === 'amarela'} />
    <path d={`M ${FX} ${FY + 6} C ${FX + 7} ${FY + 22} ${FX + 8} ${FY + 42} ${FX} ${FY + 42} C ${FX - 8} ${FY + 42} ${FX - 7} ${FY + 22} ${FX} ${FY + 6} Z`} class="cone" />
    <text x={FX} y="323" text-anchor="middle" class="rb">Grupo V</text>
    <text x={FX} y="337" text-anchor="middle" class="r">{chama === 'amarela' ? 'amarela' : chama === 'azul' ? 'sem cor' : 'chama'}</text>

    <!-- frascos dos grupos, um por reagente -->
    {#each REAGENTES as r, i (r.id)}
      {@const f = m.frascos[r.id]}
      <path d={`M ${col(i) - 14} 272 V 303 Q ${col(i) - 14} 307 ${col(i) - 10} 307 H ${col(i) + 10} Q ${col(i) + 14} 307 ${col(i) + 14} 303 V 272 Z`} class="vidro" />
      {#each f ?? [] as s, k (s.cation)}
        <rect x={col(i) - 12.5} y={305.5 - 7 * (k + 1)} width="25" height="7" class="solido" style={`fill:${cor(s.cor)}`} />
      {/each}
      <text x={col(i)} y="323" text-anchor="middle" class="rb">Grupo {r.grupo}</text>
      <text x={col(i)} y="337" text-anchor="middle" class="r">{!f ? '' : f.length === 0 ? 'sem sólido' : f.length > 1 && !oculto ? `${f.length} misturados` : oculto ? [...new Set(f.map((s) => s.cor))].join(' e ') : f[0].formula.startsWith('carb') ? 'Cu, básico' : f[0].formula}</text>
    {/each}

    <!-- amostras -->
    <FrascoSvg id="am-0" x={36} y={36} rotulo="mistura" sub="conhecida" tipo="amostra" liquido="azul-claro" larguraToque={62} {arrasto} aria="Mistura conhecida: arraste até o tubo, ou Enter, para recomeçar" onsoltar={(x, y) => { if (noTubo(x, y)) nova(false); }} onativar={() => nova(false)} />
    <FrascoSvg id="am-1" x={104} y={36} rotulo="amostra" sub="incógnita" tipo="amostra" larguraToque={62} {arrasto} aria="Amostra incógnita: arraste até o tubo, ou Enter, para começar" onsoltar={(x, y) => { if (noTubo(x, y)) nova(true); }} onativar={() => nova(true)} />

    <!-- reagentes de grupo -->
    {#each REAGENTES as r, i (r.id)}
      <FrascoSvg id={r.id} x={col(i)} y={186} rotulo={r.rotulo} sub={r.sub} larguraToque={64} usado={r.id in m.frascos} {arrasto} aria={`${r.rotulo}, ${r.sub}, reagente do Grupo ${r.grupo}: arraste até o tubo ou Enter`}
        onsoltar={(x, y) => { if (noTubo(x, y)) soltarReagente(r.id); }} onativar={() => soltarReagente(r.id)} />
    {/each}

    <!-- tubo de trabalho, por cima de tudo -->
    {#if !girando}
      {#if arrasto.id && arrasto.id !== 'tubo'}<rect x={TX - 26} y={TY - 6} width="52" height="138" rx="10" class="alvo" />{/if}
      <g class:volta={arrasto.id !== 'tubo'} style:transform={arrasto.de('tubo')}>
        <TuboSvg x={TX} y={TY} w={36} h={122} liquido={m.liquido.includes('Cu') ? 'azul-claro' : 'agua'} nivel={0.72} turvo={m.suspenso.length > 0} solidos={m.suspenso.map((s) => ({ cor: s.cor, quanto: 0 }))} />
      </g>
      {#if gota.n}{#key gota.n}<circle cx={TX} cy={TY + 22} r="4" class="gota" style={`fill:${gota.cor}; stroke: var(--texto)`} />{/key}{/if}
      <rect x={TX - 30} y={TY - 4} width="60" height="132" class="toque" class:preso={arrasto.id === 'tubo'} role="button" tabindex="0"
        aria-label={m.suspenso.length ? 'Tubo turvo: arraste até a centrífuga ou Enter' : 'Tubo límpido: no fim da marcha, arraste até a chama ou Enter'}
        onpointerdown={(e) => arrasto.pegar('tubo', e)} onpointermove={(e) => arrasto.mover(e)} onpointerup={soltarTubo} onpointercancel={() => arrasto.soltar()}
        onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tuboEnter(); } }} />
    {/if}
    <text x={TX} y="151" text-anchor="middle" class="r">{girando ? 'na centrífuga' : m.suspenso.length ? 'turvo' : 'límpido'}</text>
  </svg>

  <div class="caderno">
    <span id="aq-caderno">Na amostra:</span>
    <div class="ions" role="group" aria-labelledby="aq-caderno">
      {#each CATIONS as c (c.id)}
        <button type="button" class:marcado={!secreta || marcados.includes(c.id)} aria-pressed={!secreta || marcados.includes(c.id)} disabled={!secreta} onclick={() => marcar(c.id)}>{c.ion}</button>
      {/each}
    </div>
  </div>
  <p class="msg" role="status" aria-live="polite">{msg}</p>
</section>

<style>
  .girando { animation: gira 0.28s linear infinite; }
  @keyframes gira { to { transform: rotate(360deg); } }
  .fogo { fill: var(--destaque); fill-opacity: 0.28; stroke: var(--texto-secundario); stroke-width: 1; }
  .fogo.amarela { fill: var(--aq-amarelo); fill-opacity: 1; }
  .cone { fill: var(--destaque); fill-opacity: 0.55; }
  .caderno { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--espaco-2); font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .ions { display: flex; gap: 4px; }
  .ions button { min-width: 48px; min-height: 44px; padding: 0 6px; border: 0; border-bottom: 3px solid var(--borda); background: none; color: var(--texto-secundario); font: 600 var(--tamanho-rotulo) var(--fonte-texto); cursor: pointer; }
  .ions button.marcado { color: var(--texto); border-bottom-color: var(--area); }
  .ions button:disabled { cursor: default; }
  .ions button:focus-visible { outline: 2px solid var(--destaque); outline-offset: 2px; }
</style>
