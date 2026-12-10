<script lang="ts">
  // ============================================================
  // OrdemDosOM.svelte — cena "mistura s–p": o mesmo diagrama, com a mistura s–p forte (ordem invertida) ou fraca.
  // Revisão de 09/12/2026 (achado 4): a mistura não "some" no O₂; ela diminui e não basta para inverter a ordem
  // (Miessler, p. 128). Por isso o alternador diz "forte / fraca" e se declara um recurso didático.
  // Só leitura: os elétrons já vêm distribuídos pelas regras (o aluno monta na âncora). Aqui o foco é a ORDEM:
  // ao trocar a mistura, o π2p e o σ2p trocam de lugar deslizando (400 ms; com "reduzir movimento", na hora),
  // e o resultado (ordem de ligação, desemparelhados) muda junto quando muda (o caso clássico é o B₂, p. 127).
  // Ordem do livro por espécie: Miessler, Fig. 5.7, p. 126; o porquê, p. 124–125 e 128. Tudo vem de src/lib/tom.ts.
  // Teclado: os botões; a tecla M (com o foco na figura) troca a mistura.
  // ============================================================
  import DiagramaEnergia from '../DiagramaEnergia.svelte';
  import {
    especie as buscarEspecie,
    niveis,
    orbitaisAtomicos,
    ocupacaoAtomica,
    preenchimentoCerto,
    contagemDeLigacao,
    magnetismo,
    misturaDoLivro,
  } from '../../lib/tom';

  interface Props {
    descricao: string;
    /** espécies dos botões (homonucleares do 2º período) */
    especies?: string[];
    especie?: string;
  }
  let { descricao, especies = ['B2', 'C2', 'N2', 'O2', 'F2'], especie = 'B2' }: Props = $props();
  const uid = $props.id();

  // svelte-ignore state_referenced_locally
  let id = $state(especie);
  // svelte-ignore state_referenced_locally
  let mistura = $state<boolean>(misturaDoLivro(especie) ?? true);

  const esp = $derived(buscarEspecie(id));
  const doLivro = $derived(mistura === esp.mistura_sp);
  const oms = $derived(niveis(id, mistura));
  const aos = $derived(orbitaisAtomicos(id, mistura));
  const ocupacao = $derived(preenchimentoCerto(id, mistura));
  const todos = $derived([...aos, ...oms]);
  const todaOcupacao = $derived({ ...ocupacaoAtomica(id), ...ocupacao });
  const cont = $derived(contagemDeLigacao(ocupacao, oms));
  const mag = $derived(magnetismo(ocupacao));
  // o que o mesmo número de elétrons daria com a outra ordem (para dizer se a troca muda o resultado)
  const outro = $derived(magnetismo(preenchimentoCerto(id, !mistura)));
  const virgula = (v: number) => String(v).replace('.', ',');
  const nomeMag = (t: 'para' | 'dia') => (t === 'para' ? 'paramagnético' : 'diamagnético');
  const formula = (x: string) => buscarEspecie(x).formula;

  function trocarEspecie(x: string) {
    id = x;
    mistura = misturaDoLivro(x) ?? true;
  }
  function tecla(e: KeyboardEvent) {
    if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      mistura = !mistura;
      e.preventDefault();
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<section class="ordem cartao" tabindex="-1" aria-labelledby={`${uid}-t`} aria-describedby={`${uid}-d`} onkeydown={tecla}>
  <header class="topo">
    <h3 id={`${uid}-t`}>A ordem dos orbitais moleculares muda</h3>
    <p id={`${uid}-d`} class="so-leitor">{descricao}</p>
  </header>
  <div class="controles">
    <div class="pilulas" role="group" aria-label="Espécie">
      {#each especies as x}
        <button type="button" class="pilula" aria-pressed={id === x} onclick={() => trocarEspecie(x)}>{formula(x)}</button>
      {/each}
    </div>
    <button type="button" class="pilula alternador" aria-pressed={mistura} onclick={() => (mistura = !mistura)}>
      Mistura s–p: <strong>{mistura ? 'forte (inverte a ordem)' : 'fraca (não inverte)'}</strong> <span class="tecla" aria-hidden="true">M</span>
    </button>
  </div>

  <p class="estado" aria-live="polite">
    {mistura ? 'π2p abaixo de σ2p' : 'σ2p abaixo de π2p'} ·
    {doLivro ? `ordem do livro para o ${esp.formula}` : `não é a ordem do livro para o ${esp.formula}`} (Miessler, Fig. 5.7, p. 126) ·
    OL {virgula(cont.ordem)} · {mag.desemparelhados} desemparelhado(s): <strong>{nomeMag(mag.tipo)}</strong>
    {#if outro.tipo !== mag.tipo}<span class="muda"> — aqui a troca muda o magnetismo!</span>{/if}
  </p>

  <DiagramaEnergia
    niveis={todos}
    ocupacao={todaOcupacao}
    realce={['σ2p', 'π2p']}
    descricao={`Diagrama de orbitais moleculares do ${esp.formula} com a mistura s–p ${mistura ? 'forte, ordem invertida' : 'fraca, sem inversão'}, só leitura.`}
  />
  <p class="legenda">
    O σ2s e o σ2p (mesma simetria, energias próximas) se repelem: o σ2p sobe (p. 124–125). De Li₂ a N₂ a mistura é forte e o σ2p
    passa o π2p; em O₂ e F₂, com a lacuna 2s–2p maior, ela diminui e não basta para inverter a ordem (p. 128). O botão é um
    alternador didático: ele troca só a ordem, para você ver o efeito. No N₂ a ordem é considerada
    controversa (p. 128); o espectro fotoelétrico apoia π2p abaixo de σ2p (p. 132). Diagrama qualitativo, sem escala.
  </p>
</section>

<style>
  .ordem {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .ordem:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  .topo h3 {
    margin: 0;
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2) var(--espaco-4);
    align-items: center;
  }
  .pilulas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .pilula {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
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
  .tecla {
    margin-left: var(--espaco-1);
    padding: 0 6px;
    border: var(--borda-fina) solid currentColor;
    border-radius: 4px;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
  }
  .estado {
    margin: 0;
  }
  .muda {
    font-weight: 600;
    color: var(--aviso);
  }
  .legenda {
    margin: 0;
  }
</style>
