<script lang="ts">
  // Cenas 1 e 2: tetraedro girável. modo="espelho": molécula e imagem especular, quiral ou não.
  // modo="cip": o aluno ordena as prioridades, põe o grupo 4 atrás e lê R/S. R/S sai do modelo (produto misto).
  import dados from '../../data/organica-03-estereoquimica.json';
  import { ordenarPrioridadesCIP, ehEstereocentro, determinarRS, type Vec3, type LiganteCIP } from '../../lib/organica-03-estereoquimica';

  let { modo, descricao }: { modo: 'espelho' | 'cip'; descricao: string } = $props();
  const EXEMPLOS = dados.ligantes_exemplos.filter((e) => (modo === 'espelho' ? e.id !== 'hidroxipropanal' : e.id !== 'isopropanol'));
  const S3 = Math.sqrt(3);
  const VERT: Vec3[] = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => v.map((x) => x / S3) as Vec3);
  const PERM = [1, 3, 0, 2]; // vértice k mostra o ligante PERM[k], para a ordem na tela não entregar a resposta

  type M = number[][];
  const I3: M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const mul = (a: M, b: M): M => a.map((_, i) => [0, 1, 2].map((j) => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
  const apl = (m: M, v: Vec3): Vec3 => [0, 1, 2].map((i) => m[i][0] * v[0] + m[i][1] * v[1] + m[i][2] * v[2]) as Vec3;
  const rotY = (g: number): M => { const c = Math.cos(g), s = Math.sin(g); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
  const rotX = (g: number): M => { const c = Math.cos(g), s = Math.sin(g); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
  const PASSO = Math.PI / 6;

  let ex = $state(0);
  let rot = $state<M>(I3);
  let previu = $state<string | null>(null);
  let cliques = $state<number[]>([]);
  let espelhado = $state(false);
  let atras = $state(false);

  const mol = $derived(EXEMPLOS[ex]);
  const ligs = $derived(mol.ligantes as LiganteCIP[]);
  const quiral = $derived(ehEstereocentro(ligs));
  const cip = $derived(ordenarPrioridadesCIP(ligs));
  // prioridade (1–4) de cada ligante; os dados listam já em ordem de prioridade, mas o cálculo vem do modelo
  const prio = $derived(cip.ordem.map((_, r) => r).reduce<number[]>((a, r) => { a[cip.ordem[r]] = r + 1; return a; }, []));

  function base(k: number, esp: boolean): Vec3 { const v = VERT[k]; return esp ? [-v[0], v[1], v[2]] : v; }
  const vetores = (esp: boolean) => VERT.map((_, k) => apl(rot, base(k, esp)));
  const ligDoVertice = (k: number) => PERM[k];

  function config(esp: boolean) {
    if (!quiral) return null;
    const vs = VERT.map((_, k) => base(k, esp));
    const porPrio = [0, 1, 2].map((r) => vs[PERM.indexOf(cip.ordem[r])]);
    return determinarRS(porPrio[0], porPrio[1], porPrio[2]);
  }

  function alinhar4() {
    const k4 = PERM.indexOf(cip.ordem[3]);
    const v = apl(rot, base(k4, espelhado));
    const t: Vec3 = [0, 0, -1];
    const eixo: Vec3 = [v[1] * t[2] - v[2] * t[1], v[2] * t[0] - v[0] * t[2], v[0] * t[1] - v[1] * t[0]];
    const n = Math.hypot(...eixo);
    const cosA = v[0] * t[0] + v[1] * t[1] + v[2] * t[2];
    if (n < 1e-9) { rot = cosA > 0 ? mul(rotX(Math.PI), rot) : rot; atras = true; return; }
    const u = eixo.map((x) => x / n); const a = Math.acos(Math.max(-1, Math.min(1, cosA)));
    const c = Math.cos(a), s = Math.sin(a), C = 1 - c;
    const R: M = [
      [c + u[0] * u[0] * C, u[0] * u[1] * C - u[2] * s, u[0] * u[2] * C + u[1] * s],
      [u[1] * u[0] * C + u[2] * s, c + u[1] * u[1] * C, u[1] * u[2] * C - u[0] * s],
      [u[2] * u[0] * C - u[1] * s, u[2] * u[1] * C + u[0] * s, c + u[2] * u[2] * C],
    ];
    rot = mul(R, rot); atras = true;
  }
  const girar = (m: M) => { rot = mul(m, rot); atras = false; };
  function tecla(e: KeyboardEvent) {
    const mapa: Record<string, M> = { ArrowLeft: rotY(-PASSO), ArrowRight: rotY(PASSO), ArrowUp: rotX(-PASSO), ArrowDown: rotX(PASSO) };
    if (mapa[e.key]) { e.preventDefault(); girar(mapa[e.key]); }
  }
  function escolher(i: number) { ex = i; rot = mul(rotY(0.5), rotX(-0.3)); previu = null; cliques = []; espelhado = false; atras = false; }
  escolher(0);
  function clicar(i: number) { if (cliques.includes(i) || cliques.length >= 4) return; cliques = [...cliques, i]; }
  const completou = $derived(cliques.length === 4);
  const primeiroErro = $derived(cliques.findIndex((l, r) => prio[l] !== r + 1));

  const px = (v: Vec3, cx: number): [number, number] => [cx + 62 * v[0], 95 - 62 * v[1]];
  function desenho(esp: boolean, cx: number) {
    const vs = vetores(esp);
    return vs.map((v, k) => ({ k, v, p: px(v, cx), lig: ligDoVertice(k) })).sort((a, b) => a.v[2] - b.v[2]);
  }
  const fmtp = (l: number) => (cliques.indexOf(l) >= 0 ? `${cliques.indexOf(l) + 1}` : '');
  const sentido = $derived.by(() => {
    if (!atras || modo !== 'cip' || !quiral) return null;
    const vs = vetores(espelhado);
    const P = [0, 1, 2].map((r) => vs[PERM.indexOf(cip.ordem[r])]);
    const z = (P[1][0] - P[0][0]) * (P[2][1] - P[1][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[1][0]);
    return z > 0 ? 'anti-horário' : 'horário';
  });
</script>

<section class="cq" data-area="estrutura" aria-label={modo === 'espelho' ? 'Molécula e imagem especular' : 'Prioridades CIP e configuração R ou S'}>
  <div class="grupo" role="group" aria-label="Escolher a molécula">
    {#each EXEMPLOS as e, i}<button type="button" class="botao botao-secundario" aria-pressed={ex === i} onclick={() => escolher(i)}>{e.nome}</button>{/each}
  </div>
  <p class="msg"><strong>{mol.nome}</strong> · {mol.formula}</p>

  {#if modo === 'espelho' && !previu}
    <div class="grupo" role="group" aria-label="Prever">
      <span>Antes de ver: esta molécula tem imagem especular diferente dela?</span>
      <button type="button" class="botao botao-secundario" onclick={() => (previu = 'sim')}>Sim, é quiral</button>
      <button type="button" class="botao botao-secundario" onclick={() => (previu = 'nao')}>Não, é aquiral</button>
    </div>
  {:else}
    {#if modo === 'espelho'}
      <p class="msg" role="status" aria-live="polite">{(previu === 'sim') === quiral ? 'Acertou. ' : 'Não era isso. '}{quiral ? 'Os quatro grupos são diferentes: a imagem no espelho não se sobrepõe à molécula.' : 'Dois grupos são iguais (CH₃): há um plano de simetria e a imagem no espelho é a mesma molécula.'}</p>
    {/if}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="palco" role="group" tabindex="0" aria-label="Modelo girável: use as setas do teclado ou os botões" onkeydown={tecla}>
      <svg viewBox={modo === 'espelho' ? '0 0 380 190' : '0 0 190 190'} role="img" aria-label={descricao}>
        {#each modo === 'espelho' ? [false, true] : [espelhado] as esp, n}
          {@const cx = modo === 'espelho' ? 95 + n * 190 : 95}
          {#if modo === 'espelho'}<text x={cx} y="14" text-anchor="middle" class="tit">{esp ? 'Imagem no espelho' : 'Molécula'}</text>{/if}
          {#each desenho(esp, cx) as a}
            <line x1={cx} y1="95" x2={a.p[0]} y2={a.p[1]} class="lig" class:fundo={a.v[2] < 0} />
          {/each}
          <circle cx={cx} cy="95" r="9" class="c" /><text x={cx} y="99" text-anchor="middle" class="rot">C</text>
          {#each desenho(esp, cx) as a}
            {@const r = 15 + 4 * a.v[2]}
            <circle cx={a.p[0]} cy={a.p[1]} r={r} class="atomo" class:quatro={atras && prio[a.lig] === 4 && modo === 'cip'} />
            <text x={a.p[0]} y={a.p[1] + 4} text-anchor="middle" class="rot">{ligs[a.lig].rotulo}{modo === 'cip' && fmtp(a.lig) ? ' ' + fmtp(a.lig) : ''}</text>
          {/each}
        {/each}
        {#if modo === 'espelho'}<line x1="190" y1="22" x2="190" y2="178" class="espelho" />{/if}
      </svg>
    </div>
    <div class="grupo" role="group" aria-label="Girar o modelo">
      <button type="button" class="botao botao-secundario" onclick={() => girar(rotY(-PASSO))} aria-label="Girar para a esquerda">←</button>
      <button type="button" class="botao botao-secundario" onclick={() => girar(rotY(PASSO))} aria-label="Girar para a direita">→</button>
      <button type="button" class="botao botao-secundario" onclick={() => girar(rotX(-PASSO))} aria-label="Girar para cima">↑</button>
      <button type="button" class="botao botao-secundario" onclick={() => girar(rotX(PASSO))} aria-label="Girar para baixo">↓</button>
      {#if modo === 'cip'}<button type="button" class="botao botao-secundario" onclick={() => { espelhado = !espelhado; atras = false; }} aria-pressed={espelhado}>Trocar pelo enantiômero</button>{/if}
    </div>

    {#if modo === 'espelho'}
      <div class="resultado" role="status" aria-live="polite">
        {#if quiral}<strong>Quiral: a molécula é {config(false)} e a imagem é {config(true)}.</strong>
          <span>Giram-se as duas à vontade e uma nunca cobre a outra: são enantiômeros.</span>
        {:else}<strong>Aquiral: a molécula e a imagem são idênticas.</strong>
          <span>Sem quatro grupos diferentes não há centro estereogênico, e nada a atribuir como R ou S.</span>{/if}
      </div>
    {:else}
      <div class="grupo" role="group" aria-label="Ordenar as prioridades, da 1 à 4">
        <span>Clique nos grupos do mais prioritário ao menos:</span>
        {#each ligs as l, i}<button type="button" class="botao botao-secundario" disabled={cliques.includes(i)} onclick={() => clicar(i)}>{l.rotulo}</button>{/each}
        <button type="button" class="botao botao-secundario" onclick={() => { cliques = []; atras = false; }}>Recomeçar</button>
      </div>
      {#if completou}
        <div class="resultado" role="status" aria-live="polite">
          {#if primeiroErro === -1}
            <strong>Ordem certa.</strong>
            <span>{cip.arvoreComparacao.join('; ')}.</span>
            <button type="button" class="botao" onclick={alinhar4}>Pôr o grupo 4 atrás</button>
            {#if atras}<span>Com o 4 atrás, 1 → 2 → 3 gira no sentido <strong>{sentido}</strong>: configuração <strong>{config(espelhado)}</strong> (regras CIP).</span>{/if}
          {:else}
            <strong>A posição {primeiroErro + 1} não está certa.</strong>
            <span>Compare os átomos ligados diretamente ao centro (número atômico Z); se empatar, olhe os átomos seguintes. Dica: {cip.arvoreComparacao[Math.min(primeiroErro, 2)]}.</span>
          {/if}
        </div>
      {/if}
    {/if}
  {/if}
</section>

<style>
  .cq { display: grid; gap: var(--espaco-3); min-width: 0; }
  .palco { border: 2px solid var(--area); border-radius: var(--raio-md); background: var(--area-suave); padding: var(--espaco-2); }
  .palco:focus-visible, .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  svg { width: 100%; height: auto; max-height: 300px; }
  .lig { stroke: var(--texto); stroke-width: 3; }
  .lig.fundo { stroke-dasharray: 5 4; stroke: var(--texto-secundario); }
  .c { fill: var(--texto); } .c + .rot { fill: var(--fundo); }
  .atomo { fill: var(--fundo); stroke: var(--area); stroke-width: 2.5; }
  .atomo.quatro { stroke-dasharray: 4 3; }
  .rot { font-size: 11px; fill: var(--texto); font-weight: 600; pointer-events: none; }
  .tit { font-size: 11px; fill: var(--texto-secundario); }
  .espelho { stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 2 5; }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); justify-items: start; }
</style>
