<script lang="ts">
  // ============================================================
  // CenaOrdemDeLigacao.svelte — cena "ordem de ligação e magnetismo".
  //
  // Junta três peças: a FormulaViva (biblioteca, src/components/visuais/) com OL = ½ (n_lig − n_anti), o DiagramaOM
  // (âncora, aqui uma cópia que não atende aos pedidos da página) e um SELO "paramagnético / diamagnético".
  // Tocar em n_lig realça os níveis ligantes no diagrama; em n_anti, os antiligantes; em OL, os dois.
  // Os números da fórmula são os do diagrama AGORA (o aluno monta e vê a conta mudar).
  // Fonte: OL, Miessler, 5ª ed., p. 124 (basta contar os elétrons de valência); para/dia, p. 125.
  // Fronteira: ferromagnetismo é propriedade de sólidos, não de uma molécula isolada (só uma frase no cartão do selo).
  // ============================================================
  import FormulaViva, { type TermoFormula } from '../visuais/FormulaViva.svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import MiniDiagramaOM from './MiniDiagramaOM.svelte';
  import { estadoFundamental } from '../../lib/tom-figuras';
  import { ESPECIES } from '../../lib/tom';
  import { formatar } from '../../lib/estrutura-atomica';

  interface Props {
    descricao: string;
    especie?: string;
    /** espécies dos botões do diagrama (padrão: as do 2º período e os íons do O₂) */
    especies?: string[];
  }
  let { descricao, especie: especieInicial = 'O2', especies = ['B2', 'C2', 'N2', 'O2', 'F2', 'O2+', 'O2-', 'He2'] }: Props = $props();

  // Cena enxuta (09/12/2026): o diagrama grande é a âncora; aqui só a conta, o selo e um mini-diagrama de leitura.
  let especie = $state(especieInicial);
  const formula = (x: string) => ESPECIES.find((e) => e.id === x)?.formula ?? x;
  const fund = $derived(estadoFundamental(especie));
  const estado = $derived({
    ligantes: fund.contagem.ligantes,
    antiligantes: fund.contagem.antiligantes,
    ordem: fund.contagem.ordem,
    desemparelhados: fund.magnetismo.desemparelhados,
    completo: true,
    idsLigantes: fund.niveis.filter((n) => n.tipo === 'ligante').map((n) => n.id),
    idsAntiligantes: fund.niveis.filter((n) => n.tipo === 'antiligante').map((n) => n.id),
  });
  let ativo = $state<string | null>(null);

  const valor = (v: number) => formatar(v, Number.isInteger(v) ? 0 : 1);
  const termos = $derived<TermoFormula[]>([
    {
      id: 'OL',
      simbolo: 'OL',
      italico: false,
      nome: 'ordem de ligação',
      explicacao: 'Quantas "ligações" a molécula tem, em média. Só os elétrons de valência contam (Miessler, p. 124).',
      valor: valor(estado.ordem),
    },
    '=',
    '½',
    '(',
    {
      id: 'lig',
      simbolo: 'n',
      sub: 'lig',
      nome: 'elétrons em orbitais ligantes',
      explicacao: 'Cada um aproxima os núcleos e fortalece a ligação. Realçados no diagrama.',
      valor: String(estado.ligantes),
    },
    '−',
    {
      id: 'anti',
      simbolo: 'n',
      sub: 'anti',
      nome: 'elétrons em orbitais antiligantes',
      explicacao: 'Cada um desfaz parte do que um ligante faz. Os não ligantes não entram na conta.',
      valor: String(estado.antiligantes),
    },
    ')',
  ]);
  const realce = $derived(
    !ativo ? null : ativo === 'lig' ? estado.idsLigantes : ativo === 'anti' ? estado.idsAntiligantes : [...estado.idsLigantes, ...estado.idsAntiligantes],
  );
  const para = $derived(estado.desemparelhados > 0);
  // o selo só dá o veredito com o diagrama completo (revisão de 09/12/2026, achado 15: vazio não é "diamagnético")
  const pronto = true;
  const veredito = $derived(!pronto ? '—' : para ? 'paramagnético' : 'diamagnético');

  let cartaoSelo: CartaoItem | undefined = $state();
</script>

<section class="cena-ol">
  <div class="topo">
    <FormulaViva
      {termos}
      bind:ativo
      mostrarValores
      descricao={`Ordem de ligação igual a meio vezes elétrons ligantes menos elétrons antiligantes.Agora, no ${formula(especie)}: ½ (${estado.ligantes} − ${estado.antiligantes}) = ${valor(estado.ordem)}.`}
    />
    <button
      type="button"
      class="selo"
      class:para={pronto && para}
      aria-haspopup="dialog"
      aria-label={`${pronto ? veredito : 'Magnetismo: complete o diagrama para ver'}; ${estado.desemparelhados} elétron(s) desemparelhado(s) no que está montado. Abrir explicação.`}
      onclick={(e) => cartaoSelo?.abrir(e.currentTarget)}
    >
      <span class="icone" aria-hidden="true">{!pronto ? '?' : para ? '↑ ↑' : '↑↓'}</span>
      <span><strong>{veredito}</strong><br /><span class="legenda">{pronto ? `${estado.desemparelhados} desemparelhado(s)` : 'complete o diagrama'}</span></span>
    </button>
  </div>

  <div class="pilulas" role="group" aria-label="Espécie">
    {#each especies as x}
      <button type="button" class="pilula" aria-pressed={especie === x} onclick={() => (especie = x)}>{formula(x)}</button>
    {/each}
  </div>

  <div class="mini-caixa"><MiniDiagramaOM {especie} {realce} largura={170} /></div>

  <CartaoItem bind:this={cartaoSelo} rotulo="Paramagnético e diamagnético" titulo={!pronto ? 'Paramagnético ou diamagnético?' : para ? 'Paramagnético' : 'Diamagnético'}>
    <p>
      {#if !pronto}Complete o diagrama: com elétron desemparelhado, a molécula é <strong>atraída</strong> por um campo magnético; com todos emparelhados, é <strong>levemente repelida</strong>.
      {:else if para}Tem elétron desemparelhado: a molécula é <strong>atraída</strong> por um campo magnético.
      {:else}Todos os elétrons emparelhados: a molécula é <strong>levemente repelida</strong> por um campo magnético.{/if}
      (Miessler, p. 125)
    </p>
    <p class="legenda">Não confunda com ferromagnetismo (o do ímã de geladeira): ele é de sólidos, em que muitos átomos se alinham juntos; aqui é uma molécula isolada.</p>
  </CartaoItem>
</section>

<style>
  .cena-ol {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-3) var(--espaco-5);
  }
  .selo {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
    min-height: var(--altura-toque);
    padding: var(--espaco-2) var(--espaco-3);
    border: var(--contorno-foco) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .selo.para {
    border-color: var(--destaque);
    background: var(--destaque-suave);
  }
  .icone {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-h3);
  }
  .pilulas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .pilula {
    min-width: 3.5rem;
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    cursor: pointer;
  }
  .pilula[aria-pressed='true'] {
    background: var(--destaque-suave);
    border-color: var(--destaque-texto);
    color: var(--destaque-texto);
    font-weight: 600;
  }
  .selo {
    min-width: 12rem;
  }
</style>
