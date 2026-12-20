<script lang="ts">
  // Cena 2 (âncora): mapa de Ramachandran esquemático. O ponto (φ, ψ) anda de 5° em 5° por botões, setas do teclado ou toque no mapa.
  import './estilo.css';
  import { classificarRamachandran, normalizar, ILHAS, type Residuo } from '../../lib/bioquimica-02-estrutura-proteinas';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  let phi = $state(-60); let psi = $state(-45); let res = $state<Residuo>('geral'); let palpite = $state<'sim' | 'nao' | null>(null);
  const r = $derived(classificarRamachandran(phi, psi, res));
  const L = 40, S = 260, x = linear(-180, 180, L, L + S), y = linear(180, -180, 10, 10 + S);
  const NOME: Record<string, string> = { 'alfa-direita': 'hélice α destra', 'alfa-esquerda': 'hélice α sinistra (rara)', 'beta-antiparalela': 'folha β antiparalela', 'beta-paralela': 'folha β paralela', colageno: 'tripla hélice do colágeno', permitida: 'zona permitida (sem estrutura regular)', proibida: 'zona proibida: choque estérico' };
  const passo = (dp: number, ds: number) => { phi = normalizar(phi + dp); psi = normalizar(psi + ds); };
  function tecla(e: KeyboardEvent) {
    const m: Record<string, [number, number]> = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] };
    if (m[e.key]) { e.preventDefault(); passo(...m[e.key]); }
  }
  function toque(e: MouseEvent) {
    const s = e.currentTarget as SVGSVGElement; const b = s.getBoundingClientRect();
    const px = ((e.clientX - b.left) / b.width) * (L + S + 10), py = ((e.clientY - b.top) / b.height) * (S + 40);
    phi = normalizar(Math.round((((px - L) / S) * 360 - 180) / 5) * 5); psi = normalizar(Math.round((180 - ((py - 10) / S) * 360) / 5) * 5);
  }
  const PRESETS: [string, number, number][] = [['hélice α', -57, -47], ['folha β', -139, 135], ['colágeno', -51, 153], ['(0°, 0°)', 0, 0]];
</script>

<section class="bloco bq2" data-area="acidos" aria-label="Mapa de Ramachandran">
  <div class="grupo" role="group" aria-label="resíduo"><span class="et">Resíduo</span>{#each ['geral', 'Gly', 'Pro'] as q}<button type="button" class="botao botao-secundario" aria-pressed={res === q} onclick={() => (res = q as Residuo)}>{q === 'geral' ? 'Ala (geral)' : q}</button>{/each}</div>
  <div class="grupo" role="group" aria-label="mover o ponto"><span class="et">φ = {phi}°, ψ = {psi}°</span>
    <button type="button" class="botao botao-secundario" onclick={() => passo(-5, 0)}>φ −5°</button><button type="button" class="botao botao-secundario" onclick={() => passo(5, 0)}>φ +5°</button>
    <button type="button" class="botao botao-secundario" onclick={() => passo(0, -5)}>ψ −5°</button><button type="button" class="botao botao-secundario" onclick={() => passo(0, 5)}>ψ +5°</button></div>
  <div class="grupo" role="group" aria-label="pares conhecidos"><span class="et">Ir para</span>{#each PRESETS as p}<button type="button" class="botao botao-secundario" onclick={() => { phi = p[1]; psi = p[2]; }}>{p[0]}</button>{/each}</div>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver o mapa: o par φ = {phi}°, ψ = {psi}° tem choque estérico?</span>
      <button type="button" class="botao botao-secundario" onclick={() => (palpite = 'sim')}>Sim, colide</button><button type="button" class="botao botao-secundario" onclick={() => (palpite = 'nao')}>Não colide</button></div>
  {:else}
    <svg class="mapa" viewBox="0 0 {L + S + 10} {S + 40}" role="img" tabindex="0" aria-label={descricao} onkeydown={tecla} onclick={toque}>
      <rect x={L} y="10" width={S} height={S} class="faixa" style="fill: none" />
      {#each ILHAS as i}<ellipse cx={x(i.phi)} cy={y(i.psi)} rx={(i.rphi / 360) * S} ry={(i.rpsi / 360) * S} class="ilha" />{/each}
      <line x1={x(0)} y1="10" x2={x(0)} y2={10 + S} class="ref" /><line x1={L} y1={y(0)} x2={L + S} y2={y(0)} class="ref" />
      {#each [-180, -90, 0, 90, 180] as t}<text x={x(t)} y={S + 24} text-anchor="middle" class="rot">{t}</text><text x={L - 4} y={y(t) + 3} text-anchor="end" class="rot">{t}</text>{/each}
      <text x={L + S / 2} y={S + 38} text-anchor="middle" class="rot">φ (graus)</text>
      <text x="8" y="16" class="rot">ψ</text>
      <circle cx={x(phi)} cy={y(psi)} r="6" class="ponto" />
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{(palpite === 'sim') === r.choqueEsterico ? 'Acertou. ' : 'Não era isso. '}{NOME[r.regiao]}.</strong>
      <span>Setas do teclado (com o mapa em foco) ou toque movem o ponto de 5° em 5°. As elipses são desenho esquemático em volta dos valores ideais, não as fronteiras exatas do livro. Pro limita φ a cerca de −100° a −40°; Gly aceita bem mais, por não ter cadeia lateral.</span>
      <button type="button" class="botao botao-secundario" onclick={() => (palpite = null)}>Esconder o mapa e prever de novo</button>
    </div>
  {/if}
</section>
