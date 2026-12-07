import '@testing-library/jest-dom/vitest';
import { configure } from '@solidjs/testing-library';
import { flush } from 'solid-js';

// Solid 2 では状態の更新が次のマイクロタスクで反映される。
// ブラウザでの操作と同じく「イベントの処理が終わったら画面に反映される」状態で
// 検証できるよう、fireEvent のたびに保留中の更新を同期的に反映させる
configure({
  eventWrapper: cb => {
    const result = cb();
    flush();
    return result;
  },
});
