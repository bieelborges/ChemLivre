<script lang="ts">
  // Âncora: levar o nucleófilo às costas de um dos carbonos do epóxido, em ácido ou em base, e ver o anel abrir.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { correr } from '../figura-viva/animar';
  import { abertura, dados, principal, type Lado } from '../../lib/organica-09-alcoois-e-epoxidos';
  let { descricao }: { descricao: string } = $props();
  const EP = dados.epoxidos.itens;
  let k = $state(0), meio = $state<'acido' | 'base' | ''>(''), lado = $state<Lado>('dir'), p = $state(0), erro = $state<'' | 'frente' | 'impedido'>(''), feitos = $state(0);
  const e = $derived(EP[k]), ab = $derived(meio ? abertura(e.id, meio) : null), maior = $derived(meio ? principal(e.id, meio) : 'dir');
  $effect(() => { if (meio && p < 1) return correr((dt) => (p = Math.min(1, p + dt * 1.8))); });
  function chega(m: 'acido' | 'base', onde: string) {
    if (onde === 'cima') { erro = 'frente'; return; }
    if (abertura(e.id, m)[onde as Lado] === 0) { erro = 'impedido'; return; }
    erro = ''; meio = m; lado = onde as Lado; p = 0; feitos++;
  }
  const zera = () => { meio = ''; p = 0; erro = ''; }, XE = 118, XD = 212, Y = 146;
  // o oxigênio fica preso ao carbono que não foi atacado
  const ox = $derived(meio ? 165 + p * (lado === 'esq' ? 47 : -47) : 165), oy = $derived(78 - p * 14), nome = $derived(meio === 'base' ? 'OEt' : 'Cl');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Abrir o anel de três pontas">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <text x="16" y="22" class="rot-b">{e.nome}</text>
    <path d={`M ${XE} ${Y} H ${XD}`} class="lig" />
    {#if !meio || lado === 'dir' || p < 0.5}<path d={`M ${XE} ${Y} L ${ox} ${oy}`} class="lig" class:sai={meio && lado === 'esq'} />{/if}
    {#if !meio || lado === 'esq' || p < 0.5}<path d={`M ${XD} ${Y} L ${ox} ${oy}`} class="lig" class:sai={meio && lado === 'dir'} />{/if}
    <circle cx={ox} cy={oy} r="18" class="oo" /><text x={ox} y={oy + 5} text-anchor="middle" class="bola-t">{meio && p > 0.6 ? 'OH' : 'O'}</text>
    <!-- grupos do carbono da esquerda e da direita -->
    <path d={`M ${XE} ${Y} L 72 118 M ${XE} ${Y} L 66 164`} class="lig" /><text x="68" y="114" text-anchor="end" class="simb">H₃C</text><text x="60" y="172" text-anchor="end" class="simb">{k ? 'H₃C' : 'H'}</text>
    <path d={`M ${XD} ${Y} L 254 122 M ${XD} ${Y} L 260 164`} class="lig" /><text x="260" y="120" class="simb">H</text><text x="266" y="172" class="simb">H</text>
    <circle cx={XE} cy={Y} r="13" class="cc" class:mais={k === 1} /><circle cx={XD} cy={Y} r="13" class="cc" /><text x={XE} y={Y + 5} text-anchor="middle" class="bola-t">C</text><text x={XD} y={Y + 5} text-anchor="middle" class="bola-t">C</text>
    <text x="52" y="140" text-anchor="end" class="rot">{e.esq}</text><text x="300" y="146" class="rot">1º</text>
    {#if meio}{@const xn = lado === 'esq' ? XE : XD}<path d={`M ${xn} ${Y + 13} V ${Y + 62 - p * 14}`} class="lig nova" /><circle cx={xn} cy={Y + 62 - p * 10} r="19" class="nu" /><text x={xn} y={Y + 67 - p * 10} text-anchor="middle" class="bola-t">{nome}</text>{/if}
    {#if ab && p >= 1}<rect x="60" y="246" width="240" height="24" rx="5" class="tubo" /><rect x="60" y="246" width={ab.esq * 2.4} height="24" class="bE" /><rect x={60 + ab.esq * 2.4} y="246" width={ab.dir * 2.4} height="24" class="bD" />{#if ab.esq}<text x={60 + ab.esq * 1.2} y="263" text-anchor="middle" class="bola-t">{ab.esq}</text>{/if}<text x={60 + ab.esq * 2.4 + ab.dir * 1.2} y="263" text-anchor="middle" class="bola-t">{ab.dir}%</text><text x="60" y="288" class="rot">ataque à esquerda</text><text x="300" y="288" text-anchor="end" class="rot">à direita</text>{/if}
    {#if !meio}<text x="84" y="314" text-anchor="middle" class="rot-b">HCl (ácido)</text><text x="276" y="314" text-anchor="middle" class="rot-b">etóxido (base)</text>
      {#each ['acido', 'base'] as const as m, i (m)}<Peca casa={{ x: i ? 276 : 84, y: 272 }} w={64} h={56} raio={44} alvos={[{ id: 'esq', x: XE, y: 212, nome: 'atrás do carbono da esquerda' }, { id: 'dir', x: XD, y: 212, nome: 'atrás do carbono da direita' }, { id: 'cima', x: 165, y: 38, nome: 'lado do oxigênio' }]} rotulo={i ? 'Etóxido' : 'Cloreto, em meio ácido'} aoencaixar={(id) => chega(m, id)}><circle r="20" class="nu" /><text y="5" text-anchor="middle" class="bola-t">{i ? 'EtO⁻' : 'Cl⁻'}</text>{#if !i}<circle cx="20" cy="-15" r="10" class="hh" /><text x="20" y="-11" text-anchor="middle" class="bola-t mini">H⁺</text>{/if}</Peca>{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if erro === 'frente'}Pela frente não entra: o oxigênio está no caminho. O ataque vem por trás, como na S<sub>N</sub>2.
    {:else if erro === 'impedido'}Em base, só tamanho importa, e este carbono está cercado. Tente o outro.
    {:else if meio && ab}{lado === maior ? 'É por aí que vai a maior parte.' : `Acontece, mas só ${ab[lado]}% vão por aí.`} {meio === 'base' ? 'Base: o carbono menos cercado.' : k ? 'Em ácido, o carbono terciário carrega parte da carga positiva e atrai o cloreto.' : 'Em ácido, sem carbono terciário, ainda vence o menos cercado.'} {feitos > 2 ? '' : 'Teste o outro meio e o outro epóxido.'}
    {:else}Três átomos espremidos num anel: ele quer abrir. Escolha um nucleófilo e o carbono que ele atacará. Por cima ou por baixo?{/if}
  </p>
  <button type="button" class="recomecar" onclick={zera}>Fechar o anel</button> <button type="button" class="recomecar" onclick={() => { k = 1 - k; zera(); }}>Outro epóxido</button>
</section>

<style>
  .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.2; } .cc { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .cc.mais { stroke-width: 3.6; } .nu { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.2; } .hh { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; } .mini { font-size: 11px; } .sai { stroke-dasharray: 4 5; } .nova { stroke: var(--acidos); } .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .bE { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 1.6; } .bD { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1.6; }
</style>
