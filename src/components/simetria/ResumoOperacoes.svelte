<script lang="ts">
  // ============================================================
  // ResumoOperacoes.svelte — as cinco operações numa fileira de botões de posição fixa; tocar abre um
  // cartão colado com o elemento, o que a operação faz e o link para a cena que a mostra em movimento.
  // Substitui a segunda âncora (a mesma do início da página), por pedido do Gabriel (09/12/2026).
  // Texto: resumo nosso; o livro reúne o mesmo na Tab. 4.1, p. 79 (Miessler, Fischer e Tarr, 5ª ed.).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import Simbolo from './Simbolo.svelte';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const OPERACOES = [
    { simbolo: 'E', nome: 'Identidade', elemento: 'nenhum', faz: 'Não muda nada.', cena: 'identidade' },
    { simbolo: 'C3', nome: 'Rotação própria Cn', elemento: 'eixo de rotação', faz: 'Gira 360°/n em torno do eixo.', cena: 'rotacao' },
    { simbolo: 'σ', nome: 'Reflexão', elemento: 'plano de reflexão', faz: 'Leva cada ponto ao lado oposto do plano, à mesma distância.', cena: 'reflexao' },
    { simbolo: 'i', nome: 'Inversão', elemento: 'centro de inversão', faz: 'Leva cada ponto ao lado oposto do centro.', cena: 'inversao' },
    { simbolo: 'S4', nome: 'Rotação imprópria Sn', elemento: 'eixo impróprio', faz: 'Gira 360°/n e depois reflete no plano perpendicular ao eixo.', cena: 'rotacao-reflexao' },
  ];
  let cartao: CartaoItem | undefined = $state();
  let aberta = $state(OPERACOES[0]);
</script>

<figure class="resumo cartao">
  <p class="so-leitor">{descricao}</p>
  <div class="fileira" role="group" aria-label="As cinco operações de simetria">
    {#each OPERACOES as o}
      <button type="button" class="op" aria-haspopup="dialog" onclick={(e) => { aberta = o; cartao?.abrir(e.currentTarget); }}>
        <span class="simb mono"><Simbolo texto={o.simbolo} /></span>
        <span class="legenda">{o.nome.replace(/ [A-Z]n$/, '')}</span>
      </button>
    {/each}
  </div>
  <CartaoItem bind:this={cartao} rotulo={`Operação: ${aberta.nome}`}>
    <p><strong>{aberta.nome}</strong></p>
    <p><span class="legenda">Elemento:</span> {aberta.elemento}</p>
    <p>{aberta.faz}</p>
    <p><a href={`#${aberta.cena}`}>Ver em movimento</a></p>
  </CartaoItem>
</figure>

<style>
  .resumo {
    margin: 0;
  }
  .fileira {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: var(--espaco-2);
  }
  .op {
    display: grid;
    justify-items: center;
    gap: var(--espaco-1);
    min-height: var(--altura-toque);
    padding: var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    cursor: pointer;
  }
  .op:hover {
    border-color: var(--destaque-texto);
  }
  .op:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .simb {
    font-size: var(--tamanho-h3, 1.25rem);
    font-weight: 700;
  }
  .legenda {
    font-size: var(--tamanho-legenda);
    text-align: center;
  }
</style>
