<script lang="ts">
  // Cena 3: elétrons por uma folha de ouro formam anéis, como ondas; mais tensão, onda mais curta, anéis menores.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { anel, AN_OURO, dados, lambdaBola, lambdaEletron } from '../../lib/fisico-quimica-08-origens-quanticas';
  let { descricao }: { descricao: string } = $props();
  let V = $state(6000), bola = $state(false), menor = $state(1e9), viuBola = $state(false), ini = $state(false);
  const lam = $derived(lambdaEletron(V)), raios = $derived(AN_OURO.map((p) => anel(lam, p) * 1.55)), lb = lambdaBola(dados.comprimentos.bola_de_tenis.massa_kg, dados.comprimentos.bola_de_tenis.v_km_h);
  const muda = (v: number) => { V = lim(v, 5000, 60000); ini = true; menor = Math.min(menor, lam); };
  const onda = $derived(Array.from({ length: 81 }, (_, i) => `${62 + i},${96 + (bola ? 0 : 9 * Math.sin((i * 2 * Math.PI) / (lam * 1.3)))}`).join(' '));
  const vx = $derived(24 + ((V - 5000) / 55000) * 190), OP = [0.95, 0.7, 0.55, 0.5];
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Anéis de elétrons">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="10" y="78" width="48" height="36" rx="6" class="canhao" /><polyline points={onda} class="onda" />
    <rect x="146" y="52" width="6" height="88" class="ouro" /><text x="149" y="158" text-anchor="middle" class="rot">folha de ouro</text>
    <circle cx="274" cy="96" r="78" class="tela" />
    {#if !bola}{#each raios as r, k (k)}{#if r < 76}<circle cx="274" cy="96" r={r} class="anelzinho" style={`opacity:${OP[k]}`} />{/if}{/each}{/if}
    <circle cx="274" cy="96" r="5" class="centro" /><path d="M 154 96 L 268 96" class="guia-c" />
    <text x="274" y="194" text-anchor="middle" class="rot-b">{bola ? 'um ponto só' : `1º anel: ${(raios[0] / 1.55).toFixed(0)} mm`}</text>
    <text x="34" y="66" text-anchor="middle" class="rot">{bola ? 'lançador' : 'canhão'}</text>
    {#if bola}<circle cx="104" cy="96" r="11" class="bolinha" /><path d="M 95 90 q 9 6 18 0 M 95 102 q 9 -6 18 0" class="costura" />{/if}
    <text x="24" y="226" class="rot-b">{bola ? `λ = 5 × 10⁻³⁴ m` : `λ = ${lam.toFixed(1).replace('.', ',')} pm`}</text>
    {#if !bola}<rect x="24" y="246" width="190" height="7" rx="3.5" class="trilho" /><circle cx={vx} cy="249.5" r="9" class="alca" /><text x="24" y="282" class="rot">tensão</text><text x="214" y="282" text-anchor="end" class="rot-b">{Math.round(V / 1000)} mil volts</text>
      <Alca x={vx} y={249.5} w={48} h={44} rotulo="Tensão do canhão de elétrons" min={5} max={60} valor={Math.round(V / 1000)} texto={`${Math.round(V / 1000)} mil volts`} cursor="ew-resize" aomover={(p) => muda(5000 + ((p.x - 24) / 190) * 55000)} aoseta={(d) => muda(V + d * 5000)} />{/if}
    <Peca casa={{ x: 290, y: 256 }} w={70} h={56} raio={60} alvos={[{ id: 'c', x: 34, y: 96, nome: 'canhão' }]} rotulo={bola ? 'Elétron' : 'Bola de tênis'} aoencaixar={() => { bola = !bola; if (bola) viuBola = true; }}>{#if bola}<circle r="9" class="ele" /><text y="4" text-anchor="middle" class="sinal">−</text>{:else}<circle r="15" class="bolinha" /><path d="M -13 -7 q 13 9 26 0 M -13 7 q 13 -9 26 0" class="costura" />{/if}</Peca>
    <text x="290" y="296" text-anchor="middle" class="rot">{bola ? 'elétron' : 'bola de tênis'}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if bola}Bola de 57 g a 80 km/h: onda de 5 × 10⁻³⁴ m, pequena demais para qualquer fenda. Os anéis existem, mas ninguém os separa do centro.
    {:else if viuBola}O elétron é leve: sua onda tem o tamanho certo para “ver” as camadas de átomos do ouro.
    {:else if ini && lam < 7}Onda de {lam.toFixed(1).replace('.', ',')} pm, e os anéis encolheram. Mais rápido, mais curta: λ = h/p. Agora leve a bola de tênis ao canhão.
    {:else}Elétrons atravessam o ouro e desenham anéis. Balas não fazem isso; ondas, sim. Aumente a tensão: os anéis crescem ou encolhem?{/if}
  </p>
</section>

<style>
  .canhao { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .onda { fill: none; stroke: var(--destaque); stroke-width: 2.4; } .ouro { fill: var(--aviso); } .tela { fill: var(--acidos-suave); stroke: var(--texto); stroke-width: 2.2; } .anelzinho { fill: none; stroke: var(--acidos); stroke-width: 3; } .centro { fill: var(--acidos); }
  .bolinha { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 1.8; } .costura { fill: none; stroke: var(--aviso); stroke-width: 1.4; } .trilho { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; } .ele { fill: var(--destaque); } .sinal { fill: var(--superficie); font-weight: 700; }
</style>
