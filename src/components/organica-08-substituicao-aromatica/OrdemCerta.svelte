<script lang="ts">
  // Cena 6: três frascos, três alvos. A mesma receita em outra ordem dá outra molécula, ou nenhuma.
  import '../figura-viva/estilo.css';
  import AnelDes from '../figura-viva/Anel.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { friedelFunciona, igual, reagir, type Anel, type Reagente } from '../../lib/organica-08-substituicao-aromatica';
  let { descricao }: { descricao: string } = $props();
  const ALVOS: { nome: string; a: Anel; dica: string }[] = [
    { nome: 'm-bromonitrobenzeno', a: { 0: 'NO2', 2: 'Br' }, dica: 'Quem precisa entrar primeiro para mandar o outro para meta?' },
    { nome: 'p-bromonitrobenzeno', a: { 0: 'Br', 3: 'NO2' }, dica: 'Agora o segundo precisa ir para para.' },
    { nome: '4-bromo-2-nitrotolueno', a: { 0: 'CH3', 1: 'NO2', 3: 'Br' }, dica: 'O CH₃ não entra num anel com NO₂.' }
  ];
  const FR: { id: Reagente; r: string; s: string }[] = [{ id: 'metilar', r: 'CH₃Cl', s: 'AlCl₃' }, { id: 'bromar', r: 'Br₂', s: 'FeBr₃' }, { id: 'nitrar', r: 'HNO₃', s: 'H₂SO₄' }];
  const T: Record<string, string> = { CH3: 'CH₃', NO2: 'NO₂', Br: 'Br' };
  let q = $state(0), a = $state<Anel>({}), passos = $state<string[]>([]), aviso = $state('');
  const alvo = $derived(ALVOS[q]), n = $derived(Object.keys(a).length), pronto = $derived(igual(a, alvo.a)), cheio = $derived(n >= Object.keys(alvo.a).length);
  const subs = (x: Anel) => Object.fromEntries(Object.entries(x).map(([k, g]) => [k, T[g!]]));
  function usar(r: string) {
    if (pronto) return;
    const s = reagir(a, r as Reagente);
    if (!s) { aviso = !friedelFunciona(a) ? 'O anel com NO₂ não faz Friedel–Crafts. O CH₃ tinha de entrar antes.' : ''; return; }
    a = s.anel; passos = [...passos, FR.find((x) => x.id === r)!.r]; aviso = '';
  }
  const limpar = () => { a = {}; passos = []; aviso = ''; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A ordem certa">
  <svg viewBox="0 0 360 340" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="8" y="8" width="140" height="180" rx="10" class="ficha" /><text x="78" y="28" text-anchor="middle" class="rot">alvo</text><AnelDes x={78} y={96} r={32} dist={22} subs={subs(alvo.a)} /><text x="78" y="182" text-anchor="middle" class="nome">{alvo.nome}</text>
    <text x="256" y="22" text-anchor="middle" class="rot-b">{passos.length ? passos.join(' → ') : 'benzeno'}</text><AnelDes x={256} y={116} r={46} subs={subs(a)} />
    {#if pronto}<circle cx="256" cy="116" r="14" class="ok" /><path d="M 249 116 l 5 6 l 10 -12" class="visto" />{/if}
    <path d="M 8 312 H 352" class="prat" />
    {#each FR as r, k (r.id)}<Peca casa={{ x: 66 + k * 114, y: 268 }} w={86} h={78} raio={76} alvos={[{ id: r.id, x: 256, y: 116, nome: 'anel' }]} rotulo={`Frasco ${r.r} com ${r.s}`} aoencaixar={usar}><path d="M -11 -40 H 11 V -26 L 36 -8 V 40 H -36 V -8 L -11 -26 Z" class="frasco" /><text y="8" text-anchor="middle" class="bola-t">{r.r}</text><text y="26" text-anchor="middle" class="bola-t">{r.s}</text></Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if pronto}{alvo.nome} pronto em {n} passos. {q === 0 ? 'O NO₂ entrou antes e mandou o Br para meta.' : q === 1 ? 'Os mesmos dois frascos, na ordem contrária.' : 'CH₃, Br, NO₂: cada grupo preparou o lugar do seguinte.'}
    {:else if aviso}{aviso}
    {:else if cheio}Saiu outra molécula: compare as posições com as do alvo. {alvo.dica}
    {:else if n}O próximo grupo vai para onde os que já estão no anel mandarem.
    {:else}Monte o alvo a partir do benzeno, levando os frascos ao anel. A ordem importa.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { if (pronto) q = (q + 1) % 3; limpar(); }}>{pronto ? 'Próximo alvo' : 'Recomeçar'}</button>
</section>

<style>
  .ficha { fill: none; stroke: var(--borda); stroke-width: 1.6; } .nome { font-size: 11px; font-weight: 600; fill: var(--texto); } .frasco { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; } .prat { stroke: var(--texto-secundario); stroke-width: 4; } .ok { fill: var(--acidos); } .visto { fill: none; stroke: var(--superficie); stroke-width: 3; }
</style>
