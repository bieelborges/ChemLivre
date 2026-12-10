<script lang="ts">
  // ============================================================
  // SetasLewis.svelte — ácido e base de Lewis como DOAÇÃO DE UM PAR de elétrons.
  // À esquerda: o esquema com a seta curva (do par isolado da base para o orbital vazio do ácido).
  // À direita: o diagrama de energia (DiagramaEnergia, o mesmo do módulo 4): o HOMO da base (ocupado),
  // o LUMO do ácido (vazio) e, ao "formar o aduto", o orbital LIGANTE que fica ABAIXO do HOMO da base
  // (é essa queda de energia que paga a ligação; Miessler, 5ª ed., p. 182–183 e 203–204).
  //
  // Dois casos, trocados por um botão (não há campo de digitar):
  //   · BF₃ + NH₃: energias reais da Tabela 6.16 (p. 205): HOMO = −I e LUMO = −A (aproximação de Pearson, Fig. 6.15, p. 204);
  //   · H⁺ + NH₃: o H⁺ não está na tabela, então o diagrama é só QUALITATIVO (sem números de energia para o ácido).
  // Os níveis do aduto (ligante e antiligante) são sempre esquemáticos: o livro não dá valores para eles.
  //
  // Props:
  //   descricao  (obrigatório) frase para leitor de tela
  //   caso       'bf3-nh3' (padrão) ou 'h-nh3': qual par aparece ao abrir
  // Teclado: Tab/Enter nos botões; no diagrama, ↑ ↓ trocam de nível e Enter no rótulo abre o cartão; Esc fecha.
  // Movimento: a seta e a troca de nível usam transição curta; com "reduzir movimento" tudo aparece na hora.
  // ============================================================
  import { untrack } from 'svelte';
  import DiagramaEnergia from '../DiagramaEnergia.svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { energiasDeFronteira, lacunaHomoLumo } from '../../lib/acidos-e-bases';
  import { ocupacaoVazia, type NivelDiagrama, type Ocupacao } from '../../lib/diagrama-energia';

  type Caso = 'bf3-nh3' | 'h-nh3';
  interface Props {
    descricao: string;
    caso?: Caso;
  }
  let { descricao, caso: casoInicial = 'bf3-nh3' }: Props = $props();

  let caso = $state<Caso>(untrack(() => casoInicial));
  let formado = $state(false);
  let cartao: CartaoItem;
  let textoCartao = $state({ titulo: '', corpo: [''] as string[] });

  const ev = (v: number) => v.toFixed(1).replace('.', ',');
  const EV_POR_UNIDADE = 4; // o diagrama usa "unidades"; 1 unidade = 4 eV (só muda a escala do desenho)

  // ---------- dados do caso ----------
  const base = energiasDeFronteira('NH3')!; // HOMO −10,7 eV (Tab. 6.16, p. 205)
  const acidoBf3 = energiasDeFronteira('BF3')!; // LUMO +3,5 eV
  const quantitativo = $derived(caso === 'bf3-nh3');
  const nomeAcido = $derived(quantitativo ? 'BF₃' : 'H⁺');
  // H⁺: a posição do LUMO é só esquemática (um pouco acima do HOMO da base), sem número
  const lumoAcido = $derived(quantitativo ? acidoBf3.lumo : base.homo + 10);
  const lacuna = $derived(quantitativo ? lacunaHomoLumo('BF3', 'NH3') : null);

  const niveis = $derived.by((): NivelDiagrama[] => {
    const lista: NivelDiagrama[] = [
      { id: 'homo', rotulo: 'HOMO de NH₃', nota: `par isolado, ≈ ${ev(base.homo)} eV`, energia: base.homo / EV_POR_UNIDADE, degenerescencia: 1, coluna: 0, classe: 'atomico', editavel: false },
      {
        id: 'lumo',
        rotulo: `LUMO de ${nomeAcido}`,
        nota: quantitativo ? `vazio, ≈ ${ev(acidoBf3.lumo)} eV` : 'orbital 1s vazio (sem escala)',
        energia: lumoAcido / EV_POR_UNIDADE,
        degenerescencia: 1,
        coluna: 2,
        classe: 'atomico',
        editavel: false,
      },
    ];
    if (formado) {
      lista.push(
        { id: 'lig', rotulo: 'ligante do aduto', nota: 'abaixo do HOMO', energia: base.homo / EV_POR_UNIDADE - 0.8, degenerescencia: 1, coluna: 1, classe: 'ligante', editavel: false, ligadoA: ['homo', 'lumo'] },
        { id: 'antilig', rotulo: 'antiligante do aduto', nota: 'acima do LUMO', energia: lumoAcido / EV_POR_UNIDADE + 0.8, degenerescencia: 1, coluna: 1, classe: 'antiligante', editavel: false, ligadoA: ['homo', 'lumo'] },
      );
    }
    return lista;
  });
  const ocupacao = $derived.by((): Ocupacao => {
    const o = ocupacaoVazia(niveis);
    o.homo = [[1, -1]];
    if (formado) o.lig = [[1, -1]];
    return o;
  });
  const marcas = $derived({ homo: 'HOMO', lumo: 'LUMO' });
  const descDiagrama = $derived(
    `Diagrama de energia: à esquerda o HOMO da amônia, com dois elétrons; à direita o LUMO do ${nomeAcido}, vazio.${
      formado ? ' No centro, o orbital ligante do aduto, abaixo do HOMO e com os dois elétrons, e o antiligante, acima do LUMO, vazio.' : ''
    }`,
  );

  const EXPLICACAO: Record<string, { titulo: string; corpo: (q: boolean) => string[] }> = {
    homo: {
      titulo: 'HOMO: o orbital que doa',
      corpo: () => ['É o orbital ocupado de maior energia da base: aqui, o par isolado do nitrogênio.', 'Energia ≈ −I (energia de ionização), aproximação de Pearson (Miessler, p. 204; dado da Tab. 6.16, p. 205).'],
    },
    lumo: {
      titulo: 'LUMO: o orbital que recebe',
      corpo: (q) => [q ? 'É o orbital vazio do boro no BF₃ (um p perpendicular ao plano da molécula).' : 'No H⁺ é o orbital 1s, totalmente vazio.', q ? 'Energia ≈ −A (afinidade eletrônica; Tab. 6.16, p. 205).' : 'Este caso é só qualitativo: o H⁺ não está na tabela de dureza do livro, então não há número de energia aqui.'],
    },
    lig: {
      titulo: 'Orbital ligante do aduto',
      corpo: () => ['Nasce da combinação dos dois orbitais e fica ABAIXO do HOMO da base. Os dois elétrons descem para ele.', 'Essa estabilização é o que "paga" a ligação covalente coordenada. A posição é esquemática (Miessler, p. 183, 203–204).'],
    },
    antilig: {
      titulo: 'Orbital antiligante do aduto',
      corpo: () => ['A outra combinação fica ACIMA do LUMO e permanece vazia. Posição esquemática.'],
    },
  };
  function abrirRotulo(id: string, el: HTMLElement) {
    const e = EXPLICACAO[id];
    if (!e) return;
    textoCartao = { titulo: e.titulo, corpo: e.corpo(quantitativo) };
    cartao.abrir(el);
  }

  function trocar(c: Caso) {
    caso = c;
    formado = false;
  }
