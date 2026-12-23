import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/test/**/*.test.ts'],
    /* contrast.test.ts lee los tokens con `?raw`: sin esto Vitest vacía el CSS. */
    css: { include: [/tokens\.css/] },
  },
});
