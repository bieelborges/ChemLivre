<script lang="ts">
  // ============================================================
  // InterfaceConesIcpMs.svelte — cena 3 do M18: do plasma à pressão atmosférica ao analisador de massas, passando pelos cones sampler e skimmer
  //   (Inst5, Seção 11C-1, p. 243–244, Fig. 11-10; Fund8, p. 881–882). Desenho esquemático, fora de escala. Faixa 10⁻⁴ a ≤10⁻⁶ torr: Chemistry LibreTexts / Agilent.
  // Interação: um passo percorre as seis etapas (− / +, setas). Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, escala, posicaoLog } from '../../lib/instrumental-icp-preparo';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const E = DADOS.interface_icpms.etapas;
  const ESC = DADOS.interface_icpms.escala_torr;
  let ie = $state(1);
  const et = $derived(E[ie]);

  const W = 330, H = 262;
  // retângulos das seis etapas no corte horizontal (esquemático)
  const CAIXAS = [{ x: 6, w: 60 }, { x: 70, w: 30 }, { x: 100, w: 64 }, { x: 164, w: 30 }, { x: 194, w: 66 }, { x: 260, w: 64 }];
  const MID = 70;
  // barra de pressão (log): esquerda = vácuo
  const PX0 = 24, PX1 = 306, PY = 214;
  const px = escala(0, 1, PX0, PX1);
  const TICKS = [{ v: 1e-4, t: '10⁻⁴' }, { v: 1e-2, t: '10⁻²' }, { v: 1, t: '1' }, { v: 100, t: '10²' }, { v: 760, t: '760' }];
  const leitura = $derived(`Etapa ${ie + 1} de ${E.length}: ${et.nome}. Pressão: ${et.pressao_rotulo}. ${et.texto}`);
</script>

<section class="painel" data-area="elementos" aria-label="Interface de vácuo do ICP-MS" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Etapa" valor={`${ie + 1} de ${E.length}`} indice={ie} total={E.length} aoMudar={(k) => (ie = k)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Corte esquemático do caminho dos íons, da esquerda para a direita: plasma de argônio à pressão atmosférica, cone sampler, região de expansão a cerca de 1 torr, cone skimmer, câmara com lentes de íons a menos de 10 elevado a menos 4 torr, e quadrupolo com detector. Etapa escolhida: ${et.nome}, com contorno grosso. Abaixo, uma escala logarítmica de pressão mostra a queda de 760 torr para menos de 10 elevado a menos 4 torr.`}>
      {#each CAIXAS as c, i (i)}
        <rect x={c.x} y="26" width={c.w} height="88" class={i === ie ? 'caixa ativa' : 'caixa'} />
      {/each}
      <!-- cones: triângulos com orifício no vértice -->
      <path d="M70,26 L100,62 M70,114 L100,78 M100,62 V78" class="cone" />
      <path d="M164,26 L194,62 M164,114 L194,78 M194,62 V78" class="cone" />
      <!-- trajeto dos íons -->
      <path d={`M14,${MID} H98 M104,${MID} H190 M198,${MID} H264`} class="ions" />
      <g class="ions"><circle cx="30" cy={MID} r="2.6" /><circle cx="52" cy={MID} r="2.6" /><circle cx="120" cy={MID} r="2.6" /><circle cx="140" cy={MID} r="2.6" /><circle cx="224" cy={MID} r="2.6" /><circle cx="244" cy={MID} r="2.6" /></g>
      <!-- elétrons e neutros desviados na câmara -->
      <path d="M214,74 L226,46" class="desvio" marker-end="url(#ponta-{uid})" />
      <defs><marker id={`ponta-${uid}`} viewBox="0 0 8 8" refX="4" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="pontaseta" /></marker></defs>
      <g class="rot">
        <text x="36" y="20" text-anchor="middle">plasma</text>
        <text x="85" y="132" text-anchor="middle">sampler</text>
        <text x="132" y="20" text-anchor="middle">1 torr</text>
        <text x="179" y="132" text-anchor="middle">skimmer</text>
        <text x="227" y="132" text-anchor="middle">lentes</text>
        <text x="292" y="20" text-anchor="middle">quadrupolo</text>
        <text x="258" y="40" text-anchor="end">elétrons e neutros</text>
        <text x="292" y="132" text-anchor="middle">detector</text>
      </g>
      <!-- escala de pressão -->
      <text x={PX0} y="168" class="rot">pressão (torr, escala logarítmica)</text>
      <line x1={PX0} x2={PX1} y1={PY} y2={PY} class="eixo" />
      {#each TICKS as t (t.v)}
        <line x1={px(posicaoLog(t.v, ESC.min, ESC.max))} x2={px(posicaoLog(t.v, ESC.min, ESC.max))} y1={PY} y2={PY + 4} class="eixo" />
        <text x={px(posicaoLog(t.v, ESC.min, ESC.max))} y={PY + 17} text-anchor="middle" class="rot">{t.t}</text>
      {/each}
      {#each E as e, i (e.id)}
        <circle cx={px(posicaoLog(e.pressao_torr, ESC.min, ESC.max))} cy={PY - 4} r={i === ie ? 7 : 3.4} class={i === ie ? 'marca ativa' : 'marca'} />
      {/each}
      <text x={px(posicaoLog(et.pressao_torr, ESC.min, ESC.max))} y={PY - 18} text-anchor={posicaoLog(et.pressao_torr, ESC.min, ESC.max) > 0.6 ? 'end' : 'start'} class="rot forte">{et.pressao_rotulo}</text>
    </svg>
    <figcaption>Fora de escala. O contorno grosso e o ponto grande marcam a etapa escolhida; os pontos pequenos são as outras etapas.</figcaption>
  </figure>
  <div class="cartao" aria-live="polite">
    <p class="nome">{et.nome}</p>
    <p>{et.texto}</p>
  </div>
  <p class="rodape">Livro: faixa de m/z de 3 a 300, resolução de 1 unidade (Inst5, p. 243). Pressão do analisador de massas: menor que 10⁻⁴ torr (típico 10⁻⁴ a ≤10⁻⁶ torr em quadrupolos comerciais; Chemistry LibreTexts / Agilent ICP-MS).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .caixa { fill: var(--area-suave); stroke: var(--texto-secundario); stroke-width: 1; }
  .caixa.ativa { stroke: var(--texto); stroke-width: 3.2; }
  .cone { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .ions { fill: var(--area); stroke: var(--area); stroke-width: 1.6; }
  .desvio { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; stroke-dasharray: 4 3; }
  .pontaseta { fill: var(--texto-secundario); }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .marca { fill: var(--texto-secundario); }
  .marca.ativa { fill: var(--area); stroke: var(--texto); stroke-width: 2; }
  .cartao { border: 1px solid var(--texto-secundario); border-radius: var(--raio-md); padding: var(--espaco-2) var(--espaco-3); min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .cartao p { margin: 0 0 var(--espaco-2); }
  .nome { font-weight: 700; }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
