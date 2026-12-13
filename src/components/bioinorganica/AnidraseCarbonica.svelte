<script lang="ts">
  // ============================================================
  // AnidraseCarbonica.svelte — o sítio do Zn²⁺ na anidrase carbônica II humana e o ciclo catalítico em 4 etapas
  // (Housecroft 2ª ed., p. 854, Fig. 28.22, redesenhado com palavras e traço próprios).
  //
  // Esquerda: o sítio na etapa atual (Zn²⁺ preso a 3 His; o 4º ligante muda: OH⁻ → HCO₃⁻ → H₂O → OH⁻).
  // Direita: o ciclo como diagrama de verdade (4 nós em roda, setas, nó atual destacado por borda grossa e
  // número; cor não é a única pista). Tocar num nó vai àquela etapa; botões anterior/próxima com posição fixa;
  // setas do teclado também andam no ciclo quando o foco está nele.
  // Embaixo: a velocidade (k = 0,037 s⁻¹ sem enzima; 10⁷ vezes mais rápido com a CAII), convertida em meia-vida.
  // O "com enzima" é ESTIMATIVA (k × 10⁷), e a tela diz.
  //
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { ACELERACAO, DADOS, ETAPAS_ANIDRASE, FONTE_ANIDRASE, comparacaoAnidrase, proximaEtapa } from '../../lib/bioinorganica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let i = $state(0);
  const etapa = $derived(ETAPAS_ANIDRASE[i]);
  const ir = (passo: number) => (i = proximaEtapa(i, passo));

  const v = comparacaoAnidrase();
  const num = (x: number, c = 1) => x.toFixed(c).replace('.', ',');
  const AC = DADOS.anidrase_carbonica;

  // nós do ciclo em roda (sentido horário a partir do topo)
  const R = 62;
  const C0 = { x: 100, y: 92 };
  const nos = ETAPAS_ANIDRASE.map((e, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 2;
    return { ...e, k, x: C0.x + R * Math.cos(a), y: C0.y + R * Math.sin(a) };
  });
  // arco entre dois nós (fica fora dos círculos de raio 20)
  function arco(k: number) {
    const a1 = -Math.PI / 2 + (k * Math.PI) / 2 + 0.38;
    const a2 = -Math.PI / 2 + ((k + 1) * Math.PI) / 2 - 0.38;
    const p = (a: number) => `${(C0.x + R * Math.cos(a)).toFixed(1)} ${(C0.y + R * Math.sin(a)).toFixed(1)}`;
    return `M${p(a1)} A${R} ${R} 0 0 1 ${p(a2)}`;
  }
  // foco "itinerante": só o nó atual recebe Tab; as setas andam e levam o foco junto
  const refsNos: SVGGElement[] = [];
  function teclaCiclo(ev: KeyboardEvent) {
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') ir(1);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') ir(-1);
    else return;
    ev.preventDefault();
    queueMicrotask(() => refsNos[i]?.focus());
  }
  // 10⁷ escrito a partir do dado (aceleração do JSON), com expoente sobrescrito
  const SOBRE = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const dezA = (x: number) => `10${String(Math.round(Math.log10(x))).split('').map((d) => SOBRE[+d]).join('')}`;

  let cartao: CartaoItem | undefined = $state();
  function teclaZn(ev: KeyboardEvent) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      cartao?.abrir(ev.currentTarget as HTMLElement);
    }
  }

  // posições do sítio (vista esquemática; não é estrutura cristalográfica)
  const ZN = { x: 150, y: 140 };
  const HIS = [
    { x: 90, y: 196 },
    { x: 150, y: 214 },
    { x: 210, y: 196 },
  ];
</script>