</script>

<section class="lewis cartao" data-area="acidos" aria-label={descricao}>
  <div class="botoes" role="group" aria-label="Par de Lewis">
    <button type="button" class="botao" aria-pressed={caso === 'bf3-nh3'} onclick={() => trocar('bf3-nh3')}>BF₃ + NH₃</button>
    <button type="button" class="botao" aria-pressed={caso === 'h-nh3'} onclick={() => trocar('h-nh3')}>H⁺ + NH₃</button>
    <button type="button" class="botao principal" aria-pressed={formado} onclick={() => (formado = !formado)}>{formado ? 'Desfazer a doação' : 'Doar o par'}</button>
  </div>

  <div class="duas">
    <figure class="esquema">
      <svg viewBox="0 0 320 150" role="img" aria-label={`Seta curva saindo do par isolado do NH₃ em direção ao ${nomeAcido}`}>
        <text x="20" y="85" class="mol">NH₃</text>
        <text x="86" y="68" class="par-eletrons">:</text>
        <text x={quantitativo ? 220 : 240} y="85" class="mol">{nomeAcido}</text>
        {#if quantitativo}<rect x="214" y="48" width="14" height="14" class="orbital-vazio" rx="3" /> {:else}<circle cx="262" cy="52" r="7" class="orbital-vazio" />{/if}
        <path d="M 92 60 C 120 8, 200 8, {quantitativo ? 221 : 261} 42" class="seta" class:formada={formado} marker-end="url(#ponta-lewis)" />
        <defs>
          <marker id="ponta-lewis" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" class="ponta" /></marker>
        </defs>
        {#if formado}
          <text x="160" y="125" class="legenda-svg" text-anchor="middle">{quantitativo ? 'H₃N→BF₃ (aduto)' : 'NH₄⁺'}</text>
        {:else}
          <text x="160" y="125" class="legenda-svg" text-anchor="middle">o par do N vai para o orbital vazio</text>
        {/if}
      </svg>
      <figcaption>
        {#if quantitativo && lacuna !== null}
          Distância LUMO(ácido) − HOMO(base) ≈ {ev(lacuna)} eV (Fig. 6.15, p. 204).
        {:else}
          Caso qualitativo: sem energias do H⁺ na Tabela 6.16.
        {/if}
      </figcaption>
    </figure>

    <DiagramaEnergia {niveis} {ocupacao} {marcas} descricao={descDiagrama} aoTocarRotulo={abrirRotulo} />
  </div>

  <p class="estado" aria-live="polite">
    {formado
      ? 'O par desceu para o orbital ligante: ligação covalente coordenada.'
      : 'Toque nos níveis para ver o que cada um é.'}
  </p>
</section>

<CartaoItem bind:this={cartao} rotulo={`Nível: ${textoCartao.titulo}`} titulo={textoCartao.titulo}>
  {#each textoCartao.corpo as p}<p>{p}</p>{/each}
</CartaoItem>

<style>
  .lewis {
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-2);
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .botao {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    font: inherit;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .botao[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    font-weight: 600;
  }
  .botao.principal {
    margin-left: auto;
    min-width: 11rem; /* posição e largura fixas */
    background: var(--area);
    color: var(--superficie);
    border-color: var(--area);
  }
  .botao:focus-visible {
    outline: var(--contorno-foco) solid var(--texto);
    outline-offset: 2px;
  }
  .duas {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
    gap: var(--espaco-3);
    align-items: start;
  }
  .esquema {
    margin: 0;
    display: grid;
    gap: var(--espaco-2);
  }
  svg {
    width: 100%;
    height: auto;
  }
  .mol {
    font-family: var(--fonte-mono);
    font-size: 26px;
    fill: var(--texto);
  }
  .par-eletrons {
    font-family: var(--fonte-mono);
    font-size: 30px;
    font-weight: 700;
    fill: var(--area);
  }
  .orbital-vazio {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 2;
    stroke-dasharray: 4 3;
  }
  .seta {
    fill: none;
    stroke: var(--area);
    stroke-width: 3;
    stroke-linecap: round;
    stroke-dasharray: 400;
    stroke-dashoffset: 0;
    transition: stroke-width 300ms ease;
  }
  .seta.formada {
    stroke-width: 5;
  }
  .ponta {
    fill: var(--area);
  }
  .legenda-svg {
    font-size: 13px;
    fill: var(--texto-secundario);
  }
  figcaption {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .estado {
    margin: 0;
    min-height: 2.5rem;
    padding: var(--espaco-1) var(--espaco-2);
    background: var(--area-suave);
    border-radius: var(--raio-sm);
    color: var(--texto);
  }
  @media (prefers-reduced-motion: reduce) {
    .seta {
      transition: none;
    }
  }
</style>
