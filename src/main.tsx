import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './styles/index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';

import App from './App.tsx';
import { startAttemptsSync } from './lib/attemptsRepo.ts';
import { AppStateProvider } from './state/AppStateProvider.tsx';

const root = document.getElementById('root');
if (!root) throw new Error('Elemento #root não encontrado');

// Sessão anônima + envio da fila offline, em segundo plano (PRD §9.1, §9.3).
startAttemptsSync();

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <AppStateProvider>
        <App />
      </AppStateProvider>
    </BrowserRouter>
  </StrictMode>,
);
