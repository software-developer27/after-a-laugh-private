import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './ui/App';
import { store } from './state/store';
import { requestPersist } from './storage/db';

async function boot() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('mode') === 'preview') {
    const { loadPreset } = await import('./preview/presets');
    const p = loadPreset(params.get('preset') ?? 'empty');
    store.initPreview(p.data, p.settings, p.now, p.ui);
    const theme = params.get('theme');
    if (theme === 'light' || theme === 'dark') store.setSettings({ theme });
  } else {
    await store.init();
    if (store.settings.onboarded) void requestPersist();
  }
  createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
}
void boot();
