<script lang="ts">
  // Cena 2 (âncora): os dois planos peptídicos giram pela mão em volta do Cα; cada posição visitada pinta o mapa de Ramachandran.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { classificarRamachandran, normalizar, type Residuo } from '../../lib/bioquimica-02-estrutura-proteinas';
  import { LIGACOES, maiorChoque, residuo, type Atomo, type V } from '../../lib/bioquimica-02-figuras';
  let { descricao }: { descricao: string } = $props();
  let phi = $state(10), psi = $state(-10), res = $state<Residuo>('geral'), pintura = $state.raw<Record<string, boolean>>({}), achou = $state<string[]>([]);
  const NOME: Record<string, string> = { 'alfa-direita': 'hélice α', 'alfa-esquerda': 'hélice α canhota, rara', 'beta-antiparalela': 'folha β antiparalela', 'beta-paralela': 'folha β paralela', colageno: 'hélice do colágeno' };
  const CADEIA: Record<Residuo, string> = { geral: 'Ala', Gly: 'Gly', Pro: 'Pro' };
  const c = $derived(classificarRamachandran(phi, psi, res)), at = $derived(residuo(phi, psi)), choque = $derived(maiorChoque(at, res === 'Gly'));
  const bate = $derived(c.choqueEsterico && choque.invade > 0.35), g = (v: number) => `${Math.round(v)}`.replace('-', '−');
  // câmera um pouco de cima e de lado
  const ca = Math.cos(0.35), sa = Math.sin(0.35), cb = Math.cos(0.3), sb = Math.sin(0.3);
  const pr = (v: V) => { const x = v[0] * ca + v[2] * sa, z = -v[0] * sa + v[2] * ca, y = v[1] * cb - z * sb; return { x: 180 + x * 37, y: 184 - y * 37, z: v[1] * sb + z * cb }; };
  const P = $derived(Object.fromEntries(Object.entries(at).map(([k, v]) => [k, pr(v)])) as Record<Atomo, { x: number; y: number; z: number }>);
  const some = (k: string) => (k === 'CB' && res === 'Gly') || (k === 'H' && res === 'Pro');
  const pecas = $derived([
    ...LIGACOES.filter(([a, b]) => !some(a) && !some(b)).map(([a, b]) => ({ k: a + b, z: (P[a].z + P[b].z) / 2 - 0.3, a: P[a], b: P[b], at: '' })),
    ...(Object.keys(P) as Atomo[]).filter((k) => !some(k)).map((k) => ({ k: k as string, z: P[k].z, a: P[k], b: P[k], at: k as string })),
  ].sort((a, b) => a.z - b.z));
  const R: Record<string, number> = { C: 11, N: 11, O: 12, H: 7 };
  const plano = (ks: Atomo[]) => ks.map((k) => `${P[k].x},${P[k].y}`).join(' ');
  const gx = (f: number) => 38 + ((f + 180) / 360) * 228, gy = (s: number) => 244 - ((s + 180) / 360) * 228, CEL = 228 / 36;
  function pinta(f: number, s: number, mapa: Record<string, boolean>) { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = Math.floor((normalizar(f + i * 10) + 180 - 0.01) / 10), b = Math.floor((normalizar(s + j * 10) + 180 - 0.01) / 10); mapa[`${a},${b}`] = !classificarRamachandran(a * 10 - 175, b * 10 - 175, res).choqueEsterico; } }
  function ir(f: number, s: number) {
    const df = normalizar(f - phi), ds = normalizar(s - psi), n = Math.max(1, Math.ceil(Math.max(Math.abs(df), Math.abs(ds)) / 8)), m = { ...pintura };
    for (let k = 1; k <= n; k++) pinta(phi + (df * k) / n, psi + (ds * k) / n, m);
    phi = normalizar(f); psi = normalizar(s); pintura = m;
    const r = classificarRamachandran(phi, psi, res).regiao; if (NOME[r] && !achou.includes(r)) achou = [...achou, r];
  }
  const casaL = 330, sai = (id: string) => { res = id as Residuo; pintura = {}; achou = []; };
  // cada plano se gira arrastando para cima e para baixo; 1 unidade do desenho = 1,2°
  let iniF = 0, iniS = 0, presoF = $state(false), presoS = $state(false);
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Girar o esqueleto da proteína">
  <div class="par">
    <svg viewBox="0 0 360 370" class="cena-svg" role="group" aria-label={descricao}>
      <polygon points={plano(['CA0', 'O0', 'C0', 'N', 'CA'])} class="pl" /><polygon points={plano(['CA', 'C', 'O', 'CA2', 'N2'])} class="pl b" />
      {#each pecas as q (q.k)}{#if q.at}<circle cx={q.a.x} cy={q.a.y} r={R[q.at[0]!]! * (1 + q.z * 0.04)} class={`at ${q.at[0]}`} class:bate={bate && choque.par.includes(q.at as Atomo)} />{#if q.at === 'CA'}<text x={q.a.x} y={q.a.y + 4} text-anchor="middle" class="bola-t cl">Cα</text>{:else if q.at[0] !== 'H'}<text x={q.a.x} y={q.a.y + 4} text-anchor="middle" class="bola-t cl">{q.at === 'CB' ? 'R' : q.at[0]}</text>{/if}{:else}<line x1={q.a.x} y1={q.a.y} x2={q.b.x} y2={q.b.y} class="li" />{/if}{/each}
      {#if bate}{#each choque.par as k (k)}<circle cx={P[k].x} cy={P[k].y} r="19" class="colisao" />{/each}{/if}
      <!-- puxadores dos dois planos -->
      {#each [{ x: 26, r: 'φ', v: phi }, { x: 334, r: 'ψ', v: psi }] as m (m.r)}<path d={`M ${m.x} 120 V 240`} class="calha" /><circle cx={m.x} cy="180" r="19" class="alca" /><path d={`M ${m.x} 180 l ${15 * Math.sin((m.v * Math.PI) / 180)} ${-15 * Math.cos((m.v * Math.PI) / 180)}`} class="pont" /><path d={`M ${m.x - 6} 112 l 6 -8 l 6 8 M ${m.x - 6} 248 l 6 8 l 6 -8`} class="eixo" /><text x={m.x} y="92" text-anchor="middle" class="simb">{m.r}</text><text x={m.x} y="276" text-anchor="middle" class="rot-b">{g(m.v)}°</text>{/each}
      <Alca x={26} y={180} w={52} h={130} rotulo="Girar φ, em volta de N–Cα" min={-180} max={180} valor={Math.round(phi)} texto={`φ ${Math.round(phi)} graus, ${c.choqueEsterico ? 'átomos se chocam' : 'livre'}`} cursor="ns-resize" aomover={(q) => { if (!presoF) { presoF = true; iniF = phi; } ir(iniF - (q.y - 180) * 1.4, psi); }} aosoltar={() => (presoF = false)} aoseta={(d) => ir(phi + d * 5, psi)} />
      <Alca x={334} y={180} w={52} h={130} rotulo="Girar ψ, em volta de Cα–C" min={-180} max={180} valor={Math.round(psi)} texto={`ψ ${Math.round(psi)} graus, ${c.choqueEsterico ? 'átomos se chocam' : 'livre'}`} cursor="ns-resize" aomover={(q) => { if (!presoS) { presoS = true; iniS = psi; } ir(phi, iniS - (q.y - 180) * 1.4); }} aosoltar={() => (presoS = false)} aoseta={(d) => ir(phi, psi + d * 5)} />
      <text x="16" y={casaL + 5} class="rot">trocar R</text>
      {#each ['geral', 'Gly', 'Pro'] as const as k, i (k)}<Peca casa={{ x: 116 + i * 80, y: casaL }} alvos={[{ id: k, x: P.CA.x, y: P.CA.y, nome: 'carbono alfa' }]} raio={70} w={62} h={52} rotulo={`Cadeia lateral de ${CADEIA[k]}`} mostrarLugares={false} aoencaixar={sai}>{#snippet children()}<rect x="-28" y="-20" width="56" height="40" rx="8" class="ficha" class:atual={res === k} />{#if k === 'geral'}<text y="-3" text-anchor="middle" class="bola-t">CH₃</text>{:else if k === 'Gly'}<text y="-3" text-anchor="middle" class="bola-t">H</text>{:else}<path d="M 0 -17 L 9 -10 L 6 0 H -6 L -9 -10 Z" class="anel" />{/if}<text y="14" text-anchor="middle" class="rot">{CADEIA[k]}</text>{/snippet}</Peca>{/each}
    </svg>
    <svg viewBox="0 0 280 290" class="cena-svg grafico" role="group" aria-label="Mapa de φ contra ψ, pintado por onde a molécula já passou">
      <rect x="38" y="16" width="228" height="228" class="fundo" />
      {#each Object.entries(pintura) as [k, ok] (k)}{@const [a, b] = k.split(',').map(Number)}<rect x={38 + a! * CEL} y={244 - (b! + 1) * CEL} width={CEL + 0.3} height={CEL + 0.3} class={ok ? 'livre' : 'ruim'} />{/each}
      <path d="M 152 16 V 244 M 38 130 H 266" class="guia-c" /><rect x="38" y="16" width="228" height="228" class="eixo" />
      {#each [-180, 0, 180] as v (v)}<text x={gx(v)} y="260" text-anchor="middle" class="rot">{v < 0 ? '−180' : v}</text><text x="34" y={gy(v) + 4} text-anchor="end" class="rot">{v < 0 ? '−180' : v}</text>{/each}<text x="152" y="280" text-anchor="middle" class="rot-b">φ</text><text x="8" y="100" class="rot-b">ψ</text>
      <circle cx={gx(phi)} cy={gy(psi)} r="9" class="alca" />
      <Alca x={gx(phi)} y={gy(psi)} rotulo="Ponto do mapa: as setas mudam φ" min={-180} max={180} valor={Math.round(phi)} texto={`φ ${Math.round(phi)}, ψ ${Math.round(psi)} graus`} cursor="move" aomover={(q) => ir(Math.max(-179, Math.min(179, ((q.x - 38) / 228) * 360 - 180)), Math.max(-179, Math.min(179, ((244 - q.y) / 228) * 360 - 180)))} aoseta={(d) => ir(phi + d * 5, psi)} />
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if !Object.keys(pintura).length}{res === 'Gly' ? 'Glicina: no lugar de R há só um H.' : res === 'Pro' ? 'Prolina: o anel prende o N, e φ quase não gira.' : 'Duas placas rígidas presas no Cα.'} Puxe φ e ψ para girar cada uma. Onde os átomos não se chocam?
    {:else if c.choqueEsterico}{res === 'Pro' && (phi < -100 || phi > -40) ? 'O anel da prolina não deixa φ chegar aqui.' : bate ? 'Choque: os átomos circulados querem o mesmo espaço.' : 'Apertado demais: quase nenhuma proteína tem estes ângulos.'} O mapa fica vermelho aqui.
    {:else if NOME[c.regiao]}Livre, e você achou a {NOME[c.regiao]}. {achou.length < 3 ? 'Se todos os resíduos repetem este par de ângulos, a cadeia toma essa forma.' : 'Troque o R e veja como o mapa muda.'}
    {:else}Livre: os átomos passam sem se tocar. Continue pintando e procure a hélice, embaixo à esquerda, e a folha, em cima à esquerda.{/if}
  </p>
</section>

<style>
  .pl { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1; opacity: 0.8; } .pl.b { fill: var(--destaque-suave); stroke: var(--destaque); }
  .li { stroke: var(--texto); stroke-width: 4; stroke-linecap: round; } .at { stroke: var(--superficie); stroke-width: 1.2; } .at.C { fill: var(--texto-secundario); } .at.N { fill: var(--destaque); } .at.O { fill: var(--erro); } .at.H { fill: var(--superficie); stroke: var(--texto); } .bate { stroke: var(--erro); stroke-width: 4; } .cl { fill: var(--superficie); }
  .colisao { fill: none; stroke: var(--erro); stroke-width: 2.6; stroke-dasharray: 5 4; } .calha { stroke: var(--borda); stroke-width: 10; stroke-linecap: round; } .pont { stroke: var(--superficie); stroke-width: 3; stroke-linecap: round; pointer-events: none; }
  .ficha { fill: var(--superficie); stroke: var(--borda); stroke-width: 1.6; } .ficha.atual { stroke: var(--acidos); stroke-width: 2.6; fill: var(--acidos-suave); } .anel { fill: none; stroke: var(--texto); stroke-width: 2; }
  .fundo { fill: var(--superficie); } .livre { fill: var(--acidos); opacity: 0.55; } .ruim { fill: var(--erro); opacity: 0.3; }
</style>
