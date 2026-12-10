<script lang="ts">
  // ============================================================
  // OperacaoAnimada.svelte — figura das cenas 1 a 6 do módulo 3 (uma operação por cena).
  // Um painel por molécula: o ELEMENTO desenhado parado e a OPERAÇÃO animada (trilhas com seta), com contador
  // de potências (C3, C3², C3³ = E). Com `comparar`, duas moléculas lado a lado (metano × etano na inversão).
  //
  // Uso no MDX:
  //   <OperacaoAnimada client:visible molecula="NH3" operacao="Cn" descricao="…" />
  //   <OperacaoAnimada client:visible molecula="CH4" operacao="i" comparar="C2H6" descricao="…" />
  //   <OperacaoAnimada client:visible molecula="CH4" operacao="Sn" com3D descricao="…" />
  // Leve: só SVG; o 3D (3Dmol) só desce ao tocar em "Ativar 3D" (com3D).
  // ============================================================
  import type { TipoOperacao } from '../../lib/simetria';
  import PainelOperacao from './PainelOperacao.svelte';

  interface Props {
    /** id da molécula em src/data/simetria.json (ex.: "NH3") */
    molecula: string;
    /** tipo de operação da cena: "E", "Cn", "sigma", "i" ou "Sn" */
    operacao: TipoOperacao;
    /** só os eixos desta ordem (ex.: 3 na amônia); sem ele, todos os do tipo */
    n?: number;
    /** segunda molécula, lado a lado (ex.: "C2H6" ao lado do "CH4" na inversão) */
    comparar?: string;
    /** mostra a legenda "elemento (o que existe) × operação (o que se faz)" (cena 1) */
    elementoXOperacao?: boolean;
    /** oferece "Ativar 3D" (cena do Sn) */
    com3D?: boolean;
    /** descrição em texto da figura (obrigatória, para leitor de tela) */
    descricao: string;
  }
  let { molecula, operacao, n, comparar, elementoXOperacao = false, com3D = false, descricao }: Props = $props();
</script>

<figure class="operacao-animada cartao" class:dupla={!!comparar}>
  <p class="so-leitor">{descricao}</p>
  <div class="paineis">
    <PainelOperacao {molecula} {operacao} {n} {elementoXOperacao} {com3D} compacto />
    {#if comparar}<PainelOperacao molecula={comparar} {operacao} {n} {elementoXOperacao} {com3D} compacto />{/if}
  </div>
  <figcaption class="legenda">Modelo de bolas e varetas fora de escala. Fonte: Miessler, Fischer e Tarr, 5ª ed., p. 75–78.</figcaption>
</figure>

<style>
  .operacao-animada {
    display: grid;
    gap: var(--espaco-3);
    margin: 0;
    min-width: 0;
    max-width: 26rem; /* figura enxuta: não repete o tamanho da âncora */
  }
  .operacao-animada.dupla {
    max-width: 46rem;
  }
  .paineis {
    display: grid;
    gap: var(--espaco-4);
  }
  @media (min-width: 760px) {
    .dupla .paineis {
      grid-template-columns: 1fr 1fr;
    }
  }
  figcaption {
    margin: 0;
  }
</style>
