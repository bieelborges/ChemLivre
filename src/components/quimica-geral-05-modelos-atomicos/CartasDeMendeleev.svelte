<script lang="ts">
  // Cena 6: os elementos em fila de massa formam uma fita. O aluno escolhe onde ela dobra e abre vagas até as colunas
  // terem o mesmo número de ganchos (hidrogênios que cada um prende). Depois prevê a massa do elemento que falta.
  import './estilo.css';
  import { colunasIguais, dados, dobrar, elemento } from '../../lib/quimica-geral-05-modelos-atomicos';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { lim, noSvg, seta } from './gesto';
  let { descricao }: { descricao: string } = $props();

  const LC = 42, HC = 46, X0 = 8, Y0 = 12;
  let larg = $state(9), vagas = $state(0), chute = $state<number | null>(null), virou = $state(false);
  let svg: SVGSVGElement | undefined = $state();
  let modo: 'dobra' | 'vaga' | 'massa' | null = null, ini = { x: 0, v: 0 };
  const casas = $derived(dobrar(larg, vagas));
  const iguais = $derived(colunasIguais(casas, larg));
  const certo = $derived(larg === 7 && vagas === 2);
  const as = $derived(casas.find((c) => c.carta?.simbolo === 'As')!);
  const xy = (c: { linha: number; coluna: number }) => ({ x: X0 + c.coluna * LC, y: Y0 + c.linha * HC });
  const linhasFita = $derived(Math.max(...casas.map((c) => c.linha)) + 1);
  const BLOCO: Record<string, string> = { s: 'bs', p: 'bp' };

  // régua da massa que falta: do Ca ao As
  const m0 = elemento('Ca').massa_atomica, m1 = elemento('As').massa_atomica, RX0 = 40, RX1 = 360, RY = 216;
  const xm = (m: number) => RX0 + ((m - m0) / (m1 - m0)) * (RX1 - RX0);
  const ge = elemento('Ge');

  function pegar(m: typeof modo, e: PointerEvent) { if (!svg) return; modo = m; svg.setPointerCapture(e.pointerId); e.preventDefault(); ini = { x: noSvg(svg, e).x, v: vagas }; mover(e); }
  function mover(e: PointerEvent) {
    if (!modo || !svg) return;
    const x = noSvg(svg, e).x;
    if (modo === 'dobra') poeLarg(Math.round((x - X0) / LC));
    else if (modo === 'vaga') poeVagas(ini.v + Math.round((x - ini.x) / LC));
    else poeMassa(m0 + ((x - RX0) / (RX1 - RX0)) * (m1 - m0));
  }
  const poeLarg = (v: number) => { larg = lim(v, 5, 9); };
  const poeVagas = (v: number) => { vagas = lim(v, 0, 3); };
  const poeMassa = (v: number) => { if (!virou) chute = Math.round(lim(v, m0, m1)); };
</script>

