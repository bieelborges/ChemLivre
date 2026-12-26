<script lang="ts">
  // ============================================================
  // EspelhoQuiral.svelte — simetria → quiralidade (cena 13 do módulo 3; só o que tem fonte).
  // A molécula e a sua imagem no espelho, lado a lado (a reflexão é calculada, não desenhada à mão).
  // Regra do livro (Miessler, 4.4.1, p. 100–101): a molécula é QUIRAL quando o grupo só tem rotações próprias,
  // ou seja, nenhuma σ, i ou Sₙ. A tabela embaixo mostra o que o modelo achou para cada molécula.
  // A camada "polaridade" NÃO está aqui: falta fonte com página (sem fonte conferida em docs/figuras/simetria.md).
  // ============================================================
  import { formulaUnicode } from '../../lib/formula-unicode';
  import { elementosDeSimetria, molecula as buscar, rotulosDosAtomos, type Vec } from '../../lib/simetria';
  import { ehQuiral } from '../../lib/simetria-visual';
  import Simbolo from './Simbolo.svelte';
  import Vista2D from './Vista2D.svelte';
  import { melhorVista } from './vista';
  import { cenaDe, posicoesDe } from './rotulos';

  interface Props {
    /** moléculas para comparar (ids do JSON); a primeira aparece primeiro */
    moleculas?: string[];
    descricao: string;
  }
  let { moleculas = ['CHFClBr', 'H2O2', 'H2C=CClBr', 'CH4'], descricao }: Props = $props();
  const uid = $props.id();

  // svelte-ignore state_referenced_locally
  const lista = moleculas.map((m) => buscar(m)).filter((m) => !!m);
  let id = $state(lista[0]?.id ?? 'CHFClBr');
  const mol = $derived(buscar(id)!);
  const cena = $derived(cenaDe(mol));
  const nomes = $derived(rotulosDosAtomos(mol));
  const vista = $derived(melhorVista(posicoesDe(mol)));
  // a molécula fica parada; só a IMAGEM gira (para o aluno tentar sobrepor uma à outra)
  let azImg = $state(25);
  let incImg = $state(20);
  $effect(() => {
    ({ az: azImg, inc: incImg } = vista);
  });

  // O espelho fica de pé, entre as duas figuras: reflete na direção que é horizontal NA TELA (normal (cos az, −sin az, 0)).
  const imagem = $derived.by<Vec[]>(() => {
    const a = (vista.az * Math.PI) / 180;
    const n: Vec = [Math.cos(a), -Math.sin(a), 0];
    const c = cena.c0;
    return posicoesDe(mol).map((p) => {
      const d = (p[0] - c[0]) * n[0] + (p[1] - c[1]) * n[1] + (p[2] - c[2]) * n[2];
      return [p[0] - 2 * d * n[0], p[1] - 2 * d * n[1], p[2] - 2 * d * n[2]] as Vec;
    });
  });
  const improprias = (m: NonNullable<ReturnType<typeof buscar>>) => {
    const els = elementosDeSimetria(m);
    return { sigma: els.filter((e) => e.tipo === 'sigma').length, i: els.some((e) => e.tipo === 'i'), sn: els.filter((e) => e.tipo === 'Sn').length };
  };
  const atomos = (p: Vec[]) => mol.atomos.map((a, i) => ({ el: a.el, pos: p[i], rotulo: nomes[i] }));
  function tecla(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft') azImg -= 15;
    else if (e.key === 'ArrowRight') azImg += 15;
    else if (e.key === 'ArrowUp') incImg = Math.min(85, incImg + 15);
    else if (e.key === 'ArrowDown') incImg = Math.max(-85, incImg - 15);
    else return;
    e.preventDefault();
  }
</script>

