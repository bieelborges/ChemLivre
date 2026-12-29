<script lang="ts">
  // Cena 3: do (R)-2-octanol ao éter por tosilato (uma inversão) ou por brometo (duas); o OH sozinho não sai.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { reagir, type Grupo } from '../../lib/organica-09-alcoois-e-epoxidos';
  let { descricao }: { descricao: string } = $props();
  type R = 'TosCl' | 'PBr3' | 'EtO';
  let est = $state<{ g: Grupo; lado: 1 | -1 }>({ g: 'OH', lado: 1 }), l = $state(1), rota = $state<R[]>([]), nao = $state(false), fins = $state<string[]>([]);
  $effect(() => { if (Math.abs(l - est.lado) > 0.01) return animar((dt) => { const d = est.lado - l; l = Math.abs(d) < dt * 3 ? est.lado : l + Math.sign(d) * dt * 3; }); });
  function poe(r: R) { const n = reagir(est, r); if (!n) { nao = true; return; } nao = false; est = n; rota = [...rota, r]; if (n.g === 'OEt') fins = [...new Set([...fins, rota[0]])]; }
  const CX = 180, CY = 100, FR: { id: R; t: string; x: number }[] = [{ id: 'TosCl', t: 'TosCl', x: 62 }, { id: 'PBr3', t: 'PBr₃', x: 180 }, { id: 'EtO', t: 'EtO⁻', x: 298 }];
  const br = $derived([[-34, -52, 'CH₃'], [-46, 8, 'H'], [-30, 56, 'C₆H₁₃']].map(([x, y, t]) => ({ x: CX + (x as number) * l, y: CY + (y as number), t: t as string }))), gx = $derived(CX + 78 * est.lado);
  const zera = () => { est = { g: 'OH', lado: 1 }; rota = []; nao = false; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Uma ou duas viradas">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 180 20 V 180" class="espelho" />
    {#each br as b (b.t)}<path d={`M ${CX} ${CY} L ${b.x} ${b.y}`} class="lig" />{/each}<path d={`M ${CX} ${CY} H ${gx - 20 * est.lado}`} class="lig" />
    {#each br as b (b.t)}<circle cx={b.x} cy={b.y} r="17" class="gr" /><text x={b.x} y={b.y + 4.5} text-anchor="middle" class="bola-t peq">{b.t}</text>{/each}
    <circle cx={CX} cy={CY} r="13" class="cc" /><text x={CX} y={CY + 5} text-anchor="middle" class="bola-t">C</text>
    <circle cx={gx} cy={CY} r="25" class={`lg ${est.g}`} /><text x={gx} y={CY + 5} text-anchor="middle" class="bola-t">{est.g === 'OTos' ? 'OTos' : est.g}</text>
    <text x="344" y="28" text-anchor="end" class="rot-b">{est.lado === 1 ? 'mesmo lado do início' : 'lado invertido'}</text>
    <!-- caminhos já feitos -->
    <text x="16" y="206" class="rot">por tosilato:</text><text x="124" y="206" class="rot-b">{fins.includes('TosCl') ? 'uma virada, éter invertido' : '?'}</text><text x="16" y="226" class="rot">por brometo:</text><text x="124" y="226" class="rot-b">{fins.includes('PBr3') ? 'duas viradas, éter igual' : '?'}</text>
    {#each FR as f (f.id)}<Peca casa={{ x: f.x, y: 284 }} w={72} h={64} raio={62} alvos={[{ id: f.id, x: f.id === 'EtO' ? CX - 70 * est.lado : gx, y: CY, nome: f.id === 'EtO' ? 'costas do carbono' : 'grupo de saída' }]} rotulo={f.id === 'EtO' ? 'Etóxido' : f.id === 'PBr3' ? 'Tribrometo de fósforo' : 'Cloreto de tosila'} aoencaixar={() => poe(f.id)}>{#if f.id === 'EtO'}<circle r="24" class="lg OEt" />{:else}<path d="M -10 -28 H 10 V -16 L 22 -6 V 24 H -22 V -6 L -10 -16 Z" class="fr" />{/if}<text y="7" text-anchor="middle" class="bola-t">{f.t}</text></Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fins.length === 2 && est.g === 'OEt'}Dois caminhos, dois éteres espelhados. O tosilato não vira o carbono, porque só o H do OH é trocado. Escolher o reagente é escolher o lado.
    {:else if est.g === 'OEt'}{rota[0] === 'TosCl' ? 'O etóxido entrou por trás: uma virada só. O éter saiu com o lado trocado.' : 'Segunda virada: voltou ao lado do início.'} Recomece e vá pelo outro reagente.
    {:else if nao}{est.g === 'OH' ? 'Nada. O OH sairia como hidróxido, uma base forte: péssimo grupo de saída. Troque-o antes.' : 'Este reagente precisa de um OH livre. Use o etóxido, pelas costas do carbono.'}
    {:else if est.g === 'OTos'}Virou tosilato sem mexer no carbono: a ligação C–O nem se abriu. Agora ataque com etóxido.
    {:else if est.g === 'Br'}O brometo entrou por trás e virou o carbono como um guarda-chuva ao vento. Agora ataque com etóxido.
    {:else}Queremos trocar o OH por OEt. Tente direto com o etóxido, pelas costas do carbono.{/if}
  </p>
  <button type="button" class="recomecar" onclick={zera}>Voltar ao álcool</button>
</section>

<style>
  .espelho { stroke: var(--texto-secundario); stroke-width: 1.4; stroke-dasharray: 4 6; } .cc, .gr { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .peq { font-size: 11px; } .lg { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .lg.Br { fill: var(--aviso-suave); stroke: var(--aviso); } .lg.OTos { fill: var(--coordenacao-suave); stroke: var(--coordenacao); } .lg.OEt { fill: var(--acidos-suave); stroke: var(--acidos); } .fr { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; stroke-linejoin: round; }
</style>
