<script lang="ts">
  // ============================================================
  // EscolhaMolecula.svelte — escolher a molécula SEM formulário (regra do Gabriel: nada de <select>).
  // Três botões: ‹ anterior · [nome da molécula] · próxima ›. Tocar no nome abre um cartão colado a ele
  // (CartaoItem) com todas as moléculas em botões, agrupadas pelo grupo de ponto. Teclado: setas ← → no nome
  // trocam de molécula; Enter abre a lista; Esc fecha.
  // ============================================================
  import { formulaUnicode } from '../../lib/formula-unicode';
  import { MOLECULAS } from '../../lib/simetria';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import Simbolo from './Simbolo.svelte';

  interface Props {
    /** id da molécula escolhida (bind:valor) */
    valor: string;
    desativado?: boolean;
    /** texto para leitor de tela (ex.: "Molécula das operações") */
    rotulo?: string;
  }
  let { valor = $bindable(), desativado = false, rotulo = 'Molécula' }: Props = $props();

  const idx = $derived(Math.max(0, MOLECULAS.findIndex((m) => m.id === valor)));
  const atual = $derived(MOLECULAS[idx]);
  const curto = (nome: string) => nome.replace(/ \(.*\)$/, '');
  function passo(d: number) {
    if (desativado) return;
    valor = MOLECULAS[(idx + d + MOLECULAS.length) % MOLECULAS.length].id;
  }
  function tecla(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      passo(e.key === 'ArrowLeft' ? -1 : 1);
    }
  }
  let cartao: CartaoItem | undefined = $state();
  function escolher(id: string) {
    valor = id;
    cartao?.fechar();
  }
</script>

<div class="escolha" role="group" aria-label={rotulo}>
  <button type="button" class="seta" onclick={() => passo(-1)} disabled={desativado} aria-label="Molécula anterior">‹</button>
  <button
    type="button"
    class="nome"
    onclick={(e) => cartao?.abrir(e.currentTarget)}
    onkeydown={tecla}
    disabled={desativado}
    aria-haspopup="dialog"
    aria-label={`${rotulo}: ${formulaUnicode(atual.formula)}, ${curto(atual.nome)}. Setas trocam; Enter abre a lista.`}
  >
    <span class="mono">{formulaUnicode(atual.formula)}</span> · {curto(atual.nome)} <span aria-hidden="true">▾</span>
  </button>
  <button type="button" class="seta" onclick={() => passo(1)} disabled={desativado} aria-label="Próxima molécula">›</button>
</div>

<CartaoItem bind:this={cartao} rotulo={`${rotulo}: escolha`} titulo="Escolha a molécula">
  <div class="lista">
    {#each MOLECULAS as m}
      <button type="button" class="chip" aria-pressed={m.id === valor} onclick={() => escolher(m.id)}>
        <span class="mono">{formulaUnicode(m.formula)}</span> <span class="legenda"><Simbolo texto={m.grupo} /></span>
      </button>
    {/each}
  </div>
</CartaoItem>

<style>
  /* em 390 px o nome encolhe (reticências) e as duas setas ficam sempre visíveis */
  .escolha {
    display: flex;
    align-items: center;
    gap: var(--espaco-1);
    width: 100%;
    max-width: 30rem;
    min-width: 0;
  }
  .seta {
    flex: none;
  }
  .nome {
    flex: 1 1 auto;
  }
  .seta,
  .nome,
  .chip {
    min-height: var(--altura-toque);
    border: var(--borda-fina) solid var(--borda);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    cursor: pointer;
  }
  .seta {
    min-width: var(--altura-toque);
    border-radius: 50%;
    font-size: var(--tamanho-h3);
    line-height: 1;
  }
  .nome {
    min-width: 0;
    overflow: hidden;
    padding: 0 var(--espaco-3);
    border-radius: var(--raio-pilula);
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 600;
  }
  .seta:disabled,
  .nome:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .seta:focus-visible,
  .nome:focus-visible,
  .chip:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .lista {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .chip {
    padding: 0 var(--espaco-2);
    border-radius: var(--raio-pilula);
    font-size: var(--tamanho-rotulo);
  }
  .chip[aria-pressed='true'] {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
    border-color: var(--destaque-texto);
  }
</style>
