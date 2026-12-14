<script lang="ts">
  // Página PROVISÓRIA de conferência dos componentes de UX do laboratório (Fase C0).
  import { onMount } from 'svelte';
  import { criarCenaDemoUx } from '../../../lab/cena/demoUx';
  import FluxogramaMetodo from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento from './DiscussaoExperimento.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const etapas = [
    { id: 'seg', titulo: 'Segurança', resumo: 'Ler as fichas e vestir EPI.', fase: 'Preparo' },
    { id: 'pesar', titulo: 'Pesar o ácido', resumo: 'Massa exata na balança.', detalhe: '$n = \\dfrac{m}{M}$, com $m = 1{,}260\\ \\text{g}$ e $M = 126{,}07\\ \\text{g/mol}$ [PENDENTE_FONTE: massa de exemplo]', fase: 'Preparo' },
    { id: 'diss', titulo: 'Dissolver', resumo: 'Água quente e agitação.', fase: 'Reação' },
    { id: 'aquec', titulo: 'Aquecer', resumo: 'Chapa a cerca de 80 °C.', perigo: true, fase: 'Reação' },
    { id: 'mist', titulo: 'Misturar', resumo: 'Juntar as soluções devagar.', detalhe: '$\\ce{Al^3+ + 3 C2O4^2- -> [Al(C2O4)3]^3-}$', fase: 'Reação' },
    { id: 'filt', titulo: 'Filtrar', resumo: 'Büchner com vácuo.', fase: 'Isolamento' },
    { id: 'sec', titulo: 'Secar', resumo: 'Estufa até massa constante.', fase: 'Isolamento' },
    { id: 'rend', titulo: 'Rendimento', resumo: 'Comparar real e teórico.', detalhe: '$\\eta = \\dfrac{m_\\text{real}}{m_\\text{teórica}} \\times 100$', fase: 'Resultado' },
  ];
  let atual = $state<string | null>('aquec');
  const concluidas = $derived(etapas.slice(0, etapas.findIndex((e) => e.id === atual)).map((e) => e.id));

  const reagentes = [
    { nome: 'Ácido oxálico', formula: 'H2C2O4', ghs: ['GHS05', 'GHS07'], cid: '971', url: 'https://pubchem.ncbi.nlm.nih.gov/compound/oxalic%20acid#section=GHS-Classification' },
    { nome: 'Permanganato de potássio', formula: 'KMnO4', ghs: ['GHS03', 'GHS05', 'GHS09'], cid: null, url: 'https://pubchem.ncbi.nlm.nih.gov/compound/potassium%20permanganate#section=GHS-Classification' },
    { nome: 'Etanol', formula: 'C2H6O', ghs: ['GHS02', 'GHS07'], cid: '702', url: 'https://pubchem.ncbi.nlm.nih.gov/compound/ethanol#section=GHS-Classification' },
  ];
  let confirmado = $state(false);

  const cartoes = [
    { id: 'm1', tipo: 'metodologia' as const, pergunta: 'Por que filtrar a quente, antes de esfriar?', cenarios: [
      { texto: 'O sólido indesejado fica na solução e passa pelo filtro.', correto: false, porque: 'A impureza insolúvel é justamente o que o filtro retém.' },
      { texto: 'O produto ainda está dissolvido e passa; só as impurezas ficam.', correto: true, porque: 'A solubilidade é maior a quente, então o produto segue no filtrado.' }], explicacao: 'A solubilidade da maioria dos sais aumenta com a temperatura: a quente, o produto fica dissolvido e as impurezas sólidas são retidas.', dado: 'Seu rendimento: 72 % (dado de exemplo).' },
    { id: 't1', tipo: 'teoria' as const, pergunta: 'Qual é a carga do complexo $\\ce{[Al(C2O4)3]^3-}$?', cenarios: [
      { texto: '$3-$, pois $\\ce{Al^3+}$ + 3 × (2−) = 3−', correto: true, porque: 'Soma das cargas: 3 − 6 = −3.' },
      { texto: '$0$, o complexo é neutro', correto: false, porque: 'Três oxalatos trazem 6 cargas negativas; o alumínio só compensa 3.' },
      { texto: '$6-$, só contam os ligantes', correto: false, porque: 'O íon central também entra na soma.' }], explicacao: 'A carga do complexo é a soma da carga do metal com a dos ligantes.' },
    { id: 'm2', tipo: 'metodologia' as const, pergunta: 'O que acontece se a secagem parar antes da massa constante?', cenarios: [
      { texto: 'A massa medida fica maior, com água residual.', correto: true, porque: 'Água retida soma massa.' },
      { texto: 'A massa medida fica menor.', correto: false, porque: 'Faltou secar: sobra água, não falta.' }], explicacao: 'Por isso se pesa até a massa variar menos que o erro da balança.' },
  ];

  const passos = Array.from({ length: 4 }, (_, k) => ({ legenda: ['Pesamos o ácido oxálico: a massa define a quantidade de matéria.', 'Aquecemos a solução para dissolver tudo.', 'Misturamos devagar para formar o complexo.', 'Filtramos e secamos o produto.'][k], camera: k % 2 ? 'quadros' : 'geral', executar: () => {} }));

  let palco: HTMLDivElement;
  let f: ReturnType<typeof criarCenaDemoUx> | null = null;
  let quadro = $state<{ titulo: string; texto: string } | null>(null);
  let quadroAberto = $state(false);
  let ativo = $state<string | null>(null);
  let janela = $state<{ left: number; top: number; lado: string } | null>(null);
  const TEXTOS: Record<string, { titulo: string; texto: string }> = {
    'quadro-1': { titulo: 'Objetivo', texto: 'Sintetizar o complexo $\\ce{[Al(C2O4)3]^3-}$ e conferir a fórmula pela massa.\nO rendimento compara o que se obteve com o que a conta prevê: $\\eta = m_\\text{real}/m_\\text{teórica}$.' },
    'quadro-2': { titulo: 'Cálculo', texto: '$n = m/M$ e rendimento = real / teórico' },
  };
  onMount(() => {
    f = criarCenaDemoUx(palco);
    f.anticolisaoRotulos([]);
    f.aoTocar(async (a) => {
      if (TEXTOS[a]) { quadro = TEXTOS[a]; quadroAberto = true; return; }
      ativo = a;
      janela = null;
      f!.anticolisaoRotulos([a]);
      await f!.focarObjeto(a);
      const p = f!.posicaoJanelaAcoes(a, { w: 220, h: 120 });
      if (p) janela = { left: p.left, top: p.top, lado: p.lado };
    });
    return () => f?.destruir();
  });
  const camera = (n: string) => f?.focar(n);
  const reset = () => { f?.liberarTransparencias(); ativo = null; janela = null; f?.anticolisaoRotulos([]); f?.focar('geral'); };
