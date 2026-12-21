<script lang="ts">
  // Cena 3: quantos isômeros existem e como nomear. A molécula é um esqueleto desenhado: tocar nas duas pontas da cadeia principal e,
  // depois, na ponta por onde numerar. O texto de cada passo vem de src/data/organica-02-alcanos-e-conformacao.json.
  import Regua from '../visuais/Regua.svelte';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import dados from '../../data/organica-02-alcanos-e-conformacao.json';
  import { contarIsomerosConstitucionaisAlcano } from '../../lib/organica-02-alcanos-e-conformacao';

  let { descricao }: { descricao: string } = $props();

  type At = { id: string; x: number; y: number };
  type Esq = { rotulo: string; atomos: At[]; ligacoes: [string, string][]; max: number; empate?: { atomo: string; msg: string } };
  // Esqueletos (cada vértice é um carbono). Ordem igual à de dados.nomenclatura.
  const ESQ: Esq[] = [
    { rotulo: 'C₅', max: 4,
      atomos: [{ id: 'a1', x: 50, y: 120 }, { id: 'a2', x: 94, y: 98 }, { id: 'a3', x: 138, y: 120 }, { id: 'a4', x: 182, y: 98 }, { id: 's', x: 94, y: 54 }],
      ligacoes: [['a1', 'a2'], ['a2', 'a3'], ['a3', 'a4'], ['a2', 's']] },
    { rotulo: 'C₈', max: 5,
      atomos: [{ id: 'm1', x: 40, y: 120 }, { id: 'q', x: 84, y: 98 }, { id: 'b', x: 128, y: 120 }, { id: 'c', x: 172, y: 98 }, { id: 'n1', x: 216, y: 120 },
        { id: 'm2', x: 40, y: 76 }, { id: 'm3', x: 128, y: 76 }, { id: 'n2', x: 172, y: 54 }],
      ligacoes: [['m1', 'q'], ['q', 'b'], ['b', 'c'], ['c', 'n1'], ['q', 'm2'], ['q', 'm3'], ['c', 'n2']] },
    { rotulo: 'C₉', max: 6,
      atomos: [{ id: 'a1', x: 30, y: 120 }, { id: 'a2', x: 74, y: 98 }, { id: 'a3', x: 118, y: 120 }, { id: 'a4', x: 162, y: 98 }, { id: 'a5', x: 206, y: 120 }, { id: 'a6', x: 250, y: 98 },
        { id: 's', x: 74, y: 54 }, { id: 'e1', x: 118, y: 164 }, { id: 'e2', x: 162, y: 186 }],
      ligacoes: [['a1', 'a2'], ['a2', 'a3'], ['a3', 'a4'], ['a4', 'a5'], ['a5', 'a6'], ['a2', 's'], ['a3', 'e1'], ['e1', 'e2']],
      empate: { atomo: 'e1', msg: 'Essa cadeia também tem 6 carbonos, mas deixa só um substituinte (um isopropil). No empate de tamanho, vence a cadeia com mais substituintes: a que passa pelo CH(CH₃) e deixa o etil de lado.' } },
  ];

  let n = $state(4);
  let m = $state(0);
  let pontaA = $state<string | null>(null);
  let cadeia = $state<string[] | null>(null);
  let numeracao = $state<string[] | null>(null); // cadeia na ordem 1..n
  let aviso = $state('');
  let nomeado = $state(false);
  let rastroErrado = $state<string[] | null>(null);
  const mol = $derived(dados.nomenclatura[m]);
  const esq = $derived(ESQ[m]);
  const trocar = (k: number) => { m = k; pontaA = null; cadeia = null; numeracao = null; aviso = ''; nomeado = false; rastroErrado = null; };

  const vizinhos = (id: string) => esq.ligacoes.filter((l) => l.includes(id)).map((l) => (l[0] === id ? l[1] : l[0]));
  const pontas = $derived(esq.atomos.filter((a) => vizinhos(a.id).length === 1).map((a) => a.id));
  const caminho = (de: string, ate: string): string[] => {
    const prev = new Map<string, string | null>([[de, null]]);
    const fila = [de];
    while (fila.length) {
      const u = fila.shift()!;
      for (const v of vizinhos(u)) if (!prev.has(v)) { prev.set(v, u); fila.push(v); }
    }
    const rota: string[] = [];
    for (let u: string | null | undefined = ate; u; u = prev.get(u)) rota.unshift(u);
    return rota;
  };
  const cadeiaErrada = $derived(mol.cadeias.find((c) => !c.correta)!);
  const cadeiaCerta = $derived(mol.cadeias.find((c) => c.correta)!);

  function tocarPonta(id: string) {
    if (cadeia) {
      // passo 2: escolher por qual ponta numerar
      const fim = [cadeia[0], cadeia[cadeia.length - 1]];
      if (!fim.includes(id)) { aviso = 'Para numerar, toque numa das duas pontas da cadeia destacada.'; return; }
      const ord = id === cadeia[0] ? cadeia : [...cadeia].reverse();
      numeracao = ord;
      // localizadores dos substituintes ligados diretamente à cadeia (só o primeiro carbono de cada ramo conta)
      const diretos = esq.atomos.filter((a) => !ord.includes(a.id) && vizinhos(a.id).some((v) => ord.includes(v))).map((a) => ord.indexOf(vizinhos(a.id).find((v) => ord.includes(v))!) + 1).sort((p, q) => p - q);
      const alvo = mol.numeracoes.find((c) => JSON.stringify(c.localizadores) === JSON.stringify(diretos));
      nomeado = !!alvo?.correta;
      aviso = alvo ? `${alvo.correta ? 'Certo. ' : 'Ainda não. '}${alvo.porque}` : 'Essa numeração não está no roteiro.';
      return;
    }
    if (pontaA === null) { pontaA = id; aviso = 'Agora toque na outra ponta da cadeia que você acha a principal.'; return; }
    if (pontaA === id) { pontaA = null; aviso = ''; return; }
    const rota = caminho(pontaA, id);
    const tamanho = rota.length;
    const empate = esq.empate && tamanho === esq.max && rota.includes(esq.empate.atomo);
    const ok = tamanho === esq.max && !empate;
    if (ok) { cadeia = rota; numeracao = null; nomeado = false; aviso = `Certo. ${cadeiaCerta.porque} Agora toque na ponta por onde começar a numerar.`; }
    else { cadeia = null; aviso = `Ainda não. ${empate ? esq.empate!.msg : cadeiaErrada.porque}`; rastroErrado = rota; }
    pontaA = null;
  }

  const pos = (id: string) => esq.atomos.find((a) => a.id === id)!;
  const naCadeia = (a: string, b: string, lista: string[] | null) => !!lista && lista.includes(a) && lista.includes(b) && Math.abs(lista.indexOf(a) - lista.indexOf(b)) === 1;
  const passoAtual = $derived(!cadeia ? 1 : nomeado ? 3 : 2);
  const total = $derived(contarIsomerosConstitucionaisAlcano(n));
  const H = 232;
