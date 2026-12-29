<script lang="ts">
  // Cena 5: o mesmo alceno em dois béqueres. Marcar a previsão, verter os frascos na ordem e comparar onde o OH ficou.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import FrascoReagenteSvg from '../visuais/FrascoReagenteSvg.svelte';
  import AnelTopo from './AnelTopo.svelte';
  import { produtoNoAnel, reacao, type Centro } from '../../lib/organica-05-alquenos';
  let { descricao }: { descricao: string } = $props();

  type Estado = 'alceno' | 'merc' | 'boro' | 'oximercuracao' | 'hidroboracao';
  let copo = $state<Estado[]>(['alceno', 'alceno']);
  let chute = $state<(string | null)[]>([null, null]);
  let aviso = $state('');
  let ultimo = $state(0);
  const CX = [104, 296], CY = 128;
  const FR = [
    { id: 'hg', t: 'Hg(OAc)₂', s: 'em água', x: 50, cor: 'var(--solidos-suave)' },
    { id: 'na', t: 'NaBH₄', s: '', x: 150, cor: 'var(--borda)' },
    { id: 'bh', t: 'BH₃', s: 'em THF', x: 250, cor: 'var(--quimiometria-suave)' },
    { id: 'ox', t: 'H₂O₂', s: 'em OH⁻', x: 350, cor: 'var(--destaque-suave)' },
  ];
  const PASSO: Record<string, Partial<Record<Estado, Estado>>> = { hg: { alceno: 'merc' }, na: { merc: 'oximercuracao' }, bh: { alceno: 'boro' }, ox: { boro: 'hidroboracao' } };
  const pronto = (e: Estado) => e === 'oximercuracao' || e === 'hidroboracao';
  function verter(fr: string, c: number) {
    ultimo = c;
    const e = copo[c];
    if (pronto(e)) { aviso = 'Este béquer já tem o álcool. Use o outro ou recomece.'; return; }
    if (e === 'alceno' && chute[c] === null) { aviso = 'Antes de verter, leve a etiqueta OH? até o lugar do anel em que você espera o grupo.'; return; }
    const n = PASSO[fr][e];
    if (!n) {
      aviso = fr === 'na' ? (e === 'boro' ? 'O NaBH₄ troca mercúrio por H. Aqui há boro: falta o H₂O₂ em OH⁻.' : 'O NaBH₄ sozinho não reage com o alceno: primeiro o mercúrio precisa se prender à dupla.')
        : fr === 'ox' ? (e === 'merc' ? 'O H₂O₂ em OH⁻ troca boro por OH. Aqui há mercúrio: use o NaBH₄.' : 'O H₂O₂ em OH⁻ não ataca o alceno: primeiro o boro precisa entrar.')
        : 'A dupla já reagiu com o primeiro frasco. Agora verta o segundo da mesma sequência.';
      return;
    }
    copo[c] = n; aviso = '';
  }
  const INT: Record<'merc' | 'boro', { c1: Centro; c2: Centro }> = { merc: { c1: { cunha: 'CH₃', traco: 'OH' }, c2: { cunha: 'HgOAc' } }, boro: { c1: { cunha: 'CH₃', traco: 'H' }, c2: { traco: 'BH₂' } } };
  const desenho = (e: Estado) => (e === 'alceno' ? { c1: { plano: 'CH₃' }, c2: {}, dupla: true } : e === 'merc' || e === 'boro' ? INT[e] : (({ c1, c2 }) => ({ c1, c2 }))(produtoNoAnel(e)));
  const lugares = (c: number) => [{ id: 'c1', x: CX[c] + 32, y: CY - 46, nome: 'carbono com CH₃' }, { id: 'c2', x: CX[c] + 32, y: CY + 46, nome: 'carbono vizinho' }];
  const certo = (c: number) => chute[c] === (copo[c] === 'oximercuracao' ? 'c1' : 'c2');
  const frase = (c: number) => { const e = copo[c]; if (!pronto(e)) return ''; const r = reacao(e); return `${r.produto_do_1_metilciclopenteno}, ${r.rendimento_pct} %. ${certo(c) ? 'Você acertou o lugar do OH.' : 'O OH foi para o outro carbono.'}`; };
  function recomecar() { copo = ['alceno', 'alceno']; chute = [null, null]; aviso = ''; }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Dois caminhos para hidratar um alceno">
  <svg viewBox="0 0 400 338" class="cena-svg" role="group" aria-label={descricao}>
    {#each copo as e, c (c)}
      <path d={`M ${CX[c] - 86} 34 q 8 2 8 12 V 206 q 0 14 14 14 H ${CX[c] + 66} q 14 0 14 -14 V 46 q 0 -10 8 -12`} class="vidro" />
      <path d={`M ${CX[c] - 77} 62 H ${CX[c] + 79} V 206 q 0 13 -13 13 H ${CX[c] - 64} q -13 0 -13 -13 Z`} class={`liquido ${e}`} />
      <g transform={`translate(${CX[c] - 28} ${CY + 6})`}><AnelTopo r={40} letra={14} {...desenho(e)} /></g>
      {#if chute[c]}{@const l = lugares(c).find((q) => q.id === chute[c])!}<circle cx={l.x} cy={l.y} r="20" class="lugar vivo" style={pronto(e) ? 'opacity:.55' : ''} />{#if e === 'alceno'}<text x={l.x} y={l.y + 4} text-anchor="middle" class="bola-t">OH?</text>{/if}{/if}
      <text x={CX[c]} y="22" text-anchor="middle" class="rot">{e === 'merc' ? 'mercúrio e água presos' : e === 'boro' ? 'B e H num passo só' : pronto(e) ? `${reacao(e).rendimento_pct} %` : '1-metilciclopenteno'}</text>
    {/each}
    <line x1="6" y1="224" x2="394" y2="224" class="mesa" />
    {#each copo as e, c (c)}
      {#if e === 'alceno' && chute[c] === null}
        <Peca casa={{ x: CX[c] - 50, y: 80 }} alvos={lugares(c)} rotulo={`Previsão no béquer ${c + 1}: etiqueta OH`} aoencaixar={(i) => { chute[c] = i; aviso = ''; }}><rect x="-22" y="-13" width="44" height="26" rx="13" class="etiqueta" /><text y="4" text-anchor="middle" class="bola-t">OH?</text></Peca>
      {/if}
    {/each}
    {#each FR as f (f.id)}
      <Peca casa={{ x: f.x, y: 284 }} w={56} h={104} raio={80} mostrarLugares={false} alvos={CX.map((x, c) => ({ id: String(c), x, y: 74, nome: `béquer ${c + 1}` }))} rotulo={`Frasco de ${f.t} ${f.s}`} aoencaixar={(i) => verter(f.id, Number(i))}>
        <FrascoReagenteSvg altura={100} cor={f.cor} titulo={f.t} nota={f.s} letra={f.t.length > 7 ? 8.6 : 10} />
      </Peca>
    {/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if copo.includes('oximercuracao') && copo.includes('hidroboracao')}Mesmo alceno, dois álcoois. Com mercúrio, o OH vai para o carbono com CH₃ (92 %). Com boro, vai para o vizinho, na mesma face em que o H entrou, e fica trans ao CH₃ (85 %).
    {:else if pronto(copo[ultimo])}{frase(ultimo)} Faça o outro béquer com a outra sequência.
    {:else if copo[ultimo] === 'merc'}O mercúrio segurou os dois carbonos, e a água entrou no que tem CH₃. Falta trocar HgOAc por H: qual frasco faz isso?
    {:else if copo[ultimo] === 'boro'}Boro e H entraram juntos, pela mesma face: o boro no carbono com menos grupos. Falta trocar o boro por OH.
    {:else}Leve a etiqueta OH? ao carbono em que você espera o grupo. Depois verta os frascos: cada sequência tem dois.{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .vidro { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .liquido { fill: var(--destaque-suave); fill-opacity: 0.6; }
  .liquido.oximercuracao, .liquido.hidroboracao { fill: var(--acidos-suave); fill-opacity: 1; }
  .mesa { stroke: var(--texto-secundario); stroke-width: 3; }
  .etiqueta { fill: var(--superficie); stroke: var(--destaque); stroke-width: 1.8; }
</style>
