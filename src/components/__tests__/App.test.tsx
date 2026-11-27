import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App.tsx';
import { ImageWithFallback } from '../ImageWithFallback.tsx';

describe('Guia HORECA Chinata redesigned MVP App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          current: {
            temperature_2m: 19.2,
            wind_speed_10m: 9.4,
            weather_code: 0,
            is_day: 1,
            time: '2026-11-27T11:00',
          },
          daily: {
            temperature_2m_max: [20.1, 22.6],
          },
        }),
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the language gate first and enters Home with the 4 exact blocks', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('GUÍA HORECA CHINATA')).toBeInTheDocument();
    expect(screen.getByText('Select your language')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Español' }));

    expect(
      screen.getByRole('heading', { name: 'Descubre Malpartida de Plasencia' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Conoce Malpartida' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '¿Qué hacer?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '¿Dónde comer y beber?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '¿Dónde dormir?' })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('19°')).toBeInTheDocument();
    });
  });

  it('opens a block interior view with back/read buttons, filter and photo cards', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('horeca_chinata_lang_v1', 'es');
    render(<App />);

    await user.click(screen.getByRole('button', { name: '¿Dónde comer y beber?' }));

    expect(screen.getByRole('heading', { name: '¿Dónde comer y beber?', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '← Volver' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Leer/i })).toBeInTheDocument();

    expect(screen.getByText('Mesón de cocina extremeña (Ejemplo)')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '← Volver' }));
    expect(
      screen.getByRole('heading', { name: 'Descubre Malpartida de Plasencia' })
    ).toBeInTheDocument();
  });

  it('persists favorites in localStorage and displays them in the Favorites modal', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('horeca_chinata_lang_v1', 'es');
    render(<App />);

    const favButtons = screen.getAllByRole('button', { name: /Guardar en favoritos:/i });
    const firstFav = favButtons[0];
    expect(firstFav).toBeDefined();
    if (firstFav) {
      await user.click(firstFav);
    }

    expect(window.localStorage.getItem('horeca_chinata_favorites_v1')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /Favoritos \(1\)/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Tus favoritos guardados')).toBeInTheDocument();
  });

  it('falls back cleanly when weather request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));
    window.localStorage.setItem('horeca_chinata_lang_v1', 'es');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Clima n/d')).toBeInTheDocument();
    });
  });

  it('switches ImageWithFallback to local placeholder on image error', () => {
    render(<ImageWithFallback src="images/que-hacer/missing.png" alt="Prueba error" />);
    const brokenImg = screen.getByRole('img', { name: 'Prueba error' });
    expect(brokenImg).toHaveAttribute('src', '/images/que-hacer/missing.png');
    fireEvent.error(brokenImg);
    expect(brokenImg).toHaveAttribute('src', '/images/fallback/placeholder.svg');
  });
});
