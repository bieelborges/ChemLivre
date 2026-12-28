<!-- Capa.svelte — capa de livro em "tecido" (cor por período ou prateleira), desenhada em CSS. -->
<script lang="ts">
  interface Props { titulo?: string; autor?: string; rotulo?: string; tecido?: number; grande?: boolean; mini?: boolean }
  let { titulo = '', autor = '', rotulo = '', tecido = 5, grande = false, mini = false }: Props = $props();
  // Tecidos: [fundo, texto, filete]. Contraste do texto ≥ 4,5:1 em todos.
  const TECIDOS = [
    ['#5A3A22', '#F4EBDD', '#D9B25F'], // Antiguidade e alquimia — couro
    ['#1F3D2E', '#F1EBDD', '#C9A65A'], // Revolução científica — verde
    ['#5B2224', '#F5E9E4', '#D7A85E'], // Flogisto — vinho
    ['#1D2B4F', '#EEF0F6', '#C9A65A'], // Revolução química — azul-marinho
    ['#E9DFC8', '#2A2418', '#8C6A2A'], // Divulgação e ensino — linho claro
    ['#26231F', '#F1ECE2', '#C9A65A'], // Átomos e leis — preto
    ['#2E4A4F', '#EEF3F2', '#D2B36B'], // Tabela periódica — petróleo
    ['#3E2A4D', '#F2EDF6', '#D2B36B'], // Radioatividade — púrpura
    ['#243A5E', '#EEF1F7', '#D2B36B'], // Inorgânica básica — azul
    ['#6B3A1F', '#F6ECE3', '#E0B870'], // complementar — terracota
    ['#ECE6D6', '#2A2418', '#7A5C1E'], // artigos — papel
    ['#2F4A36', '#EEF4EF', '#D2B36B'], // laboratório — verde-garrafa
    ['#4A4F57', '#F1F3F5', '#D9C08A'], // Química Geral — grafite
  ];
  let cores = $derived(TECIDOS[tecido] ?? TECIDOS[5]);
</script>

<div class="capa" class:grande class:mini style={`--tecido:${cores[0]};--letra:${cores[1]};--filete:${cores[2]}`} aria-hidden="true">
  {#if !mini}
    <span class="numero">{grande ? 'Chem Livre · ' : ''}{rotulo}</span>
    <span class="titulo">{titulo}</span>
    <span class="traco"></span>
    <span class="autor">{autor}</span>
  {/if}
</div>

<style>
  .capa {
    position: relative; aspect-ratio: 2 / 3; display: flex; flex-direction: column; justify-content: flex-end;
    padding: 12% 11%; color: var(--letra); border-radius: 2px 4px 4px 2px; overflow: hidden;
    background:
      linear-gradient(90deg, rgb(0 0 0 / 0.28) 0 4%, rgb(255 255 255 / 0.10) 5%, transparent 9%, transparent 92%, rgb(0 0 0 / 0.18)),
      repeating-linear-gradient(0deg, rgb(255 255 255 / 0.025) 0 1px, transparent 1px 3px),
      var(--tecido);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.25), 0 10px 24px -12px rgb(0 0 0 / 0.55);
  }
  .capa::after { content: ''; position: absolute; inset: 6%; border: 1px solid color-mix(in srgb, var(--filete) 55%, transparent); pointer-events: none; }
  .numero { position: absolute; top: 11%; left: 11%; font-family: var(--fonte-mono); font-size: 0.625rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--filete); }
  .titulo { font-family: var(--fonte-titulo); font-weight: 600; font-size: clamp(0.95rem, 1.5vw, 1.2rem); line-height: 1.15; text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 4; line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
  .traco { width: 28%; height: 2px; background: var(--filete); margin: 0.6em 0 0.5em; }
  .autor { font-family: var(--fonte-titulo); font-style: italic; font-size: 0.78rem; opacity: 0.92; }
  /* Capa grande: a letra acompanha a largura do volume, para o título não estourar a capa pequena do celular. */
  .grande { container-type: inline-size; }
  .grande .titulo { font-size: clamp(0.75rem, 10.5cqw, 2.2rem); -webkit-line-clamp: 5; line-clamp: 5; overflow-wrap: anywhere; }
  .grande .autor { font-size: clamp(0.78rem, 6.5cqw, 1rem); }
  .grande .numero { font-size: clamp(0.5rem, 4.6cqw, 0.6875rem); white-space: nowrap; }
</style>
