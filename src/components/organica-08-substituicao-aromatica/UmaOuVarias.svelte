<script lang="ts">
  // Cena 4: alquilar deixa o anel mais reativo e não para; acilar o acalma; com NO2 nada entra.
  import '../figura-viva/estilo.css';
  import Anel from '../figura-viva/Anel.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  type E = 'R' | 'A';
  const TX: Record<string, string> = { R: 'C(CH₃)₃', A: 'COCH₃', N: 'NO₂' }, XS = [62, 180, 298], Y = 128;
  let an = $state<string[][]>([[], [], ['N']]), aviso = $state(''), bate = $state<number | null>(null);
  const cor = (a: string[]) => (a.length === 0 ? 1 : a[0] === 'R' ? 1 + a.length * 0.5 : a[0] === 'A' ? 0.35 : 0.12);
  function por(e: E, k: number) {
    const a = an[k]; bate = null;
    if (a.includes('N')) { bate = k; aviso = 'O NO₂ tira tantos elétrons que o anel não ataca. Friedel–Crafts não funciona aqui.'; return; }
    if (a.includes('A')) { bate = k; aviso = 'O grupo acila puxou elétrons do anel. Ele ficou menos reativo que o benzeno, e a reação para na primeira.'; return; }
    if (a.length >= 2) { bate = k; aviso = 'Dois grupos volumosos em para já ocupam o melhor lugar. Fique com este e tente a acilação em outro anel.'; return; }
    an[k] = [...a, e];
    aviso = e === 'R' ? (a.length ? 'Entrou outro! Com o primeiro grupo, o anel ficou mais rico em elétrons e reage mais fácil que o benzeno. É a polialquilação.' : 'Entrou. Agora o anel tem mais elétrons que o benzeno. Insista com outro cátion no mesmo anel.') : a.length ? 'Entrou em para ao grupo alquila, que ativa o anel. Agora ele para.' : 'Entrou, e o anel ficou mais pobre em elétrons. Insista no mesmo anel.';
  }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Uma vez ou várias">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each an as a, k (k)}
      <circle cx={XS[k]} cy={Y} r={34 + cor(a) * 12} class="nuvem" style={`opacity:${Math.min(1, cor(a) * 0.5)}`} />
      <g class:treme={bate === k}><Anel x={XS[k]} y={Y} r={36} dist={24} subs={{ ...(a[0] ? { 0: TX[a[0]] } : {}), ...(a[1] ? { 3: TX[a[1]] } : {}) }} /></g>
      <text x={XS[k]} y="28" text-anchor="middle" class="rot-b">{k === 2 ? 'nitrobenzeno' : a.length ? `${a.length === 1 ? 'uma vez' : 'duas vezes'}` : 'benzeno'}</text>
    {/each}
    <text x="180" y="226" text-anchor="middle" class="rot">halo: elétrons que o anel oferece</text>
    {#each [['R', '(CH₃)₃C⁺', 100], ['A', 'CH₃CO⁺', 260]] as [e, t, x] (e)}<Peca casa={{ x: +x, y: 276 }} w={100} h={48} raio={60} alvos={XS.map((q, k) => ({ id: String(k), x: q, y: Y, nome: k === 2 ? 'nitrobenzeno' : `anel ${k + 1}` }))} rotulo={e === 'R' ? 'Cátion terc-butila' : 'Cátion acílio'} aoencaixar={(q) => por(e as E, +q)}><rect x="-46" y="-18" width="92" height="36" rx="18" class={e === 'R' ? 'alq' : 'aci'} /><text y="5" text-anchor="middle" class="simb">{t}</text></Peca>{/each}
    <text x="100" y="316" text-anchor="middle" class="rot">alquilar</text><text x="260" y="316" text-anchor="middle" class="rot">acilar</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">{aviso || 'Três anéis e dois eletrófilos. Leve um cátion a um anel e tente pôr outro igual no mesmo lugar.'}</p>
  <button type="button" class="recomecar" onclick={() => { an = [[], [], ['N']]; aviso = ''; bate = null; }}>Anéis novos</button>
</section>

<style>
  .nuvem { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.4; stroke-dasharray: 3 4; transition: r 0.4s, opacity 0.4s; } .alq { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.8; } .aci { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 1.8; }
  .treme { animation: treme 0.35s; } @keyframes treme { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } } @media (prefers-reduced-motion: reduce) { .treme { animation: none; } .nuvem { transition: none; } }
</style>
