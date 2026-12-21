<script lang="ts">
  // ============================================================
  // ComparadorDigestaoAmostra.svelte — cena 5 do M18: abrir a amostra sólida (vaso aberto na chapa × micro-ondas em vaso fechado × fusão alcalina)
  //   (Fund8, Cap. 36: p. 1056–1065, Fig. 36.1 e 36.2). Desenho esquemático. Vaso de 120 psi (~175–180 °C, US EPA 3015A) e ebulição do HNO₃ 68 % (120,5 °C, PubChem).
  // Interação: três botões de método e um passo para o ácido. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, escala, metodoPorId, tetoVasoAberto } from '../../lib/instrumental-icp-preparo';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const MET = DADOS.digestao.metodos;
  const ACI = DADOS.digestao.acidos;
  let im = $state(0);
  let ia = $state(0);
  const met = $derived(MET[im]);
  const acido = $derived(ACI[ia]);
  const id = $derived(met.id);
  const teto = $derived(tetoVasoAberto(acido.id));

  const W = 330, H = 262;
  // termômetro horizontal 0–1000 °C
  const TX0 = 20, TX1 = 316, TY = 228;
  const tx = escala(0, 1000, TX0, TX1);
  const TICKS = [0, 250, 500, 750, 1000];
</script>

<section class="painel" data-area="elementos" aria-label="Comparação de métodos de abertura de amostra" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Método de abertura">
    {#each MET as m, i (m.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={i === im} onclick={() => (im = i)}>{m.nome}</button>
    {/each}
  </div>
  <Passo rotulo="Ácido" valor={acido.nome} indice={ia} total={ACI.length} aoMudar={(k) => (ia = k)} desativado={id === 'fusao'} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Desenho do método ${met.nome}. ${id === 'aberta' ? 'Béquer aberto sobre chapa aquecedora, com setas de vapor saindo pela boca: os voláteis escapam.' : id === 'micro' ? 'Frasco fechado de Teflon, com válvula de alívio, dentro do forno; setas de micro-ondas aquecem a solução; nada escapa.' : 'Cadinho com a amostra misturada ao fundente, sobre chama.'} Abaixo, uma escala de temperatura de 0 a 1000 graus Celsius com a faixa de trabalho do método.`}>
      {#if id === 'aberta'}
        <path d="M110,56 V128 H170 V56" class="vaso" /><path d="M110,100 H170" class="nivel" />
        <rect x="92" y="132" width="96" height="12" class="chapa" />
        <path d="M120,50 q-6,-14 0,-26 M140,50 q-6,-14 0,-26 M160,50 q-6,-14 0,-26" class="vapor" />
        <text x="200" y="40" class="rot">voláteis escapam</text>
        <text x="200" y="146" class="rot">chapa aquecedora</text>
      {:else if id === 'micro'}
        <rect x="70" y="20" width="190" height="130" class="forno" />
        <path d="M120,60 V128 H180 V60 Z" class="vaso" /><path d="M120,100 H180" class="nivel" />
        <rect x="116" y="52" width="68" height="8" class="tampa" /><path d="M150,52 v-8 l-5,-6 h10 z" class="valvula" />
        <path d="M86,70 q8,-8 16,0 t16,0 M86,100 q8,-8 16,0 t16,0 M200,70 q8,-8 16,0 t16,0 M200,100 q8,-8 16,0 t16,0" class="onda" />
        <text x="196" y="170" class="rot">micro-ondas aquecem a solução</text>
        <text x="152" y="34" text-anchor="middle" class="rot">vaso fechado de Teflon</text>
      {:else}
        <path d="M120,70 L128,128 H172 L180,70 Z" class="vaso" /><path d="M126,110 H174" class="nivel" />
        <path d="M130,150 q-6,-12 0,-22 M150,152 q-6,-14 0,-26 M170,150 q-6,-12 0,-22" class="vapor" />
        <text x="196" y="96" class="rot">amostra + fundente</text>
        <text x="196" y="114" class="rot">(≥ 10 vezes a massa)</text>
        <text x="196" y="150" class="rot">chama</text>
      {/if}
      <!-- termômetro -->
      <line x1={TX0} x2={TX1} y1={TY} y2={TY} class="eixo" />
      {#each TICKS as t (t)}<line x1={tx(t)} x2={tx(t)} y1={TY} y2={TY + 4} class="eixo" /><text x={tx(t)} y={TY + 17} text-anchor="middle" class="rot">{t}</text>{/each}
      <text x={TX1} y={H - 2} text-anchor="end" class="rot">°C</text>
      {#if id === 'aberta' && teto != null}
        <rect x={tx(0)} y={TY - 16} width={tx(teto) - tx(0)} height="12" class="faixa" />
        <text x={tx(teto) + 6} y={TY - 6} class="rot forte">teto: {teto} °C</text>
      {:else if id === 'aberta'}
        <text x={TX0} y={TY - 8} class="rot">teto do {acido.nome}: sem valor</text>
      {:else if id === 'micro'}
        <rect x={tx(0)} y={TY - 16} width={tx(250) - tx(0)} height="12" class="faixa tracejada" />
        <line x1={tx(250)} x2={tx(250)} y1={TY - 24} y2={TY} class="ref" />
        <text x={tx(250) + 6} y={TY - 6} class="rot forte">até 250 °C no reator de 80 atm</text>
      {:else}
        <rect x={tx(300)} y={TY - 16} width={tx(1000) - tx(300)} height="12" class="faixa" />
        <line x1={tx(900)} x2={tx(900)} y1={TY - 24} y2={TY} class="ref" />
        <text x={tx(300)} y={TY - 22} class="rot forte">300 a 1000 °C; LiBO₂ ≈ 900 °C</text>
      {/if}
    </svg>
    <figcaption>Esquema. Barra: faixa de temperatura do método. No micro-ondas a barra é tracejada porque a temperatura do vaso comum não está no livro.</figcaption>
  </figure>
  <div class="cartao" aria-live="polite">
    <p class="nome">{met.nome}</p>
    <p>{met.texto}</p>
    <p class="mini"><strong>Tempo:</strong> {met.tempo}. <strong>Perdas e contaminação:</strong> {met.perdas}.</p>
    {#if id !== 'fusao'}<p class="mini"><strong>{acido.nome}:</strong> {acido.nota}</p>{/if}
  </div>
  <p class="rodape">Fonte: Fund8, Cap. 36 (p. 1056–1065). Segurança (HF, HClO₄, reator de alta pressão): na janela "Entenda melhor". A cópia do Fund8 é em espanhol.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .vaso { fill: none; stroke: var(--texto); stroke-width: 2; }
  .nivel { stroke: var(--area); stroke-width: 2.4; }
  .chapa { fill: var(--texto-secundario); }
  .forno { fill: none; stroke: var(--texto-secundario); stroke-width: 1.4; stroke-dasharray: 6 3; }
  .tampa { fill: var(--texto); }
  .valvula { fill: var(--texto-secundario); }
  .vapor { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; stroke-dasharray: 3 3; }
  .onda { fill: none; stroke: var(--area); stroke-width: 2; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .faixa { fill: var(--area-suave); stroke: var(--texto); stroke-width: 1.6; }
  .faixa.tracejada { stroke-dasharray: 5 3; }
  .ref { stroke: var(--texto); stroke-width: 1.4; stroke-dasharray: 2 3; }
  .cartao { border: 1px solid var(--texto-secundario); border-radius: var(--raio-md); padding: var(--espaco-2) var(--espaco-3); min-height: 14em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .cartao p { margin: 0 0 var(--espaco-2); }
  .nome { font-weight: 700; }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
