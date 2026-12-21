<script lang="ts">
  // Cenas SN2 e SN1: perfil de energia, lei de velocidade e o que acontece ao mudar [RX] e [Nu]; mais as barras de substrato.
  import { perfilCinetico, fatorVelocidade, SUBSTRATOS_SN2, SUBSTRATOS_SN1 } from '../../lib/organica-04-sn1-sn2-e1-e2';
  import dados from '../../data/organica-04-sn1-sn2-e1-e2.json';
  let { descricao, modo }: { descricao: string; modo: 'sn2' | 'sn1' } = $props();
  const m = $derived(modo === 'sn2' ? 'SN2' as const : 'SN1' as const);
  let fS = $state(1);
  let fN = $state(1);
  let palpite = $state<number | null>(null);
  const perfil = $derived(perfilCinetico(m));
  const real = $derived(fatorVelocidade(m, fS, fN));
  const subs = $derived(modo === 'sn2' ? SUBSTRATOS_SN2 : SUBSTRATOS_SN1);
  const maxLog = $derived(Math.log10(Math.max(...subs.map((s) => s.relativa), 1)));
  const largura = (v: number) => (modo === 'sn2' ? Math.max(1.5, v / 30 * 100) : 2 + (Math.log10(Math.max(v, 1)) / maxLog) * 98);
  const FATORES = [1, 2, 3];
  const OPC = [1, 2, 3, 4, 6, 9];
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section role="group" class="pc" data-area="estrutura" aria-label={modo === 'sn2' ? 'Perfil e cinética da SN2' : 'Perfil e cinética da SN1'}>
  <svg viewBox="0 0 320 120" role="img" aria-label={descricao}>
    <line x1="20" y1="105" x2="300" y2="105" class="eixo" /><line x1="20" y1="8" x2="20" y2="105" class="eixo" />
    {#if modo === 'sn2'}
      <path d="M20 80 C70 80 90 25 160 25 C230 25 250 95 300 95" class="curva" />
      <text x="160" y="18" text-anchor="middle" class="rot">estado de transição: Nu···C···X</text>
      <text x="40" y="74" class="rot">RX + Nu⁻</text><text x="290" y="88" text-anchor="end" class="rot">produtos</text>
    {:else}
      <path d="M20 85 C45 85 55 22 85 22 C115 22 120 62 150 62 C175 62 185 40 210 40 C245 40 250 98 300 98" class="curva" />
      <text x="85" y="15" text-anchor="middle" class="rot">ET 1: ionização lenta</text>
      <text x="150" y="76" text-anchor="middle" class="rot">carbocátion</text><text x="215" y="33" text-anchor="middle" class="rot">ET 2</text>
    {/if}
  </svg>
  <p class="eq"><strong>{perfil.equacaoVelocidade}</strong> · ordem global {perfil.ordemGlobal}</p>

  <div class="grupo" role="group" aria-label="Multiplicar a concentração de RX"><span class="et">[RX] ×</span>
    {#each FATORES as f}<button type="button" class="botao botao-secundario" aria-pressed={fS === f} onclick={() => mudar(() => (fS = f))}>{f}</button>{/each}
  </div>
  <div class="grupo" role="group" aria-label="Multiplicar a concentração do nucleófilo"><span class="et">[Nu] ×</span>
    {#each FATORES as f}<button type="button" class="botao botao-secundario" aria-pressed={fN === f} onclick={() => mudar(() => (fN = f))}>{f}</button>{/each}
  </div>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever o fator na velocidade inicial"><span class="et">Antes de ver: a velocidade fica ×</span>
      {#each OPC as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o)}>{o}</button>{/each}
    </div>
  {:else}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === real ? 'Acertou. ' : 'Não era isso. '}A velocidade inicial fica ×{real}.</strong>
      <span>{modo === 'sn2' ? 'Na SN2 o nucleófilo está na etapa única: v = k[RX][Nu].' : 'Na SN1 a etapa lenta é só a ionização: o nucleófilo não entra na lei de velocidade.'}</span>
    </div>
  {/if}

  <p class="msg">{modo === 'sn2' ? 'Rapidez relativa da SN2 por substrato (Solomons, Tab. 6.4, p. 258)' : 'Rapidez relativa da SN1 por substrato, em escala log (McMurry, p. 372)'}</p>
  <ul class="barras" role="list">
    {#each subs as s}
      <li><span class="nome">{s.nome.split(',')[0]}</span><span class="trilho"><span class="preench" style={`width:${largura(s.relativa)}%`}></span></span><span class="val">{s.relativa === 0 ? '≈ 0' : ('limite' in s && s.limite) ? s.limite : s.relativa.toLocaleString('pt-BR')}</span></li>
    {/each}
  </ul>
  <span class="oculto">{dados.revisao}</span>
</section>

<style>
  .pc { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; max-height: 180px; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .curva { stroke: var(--area); stroke-width: 3; fill: none; }
  .rot { font-size: 10.5px; fill: var(--texto); }
  .eq { margin: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .et { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .barras { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .barras li { display: grid; grid-template-columns: 6.5rem 1fr 5rem; gap: var(--espaco-2); align-items: center; font-size: var(--tamanho-rotulo); }
  .trilho { display: block; background: var(--area-suave); border-radius: 4px; height: 14px; }
  .preench { display: block; height: 100%; background: var(--area); border-radius: 4px; }
  .val { text-align: right; color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>
