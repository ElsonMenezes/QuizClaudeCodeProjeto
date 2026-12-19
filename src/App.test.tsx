import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import App from './App';

describe('App', () => {
  it('renderiza o título principal', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Quiz Claude Code' })).toBeInTheDocument();
  });
});
