<script lang="ts">
  // Cena 5: endo × exo, em vista lateral. Virar o anidrido maleico antes de encostar no ciclopentadieno.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  let { descricao }: { descricao: string } = $props();
  const Y0 = 236, YF = 190;
  let v = $state(1), y = $state(Y0), fim = $state(''), viu = $state<string[]>([]), mexeu = $state(false);
  const endo = $derived(v < 0), perto = $derived((Y0 - y) / (Y0 - YF)), X = 214;
  const poe = (q: number) => { if (fim) return; mexeu = true; y = lim(q, YF, Y0); if (y <= YF + 1) { fim = endo ? 'endo' : 'exo'; if (!viu.includes(fim)) viu = [...viu, fim]; } }, vira = (a: number) => { if (fim) return; mexeu = true; v = lim(a, -1, 1); }, assenta = () => { v = v < 0 ? -1 : 1; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Por baixo ou por fora">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    <text x="14" y="22" class="rot">visto de lado</text><path d={`M 118 96 H ${X} L 262 58`} class="esq" /><text x="272" y="54" class="rot">CH₂</text><text x="60" y="100" class="rot-b">dieno</text>
    {#each [{ x: X, t: 'ponta' }, { x: 118, t: 'meio' }] as o (o.t)}<ellipse cx={o.x} cy="76" rx="12" ry="19" class="lo" /><ellipse cx={o.x} cy="116" rx="12" ry="19" class="lo mais" />{/each}
    <path d={`M ${X} ${y} L ${X + v * 96} ${y + 8}`} class="esq b" /><ellipse cx={X} cy={y - 20} rx="12" ry="19" class="lo mais b" /><ellipse cx={X} cy={y + 20} rx="12" ry="19" class="lo b" /><g opacity={Math.abs(v)}><ellipse cx={X + v * 96} cy={y - 12} rx="12" ry="19" class="lo mais b" /><ellipse cx={X + v * 96} cy={y + 28} rx="12" ry="19" class="lo b" /></g><text x={X + v * 96} y={y + 64} text-anchor="middle" class="rot">C=O</text>
    {#if perto > 0.4}<path d={`M ${X} 128 V ${y - 32}`} class="nov" class:tr={!fim} />{#if endo && v < -0.8}<path d={`M 118 134 V ${y - 30}`} class="extra" />{/if}{/if}
    <circle cx={X + v * 96 + v * 26} cy={y + 8} r="10" class="pega" /><circle cx={X} cy={y + 52} r="11" class="pega" />{#if fim}<text x="346" y="22" text-anchor="end" class="rot-b">{fim}</text>{/if}
    <Alca x={X} y={y + 46} w={56} h={56} rotulo="Subir o anidrido" min={0} max={100} valor={Math.round(perto * 100)} texto={`${Math.round(perto * 100)}% do caminho`} cursor="ns-resize" aomover={(p) => poe(p.y - 46)} aoseta={(d) => poe(y - d * 16)} />
    <Alca x={X + v * 114} y={y + 8} w={56} h={50} rotulo="Virar o anidrido" min={-1} max={1} valor={Math.round(v * 10) / 10} texto={endo ? 'C=O por baixo do dieno' : 'C=O para fora'} cursor="ew-resize" aomover={(p) => vira((p.x - X) / 114)} aoseta={(d) => vira(d)} aosoltar={assenta} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim === 'endo'}Este é o que se forma. Além das ligações novas, a C=O por baixo do dieno faz um contato extra (tracejado), que segura as duas peças na hora de fechar.
    {:else if fim === 'exo'}Encaixa, mas o livro diz que este produto não se forma aqui. {viu.includes('endo') ? 'Falta-lhe o contato extra.' : 'O que a outra posição tem a mais? Recomece e vire o anidrido.'}
    {:else if perto > 0.4}{endo ? 'Há um contato a mais, no meio do dieno.' : 'Só as pontas se tocam.'} Suba até encostar.
    {:else if mexeu}{endo ? 'C=O por baixo do dieno: posição endo.' : 'C=O para fora: posição exo.'} Agora suba o anidrido.
    {:else}Ciclopentadieno em cima, anidrido maleico embaixo. Escolha o lado da C=O e depois suba. Qual posição vence?{/if}
  </p>
  {#if fim}<button type="button" class="recomecar" onclick={() => { y = Y0; fim = ''; mexeu = false; }}>Recomeçar</button>{/if}
</section>

<style>
  .lo { fill: var(--superficie); stroke: var(--redox); stroke-width: 2.2; } .lo.mais { fill: var(--redox); } .lo.b { stroke: var(--acidos); } .lo.mais.b { fill: var(--acidos); } .esq { fill: none; stroke: var(--texto); stroke-width: 4; stroke-linecap: round; } .nov { stroke: var(--aviso); stroke-width: 7; stroke-linecap: round; } .nov.tr { opacity: 0.4; } .extra { stroke: var(--destaque); stroke-width: 5; stroke-dasharray: 3 7; stroke-linecap: round; } .pega { fill: var(--destaque); }
</style>