<figure class="espelho cartao" aria-labelledby={`${uid}-titulo`}>
  <p class="so-leitor">{descricao}</p>
  <header>
    <h3 id={`${uid}-titulo`}>A molécula e a sua imagem no espelho</h3>
    <div class="linha" role="group" aria-label="Molécula">
      {#each lista as m}
        <button type="button" class="opcao" aria-pressed={m!.id === id} onclick={() => (id = m!.id)}>{formulaUnicode(m!.formula)}</button>
      {/each}
    </div>
  </header>

  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <div class="par" tabindex="0" role="group" aria-label="Molécula e imagem no espelho; as setas giram só a imagem" onkeydown={tecla}>
    <div class="lado">
      <Vista2D atomos={atomos(posicoesDe(mol))} ligacoes={cena.ligacoes} centro={cena.c0} raio={cena.raio} az={vista.az} inc={vista.inc} pequeno descricao={`${formulaUnicode(mol.formula ?? mol.id)}, átomos numerados`} />
      <p class="legenda">molécula</p>
    </div>
    <div class="vidro" aria-hidden="true"><span>espelho</span></div>
    <div class="lado">
      <Vista2D atomos={atomos(imagem)} ligacoes={cena.ligacoes} centro={cena.c0} raio={cena.raio} az={azImg} inc={incImg} pequeno descricao="Imagem no espelho (calculada por reflexão)" />
      <p class="legenda">imagem</p>
    </div>
  </div>
  <div class="linha">
    <span class="legenda">Girar a imagem:</span>
    <button type="button" class="botao botao-secundario" onclick={() => (azImg -= 15)} aria-label="Girar a imagem para a esquerda">←</button>
    <button type="button" class="botao botao-secundario" onclick={() => (azImg += 15)} aria-label="Girar a imagem para a direita">→</button>
    <button type="button" class="botao botao-secundario" onclick={() => (incImg = Math.min(85, incImg + 15))} aria-label="Girar a imagem para cima">↑</button>
    <button type="button" class="botao botao-secundario" onclick={() => (incImg = Math.max(-85, incImg - 15))} aria-label="Girar a imagem para baixo">↓</button>
  </div>
  <p class="veredito" aria-live="polite">
    {ehQuiral(mol)
      ? 'Quiral: nenhum giro sobrepõe a imagem à molécula (o grupo não tem σ, i nem Sₙ).'
      : 'Não quiral: a molécula tem σ, i ou Sₙ, então a imagem é a própria molécula vista de outro jeito (com os números trocados).'}
  </p>

  <div class="rolagem" role="region" tabindex="0" aria-label="Pares de moléculas quirais (role para o lado, se precisar)">
    <table>
      <thead>
        <tr><th scope="col">molécula</th><th scope="col">grupo</th><th scope="col">σ</th><th scope="col">i</th><th scope="col">Sₙ</th><th scope="col">quiral?</th></tr>
      </thead>
      <tbody>
        {#each lista as m}
          {@const x = improprias(m!)}
          {@const q = ehQuiral(m!)}
          <tr class:atual={m!.id === id}>
            <th scope="row">{formulaUnicode(m!.formula)}</th>
            <td class="mono"><Simbolo texto={m!.grupo} /></td>
            <td class="mono">{x.sigma || '—'}</td>
            <td class="mono">{x.i ? 'sim' : '—'}</td>
            <td class="mono">{x.sn || '—'}</td>
            <td><strong class:sim={q}>{q ? 'sim' : 'não'}</strong></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <figcaption class="legenda">
    Quiral = o grupo só tem rotações próprias (nenhuma σ, i ou Sₙ): Miessler, Fischer e Tarr, 5ª ed., p. 100–101. Imagem calculada refletindo as coordenadas de
    src/data/simetria.json; {mol.geometria === 'idealizada' ? 'esta geometria é idealizada (só para mostrar a simetria).' : 'geometria do CRC Handbook.'}
  </figcaption>
</figure>

<style>
  .espelho {
    display: grid;
    gap: var(--espaco-3);
    margin: 0;
    min-width: 0;
  }
  header {
    display: grid;
    gap: var(--espaco-2);
  }
  header h3 {
    margin: 0;
  }
  .linha {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .opcao {
    min-height: var(--altura-toque);
    padding: var(--espaco-1) var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    font-weight: 600;
    cursor: pointer;
  }
  .opcao[aria-pressed='true'] {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
    border-color: var(--destaque-texto);
  }
  .par {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: stretch;
    gap: var(--espaco-1);
    border-radius: var(--raio-sm);
  }
  .par:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  .lado {
    display: grid;
    justify-items: center;
    border-radius: var(--raio-sm);
    background: var(--fundo);
  }
  .lado p {
    margin: 0 0 var(--espaco-1);
  }
  .vidro {
    position: relative;
    width: 8px;
    border-radius: 4px;
    background: linear-gradient(90deg, var(--borda), var(--destaque-suave), var(--borda));
  }
  .vidro span {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(-90deg);
    padding: 0 var(--espaco-1);
    background: var(--superficie);
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
    white-space: nowrap;
  }
  .veredito {
    margin: 0;
    font-weight: 600;
  }
  .rolagem {
    max-width: 100%;
    overflow-x: auto;
  }
  /* quem rola é a região .rolagem (acessível pelo teclado); anula a regra global da página que faz toda tabela do texto
     rolar sozinha (seletor mais específico que ".texto table") */
  div.rolagem table {
    display: table;
    overflow: visible;
  }
  table {
    border-collapse: collapse;
  }
  th,
  td {
    padding: var(--espaco-1) var(--espaco-2);
    border-bottom: var(--borda-fina) solid var(--borda);
    text-align: center;
    white-space: nowrap;
  }
  tr.atual {
    background: var(--destaque-suave);
  }
  .sim {
    color: var(--destaque-texto);
  }
  figcaption {
    margin: 0;
  }
</style>
