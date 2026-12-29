<script lang="ts">
  // Cena 4: ciclopenteno em perspectiva. O Br₂ fecha o íon bromônio numa face; o segundo grupo só entra pela oposta (trans).
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  let { descricao }: { descricao: string } = $props();

  let giro = $state(-24); // graus
  let fase = $state<'alceno' | 'ion' | 'produto'>('alceno');
  let face = $state(1); // face do bromo: 1 em cima, −1 embaixo
  let nu = $state<'Br' | 'OH'>('Br');
  let onde = $state(2); // carbono atacado
  let metil = $state(false);
  let perto = $state(false);
  let aviso = $state('');
  const CX = 178, CY = 156, R = 66;
  /** Ponto do anel (ângulo t em graus, raio r, altura h) já girado e projetado. */
  const pr = (t: number, r: number, h: number) => {
    const b = ((t + giro) * Math.PI) / 180;
    return { x: CX + Math.sin(b) * r, y: CY + Math.cos(b) * r * 0.42 - h, z: Math.cos(b) * r };
  };
  const T = [0, -36, 36, 108, 180, 252]; // C1 a C5
  const at = $derived(T.map((t) => pr(t, R, 0)));
  const ponte = (f: number) => pr(0, R * 0.95, f * 58);
  const subs = (c: number, f: number) => pr(T[c] * 1.35, R * 1.22, f * 50);
  const plano = (c: number) => pr(T[c] * 1.5, R * 1.62, 0);
  const lig = $derived([[2, 3], [3, 4], [4, 5], [5, 1]].map(([a, b]) => ({ a: at[a], b: at[b], z: at[a].z + at[b].z })).sort((p, q) => p.z - q.z));

  function bromo(id: string) { face = id === 'cima' ? 1 : -1; fase = 'ion'; aviso = ''; perto = false; }
  function atacar(quem: 'Br' | 'OH', id: string) {
    if (id === 'mesma') { aviso = 'Barrado: o bromo ocupa essa face inteira. Tente pela outra.'; return; }
    const c = Number(id.slice(1));
    if (quem === 'OH' && metil && c === 2) { aviso = 'A água prefere o outro carbono: com o CH₃, ele suporta melhor a carga positiva parcial do íon.'; return; }
    nu = quem; onde = c; fase = 'produto'; aviso = '';
  }
  const deNovo = () => { fase = 'alceno'; aviso = ''; };
  function recomecar() { metil = false; giro = -24; deNovo(); }
  const nome = $derived(nu === 'Br' ? (metil ? 'trans-1,2-dibromo-1-metilciclopentano' : 'trans-1,2-dibromociclopentano') : metil ? 'trans-2-bromo-1-metilciclopentanol' : 'trans-2-bromociclopentanol');
  const alvosNu = $derived([{ id: 'mesma', ...ponte(face * 1.5), nome: 'face do bromo' }, { id: 'c1', ...subs(1, -face), nome: `carbono ${metil ? 'com CH₃' : 'da esquerda'}, face livre` }, { id: 'c2', ...subs(2, -face), nome: 'o outro carbono, face livre' }]);
</script>

