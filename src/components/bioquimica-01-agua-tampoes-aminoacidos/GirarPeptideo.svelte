<script lang="ts">
  // Cena 6: juntar dois aminoácidos (sai água) e tentar girar as três ligações da cadeia. Só a C–N resiste.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { correr } from '../figura-viva/animar';
  import dados from '../../data/bioquimica-01-agua-tampoes-aminoacidos.json';
  import { peptideo, type V } from '../../lib/bioquimica-01-figuras';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const P = dados.peptideo, S = 47, LONGE = 78;
  let vao = $state(LONGE), junto = $state(false), psi = $state(150), phi = $state(230), omega = $state(0), solto = $state(true), agua = $state(0), fez = $state({ psi: false, omega: false, phi: false }), ultimo = $state<'psi' | 'omega' | 'phi' | ''>('');
  const m = $derived(peptideo(psi, omega, phi));
  // vista: gira o modelo em y e x e projeta
  const ry = 0.42, rx = -0.5;
  const proj = (v: V, dx = 0) => { const X = v[0] - 0.66, x1 = X * Math.cos(ry) + v[2] * Math.sin(ry), z1 = -X * Math.sin(ry) + v[2] * Math.cos(ry); return { x: 180 + dx + x1 * S, y: 130 - (v[1] * Math.cos(rx) - z1 * Math.sin(rx)) * S, z: v[1] * Math.sin(rx) + z1 * Math.cos(rx) }; };
  const ESQ = ['C', 'O', 'CA1', 'N1', 'R1'], COR: Record<string, string> = { C: 'c', CA1: 'c', CA2: 'c', C2: 'c', O: 'o', N: 'n', N1: 'n', H: 'h', R1: 'r', R2: 'r' }, NOME: Record<string, string> = { C: 'C', CA1: 'Cα', CA2: 'Cα', C2: 'C', O: 'O', N: 'N', N1: 'N', H: 'H', R1: 'R', R2: 'R' };
  const at = $derived(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, proj(v, ESQ.includes(k) ? -vao / 2 : vao / 2)])));
  const LIG = [['N1', 'CA1'], ['R1', 'CA1'], ['CA1', 'C'], ['C', 'O'], ['N', 'H'], ['N', 'CA2'], ['CA2', 'C2'], ['CA2', 'R2']];
  const ordem = $derived(Object.keys(at).sort((a, b) => at[a].z - at[b].z));
  // folha do plano: metade esquerda fixa, metade direita acompanha ω
  const w = (x: number, y: number): V => [x, y * Math.cos((omega * Math.PI) / 180), y * Math.sin((omega * Math.PI) / 180)];
  const folha = (ps: V[], dx: number) => ps.map((p) => proj(p, dx)).map((p) => `${p.x},${p.y}`).join(' ');
  const meio = (a: string, b: string) => ({ x: (at[a].x + at[b].x) / 2, y: (at[a].y + at[b].y) / 2 });
  const EIXO = $derived([{ id: 'psi' as const, p: meio('CA1', 'C'), nome: 'Ligação Cα–C' }, { id: 'omega' as const, p: meio('C', 'N'), nome: 'Ligação C–N do peptídeo' }, { id: 'phi' as const, p: meio('N', 'CA2'), nome: 'Ligação N–Cα' }]);
  let base: { v: number; x: number } | null = null;
  function girar(id: 'psi' | 'omega' | 'phi', dx: number) {
    ultimo = id;
    if (id === 'omega') { solto = false; omega = 24 * Math.tanh(dx / 60); if (Math.abs(omega) > 8) fez.omega = true; return; }
    const v = (base?.v ?? 0) + dx * 2; if (id === 'psi') psi = v; else phi = v;
    if (Math.abs(dx) > 12) fez[id] = true;
  }
  $effect(() => { if (solto && Math.abs(omega) > 0.2) return correr((dt) => { omega = Math.abs(omega) < 0.6 ? 0 : omega * Math.exp(-9 * dt); }); });
  $effect(() => { if (junto && agua < 1) return correr((dt) => (agua = Math.min(1, agua + dt * 0.7))); });
  const puxar = (v: number) => { vao = lim(v, 0, LONGE); if (vao < 14) { vao = 0; junto = true; ultimo = ''; } };
  const tecla = (id: 'psi' | 'omega' | 'phi', d: number) => { if (id === 'omega') { ultimo = id; fez.omega = true; omega = 20 * d; solto = true; } else { fez[id] = true; ultimo = id; if (id === 'psi') psi += 20 * d; else phi += 20 * d; } };
  const norm = (v: number) => Math.round((((v % 360) + 540) % 360) - 180);
  const VARAS = [{ n: 'C=N', l: P.ligacao_dupla_CN_angstrom, c: '' }, { n: 'peptídeo', l: P.ligacao_CN_angstrom, c: 'eu' }, { n: 'C–N simples', l: P.ligacao_simples_CN_angstrom, c: '' }];
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Girar as ligações do peptídeo">
  <svg viewBox="0 0 360 312" class="cena-svg" role="group" aria-label={descricao}>
    {#if junto}<polygon points={folha([[-1.25, -1.75, 0], [0.66, -1.75, 0], [0.66, 1.75, 0], [-1.25, 1.75, 0]], 0)} class="folha" /><polygon points={folha([w(0.66, -1.75), w(2.55, -1.75), w(2.55, 1.75), w(0.66, 1.75)], 0)} class="folha" class:torta={Math.abs(omega) > 2} />{/if}
    {#if !junto}<path d={`M ${at.C.x} ${at.C.y} l 34 6`} class="lig" /><path d={`M ${at.N.x} ${at.N.y} l -26 -10`} class="lig" />{/if}
    {#each LIG as [a, b] (a + b)}<line x1={at[a].x} y1={at[a].y} x2={at[b].x} y2={at[b].y} class="osso" />{/each}
    <line x1={at.C.x + 3} y1={at.C.y - 1} x2={at.O.x + 3} y2={at.O.y - 1} class="fio" />
    {#if junto}<line x1={at.C.x} y1={at.C.y} x2={at.N.x} y2={at.N.y} class="osso" class:forca={Math.abs(omega) > 4} /><line x1={at.C.x + 8} y1={at.C.y + 8} x2={at.N.x - 8} y2={at.N.y + 8} class="parcial" />{/if}
    {#each ordem as k (k)}<circle cx={at[k].x} cy={at[k].y} r={k === 'H' ? 9 : 13} class={'at ' + COR[k]} /><text x={at[k].x} y={at[k].y + 4} text-anchor="middle" class="bola-t" class:cl={COR[k] !== 'h' && COR[k] !== 'r'}>{NOME[k]}</text>{/each}
    <!-- OH e H que saem como água -->
    {#if agua < 1}{@const ax = junto ? 218 + agua * 26 : at.C.x + 38}{@const ay = junto ? 206 + agua * 46 : at.C.y + 6}
      <g opacity={junto ? 1 - agua * agua : 1}><circle cx={ax} cy={ay} r="12" class="at o" /><text x={ax} y={ay + 4} text-anchor="middle" class="bola-t cl">O</text><circle cx={ax + 11} cy={ay + 12} r="8" class="at h" /><text x={ax + 11} y={ay + 16} text-anchor="middle" class="bola-t">H</text>
      {#if junto}<circle cx={ax - 11} cy={ay + 12} r="8" class="at h" /><text x={ax - 11} y={ay + 16} text-anchor="middle" class="bola-t">H</text>{:else}<circle cx={at.N.x - 28} cy={at.N.y - 11} r="8" class="at h" /><text x={at.N.x - 28} y={at.N.y - 7} text-anchor="middle" class="bola-t">H</text>{/if}</g>
      {#if junto}<text x={ax + 26} y={ay + 8} class="rot-b">água sai</text>{/if}{/if}
    {#if !junto}
      <path d={`M ${at.CA2.x + 14} 214 H ${at.CA2.x - 34} m 8 -6 l -8 6 l 8 6`} class="seta-f-c" />
      <Alca x={at.CA2.x} y={at.CA2.y + 20} w={110} h={130} rotulo="Segundo aminoácido" min={0} max={LONGE} valor={Math.round(vao)} texto={`a ${Math.round(vao)} de distância`} aomover={(p) => puxar(vao + (p.x - at.CA2.x) * 2)} aoseta={(d) => puxar(vao - Math.abs(d) * 26)} />
    {:else}
      {#each EIXO as e (e.id)}<ellipse cx={e.p.x} cy={e.p.y} rx="15" ry="15" class="anel" class:duro={e.id === 'omega' && fez.omega} class:livre={e.id !== 'omega' && fez[e.id]} />{/each}
      {#each EIXO as e (e.id)}<Alca x={e.p.x} y={e.p.y} w={44} h={48} rotulo={`${e.nome}: girar`} min={-180} max={180} valor={norm(e.id === 'psi' ? psi : e.id === 'phi' ? phi : omega)} texto={`${norm(e.id === 'psi' ? psi : e.id === 'phi' ? phi : omega)} graus`} cursor="ew-resize"
        aomover={(p) => { if (!base) base = { v: e.id === 'psi' ? psi : phi, x: p.x }; girar(e.id, p.x - base.x); }} aoseta={(d) => tecla(e.id, d)} aosoltar={() => { base = null; solto = true; }} />{/each}
    {/if}
    <!-- comprimentos em escala -->
    {#if fez.omega}{#each VARAS as v, i (v.n)}<text x="104" y={256 + i * 22} text-anchor="end" class="rot-b">{v.n}</text><path d={`M 114 ${252 + i * 22} h ${v.l * 110}`} class={'vara ' + v.c} /><text x={122 + v.l * 110} y={256 + i * 22} class="rot-b">{fmt(v.l, 2)} Å</text>{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !junto}Dois aminoácidos. Arraste o da direita até o outro: o OH de um e o H do outro vão sobrar.
    {:else if ultimo === ''}Saiu uma água e nasceu a ligação C–N. Agora puxe para o lado cada um dos três anéis. Qual ligação não aceita girar?
    {:else if ultimo === 'omega'}Esta resiste e volta: a C–N é um pouco dupla. Com {fmt(P.ligacao_CN_angstrom, 2)} Å, fica entre a simples e a dupla, e seis átomos ficam presos na mesma folha.
    {:else if fez.psi && fez.phi && fez.omega}Duas giram, uma não. A cadeia da proteína é uma fila de folhas rígidas que só dobram nos Cα.
    {:else}Esta gira solta: só o que está depois do Cα se mexe, e a folha fica parada. Tente as outras.{/if}
  </p>
  {#if junto}<button type="button" class="recomecar" onclick={() => { junto = false; vao = LONGE; agua = 0; omega = 0; psi = 150; phi = 230; fez = { psi: false, omega: false, phi: false }; ultimo = ''; }}>Separar de novo</button>{/if}
</section>

<style>
  .folha { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.2; opacity: 0.85; } .folha.torta { fill: var(--erro-suave); stroke: var(--erro); }
  .osso { stroke: var(--texto); stroke-width: 6; stroke-linecap: round; } .osso.forca { stroke: var(--erro); } .fio { stroke: var(--superficie); stroke-width: 1.6; } .parcial { stroke: var(--texto); stroke-width: 2.6; stroke-dasharray: 4 4; }
  .at { stroke: var(--texto); stroke-width: 1.5; } .c { fill: var(--texto-secundario); } .o { fill: var(--erro); } .n { fill: var(--quimiometria); } .h { fill: var(--superficie); } .r { fill: var(--redox-suave); } .cl { fill: var(--superficie); }
  .anel { fill: none; stroke: var(--destaque); stroke-width: 2.6; stroke-dasharray: 5 3; pointer-events: none; } .anel.duro { stroke: var(--erro); stroke-dasharray: none; } .anel.livre { stroke: var(--acidos); stroke-dasharray: none; }
  .vara { stroke: var(--texto-secundario); stroke-width: 8; stroke-linecap: butt; } .vara.eu { stroke: var(--destaque); }
</style>