<section class="anidrase cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="paineis">
    <figure class="painel">
      <svg viewBox="0 0 320 250" class="desenho" role="group" aria-label={`Sítio ativo, etapa ${i + 1} de 4: ${etapa.texto}`}>
        <!-- bolsão hidrofóbico -->
        <ellipse class="bolsao" cx="252" cy="70" rx="56" ry="38" />
        <text class="rot sec" x="252" y="122" text-anchor="middle">bolsão hidrofóbico</text>

        <!-- 3 His -->
        {#each HIS as h}
          <line class="lig" x1={ZN.x} y1={ZN.y} x2={h.x} y2={h.y - 10} />
          <g>
            <rect class="res" x={h.x - 20} y={h.y - 10} width="40" height="22" rx="6" />
            <text class="rot" x={h.x} y={h.y + 5} text-anchor="middle">His</text>
          </g>
        {/each}

        <!-- 4º ligante, conforme a etapa -->
        {#key i}
          <g class="quadro">
            {#if etapa.id === 'captura' || etapa.id === 'regenera'}
              <line class="lig" x1={ZN.x} y1={ZN.y} x2={ZN.x} y2={ZN.y - 54} />
              <text class="form" x={ZN.x} y={ZN.y - 60} text-anchor="middle">OH⁻</text>
              <!-- ligações de H do OH⁻ com Thr e Glu -->
              <line class="ponteH" x1={ZN.x - 18} y1={ZN.y - 70} x2="62" y2="62" />
              <text class="rot sec" x="46" y="56" text-anchor="middle">Thr</text>
              <line class="ponteH" x1={ZN.x - 18} y1={ZN.y - 58} x2="52" y2="104" />
              <text class="rot sec" x="36" y="112" text-anchor="middle">Glu</text>
              {#if etapa.id === 'captura'}
                <text class="form" x="252" y="75" text-anchor="middle">O=C=O</text>
              {:else}
                <text class="rot" x="252" y="75" text-anchor="middle">vazio</text>
                <text class="rot forte" x="10" y="240">H⁺ já saiu para uma His livre</text>
              {/if}
            {:else if etapa.id === 'ataque'}
              <line class="lig" x1={ZN.x} y1={ZN.y} x2={ZN.x + 10} y2={ZN.y - 54} />
              <text class="form" x={ZN.x + 34} y={ZN.y - 62} text-anchor="middle">O–C(O)OH</text>
              <path class="seta" d="M232 74 Q 205 70 190 82" marker-end="url(#ac-ponta)" />
              <text class="rot forte" x="10" y="240">HCO₃⁻ ligado ao Zn²⁺</text>
            {:else}
              <line class="lig" x1={ZN.x} y1={ZN.y} x2={ZN.x} y2={ZN.y - 54} />
              <text class="form" x={ZN.x} y={ZN.y - 60} text-anchor="middle">H₂O</text>
              <text class="form sai" x="252" y="75" text-anchor="middle">HCO₃⁻</text>
              <path class="seta" d="M278 90 Q 300 110 304 132" marker-end="url(#ac-ponta)" />
              <text class="rot sec" x="304" y="148" text-anchor="end">sai</text>
              <text class="rot forte" x="10" y="240">H₂O no lugar do HCO₃⁻</text>
            {/if}
          </g>
        {/key}

        <!-- Zn²⁺ (clicável: ficha) -->
        <g class="item" tabindex="0" role="button" aria-label="Zn²⁺: abrir ficha" onclick={(e) => cartao?.abrir(e.currentTarget as unknown as HTMLElement)} onkeydown={teclaZn}>
          <circle class="zn" cx={ZN.x} cy={ZN.y} r="18" />
          <text class="simb" x={ZN.x} y={ZN.y + 5} text-anchor="middle">Zn²⁺</text>
        </g>

        <defs>
          <marker id="ac-ponta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" class="ponta" />
          </marker>
        </defs>
      </svg>
    </figure>

    <figure class="painel">
      <!-- o ciclo: um diagrama, com setas e nó atual -->
      <svg viewBox="0 0 200 184" class="desenho ciclo" role="group" aria-label="Ciclo catalítico em 4 etapas; setas andam no ciclo">
        <defs>
          <marker id="ac-ponta-ciclo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" class="ponta" />
          </marker>
        </defs>
        {#each nos as n (n.id)}
          <path class="arco" class:feito={n.k === i} d={arco(n.k)} marker-end="url(#ac-ponta-ciclo)" />
        {/each}
        {#each nos as n (n.id)}
          <g
            bind:this={refsNos[n.k]}
            class="item no"
            class:atual={n.k === i}
            tabindex={n.k === i ? 0 : -1}
            role="button"
            aria-pressed={n.k === i}
            aria-label={`Etapa ${n.titulo}`}
            onclick={() => (i = n.k)}
            onkeydown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                i = n.k;
              } else teclaCiclo(e);
            }}
          >
            <circle cx={n.x} cy={n.y} r="20" />
            <text class="simb" x={n.x} y={n.y - 2} text-anchor="middle">{n.k + 1}</text>
            <text class="mini" x={n.x} y={n.y + 10} text-anchor="middle">{n.ligante}</text>
          </g>
        {/each}
        <text class="rot sec" x={C0.x} y={C0.y + 4} text-anchor="middle">Zn–L</text>
      </svg>
      <div class="controles">
        <button type="button" class="botao botao-secundario fixo" onclick={() => ir(-1)}>← Anterior</button>
        <span class="mono contador">{i + 1}/4</span>
        <button type="button" class="botao botao-secundario fixo" onclick={() => ir(1)}>Próxima →</button>
      </div>
      <div class="texto" aria-live="polite">
        <strong>{etapa.titulo}</strong>
        <p>{etapa.texto}</p>
      </div>
    </figure>
  </div>

  <div class="velocidade" role="group" aria-label="Velocidade da hidratação do CO₂">
    <span class="caixa">
      <span class="sec">sem enzima</span>
      <span class="mono">k = {num(v.kSem, 3)} s⁻¹ · t½ ≈ {num(v.meiaVidaSem)} s</span>
    </span>
    <span class="caixa forte">
      <span class="sec">com a CAII (× {dezA(ACELERACAO)})</span>
      <span class="mono">t½ ≈ {num(v.meiaVidaComEstimada * 1e6)} µs</span>
    </span>
    <span class="sec nota">t½ = ln 2 / k; o "com enzima" é estimativa (k × {dezA(ACELERACAO)}), não constante medida. {FONTE_ANIDRASE}</span>
  </div>

  <CartaoItem bind:this={cartao} rotulo="Ficha: Zn²⁺ na anidrase carbônica" titulo="Zn²⁺ no sítio ativo">
    <p>Íon d¹⁰: não troca de estado de oxidação. Trabalha como ácido de Lewis: polariza o OH⁻/H₂O ligado.</p>
    <p>Tetraédrico: 3 His + OH⁻ (ou H₂O, ou HCO₃⁻, conforme a etapa), num bolsão de {AC.profundidade_bolsao_pm} pm de profundidade; proteína de {AC.residuos} resíduos.</p>
    <p class="sec fonte">{FONTE_ANIDRASE}</p>
  </CartaoItem>
</section>

<style>
  .anidrase {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .paineis {
    display: grid;
    gap: var(--espaco-4);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .paineis {
      grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  .painel {
    margin: 0;
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
  .desenho {
    width: 100%;
    height: auto;
    display: block;
  }
  .ciclo {
    max-width: 18rem;
    justify-self: center;
  }
  .item {
    cursor: pointer;
  }
  .item:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .bolsao {
    fill: var(--fundo);
    stroke: var(--borda);
    stroke-dasharray: 5 4;
  }
  .lig {
    stroke: var(--texto-secundario);
    stroke-width: 2.5;
  }
  .ponteH {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 2 3;
  }
  .res {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.2;
  }
  .zn {
    fill: var(--area);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .zn + .simb {
    fill: var(--superficie);
    font-weight: 700;
  }
  .simb {
    font-family: var(--fonte-mono);
    font-size: 12px;
    fill: var(--texto);
    pointer-events: none;
  }
  .mini {
    font-family: var(--fonte-mono);
    font-size: 10px;
    fill: var(--texto-secundario);
    pointer-events: none;
  }
  .form {
    font-family: var(--fonte-mono);
    font-size: 13px;
    fill: var(--texto);
    font-weight: 600;
  }
  .form.sai {
    fill: var(--texto-secundario);
  }
  .rot {
    font-size: 12px;
    fill: var(--texto);
  }
  .rot.sec {
    fill: var(--texto-secundario);
  }
  .rot.forte {
    font-weight: 600;
  }
  .seta {
    fill: none;
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .ponta {
    fill: var(--texto);
  }
  .arco {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .no circle {
    fill: var(--superficie);
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .no.atual circle {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 4;
  }
  .controles {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--espaco-2);
  }
  .fixo {
    min-width: 8rem; /* largura fixa: os botões não andam quando o texto muda */
  }
  .contador {
    min-width: 2.5rem;
    text-align: center;
  }
  .texto {
    min-height: 6.5rem; /* reserva para o texto mais longo (etapa 4) */
    font-size: var(--tamanho-rotulo);
  }
  .texto p {
    margin: var(--espaco-1) 0 0;
  }
  .velocidade {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3);
    align-items: center;
  }
  .caixa {
    display: grid;
    padding: var(--espaco-2) var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
  }
  .caixa.forte {
    border: 2px solid var(--area);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .nota {
    flex: 1 1 16rem;
  }
  @media (prefers-reduced-motion: no-preference) {
    .quadro {
      animation: entra 0.4s ease;
    }
    @keyframes entra {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
  }
</style>