</script>

<section role="group" class="in" data-area="estrutura" aria-label="Isômeros constitucionais e nomenclatura">
  <div>
    <span class="rot-regua">CₙH₂ₙ₊₂, n = <strong>{n}</strong></span>
    <Regua rotulo="Número de carbonos do alcano" min={1} max={7} marcas={[1, 2, 3, 4, 5, 6, 7]} bind:valor={n} falado={(v) => `${v} carbonos`} />
  </div>
  <p class="resultado" role="status"><strong>C{n}H{2 * n + 2}: {total} {total === 1 ? 'isômero' : 'isômeros'} constitucionais.</strong></p>

  <figure>
    <svg viewBox={`0 0 300 ${H + 40}`} role="group" aria-label="Esqueleto de um alcano para nomear. Toque nas duas pontas da cadeia principal e depois na ponta por onde numerar.">
      {#each ESQ as e, k (e.rotulo)}
        <FichaSvg x={4 + k * 74} y={2} w={68} h={28} rotulo={e.rotulo} ativa={m === k} aria={`Molécula ${k + 1}, com ${e.rotulo.replace('C', '').replace('₅', '5').replace('₈', '8').replace('₉', '9')} carbonos`} onescolher={() => trocar(k)} />
      {/each}
      <g transform="translate(0,40)">
        {#each esq.ligacoes as [a, b] (a + b)}
          <line x1={pos(a).x} y1={pos(a).y} x2={pos(b).x} y2={pos(b).y} class={naCadeia(a, b, cadeia) ? 'lig cad' : naCadeia(a, b, rastroErrado) ? 'lig errada' : 'lig'} />
        {/each}
        {#each esq.atomos as a (a.id)}
          {#if numeracao && numeracao.includes(a.id)}
            <circle cx={a.x} cy={a.y - 21} r="9" class="num-fundo" />
            <text x={a.x} y={a.y - 17} text-anchor="middle" class="num">{numeracao.indexOf(a.id) + 1}</text>
          {/if}
        {/each}
        {#each pontas as id (id)}
          {@const a = pos(id)}
          {@const ativa = pontaA === id}
          {@const util = cadeia ? id === cadeia[0] || id === cadeia[cadeia.length - 1] : true}
          <circle cx={a.x} cy={a.y} r="6" class={ativa ? 'ponto ativo' : util ? 'ponto' : 'ponto apagado'} />
          <circle cx={a.x} cy={a.y} r="18" class="toque" role="button" tabindex="0" aria-label={`Ponta da cadeia, carbono terminal ${pontas.indexOf(id) + 1}`} aria-pressed={ativa}
            onclick={() => tocarPonta(id)} onkeydown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tocarPonta(id); } }} />
        {/each}
      </g>
    </svg>
    <figcaption>{mol.estrutura}. Cada vértice e cada ponta é um carbono (esqueleto de linhas).</figcaption>
  </figure>
  <p class="passo">{passoAtual === 1 ? '1. Toque nas duas pontas da cadeia principal.' : passoAtual === 2 ? '2. Toque na ponta por onde numerar.' : '3. Nome sistemático.'}</p>
  <p class="msg" role="status">{aviso || 'A cadeia principal é a contínua mais longa (com desempate pelos substituintes).'}</p>
  {#if nomeado}
    <p class="resultado"><strong>Nome: {mol.nome}</strong>{#if mol.ordem_alfabetica} <span>{mol.ordem_alfabetica}</span>{/if}</p>
  {/if}
  <p class="oculto">{descricao}</p>
</section>

<style>
  .in { display: grid; gap: var(--espaco-3); min-width: 0; max-width: 34rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .rot-regua { font-size: var(--tamanho-rotulo); color: var(--texto); }
  .passo { margin: 0; font-weight: 600; font-size: var(--tamanho-rotulo); }
  .msg { margin: 0; min-height: 4em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .lig { stroke: var(--texto); stroke-width: 3; stroke-linecap: round; }
  .lig.cad { stroke: var(--area); stroke-width: 6; }
  .lig.errada { stroke: var(--texto-secundario); stroke-width: 6; stroke-dasharray: 2 8; }
  .ponto { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.5; }
  .ponto.ativo { fill: var(--area); stroke: var(--area); }
  .ponto.apagado { opacity: 0.35; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: 2px solid var(--destaque); outline-offset: 2px; }
  .num-fundo { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; }
  .num { font-size: 11px; font-weight: 700; fill: var(--texto); }
  .resultado { margin: 0; display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
