<script lang="ts">
  // Cena 3: HBr + butadieno. O cátion alílico no alto, dois vales: o perto (1,2) e o fundo (1,4). Gelo prende; morno deixa voltar.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { semMovimento } from '../figura-viva/gesto';
  import { bolinhas12, dados } from '../../lib/organica-07-aromaticidade';
  let { descricao }: { descricao: string } = $props();

  type B = 'frio' | 'morno';
  const N = 20;
  let banho = $state<B | null>(null), no12 = $state(0), hist = $state<string[]>([]), quieto = $state(true);
  let relogio: ReturnType<typeof setTimeout>;
  function levar(b: string) {
    clearTimeout(relogio); const antes = banho; banho = b as B;
    if (b === 'frio') { if (!antes) no12 = bolinhas12('frio'); hist = [...hist, antes ? 'congelou' : 'frio']; quieto = true; return; }
    const alvo = bolinhas12('morno'); if (!antes) no12 = bolinhas12('frio'); hist = [...hist, antes ? 'voltou' : 'morno']; quieto = false;
    if (semMovimento()) { no12 = alvo; quieto = true; return; }
    const passo = () => { if (no12 > alvo) { no12--; relogio = setTimeout(passo, 200); } else quieto = true; };
    relogio = setTimeout(passo, 700);
  }
  $effect(() => () => clearTimeout(relogio));
  // parado: a proporção medida; em movimento, a contagem das bolinhas
  const pct = $derived(!quieto ? Math.round((no12 / N) * 100) : no12 === bolinhas12('frio') ? dados.hbr_butadieno.frio.aduto_12 : no12 === bolinhas12('morno') ? dados.hbr_butadieno.morno.aduto_12 : Math.round((no12 / N) * 100));
  const recomecar = () => { clearTimeout(relogio); banho = null; no12 = 0; hist = []; quieto = true; };
  const lugar = (k: number) => { const e = k < no12, i = e ? k : k - no12, c = i % 5, l = Math.floor(i / 5), cx = e ? 98 : 262, fundo = e ? 158 : 188; return { x: cx + (c - 2) * 12 + (l % 2 ? 3 : 0), y: fundo - l * 11 }; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Dois vales">
  <svg viewBox="0 0 360 320" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 20 90 C 44 90 44 166 98 166 C 130 166 132 60 152 60 C 162 60 160 78 176 78 C 192 78 190 34 206 34 C 226 34 220 196 262 196 C 316 196 316 90 340 90 V 218 H 20 Z" class="terra" />
    <text x="176" y="98" text-anchor="middle" class="rot-b">cátion</text><text x="176" y="113" text-anchor="middle" class="rot">alílico</text>
    <text x="98" y="184" text-anchor="middle" class="rot-b">1,2: Br no C2</text><text x="262" y="210" text-anchor="middle" class="rot-b">1,4: Br na ponta</text>
    {#if banho}{#each Array(N) as _, k (k)}{@const p = lugar(k)}<circle r="5.4" class="bol" class:b14={k >= no12} style={`transform: translate(${p.x}px, ${p.y}px)`} />{/each}
      <text x="98" y="28" text-anchor="middle" class="simb">{pct}%</text><text x="282" y="28" text-anchor="middle" class="simb">{100 - pct}%</text>{/if}
    <!-- banhos -->
    <path d="M 26 250 V 304 q 0 8 8 8 H 118 q 8 0 8 -8 V 250" class="vidro-c" /><path d="M 28 264 H 124 V 304 q 0 6 -6 6 H 34 q -6 0 -6 -6 Z" class="gelo" />{#each [[40, 262], [100, 266], [112, 288], [42, 290]] as [x, y] (x)}<rect {x} {y} width="14" height="14" rx="2" class="cubo" transform={`rotate(${x} ${x + 7} ${y + 7})`} />{/each}<text x="76" y="244" text-anchor="middle" class="rot">gelo, 0 °C</text>
    <path d="M 234 250 V 304 q 0 8 8 8 H 326 q 8 0 8 -8 V 250" class="vidro-c" /><path d="M 236 264 H 332 V 304 q 0 6 -6 6 H 242 q -6 0 -6 -6 Z" class="quente" /><text x="284" y="244" text-anchor="middle" class="rot">morno, 40 °C</text>
    <Peca casa={banho === 'frio' ? { x: 76, y: 278 } : banho === 'morno' ? { x: 284, y: 278 } : { x: 180, y: 276 }} h={64} raio={70} alvos={[{ id: 'frio', x: 76, y: 278, nome: 'gelo' }, { id: 'morno', x: 284, y: 278, nome: 'banho morno' }].filter((a) => a.id !== banho)} rotulo="Frasco com butadieno e HBr" aoencaixar={levar}><path d="M -7 -28 V -12 A 20 20 0 1 0 7 -12 V -28 Z" class="frasco" /><path d="M -18 8 A 20 20 0 0 0 18 8 Z" class="dentro" /></Peca>
    {#if !banho}<text x="180" y="236" text-anchor="middle" class="rot">butadieno + HBr</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !banho}O cátion do meio pode receber o Br⁻ em dois lugares. O vale da esquerda está atrás de um morro baixo; o da direita é mais fundo, atrás de um morro alto. Leve o frasco a um dos banhos e veja quem ganha.
    {:else if banho === 'frio' && hist.at(-1) === 'congelou'}Esfriar depois não desfaz: ninguém tem energia para voltar. {N - no12 > no12 ? 'O 1,4 continua na frente.' : ''}
    {:else if banho === 'frio'}Frio: 71 a 29. As moléculas caem no vale do morro mais baixo e ficam presas. Vence quem se forma depressa: controle cinético. Leve o mesmo frasco ao banho morno.
    {:else if !quieto}No morno, as moléculas pulam de volta para o alto e tentam outra vez.
    {:else}Morno: 15 a 85. Com idas e vindas, a maioria acaba no vale mais fundo: controle termodinâmico. {hist.length < 3 ? 'E se voltar ao gelo?' : ''}{/if}
  </p>
  {#if banho}<button type="button" class="recomecar" onclick={recomecar}>Preparar outro frasco</button>{/if}
</section>

<style>
  .terra { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 2.4; } .bol { fill: var(--destaque); stroke: var(--superficie); transition: transform 0.6s ease; } .b14 { fill: var(--quimiometria); }
  .gelo { fill: var(--destaque-suave); } .cubo { fill: var(--superficie); stroke: var(--destaque); } .quente { fill: var(--erro-suave); } .frasco { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .dentro { fill: var(--redox-suave); stroke: var(--redox); }
  @media (prefers-reduced-motion: reduce) { .bol { transition: none; } }
</style>
