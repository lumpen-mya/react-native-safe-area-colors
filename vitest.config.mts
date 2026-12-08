import { defineConfig } from 'vitest/config';
import path from 'path';
export default defineConfig({
  resolve: {
    alias: {
      'react-native-safe-area-context': path.resolve(__dirname, 'test/mocks/safe-area-context.tsx'),
      'react-native': path.resolve(__dirname, 'test/mocks/react-native.tsx'),
    },
  },
  esbuild: { jsx: 'automatic' },
  test: { include: ['test/**/*.test.ts?(x)'] },
});
