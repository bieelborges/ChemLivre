<script lang="ts">
  // Cena 4: descer a escada da glicólise é fácil; para voltar, cada queda grande pede um desvio próprio.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { altura, dados } from '../../lib/bioquimica-08-glicolise-e-pentoses';
  let { descricao }: { descricao: string } = $props();
  const D = dados.desvios.itens, X = (i: number) => 26 + i * 30.6, Y = (i: number) => 40 - altura(i) * 2.05;
  let k = $state(10), feitos = $state<string[]>([]), bate = $state(false), errado = $state(false);
  const custo = $derived((k < 10 ? 4 : 0) + (k < 7 ? 2 : 0));
  const perfil = Array.from({ length: 11 }, (_, i) => (i ? `H ${X(i) - 15.3} V ${Y(i)} H ${X(i)}` : `M 10 ${Y(0)} H ${X(0)}`)).join(' ') + ' H 348';
  function muda(v: number) { let a = lim(Math.round(v), 0, 10); bate = false; errado = false; while (k > a) { const d = D.find((q) => q.passo === k); if (d && !feitos.includes(d.id)) { bate = true; return; } k -= 1; } k = Math.max(k, a); }
  const nomes = ['glicose', '', '', '', '', '', '', '', '', 'PEP', 'piruvato'];
  const falta = $derived(D.filter((d) => !feitos.includes(d.id)));
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Subir as cachoeiras">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d={`${perfil} V 226 H 10 Z`} class="chao" /><path d={perfil} class="lig" />
    {#each D as d (d.id)}{@const x = X(d.passo) - 15.3}<path d={`M ${x} ${Y(d.passo - 1)} V ${Y(d.passo)}`} class="queda" />{#if feitos.includes(d.id)}<path d={`M ${x + 14} ${Y(d.passo) - 2} q 8 -26 -12 ${Y(d.passo - 1) - Y(d.passo) + 4} `} class="ponte" />{/if}{/each}
    <text x="12" y="62" class="rot-b">glicose</text><text x="350" y="216" text-anchor="end" class="rot-b">piruvato</text>
    <circle cx={X(k)} cy={Y(k) - 11} r="11" class="alca" />
    <Alca x={X(k)} y={Y(k) - 11} w={48} h={50} rotulo="Molécula subindo a via" min={0} max={10} valor={10 - k} texto={nomes[k] || `depois do passo ${k}`} cursor="ew-resize" aomover={(p) => muda((p.x - 26) / 30.6)} aoseta={(d) => muda(k + d)} />
    <text x="352" y="26" text-anchor="end" class="rot">fosfatos gastos</text><text x="352" y="50" text-anchor="end" class="simb">{custo}</text>
    {#each D as d, i (d.id)}{#if !feitos.includes(d.id)}<Peca casa={{ x: 62 + [2, 0, 1][i] * 118, y: 282 }} w={112} h={48} raio={44} alvos={falta.map((q) => ({ id: q.id, x: X(q.passo) - 15, y: (Y(q.passo) + Y(q.passo - 1)) / 2, nome: `queda do passo ${q.passo}` }))} rotulo={d.nome} aoencaixar={(id) => { if (id === d.id) { feitos = [...feitos, id]; errado = false; bate = false; } else errado = true; }}><rect x="-55" y="-22" width="110" height="44" rx="9" class="etiq-c" /><text y="-4" text-anchor="middle" class="mini">{['carboxila e', 'água tira o P', 'água tira o P'][i]}</text><text y="12" text-anchor="middle" class="mini">{['descarboxila', 'da frutose 1,6-BP', 'da glicose 6-P'][i]}</text></Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if k === 0}Glicose nova! Custou 6 ligações de fosfato; a descida só rendeu 2. É caro, mas cérebro e hemácias não vivem sem ela.
    {:else if errado}Essa enzima trabalha com outra molécula. Veja qual açúcar ou ácido existe em cada queda.
    {:else if bate}Queda alta demais: nenhuma enzima da glicólise sobe por aqui. Traga um desvio para esta cachoeira.
    {:else if k < 10}Nos degraus baixos, as mesmas enzimas andam para trás. Continue subindo.
    {:else}Na descida, a glicose rolou até piruvato. O fígado precisa fazer o contrário. Arraste a molécula ladeira acima.{/if}
  </p>
</section>

<style>
  .chao { fill: var(--acidos-suave); } .queda { stroke: var(--erro); stroke-width: 5; } .ponte { fill: none; stroke: var(--acidos); stroke-width: 5; stroke-linecap: round; } .mini { font-size: 11.5px; font-weight: 600; fill: var(--texto); pointer-events: none; }
</style>
