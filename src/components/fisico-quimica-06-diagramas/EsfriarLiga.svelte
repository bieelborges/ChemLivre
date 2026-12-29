<script lang="ts">
  // Cena 5: cadinho com chumbo e estanho. Fora do fogo, a curva de resfriamento se desenha: quebra quando nascem cristais, parada em 183 °C.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { dados, liga, liquidus, naCurvaT, noEutetico, resfriar } from '../../lib/fisico-quimica-06-diagramas';
  let { descricao }: { descricao: string } = $props();

  const E = dados.solda.eutetico;
  let pb = $state(7), sn = $state(3), chute = $state(230), fora = $state(false), t = $state(0);
  let guardadas = $state<{ w: number; d: string }[]>([]);
  const w = $derived((100 * sn) / (pb + sn)), c = $derived(resfriar(w)), fim = $derived(c[c.length - 1].t);
  const T = $derived(fora ? naCurvaT(c, t) : 350), pronto = $derived(fora && t >= fim);
  // na parada, o líquido que restava some aos poucos
  const parada = $derived(c.length === 5 && t > c[2].t && t < c[3].t);
  const puro = $derived(w === 0 || w === 100);
  const liq = $derived(!fora ? 1 : puro ? lim(1 - (t - c[1].t) / 4.5, 0, 1) : parada ? noEutetico(w) * (1 - (t - c[2].t) / (c[3].t - c[2].t)) : t >= c[c.length - 2].t ? 0 : liga(w, Math.max(T, E.T)).liq);
  const primeiro = $derived(w < E.w_Sn ? 'chumbo' : 'estanho');
  $effect(() => { if (!fora || pronto) return; if (semMovimento()) { t = fim; return; } return animar((dt) => (t = Math.min(fim, t + dt * 4))); });
  const gx = (s: number) => 34 + s * 8.6, gy = (q: number) => 176 - ((q - 110) / 250) * 160;
  const caminho = (ate: number) => { let d = `M ${gx(0)} ${gy(350)}`; for (const p of c) if (p.t < ate) d += ` L ${gx(p.t)} ${gy(p.T)}`; return `${d} L ${gx(ate)} ${gy(naCurvaT(c, ate))}`; };
  $effect(() => { if (pronto && !guardadas.some((g) => g.w === w)) guardadas = [...guardadas.slice(-2), { w, d: caminho(fim) }]; });
  const por = (q: string) => { if (pb + sn > 15) return; if (q === 'Pb') pb++; else sn++; };
  const voltar = () => { fora = false; t = 0; };
  function esvaziar() { pb = 1; sn = 1; voltar(); }
  // cristais: posições fixas dentro do cadinho; primeiros = sólido único, resto = mosaico fino
  const CR = Array.from({ length: 30 }, (_, k) => ({ x: -44 + ((k * 31) % 90), y: 22 - Math.floor(k / 8) * 13 + ((k * 7) % 5) }));
  const nasc = $derived(Math.round((1 - liq) * 30)), antes = $derived(Math.round((1 - noEutetico(w)) * 30));
  const ty = (q: number) => 206 - ((q - 110) / 250) * 170;
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Esfriar a solda">
  <div class="par">
    <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
      <rect x="24" y="238" width="112" height="46" rx="6" class="forno" /><path d="M 60 238 Q 50 226 62 216 Q 64 226 72 220 Q 78 210 84 220 Q 96 214 98 226 Q 102 232 98 238 Z" class="fogo" />
      <rect x="156" y="262" width="116" height="10" rx="3" class="forno" />
      {#snippet cadinho()}
        <path d="M -58 -34 L -48 32 Q -46 38 -38 38 H 38 Q 46 38 48 32 L 58 -34 Z" class="cad" /><path d="M -52 -20 L -44 30 Q -43 34 -36 34 H 36 Q 43 34 44 30 L 52 -20 Z" class="metal" />
        {#each CR.slice(0, nasc) as q, k (k)}<path d={k < antes ? 'M 0 -7 L 6 0 L 0 7 L -6 0 Z' : 'M -4 -4 H 4 M -4 0 H 4 M -4 4 H 4'} transform={`translate(${q.x * 0.9} ${q.y})`} class={k < antes ? `cr ${primeiro}` : 'fino'} />{/each}
      {/snippet}
      {#if !fora}
          <Peca casa={{ x: 190, y: 40 }} w={64} raio={80} alvos={[{ id: 'Pb', x: 80, y: 170, nome: 'cadinho' }]} rotulo="Lingote de chumbo" aoencaixar={por}><path d="M -26 10 L -20 -10 H 20 L 26 10 Z" class="cr chumbo" /><text y="5" text-anchor="middle" class="bola-t claro">Pb</text></Peca>
          <Peca casa={{ x: 190, y: 88 }} w={64} raio={80} alvos={[{ id: 'Sn', x: 80, y: 170, nome: 'cadinho' }]} rotulo="Lingote de estanho" aoencaixar={por}><path d="M -26 10 L -20 -10 H 20 L 26 10 Z" class="cr estanho" /><text y="5" text-anchor="middle" class="bola-t">Sn</text></Peca>
        <Peca casa={{ x: 80, y: 182 }} w={112} h={76} raio={70} alvos={[{ id: 'f', x: 214, y: 224, nome: 'bancada fria' }]} rotulo="Cadinho no fogo" aoencaixar={() => { t = 0; fora = true; }}>{@render cadinho()}</Peca>
      {:else}<g transform="translate(214 224)">{@render cadinho()}</g>{/if}
      <text x="80" y="24" text-anchor="middle" class="rot-b">{Math.round(w)}% de Sn</text><text x="80" y="42" text-anchor="middle" class="rot">{pb} de Pb, {sn} de Sn</text>
      <rect x="306" y="28" width="14" height="190" rx="7" class="vidro-c" /><rect x="309" y={ty(T)} width="8" height={214 - ty(T)} class="merc" /><text x="313" y="20" text-anchor="middle" class="rot-b">{Math.round(T)} °C</text>
      <path d={`M 302 ${ty(chute)} l -13 -8 v 16 Z`} class="alca vazia" /><text x="284" y={ty(chute) + 4} text-anchor="end" class="rot">1º cristal?</text>
      {#if !fora}<Alca x={294} y={ty(chute)} rotulo="Previsão: temperatura do primeiro cristal" min={150} max={340} valor={Math.round(chute)} texto={`${Math.round(chute)} graus`} cursor="ns-resize" aomover={(p) => (chute = lim(110 + ((206 - p.y) / 170) * 250, 150, 340))} aoseta={(d) => (chute = lim(chute + d * 10, 150, 340))} />{/if}
    </svg>
    <svg viewBox="0 0 220 200" class="cena-svg grafico" role="img" aria-label="Curva de resfriamento: temperatura contra tempo, com parada em 183 graus.">
      <path d="M 34 14 V 180 H 212" class="eixo" /><line x1="34" x2="212" y1={gy(183)} y2={gy(183)} class="guia-c" /><text x="30" y={gy(183) + 4} text-anchor="end" class="rot">183</text><text x="4" y="12" class="rot">T / °C</text><text x="212" y="196" text-anchor="end" class="rot">tempo →</text>
      {#each guardadas.filter((g) => g.w !== w) as g (g.w)}<path d={g.d} class="velha" />{/each}
      {#if fora}<path d={caminho(t)} class="curva-e" /><circle cx={gx(t)} cy={gy(T)} r="4.5" class="ponto" />{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if !fora}Ponha lingotes no cadinho, marque no termômetro quando você espera o primeiro cristal e leve o cadinho para a bancada fria.
    {:else if pronto && puro}Metal puro: uma parada só, em {Math.round(liquidus(w))} °C.
    {:else if pronto}{Math.abs(w - E.w_Sn) < 2.5 ? 'Quase nenhum cristal antes da hora: o líquido inteiro parou perto de 183 °C, como um metal puro. É a composição eutética, a da solda.' : `Primeiro nasceu ${primeiro}, em ${Math.round(liquidus(w))} °C (você marcou ${Math.round(chute)}). O líquido foi mudando até 61,9% de Sn e parou em 183 °C.`} {guardadas.length < 2 ? 'Mude a mistura e compare a parada.' : ''}
    {:else if parada}Parada: os dois metais solidificam juntos, e a temperatura não sai de 183 °C enquanto houver líquido.
    {:else if liq === 1}Tudo líquido, esfriando.
    {:else if liq === 0}Tudo sólido: um mosaico fino dos dois metais.
    {:else}Cristais de {primeiro}. O calor que eles soltam freia a queda, e o líquido fica mais rico no outro metal.{/if}
  </p>
  <div class="linha">{#if fora}<button type="button" class="recomecar" onclick={voltar}>Fundir de novo</button>{/if}<button type="button" class="recomecar" onclick={esvaziar}>Trocar o cadinho</button></div>
</section>

<style>
  .forno { fill: var(--borda); stroke: var(--texto-secundario); } .fogo { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .cad { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .metal { fill: var(--borda); }
  .cr { stroke: var(--texto); stroke-width: 1; } .chumbo { fill: var(--texto-secundario); } .estanho { fill: var(--solidos-suave); } .claro { fill: var(--superficie); } .fino { stroke: var(--texto); stroke-width: 1.2; fill: none; }
  .merc { fill: var(--erro); } .velha { fill: none; stroke: var(--texto-secundario); stroke-width: 1.4; stroke-dasharray: 3 3; }
</style>