<section role="group" class="bloco qg5" aria-label="Fita de elementos">
  <svg bind:this={svg} viewBox="0 0 400 252" class="cena-svg" role="group" aria-label={descricao} onpointermove={mover} onpointerup={() => (modo = null)} onpointercancel={() => (modo = null)}>
    <!-- fio que une as colunas iguais -->
    {#each iguais as c (c)}<rect x={X0 + c * LC + 1} y={Y0 - 5} width={LC - 4} height={linhasFita * HC + 4} rx="6" class="fio" />{/each}

    {#each casas as c, k (c.carta?.simbolo ?? `vaga-${k}`)}
      {@const p = xy(c)}
      <g class="carta" style={`transform:translate(${p.x}px,${p.y}px)`}>
        {#if c.carta}
          {@const e = elemento(c.carta.simbolo)}
          <rect x="3" y="0" width={LC - 8} height="32" rx="4" class={`papel ${certo ? BLOCO[e.bloco] : ''}`} />
          <text x={(LC - 2) / 2} y="15" text-anchor="middle" class="simb">{e.simbolo}</text>
          <text x={(LC - 2) / 2} y="27" text-anchor="middle" class="massa">{fmt(e.massa_atomica, 0)}</text>
          {#each Array(c.carta.ligacoes) as _, g (g)}<path d={`M ${(LC - 2) / 2 + (g - (c.carta.ligacoes - 1) / 2) * 7} 32 v 4 a 2 2 0 0 0 4 0`} class="gancho" />{/each}
        {:else}
          <rect x="3" y="0" width={LC - 8} height="32" rx="4" class="vaga" />
          {@const nome = virou && certo ? dados.fita_mendeleev.vagas[k - 16] : ''}
          <text x={(LC - 2) / 2} y={nome ? 15 : 21} text-anchor="middle" class="simb">{nome || '?'}</text>
          {#if nome}<text x={(LC - 2) / 2} y="27" text-anchor="middle" class="massa">{fmt(elemento(nome).massa_atomica, 0)}</text>{/if}
        {/if}
      </g>
    {/each}

    <!-- borda onde a fita dobra -->
    <line x1={X0 + larg * LC + 2} y1={Y0 - 6} x2={X0 + larg * LC + 2} y2={Y0 + linhasFita * HC} class="borda" />
    <circle cx={X0 + larg * LC + 2} cy={Y0 + 16} r="9" class="alca" />

    <!-- massa que falta -->
    {#if certo}
      <text x={RX0} y={RY - 22} class="rot-b">{virou ? 'Germânio' : 'Massa do vizinho de baixo do silício?'}</text>
      <line x1={RX0} y1={RY} x2={RX1} y2={RY} class="regua" />
      <text x={RX0} y={RY + 22} text-anchor="middle" class="rot">Ca {fmt(m0, 0)}</text><text x={RX1} y={RY + 22} text-anchor="middle" class="rot">As {fmt(m1, 0)}</text>
      {#if virou}<line x1={xm(ge.massa_atomica)} y1={RY - 12} x2={xm(ge.massa_atomica)} y2={RY + 12} class="real" /><text x={xm(ge.massa_atomica)} y={RY - 16} text-anchor="middle" class="rot-b">{fmt(ge.massa_atomica, 1)}</text>{/if}
      <circle cx={xm(chute ?? 57)} cy={RY} r="9" class="alca" class:vazia={chute === null} />
      {#if !virou}<rect x={xm(chute ?? 57) - 26} y={RY - 24} width="52" height="48" class="toque" role="slider" tabindex="0" aria-label="Previsão da massa que falta (setas, Enter confere)" aria-valuemin={Math.round(m0)} aria-valuemax={Math.round(m1)} aria-valuenow={chute ?? 57} aria-valuetext={chute === null ? 'sem previsão' : `${chute} u`}
        onpointerdown={(e) => pegar('massa', e)} onkeydown={(e) => { const d = seta(e); if (d) { e.preventDefault(); poeMassa((chute ?? 57) + d); } else if (e.key === 'Enter' && chute !== null) { e.preventDefault(); virou = true; } }} />{/if}
      {#if chute !== null && !virou}{@const v = xy(casas[17])}<rect x={v.x - 5} y={v.y - 8} width="48" height="48" class="toque vira" role="button" tabindex="0" aria-label="Virar a carta que falta" onclick={() => (virou = true)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); virou = true; } }} />{/if}
    {/if}

    {#if !virou}
      <rect x={xy(as).x - 4} y={xy(as).y - 5} width="44" height="48" class="toque" role="slider" tabindex="0" aria-label="Carta do arsênio: empurrar para abrir vagas (setas)" aria-valuemin={0} aria-valuemax={3} aria-valuenow={vagas} aria-valuetext={`${vagas} vagas antes do arsênio`}
        onpointerdown={(e) => pegar('vaga', e)} onkeydown={(e) => { const d = seta(e); if (d) { e.preventDefault(); poeVagas(vagas + d); } }} />
      <rect x={X0 + larg * LC - 22} y={Y0 - 8} width="48" height="50" class="toque" role="slider" tabindex="0" aria-label="Ponto onde a fita dobra (setas)" aria-valuemin={5} aria-valuemax={9} aria-valuenow={larg} aria-valuetext={`${larg} cartas por linha, ${iguais.length} colunas iguais`}
        onpointerdown={(e) => pegar('dobra', e)} onkeydown={(e) => { const d = seta(e); if (d) { e.preventDefault(); poeLarg(larg + d); } }} />
    {/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if virou}O germânio tem {fmt(ge.massa_atomica, 2)} u; você previu {chute} u. Mendeleev deixou estas vagas em 1871, e o gálio e o germânio foram achados depois. As cores já separam os blocos: s à esquerda, p à direita.
    {:else if certo && chute !== null}Previsão: {chute} u. Agora toque na segunda carta “?” para virá-la.
    {:else if certo}As sete colunas combinam, e sobraram duas vagas. Que massa teria o elemento logo abaixo do silício? Leve o marcador da régua até ela.
    {:else if larg === 7}Com sete por linha, as duas primeiras linhas combinam. O arsênio caiu na coluna errada? Compare os vizinhos dele e empurre-o para a direita.
    {:else}As cartas estão em ordem de massa, e os ganchos dizem quantos hidrogênios cada elemento prende. Arraste a borda azul até os ganchos se repetirem nas colunas. Colunas iguais: {iguais.length} de {larg}.{/if}
  </p>
</section>

<style>
  .carta { transition: transform 0.3s ease; }
  .papel { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.4; }
  .papel.bs { fill: var(--redox-suave); stroke: var(--redox); }
  .papel.bp { fill: var(--solidos-suave); stroke: var(--solidos); }
  .vaga { fill: none; stroke: var(--destaque); stroke-width: 1.8; stroke-dasharray: 4 3; }
  .simb { font-size: 13px; font-weight: 700; fill: var(--texto); }
  .massa { font-size: 9.5px; fill: var(--texto-secundario); }
  .gancho { fill: none; stroke: var(--texto); stroke-width: 1.3; }
  .fio { fill: var(--destaque-suave); }
  .borda { stroke: var(--destaque); stroke-width: 2.5; }
  .regua { stroke: var(--texto-secundario); stroke-width: 2; }
  .real { stroke: var(--texto); stroke-width: 3; }
  .vira { cursor: pointer; }
  @media (max-width: 520px) { .massa { font-size: 11px; } }
  @media (prefers-reduced-motion: reduce) { .carta { transition: none; } }
</style>
