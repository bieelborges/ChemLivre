<script lang="ts">
  // ============================================================
  // PerfilDoPlasmaEZonas.svelte — cena 2 do M18: as zonas do plasma de ICP, de baixo para cima, e por que a análise se faz na zona de observação
  //   (Inst5, p. 217–218; Fund8, p. 859–860). As alturas do desenho são esquemáticas; só "10 a 30 mm" e "15 a 20 mm" vêm do texto.
  // Interação: um passo escolhe a zona (− / +, setas). Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, zonasDoPlasma } from '../../lib/instrumental-icp-preparo';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const Z = zonasDoPlasma();
  let iz = $state(2); // abre na zona de observação
  const z = $derived(Z[iz]);

  const W = 330, H = 236, X0 = 70, X1 = 160;
  // de baixo para cima: núcleo, transição, observação, cauda (alturas só esquemáticas)
  const ALTURAS = [46, 62, 58, 52];
  const topos = ALTURAS.map((_, i) => H - 14 - ALTURAS.slice(0, i + 1).reduce((s, a) => s + a, 0));
  const PADROES = ['pn', 'pt', 'po', 'pc'];
  const leitura = $derived(`Zona: ${z.nome}, ${z.altura}. ${z.o_que_se_ve} Temperatura: ${z.temperatura}`);
</script>

<section class="painel" data-area="elementos" aria-label="Zonas do plasma de ICP" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Zona do plasma" valor={z.nome} indice={iz} total={Z.length} aoMudar={(k) => (iz = k)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Coluna do plasma vista de lado, de baixo para cima: núcleo branco, região de transição, zona de observação a 15 a 20 milímetros da bobina e cauda em forma de chama. Zona escolhida: ${z.nome}, com contorno grosso.`}>
      <defs>
        <pattern id={`pn-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" class="fundo" /><circle cx="3" cy="3" r="1.4" class="tr" /></pattern>
        <pattern id={`pt-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" class="fundo" /><path d="M0,8 L8,0" class="tr2" /></pattern>
        <pattern id={`po-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" class="fundo" /><path d="M0,4 H8" class="tr2" /></pattern>
        <pattern id={`pc-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" class="fundo" /><path d="M0,0 L8,8 M8,0 L0,8" class="tr2" /></pattern>
      </defs>
      <line x1="40" x2="40" y1={topos[3]} y2={H - 14} class="eixo" /><path d={`M40,${topos[3] - 6} l-4,8 h8 z`} class="eixoponta" />
      <text x="12" y={H / 2} class="rot" transform={`rotate(-90 12 ${H / 2})`} text-anchor="middle">altura acima da bobina</text>
      {#each Z as zona, i (zona.id)}
        <rect x={X0} y={topos[i]} width={X1 - X0} height={ALTURAS[i]} fill={`url(#${PADROES[i]}-${uid})`} class={i === iz ? 'zona ativa' : 'zona'} />
        <text x={X1 + 12} y={topos[i] + ALTURAS[i] / 2 + 4} class={i === iz ? 'rot forte' : 'rot'}>{zona.nome}</text>
      {/each}
      <line x1={X0 - 8} x2={X0} y1={H - 14} y2={H - 14} class="eixo" /><text x={X0 - 12} y={H - 10} text-anchor="end" class="rot">tubo</text>
    </svg>
    <figcaption>Coluna esquemática (alturas fora de escala). Cada padrão é uma zona; o contorno grosso é a escolhida.</figcaption>
  </figure>
  <div class="cartao" aria-live="polite">
    <p class="nome">{z.nome} <span class="alt">({z.altura})</span></p>
    <p>{z.o_que_se_ve}</p>
    <p class="temp"><strong>Temperatura.</strong> {z.temperatura}</p>
  </div>
  <p class="rodape">{DADOS.plasma_zonas.vantagens}</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .fundo { fill: var(--area-suave); }
  .tr { fill: var(--texto-secundario); }
  .tr2 { stroke: var(--texto-secundario); stroke-width: 1.2; fill: none; }
  .zona { stroke: var(--texto-secundario); stroke-width: 1; }
  .zona.ativa { stroke: var(--texto); stroke-width: 3.2; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .eixoponta { fill: var(--texto-secundario); }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .cartao { border: 1px solid var(--texto-secundario); border-radius: var(--raio-md); padding: var(--espaco-2) var(--espaco-3); min-height: 12em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .cartao p { margin: 0 0 var(--espaco-2); }
  .nome { font-weight: 700; }
  .alt { font-weight: 400; color: var(--texto-secundario); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
