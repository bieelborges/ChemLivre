<script lang="ts">
  // Cena 4: K⁺ e Na⁺ diante da bicapa e do canal. Os oxigênios do filtro substituem a água só no K⁺.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { semMovimento } from '../figura-viva/gesto';
  import { dados } from '../../lib/bioquimica-05-lipideos';
  let { descricao }: { descricao: string } = $props();

  type Ion = 'K' | 'Na';
  let chute = $state<Ion | null>(null), ion = $state<Ion | null>(null), fase = $state(0), msg = $state(''), passou = $state(0), tentou = $state<Ion[]>([]);
  // fase 1: no filtro; 2: do outro lado
  const RA = { K: 17, Na: 12 };
  let relogio: ReturnType<typeof setTimeout>;
  function levar(i: Ion, lugar: string) {
    if (!chute) { msg = 'Primeiro a previsão: ponha a etiqueta no íon que você acha que atravessa o canal.'; return; }
    if (lugar === 'bicapa') { msg = 'Bateu e voltou. Para entrar no óleo, o íon teria de largar a água que o cerca, sem nada em troca.'; return; }
    clearTimeout(relogio); ion = i; fase = 1; if (!tentou.includes(i)) tentou = [...tentou, i];
    msg = i === 'K' ? 'Encaixe exato: quatro oxigênios do canal tomam o lugar da água e tocam o K⁺ por todos os lados.' : 'O Na⁺ é menor, e os oxigênios não chegam até ele. Largar a água custa mais do que o canal devolve: ele volta.';
    relogio = setTimeout(() => { if (i === 'K') { fase = 2; passou++; } else { fase = 0; ion = null; } }, semMovimento() ? 600 : 1500);
  }
  $effect(() => () => clearTimeout(relogio));
  const agua = (r: number) => Array.from({ length: 6 }, (_, k) => { const a = (k * Math.PI) / 3; return { x: Math.cos(a) * (r + 9), y: Math.sin(a) * (r + 9) }; });
  function recomecar() { clearTimeout(relogio); chute = null; ion = null; fase = 0; msg = ''; passou = 0; tentou = []; }
</script>

{#snippet bola(i: Ion, molhado: boolean)}{#if molhado}{#each agua(RA[i]) as w, k (k)}<circle cx={w.x} cy={w.y} r="7" class="agua-m" />{/each}{/if}<circle r={RA[i]} class={`ion ${i}`} /><text y="4" text-anchor="middle" class="bola-t claro">{i}⁺</text>{/snippet}

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O filtro do potássio">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="0" y="0" width="360" height="106" class="agua" /><rect x="0" y="204" width="360" height="106" class="agua" />
    {#each Array(18) as _, k (k)}{#if k < 6 || k > 11}<g transform={`translate(${10 + k * 20} 112)`}><path d="M -3 6 V 40 M 4 6 V 40" class="cauda" /><circle r="8" class="cabeca" /></g><g transform={`translate(${10 + k * 20} 198) scale(1 -1)`}><path d="M -3 6 V 40 M 4 6 V 40" class="cauda" /><circle r="8" class="cabeca" /></g>{/if}{/each}
    <path d="M 126 96 Q 154 96 156 124 V 178 Q 154 214 126 214 Z M 234 96 Q 206 96 204 124 V 178 Q 206 214 234 214 Z" class="canal" />
    {#each [[158, 134], [202, 134], [158, 168], [202, 168]] as [x, y] (`${x}${y}`)}<circle cx={x} cy={y} r="6.5" class="ox" />{/each}<text x="240" y="92" class="rot">oxigênios do canal</text>
    {#if ion && fase === 1}<g transform="translate(180 151)">{@render bola(ion, false)}{#if ion === 'Na'}<path d="M -20 -10 l 6 5 M 20 -10 l -6 5 M -20 10 l 6 -5 M 20 10 l -6 -5" class="falta" />{/if}</g>{/if}
    {#each Array(Math.min(passou, 5)) as _, k (k)}<g transform={`translate(${60 + k * 60} 262)`}>{@render bola('K', true)}</g>{/each}
    <text x="8" y="16" class="rot">fora</text><text x="8" y="304" class="rot">dentro</text>
    {#if chute}<text x={chute === 'K' ? 70 : 290} y="16" text-anchor="middle" class="rot-b">sua aposta</text>{/if}
    {#each [{ i: 'K' as Ion, x: 70 }, { i: 'Na' as Ion, x: 290 }] as q (q.i)}{#if !(ion === q.i && fase === 1)}
      <Peca casa={{ x: q.x, y: 54 }} w={64} h={64} raio={62} alvos={[{ id: 'canal', x: 180, y: 112, nome: 'boca do canal' }, { id: 'bicapa', x: q.i === 'K' ? 60 : 300, y: 138, nome: 'bicapa' }]} rotulo={`Íon ${q.i === 'K' ? 'potássio' : 'sódio'}`} aoencaixar={(l) => levar(q.i, l)}>{@render bola(q.i, true)}</Peca>{/if}{/each}
    {#if !chute}<Peca casa={{ x: 180, y: 40 }} w={84} raio={56} alvos={[{ id: 'K', x: 70, y: 54, nome: 'potássio, o maior' }, { id: 'Na', x: 290, y: 54, nome: 'sódio, o menor' }]} rotulo="Previsão: etiqueta passa" aoencaixar={(i) => { chute = i as Ion; msg = ''; }}><rect x="-32" y="-13" width="64" height="26" rx="13" class="etiq-c" /><text y="4" text-anchor="middle" class="bola-t">passa?</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if msg}{msg} {fase === 2 && chute ? (chute === 'K' ? 'Sua aposta estava certa.' : 'Você apostou no menor; aqui o tamanho exato vence.') : ''} {tentou.length === 1 && fase !== 1 ? `Teste o ${tentou[0] === 'K' ? 'Na⁺' : 'K⁺'}.` : ''}
    {:else}O K⁺ tem raio de {String(dados.canal_K.raio_K_A).replace('.', ',')} Å; o Na⁺, de {String(dados.canal_K.raio_Na_A).replace('.', ',')} Å. {chute ? 'Leve um íon à bicapa e ao canal.' : 'Qual deles atravessa este canal? Ponha a etiqueta.'}{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .agua { fill: var(--destaque-suave); } .agua-m { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.2; } .cabeca { fill: var(--redox); } .cauda { stroke: var(--solidos); stroke-width: 2.4; fill: none; }
  .canal { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1.8; } .ox { fill: var(--erro); stroke: var(--superficie); } .ion { stroke: var(--superficie); stroke-width: 1.4; } .K { fill: var(--quimiometria); } .Na { fill: var(--solidos); } .claro { fill: var(--superficie); } .falta { stroke: var(--erro); stroke-width: 2; }
</style>
