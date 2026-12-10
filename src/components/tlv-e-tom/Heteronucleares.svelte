<script lang="ts">
  // ============================================================
  // Heteronucleares.svelte — cena "HF e CO": quando os átomos são diferentes, cada OM puxa para um lado.
  //
  // Só leitura (o aluno monta na âncora). Mostra, lado a lado:
  //  - o diagrama de OM com os orbitais atômicos de cada átomo (energias da Tabela 5.2, p. 133, escritas no rótulo;
  //    as alturas são qualitativas: o átomo mais eletronegativo fica mais baixo) e HOMO/LUMO marcados;
  //  - para cada OM, uma RÉGUA qualitativa "de qual átomo vem mais" (ReguaContribuicao), sem coeficiente numérico:
  //    o livro só dá a ideia (o orbital atômico mais próximo em energia contribui mais, p. 133).
  // Tocar no nome de um nível abre o cartão colado a ele (tipo, régua e o porquê, com página).
  // Fontes: Miessler, 5ª ed., CO p. 134–135 (Fig. 5.13), HF Exemplo 5.3, p. 136. NO fica de fora (o livro não traz o diagrama).
  // ============================================================
  import DiagramaEnergia from '../DiagramaEnergia.svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import ReguaContribuicao from './ReguaContribuicao.svelte';
  import { especie as buscarEspecie, niveis, orbitaisAtomicos, ocupacaoAtomica, preenchimentoCerto, contagemDeLigacao } from '../../lib/tom';
  import { contribuicao, homoLumo, infoDoNivel } from '../../lib/tom-figuras';
  import { formatar } from '../../lib/estrutura-atomica';

  interface Props {
    descricao: string;
    especie?: 'CO' | 'HF';
  }
  let { descricao, especie = 'CO' }: Props = $props();
  const uid = $props.id();

  // svelte-ignore state_referenced_locally
  let id = $state<'CO' | 'HF'>(especie);
  const esp = $derived(buscarEspecie(id));
  const oms = $derived(niveis(id));
  const aos = $derived(orbitaisAtomicos(id));
  const ocupacao = $derived(preenchimentoCerto(id));
  const hl = $derived(homoLumo(oms, ocupacao));
  const marcas = $derived({ ...(hl.homo ? { [hl.homo]: 'HOMO' } : {}), ...(hl.lumo ? { [hl.lumo]: 'LUMO' } : {}) } as Record<string, string>);
  const cont = $derived(contagemDeLigacao(ocupacao, oms));
  // a lacuna citada no Exemplo 5.3 (2s do F × 1s do H), calculada dos dados da Tabela 5.2
  const lacunaHF = $derived.by(() => {
    const h = aos.find((a) => a.atomo === 'H')?.energia_eV;
    const f2s = aos.find((a) => a.atomo === 'F' && a.rotulo === '2s')?.energia_eV;
    return h != null && f2s != null ? h - f2s : null;
  });

  let cartao: CartaoItem | undefined = $state();
  let aberto = $state<string | null>(null);
  const nivelAberto = $derived(oms.find((n) => n.id === aberto) ?? null);
  const contribAberta = $derived(aberto ? contribuicao(id, aberto) : null);
  function abrir(nivel: string, el: HTMLElement) {
    aberto = nivel;
    cartao?.abrir(el);
  }
  function trocar(x: 'CO' | 'HF') {
    cartao?.fechar();
    id = x;
  }
</script>

<section class="hetero cartao" aria-labelledby={`${uid}-t`} aria-describedby={`${uid}-d`}>
  <header class="topo">
    <h3 id={`${uid}-t`}>Átomos diferentes: o OM puxa para um lado</h3>
    <p id={`${uid}-d`} class="so-leitor">{descricao}</p>
    <div class="pilulas" role="group" aria-label="Molécula">
      <button type="button" class="pilula" aria-pressed={id === 'CO'} onclick={() => trocar('CO')}>CO</button>
      <button type="button" class="pilula" aria-pressed={id === 'HF'} onclick={() => trocar('HF')}>HF</button>
    </div>
  </header>

  <div class="corpo">
    <DiagramaEnergia
      niveis={[...aos, ...oms]}
      ocupacao={{ ...ocupacaoAtomica(id), ...ocupacao }}
      {marcas}
      aoTocarRotulo={abrir}
      descricao={`Diagrama de orbitais moleculares do ${esp.formula}, só leitura, com HOMO ${hl.homo} e LUMO ${hl.lumo}. Toque no nome de um nível para abrir a explicação.`}
    />

    <details class="reguas-caixa">
    <summary>De qual átomo vem mais cada OM?</summary>
    <div class="reguas" role="list" aria-label="De qual átomo vem mais cada orbital molecular (qualitativo)">
      {#each [...oms].reverse() as n}
        {@const c = contribuicao(id, n.id)}
        {#if c}
          <div class="linha-regua" role="listitem">
            <span class="mono nome-om">{n.rotulo}{marcas[n.id] ? ` · ${marcas[n.id]}` : ''}</span>
            <ReguaContribuicao peso={c.peso} a={c.a} b={c.b} compacta />
          </div>
        {/if}
      {/each}
    </div>
  </details>
  </div>

  <p class="legenda">Esquema qualitativo, fora de escala. Toque no nome de um nível.</p>

  <CartaoItem bind:this={cartao} rotulo={`Orbital ${nivelAberto?.rotulo ?? ''} do ${esp.formula}`} titulo={nivelAberto ? `${nivelAberto.rotulo} · ${nivelAberto.nota}${marcas[nivelAberto.id] ? ` · ${marcas[nivelAberto.id]}` : ''}` : ''}>
    {#if nivelAberto}
      <p>{infoDoNivel(nivelAberto).tipo}</p>
      {#if contribAberta}
        <ReguaContribuicao peso={contribAberta.peso} a={contribAberta.a} b={contribAberta.b} />
        <p class="legenda">{contribAberta.porque}</p>
      {/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .hetero {
    max-width: 40rem;
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .topo h3 {
    margin: 0;
  }
  .pilulas {
    display: flex;
    gap: var(--espaco-1);
  }
  .pilula {
    min-width: 4rem;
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
  .corpo {
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: minmax(0, 1fr);
  }
  /* as réguas ficam embaixo do diagrama (ele precisa da largura toda para as colunas dos átomos) */
  .reguas {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
    gap: var(--espaco-2) var(--espaco-4);
  }
  .reguas-caixa summary {
    cursor: pointer;
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  .reguas p {
    margin: 0;
  }
  .linha-regua {
    display: grid;
    gap: 2px;
  }
  .nome-om {
    font-weight: 700;
    color: var(--texto);
  }
  .legenda {
    margin: 0;
  }
</style>