{#snippet bola(x: number, y: number, t: string, cls: string, r = 16)}<circle cx={x} cy={y} {r} class={`bola ${cls}`} /><text {x} y={y + 4} text-anchor="middle" class="bola-t">{t}</text>{/snippet}

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Adição de bromo ao ciclopenteno">
  <svg viewBox="0 0 400 304" class="cena-svg" role="group" aria-label={descricao}>
    <text x="8" y="18" class="rot-b">{fase === 'produto' ? nome : fase === 'ion' ? 'íon bromônio' : metil ? '1-metilciclopenteno' : 'ciclopenteno'}</text>
    <polygon points={[1, 2, 3, 4, 5].map((c) => `${at[c].x},${at[c].y}`).join(' ')} class="plano" class:frente={fase !== 'produto'} />
    {#each lig as l, k (k)}<line x1={l.a.x} y1={l.a.y} x2={l.b.x} y2={l.b.y} class="lig" style={`stroke-width:${2 + (l.z + 2 * R) / 60}`} />{/each}
    <line x1={at[1].x} y1={at[1].y} x2={at[2].x} y2={at[2].y} class="lig" style="stroke-width:4" />
    {#if fase === 'alceno'}<line x1={at[1].x} y1={at[1].y - 7} x2={at[2].x} y2={at[2].y - 7} class="lig dupla" />{/if}

    <!-- substituintes: no plano (alceno e íon) ou um em cada face (produto) -->
    {#each [1, 2] as c (c)}
      {@const g = c === 1 && metil ? 'CH₃' : 'H'}
      {#if fase === 'produto'}
        {@const f = c === onde ? -face : face}
        {@const e = subs(c, f)}{@const o = subs(c, -f)}
        <line x1={at[c].x} y1={at[c].y} x2={e.x} y2={e.y} class="lig" /><line x1={at[c].x} y1={at[c].y} x2={o.x} y2={o.y} class="lig fina" />
        {@render bola(o.x, o.y, g, g === 'H' ? '' : 'metil', g === 'H' ? 10 : 15)}
        {@render bola(e.x, e.y, c === onde ? nu : 'Br', c === onde && nu === 'OH' ? 'agua' : 'bromo')}
      {:else}
        {@const q = plano(c)}
        <line x1={at[c].x} y1={at[c].y} x2={q.x} y2={q.y} class="lig fina" />{@render bola(q.x, q.y, g, g === 'H' ? '' : 'metil', g === 'H' ? 10 : 15)}
      {/if}
    {/each}
    {#if fase === 'ion'}
      {@const b = ponte(face)}
      <line x1={at[1].x} y1={at[1].y} x2={b.x} y2={b.y} class="lig" /><line x1={at[2].x} y1={at[2].y} x2={b.x} y2={b.y} class="lig" />
      <ellipse cx={b.x} cy={b.y} rx="46" ry="26" class="escudo" />{@render bola(b.x, b.y, 'Br⁺', 'bromo', 20)}
      <text x={CX} y={face > 0 ? 40 : 268} text-anchor="middle" class="rot">face fechada pelo bromo</text>
    {/if}

    <!-- giro do anel -->
    <path d="M 96 288 H 260" class="trilho" /><circle cx={178 + (giro / 180) * 82} cy="288" r="9" class="alca" /><path d={`M ${174 + (giro / 180) * 82} 284 l -4 4 l 4 4 M ${182 + (giro / 180) * 82} 284 l 4 4 l -4 4`} class="bico" />
    <text x="270" y="292" class="rot">girar o anel</text>
    <Alca x={178 + (giro / 180) * 82} y={286} h={36} rotulo="Girar o anel" min={-180} max={180} valor={Math.round(giro)} texto={`${Math.round(giro)} graus`} cursor="ew-resize" aomover={(q) => (giro = lim(((q.x - 178) / 82) * 180, -180, 180))} aoseta={(d) => (giro = lim(giro + d * 12, -180, 180))} />

    {#if fase === 'alceno'}
      {#if !metil}<Peca casa={{ x: 368, y: 214 }} alvos={[{ id: 'h', ...plano(1), nome: 'H da dupla' }]} rotulo="CH₃, para deixar o alceno assimétrico" aoencaixar={() => (metil = true)}>{@render bola(0, 0, 'CH₃', 'metil', 15)}</Peca>{/if}
      <Peca casa={{ x: 350, y: 66 }} w={78} raio={52} alvos={[{ id: 'cima', ...ponte(1), nome: 'dupla, por cima' }, { id: 'baixo', ...ponte(-1), nome: 'dupla, por baixo' }]} rotulo="Molécula de Br₂" aomover={(_, k) => (perto = k !== null)} aoencaixar={bromo}>
        <line x1={perto ? -22 : -15} y1="0" x2={perto ? 26 : 15} y2="0" class="lig" style={perto ? 'stroke-dasharray:4 4' : ''} />
        {@render bola(perto ? -22 : -15, 0, perto ? 'δ+' : 'Br', 'bromo')}{@render bola(perto ? 26 : 15, 0, perto ? 'δ−' : 'Br', 'bromo')}
      </Peca>
    {:else if fase === 'ion'}
      <Peca casa={{ x: 364, y: 150 }} alvos={alvosNu} raio={40} rotulo="Molécula de água" aoencaixar={(i) => atacar('OH', i)}>{@render bola(0, 0, 'H₂O', 'agua', 17)}</Peca>
      <Peca casa={{ x: 364, y: 66 }} alvos={alvosNu} raio={40} rotulo="Brometo Br⁻" aoencaixar={(i) => atacar('Br', i)}>{@render bola(0, 0, 'Br⁻', 'bromo', 17)}</Peca>
    {/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if fase === 'alceno'}Aproxime o Br₂ da dupla, por cima ou por baixo. Perto da nuvem π, a molécula se polariza e a ligação Br–Br estica.
    {:else if fase === 'ion'}O bromo se prendeu aos dois carbonos e fechou uma face. Leve o Br⁻, ou a água, até um dos carbonos. Por qual lado dá para entrar?
    {:else}{nome}: o {nu === 'Br' ? 'segundo bromo' : 'oxigênio'} entrou pela face oposta e abriu o anel de três. Gire para conferir: um grupo em cima, outro embaixo. {nu === 'OH' ? 'A água, solvente em excesso, chega antes do Br⁻; depois perde um H⁺.' : metil ? '' : 'Atacar o outro carbono dá a imagem no espelho.'}{/if}
  </p>
  <div class="linha">
    {#if fase !== 'alceno'}<button type="button" class="recomecar" onclick={deNovo}>Outra adição</button>{/if}
    <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
  </div>
</section>

<style>
  .linha { display: flex; gap: var(--espaco-2); flex-wrap: wrap; }
  .bola { fill: var(--superficie); }
  .metil { fill: var(--borda); }
  .bromo { fill: var(--elementos-suave); stroke: var(--elementos); }
  .agua { fill: var(--destaque-suave); stroke: var(--destaque); }
  .plano { fill: var(--borda); fill-opacity: 0.35; }
  .dupla { stroke: var(--redox); stroke-width: 3; }
  .fina { stroke-width: 1.8; }
  .escudo { fill: var(--erro-suave); stroke: var(--erro); stroke-dasharray: 4 3; }
  .trilho { stroke: var(--borda); stroke-width: 6; stroke-linecap: round; }
  .bico { fill: none; stroke: var(--superficie); stroke-width: 1.5; pointer-events: none; }
</style>
