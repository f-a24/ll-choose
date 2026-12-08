import { render } from '@solidjs/web';
import { CssBaseline } from '@suid/material';
import { ThemeProvider } from '@suid/material/styles';
import App from './App';
import { theme } from './theme';
import './index.css';

// Web フォントは自前で配信し、定義の CSS も描画を止めないよう後から読み込む (詳細は fonts.css)
void import('./fonts.css');

render(
  () => (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  ),
  document.getElementById('root')!,
);
