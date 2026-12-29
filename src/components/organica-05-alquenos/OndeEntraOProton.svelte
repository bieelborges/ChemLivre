<script lang="ts">
  // Cena 1 (âncora): o alceno visto de lado, com a nuvem π. O aluno prevê, solta o H⁺ num dos carbonos e depois o Cl⁻ no p vazio.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { alceno, classeCarbocation, protonar } from '../../lib/organica-05-alquenos';
  let { descricao }: { descricao: string } = $props();

  let id = $state<'propeno' | '2-metilpropeno'>('propeno');
  let fase = $state<'inicio' | 'cation' | 'produto'>('inicio');
  let hEm = $state(1), face = $state<'cima' | 'baixo'>('cima');
  let chute = $state<number | null>(null);
  let puxa = $state<number | null>(null); // carbono que o H⁺ está perto de tocar
  let vistos = $state<number[]>([]);
  let aviso = $state('');
  const a = $derived(alceno(id));
  const p = $derived(protonar(a));
  const cation = $derived(3 - hEm);
  const classe = $derived(classeCarbocation(a, cation));
  const bom = $derived(p.preferido?.cation === cation);
  const X = { 1: 128, 2: 238 } as Record<number, number>, Y = 150;
  // grupos presos a cada carbono: frente (embaixo) e trás (em cima)
  const grupos = $derived({ 1: ['H', 'H'], 2: id === 'propeno' ? ['CH₃', 'H'] : ['CH₃', 'CH₃'] } as Record<number, string[]>);
  const lado = (c: number) => (c === 1 ? -1 : 1);

  function soltarH(alvo: string) {
    if (chute === null) { aviso = 'Primeiro a previsão: leve a etiqueta Cl? até o carbono em que você acha que o cloro vai ficar.'; return; }
    hEm = Number(alvo.slice(1)); fase = 'cation'; aviso = '';
    if (!vistos.includes(3 - hEm)) vistos = [...vistos, 3 - hEm];
  }
  function soltarCl(alvo: string) {
    if (fase === 'inicio') { aviso = 'O Cl⁻ encosta e volta: a nuvem π também é negativa, e ainda não há carbono positivo para ele. O H⁺ vem primeiro.'; return; }
    face = alvo === 'cima' ? 'cima' : 'baixo'; fase = 'produto'; aviso = '';
  }
  const deNovo = () => { fase = 'inicio'; chute = null; aviso = ''; puxa = null; };
  function recomecar() { id = 'propeno'; vistos = []; deNovo(); }
  function metila() { id = '2-metilpropeno'; vistos = []; deNovo(); }

  // perfil de energia: alturas só ordenadas pela classe do cátion, sem escala
  const ALT = { metila: 26, primário: 40, secundário: 78, terciário: 108 } as const;
  const yc = (c: number) => ALT[classeCarbocation(a, c)];
  // alceno → barreira → cátion → barreira menor → produto
  const curva = (y: number) => `M 24 150 C 50 150 50 ${y - 16} 74 ${y - 16} S 96 ${y} 110 ${y} S 128 ${y - 9} 140 ${y - 9} S 164 186 196 186`;
  const ponto = $derived(fase === 'inicio' ? { x: 24, y: 150 } : fase === 'cation' ? { x: 110, y: yc(cation) } : { x: 196, y: 186 });
  const nome = $derived((a.produtos_hcl as Record<string, string | undefined>)[cation]);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Onde o próton entra">
  <div class="par">
    <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
      <!-- ligação σ e grupos -->
      <line x1={X[1]} y1={Y} x2={X[2]} y2={Y} class="lig" />
      {#each [1, 2] as c (c)}
        {@const s = lado(c)}
        {@const plano = fase === 'inicio' || (fase === 'cation' && c === cation)}
        {#each grupos[c] as g, k (k)}
          {@const gx = X[c] + s * (k ? 40 : 50)}
          {@const gy = Y + (plano ? (k ? -20 : 22) : k ? 6 : 40)}
          {#if k}<line x1={X[c]} y1={Y} x2={gx} y2={gy} class="traco" />{:else}<path d={`M ${X[c]} ${Y} L ${gx - 3} ${gy + 5} L ${gx + 3} ${gy - 5} Z`} class="cunha" />{/if}
          <circle cx={gx} cy={gy} r={g === 'H' ? 10 : 16} class="bola" class:metil={g !== 'H'} /><text x={gx} y={gy + 4} text-anchor="middle" class="bola-t">{g}</text>
        {/each}
        {#if fase !== 'inicio' && c === hEm}
          <line x1={X[c]} y1={Y} x2={X[c]} y2={Y - 48} class="lig" /><circle cx={X[c]} cy={Y - 52} r="11" class="bola novo" /><text x={X[c]} y={Y - 48} text-anchor="middle" class="bola-t">H</text>
        {/if}
      {/each}
      <!-- nuvem π, que se inclina para o próton -->
      {#if fase === 'inicio'}
        {@const cx = 183 + (puxa ? (puxa === 1 ? -22 : 22) : 0)}
        <ellipse {cx} cy={Y - 30} rx="70" ry="17" class="pi" /><ellipse {cx} cy={Y + 30} rx="70" ry="17" class="pi" />
        {#if puxa}<path d={`M 183 ${Y - 36} Q 183 ${Y - 78} ${X[puxa] + (puxa === 1 ? 14 : -14)} ${Y - 76}`} class="curva-e" /><circle cx={X[puxa] + (puxa === 1 ? 14 : -14)} cy={Y - 76} r="4" class="ponta" />{/if}
      {:else if fase === 'cation'}
        <!-- p vazio -->
        <path d={`M ${X[cation]} ${Y} c -26 -34 -20 -62 0 -62 s 26 28 0 62 c -26 34 -20 62 0 62 s 26 -28 0 -62`} class="vazio" />
        <text x={X[cation] + lado(cation) * 24} y={Y - 50} text-anchor={cation === 1 ? 'end' : 'start'} class="rot">p vazio</text>
      {:else}
        {@const yy = face === 'cima' ? Y - 56 : Y + 62}
        <line x1={X[cation]} y1={Y} x2={X[cation]} y2={yy} class="lig" /><circle cx={X[cation]} cy={yy} r="17" class="bola cloro" /><text x={X[cation]} y={yy + 4} text-anchor="middle" class="bola-t">Cl</text>
      {/if}
      {#each [1, 2] as c (c)}
        <circle cx={X[c]} cy={Y} r="14" class="bola carb" class:pos={fase === 'cation' && c === cation} /><text x={X[c]} y={Y + 4} text-anchor="middle" class="bola-t claro">{fase === 'cation' && c === cation ? 'C⁺' : 'C'}</text>
      {/each}
      {#if chute !== null}<text x={X[chute]} y={Y + 104} text-anchor="middle" class="rot">previsão: Cl aqui</text>{/if}
      <text x="180" y="18" text-anchor="middle" class="rot-b">{fase === 'produto' ? nome : fase === 'cation' ? `cátion ${classe}` : a.nome}</text>

      <!-- peças -->
      {#if fase === 'inicio' && id === 'propeno' && vistos.length}
        <Peca casa={{ x: 322, y: 262 }} alvos={[{ id: 'c2', x: X[2] + 40, y: Y - 20, nome: 'H do carbono 2' }]} rotulo="Metila CH₃, para trocar por um H do alceno" aoencaixar={metila}>
          <circle r="16" class="bola metil" /><text y="4" text-anchor="middle" class="bola-t">CH₃</text>
        </Peca>
      {/if}
      {#if fase === 'inicio' && chute === null}
        <Peca casa={{ x: 180, y: 262 }} w={64} alvos={[1, 2].map((c) => ({ id: `c${c}`, x: X[c], y: Y + 70, nome: `carbono ${c === 1 ? 'da ponta' : 'do meio'}` }))} raio={62} rotulo="Previsão: etiqueta do cloro" aoencaixar={(i) => { chute = Number(i.slice(1)); aviso = ''; }}>
          <rect x="-24" y="-13" width="48" height="26" rx="13" class="etiqueta" /><text y="4" text-anchor="middle" class="bola-t">Cl?</text>
        </Peca>
      {/if}
      {#if fase === 'inicio'}
        <Peca casa={{ x: 44, y: 52 }} alvos={[1, 2].map((c) => ({ id: `c${c}`, x: X[c], y: Y - 62, nome: `carbono ${c === 1 ? 'da ponta' : 'do meio'}` }))} raio={52} rotulo="Próton H⁺" aomover={(_, k) => (puxa = k ? Number(k.slice(1)) : null)} aoencaixar={soltarH}>
          <circle r="13" class="bola novo" /><text y="4" text-anchor="middle" class="bola-t">H⁺</text>
        </Peca>
      {/if}
      {#if fase !== 'produto'}
        <Peca casa={{ x: 44, y: 254 }} alvos={fase === 'cation' ? [{ id: 'cima', x: X[cation], y: Y - 56, nome: 'p vazio, por cima' }, { id: 'baixo', x: X[cation], y: Y + 58, nome: 'p vazio, por baixo' }] : [{ id: 'c', x: 183, y: Y + 30, nome: 'nuvem π' }]} raio={48} rotulo="Cloreto Cl⁻" aoencaixar={soltarCl}>
          <circle r="17" class="bola cloro" /><text y="4" text-anchor="middle" class="bola-t">Cl⁻</text>
        </Peca>
      {/if}
    </svg>
    <svg viewBox="0 0 220 216" class="cena-svg grafico" role="img" aria-label={`Perfil de energia. ${vistos.map((c) => `Caminho pelo cátion ${classeCarbocation(a, c)}`).join('; ') || 'Ainda sem caminho'}.`}>
      <path d="M 14 14 V 200 H 210" class="eixo" /><text x="18" y="12" class="rot">energia</text><text x="210" y="213" text-anchor="end" class="rot">avanço da reação</text>
      {#each vistos as c (c)}
        <path d={curva(yc(c))} class="perfil" class:alto={p.preferido?.cation !== c} />
        <text x="110" y={yc(c) + 15} text-anchor="middle" class="rot">{classeCarbocation(a, c)}</text>
      {/each}
      <circle cx={ponto.x} cy={ponto.y} r="7" class="ponto" />
      {#if !vistos.length}<text x="112" y="100" text-anchor="middle" class="rot">solte o H⁺ para subir</text>{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if fase === 'inicio' && chute === null}Leve a etiqueta “Cl?” ao carbono em que o cloro vai ficar. Depois solte o H⁺ em um dos dois carbonos.{vistos.length && id === 'propeno' ? ' Quer outro alceno? Troque o H de trás do carbono do meio por CH₃.' : ''}
    {:else if fase === 'inicio'}Agora aproxime o H⁺ de um carbono: a nuvem π se inclina e entrega o par de elétrons a ele.
    {:else if fase === 'cation'}O H⁺ ficou com o par da ligação π, e o outro carbono perdeu a parte dele: cátion {classe}, plano, com um p vazio. {bom ? 'É o caminho mais baixo.' : 'Funciona, mas custa mais energia: quase nenhuma molécula vai por aqui.'} Solte o Cl⁻ no p vazio, por cima ou por baixo.
    {:else}{nome}. {bom ? 'É o produto principal: o caminho passa pelo cátion mais estável.' : 'Quase não se forma: este cátion é o menos estável.'} {chute === cation ? 'O cloro ficou onde você previu.' : 'Você previu o outro carbono.'} {vistos.length < 2 ? 'Recomece e teste o outro lado.' : 'Os dois caminhos estão no gráfico: compare as alturas.'}{/if}
  </p>
  <div class="linha">
    {#if fase !== 'inicio'}<button type="button" class="recomecar" onclick={deNovo}>Outro ataque</button>{/if}
    <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
  </div>
</section>

<style>
  .linha { display: flex; gap: var(--espaco-2); flex-wrap: wrap; }
  .bola { fill: var(--superficie); }
  .carb { fill: var(--texto-secundario); }
  .carb.pos { fill: var(--erro); }
  .claro { fill: var(--superficie); }
  .metil { fill: var(--borda); }
  .novo { fill: var(--destaque-suave); stroke: var(--destaque); }
  .cloro { fill: var(--acidos-suave); stroke: var(--acidos); }
  .pi { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.6; fill-opacity: 0.8; transition: cx 0.2s; }
  .vazio { fill: none; stroke: var(--erro); stroke-width: 1.8; stroke-dasharray: 4 3; }
  .ponta { fill: var(--destaque); }
  .etiqueta { fill: var(--superficie); stroke: var(--destaque); stroke-width: 1.8; }
  .perfil { fill: none; stroke: var(--acidos); stroke-width: 2.6; }
  .perfil.alto { stroke: var(--erro); stroke-dasharray: 6 4; }
  .ponto { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; transition: cx 0.5s, cy 0.5s; }
  @media (prefers-reduced-motion: reduce) { .ponto, .pi { transition: none; } }
</style>
