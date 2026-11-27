// Configuração do Vitest (os testes automáticos dos modelos químicos e do motor).
// Só procura testes dentro de src/: a pasta testes/ tem protótipos antigos
// que ficam fora do Git e não são testes do Vitest.
// O plugin do Svelte deixa testar arquivos .svelte.ts (que usam $state).
import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  test: {
    include: ['src/**/*.test.ts'],
  },
});