</script>

<div class="pagina">
  <h2>Cena de teste (foco, oclusão, rótulos, quadros)</h2>
  <p class="legenda">Toque no erlenmeyer (atrás da bureta): a câmera sobe até vê-lo. Os rótulos que colidem recolhem. Toque nos quadros para ampliar.</p>
  <div class="linha"><button class="botao botao-secundario" id="t-erlen" onclick={() => f?.emitirToque('erlenmeyer')}>Tocar no erlenmeyer (atrás)</button></div>
  <div class="palco" bind:this={palco}>
    {#if janela}
      <div class="acoes" style="left:{janela.left}px; top:{janela.top}px"><b>Ações: {ativo}</b><br /><small>janela ao lado ({janela.lado}), fora do objeto</small><br /><button class="botao botao-secundario" onclick={reset}>Voltar</button></div>
    {/if}
  </div>

  <h2>Fluxograma</h2>
  <FluxogramaMetodo {etapas} {atual} {concluidas} />
  <div class="linha"><span class="legenda">Etapa atual:</span>
    {#each etapas as e}<button class="botao botao-secundario" onclick={() => (atual = e.id)}>{e.titulo}</button>{/each}
  </div>

  <h2>Fórmula em popover</h2>
  <p>A quantidade de matéria é <FormulaPopover rotulo="n = m/M" calculo={String.raw`$n = \dfrac{1{,}260\ \text{g}}{126{,}07\ \text{g/mol}} = 0{,}0100\ \text{mol}$`} /> e o rendimento é <FormulaPopover rotulo="$\eta$ = real/teórico">Compare a massa obtida com a prevista pela reação.</FormulaPopover>.</p>

  <h2>Segurança</h2>
  <ListaSeguranca {reagentes} {confirmado} aoConfirmar={() => (confirmado = true)} />

  <h2>Discussão</h2>
  <DiscussaoExperimento {cartoes} />

  <h2>Demonstração</h2>
  <ReprodutorDemonstracao {passos} aoCamera={camera} />
</div>
<QuadroAmpliado titulo={quadro?.titulo ?? ''} texto={quadro?.texto ?? ''} bind:aberto={quadroAberto} />

<style>
  .pagina { display: grid; gap: var(--espaco-3); }
  h2 { margin: var(--espaco-4) 0 0; font-size: var(--tamanho-h3); }
  .palco { position: relative; width: 100%; height: min(60vh, 560px); border-radius: var(--raio-md); overflow: hidden; }
  .palco :global(.rotulo-vivo) { background: var(--superficie); color: var(--texto); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); padding: 2px var(--espaco-2); font-size: var(--tamanho-legenda); white-space: nowrap; }
  .palco :global(.camada-rotulos) { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
  .acoes { position: absolute; z-index: 3; width: 220px; padding: var(--espaco-2) var(--espaco-3); background: var(--superficie); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); }
  .linha { display: flex; gap: var(--espaco-1); flex-wrap: wrap; align-items: center; }
</style>
