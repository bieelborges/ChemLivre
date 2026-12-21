<script lang="ts">
  // Cena 4: experimento de Anfinsen com a RNase A (8 Cys, 4 pontes). Três procedimentos, uma previsão.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { desfechoAnfinsen, pareamentosDissulfeto, fracaoNativaEmbaralhada, type Procedimento } from '../../lib/bioquimica-02-estrutura-proteinas';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const PROCS: [Procedimento, string][] = [
    ['tirar-juntos', 'Tirar a ureia e o redutor, e deixar oxidar ao ar'],
    ['oxidar-com-ureia', 'Tirar só o redutor, deixar oxidar com a ureia ainda presente, e só depois tirar a ureia'],
    ['so-ureia-sem-redutor', 'Só adicionar ureia, sem redutor (pontes intactas)'],
  ];
  const CURTO = ['tirar ureia e redutor juntos', 'oxidar ainda com ureia', 'só ureia, sem redutor'];
  let ip = $state(0); let palpite = $state<'ativa' | 'inativa' | null>(null);
  const d = $derived(desfechoAnfinsen(PROCS[ip][0]));
  const P = pareamentosDissulfeto(8);
  const nativo: [number, number][] = [[1, 5], [2, 8], [3, 6], [4, 7]]; // desenho genérico, não é o pareamento real da RNase A
  const aleat: [number, number][] = [[1, 2], [3, 8], [4, 5], [6, 7]];
  const px = (k: number) => 20 + (k - 1) * 40;
  const pares = $derived(d.embaralhada ? aleat : nativo);
  function mudar(k: number) { ip = k; palpite = null; }
</script>

<!-- ai-design-check-ignore-next-line sentence-case -- Anfinsen e Ramachandran são nomes próprios -->
<section role="group" class="bloco bq2" data-area="acidos" aria-label="Experimento de Anfinsen">
  <p class="et">A RNase A foi desnaturada em ureia com redutor: as 4 pontes S–S viraram 8 grupos –SH e a enzima perdeu a atividade. O que fazer depois?</p>
  <svg viewBox="0 0 400 {palpite === null ? 166 : 112}" width="100%" role="group" aria-label="Procedimento e previsão" class="palco">
    {#each PROCS as p, k (p[0])}
      <FichaSvg x={4} y={4 + k * 36} w={392} h={30} rotulo={CURTO[k]} aria={p[1]} fonte={10} ativa={ip === k} onescolher={() => mudar(k)} />
    {/each}
    {#if palpite === null}
      <text x="4" y="126" class="rot">A enzima fica…</text>
      <FichaSvg x={4} y={132} w={120} h={30} rotulo="ativa" fonte={9.5} onescolher={() => (palpite = 'ativa')} />
      <FichaSvg x={130} y={132} w={120} h={30} rotulo="inativa" fonte={9.5} onescolher={() => (palpite = 'inativa')} />
    {/if}
  </svg>
  {#if palpite !== null}
    <svg viewBox="0 0 340 90" role="img" aria-label={descricao}>
      <line x1="20" y1="60" x2="300" y2="60" class="eixo" />
      {#each Array.from({ length: 8 }, (_, k) => k + 1) as k}<circle cx={px(k)} cy="60" r="8" class="no" /><text x={px(k)} y="78" text-anchor="middle" class="rot">Cys</text>{/each}
      {#if PROCS[ip][0] !== 'so-ureia-sem-redutor'}
        {#each pares as [a, b], n}<path d="M {px(a)} 52 Q {(px(a) + px(b)) / 2} {8 + n * 4} {px(b)} 52" class="ss" class:errada={d.embaralhada} />{/each}
      {:else}
        {#each nativo as [a, b], n}<path d="M {px(a)} 52 Q {(px(a) + px(b)) / 2} {8 + n * 4} {px(b)} 52" class="ss" />{/each}
      {/if}
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{(palpite === 'ativa') === d.ativa ? 'Acertou. ' : 'Não era isso. '}{d.ativa ? 'A enzima volta a ser ativa.' : 'A enzima fica inativa.'}</strong>
      <span>{#if d.ativa}Sem ureia, as interações fracas dobram a cadeia e aproximam as Cys certas; a sequência contém toda a informação do dobramento.{:else if d.embaralhada}Com a cadeia solta pela ureia, as 8 Cys formam pares ao acaso: há {P} pareamentos possíveis e só 1 é o nativo (≈ {fmt(fracaoNativaEmbaralhada(8) * 100, 1)} %). Ao tirar a ureia, as pontes erradas prendem formas inativas. O desenho das pontes é genérico, não o pareamento real.{:else}Sem redutor as pontes nativas continuam, mas a ureia desfaz as interações fracas e a enzima segue desenovelada enquanto ela estiver presente.{/if}</span>
    </div>
  {/if}
</section>
