import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App.tsx';
import { ImageWithFallback } from '../ImageWithFallback.tsx';

describe('Guia HORECA Chinata MVP App', () => {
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
        }),
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the 4 exact blocks and switches across the 4 languages', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Conoce Malpartida' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '¿Qué hacer?' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '¿Dónde comer y beber?' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '¿Dónde dormir?' })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('19°C')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByRole('heading', { name: 'Discover Malpartida' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Français' }));
    expect(screen.getByRole('heading', { name: 'Découvrir Malpartida' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Português' }));
    expect(screen.getByRole('heading', { name: 'Conheça Malpartida' })).toBeInTheDocument();
  });

  it('persists favorites in localStorage and opens/closes place details', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('Aún no tienes favoritos guardados')).toBeInTheDocument();

    const favButtons = screen.getAllByRole('button', { name: /Guardar en favoritos:/i });
    const firstFav = favButtons[0];
    expect(firstFav).toBeDefined();
    if (firstFav) {
      await user.click(firstFav);
    }

    expect(screen.queryByText('Aún no tienes favoritos guardados')).not.toBeInTheDocument();
    expect(window.localStorage.getItem('horeca_chinata_favorites_v1')).toContain(
      'cm-casco-historico'
    );

    const detailButtons = screen.getAllByRole('button', { name: 'Ver ficha' });
    const firstDetail = detailButtons[0];
    expect(firstDetail).toBeDefined();
    if (firstDetail) {
      await user.click(firstDetail);
    }

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    const closeButton = screen.getAllByRole('button', { name: 'Cerrar detalle' })[0];
    expect(closeButton).toBeDefined();
    if (closeButton) {
      await user.click(closeButton);
    }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('falls back cleanly when weather request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));
    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText(
          'No se pudo cargar el clima ahora mismo. Puedes consultar la guía con normalidad.'
        )
      ).toBeInTheDocument();
    });
  });

  it('switches ImageWithFallback to local placeholder on image error or empty src', () => {
    render(<ImageWithFallback src="   " alt="Prueba vacía" />);
    const emptyImg = screen.getByRole('img', { name: 'Prueba vacía' });
    expect(emptyImg).toHaveAttribute('src', '/images/fallback/placeholder.svg');

    render(<ImageWithFallback src="images/que-hacer/missing.png" alt="Prueba error" />);
    const brokenImg = screen.getByRole('img', { name: 'Prueba error' });
    expect(brokenImg).toHaveAttribute('src', '/images/que-hacer/missing.png');
    fireEvent.error(brokenImg);
    expect(brokenImg).toHaveAttribute('src', '/images/fallback/placeholder.svg');
  });
});
