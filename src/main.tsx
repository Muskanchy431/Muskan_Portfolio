import '@fontsource/anton';
import '@fontsource-variable/inter-tight';
import '@fontsource/jetbrains-mono';
import './styles.css';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';

const rootEl = document.getElementById('root')!;
if (rootEl.firstElementChild !== null) {
  hydrateRoot(rootEl, <App />);
} else {
  createRoot(rootEl).render(<App />);
}
