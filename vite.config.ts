import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';

/** SUID は使う部品だけを src/vendor/suid に取り込んでいるので、そちらを参照させる */
export const suidAlias = {
  find: /^@suid\/(.*)$/,
  replacement: '/src/vendor/suid/$1',
};

export default defineConfig({
  base: '/ll-choose/',
  plugins: [solid()],
  resolve: {
    alias: [suidAlias],
  },
});
