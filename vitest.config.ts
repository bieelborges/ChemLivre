// Configuração do Vitest (os testes automáticos dos modelos químicos).
// Só procura testes dentro de src/: a pasta testes/ tem protótipos antigos
// que ficam fora do Git e não são testes do Vitest.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
  },
});
